// tests/background_import.test.js — Regression test for background service worker shared helper loading
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Helper to normalize objects created across VM realms for assertion matching
function toPlain(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// Helper to create a faithful MV3 service worker execution context
function createServiceWorkerContext(options = {}) {
  const { customFetch, onWarn } = options;
  let messageListener = null;

  const storageData = {};
  const alarms = new Map();

  const contextObj = {
    console: {
      log: () => {},
      info: () => {},
      warn: (...args) => {
        if (onWarn) onWarn(...args);
      },
      error: (...args) => {
        if (onWarn) onWarn(...args);
      }
    },
    fetch: customFetch || (async () => {
      throw new Error("fetch not configured");
    }),
    importScripts: (...scripts) => {
      for (const scriptPath of scripts) {
        const fullPath = path.resolve(__dirname, "..", scriptPath);
        const scriptCode = fs.readFileSync(fullPath, "utf8");
        vm.runInContext(scriptCode, contextObj, { filename: fullPath });
      }
    },
    chrome: {
      storage: {
        local: {
          get: (keys, cb) => {
            if (typeof keys === "object" && !Array.isArray(keys)) {
              const res = {};
              for (const [k, defaultVal] of Object.entries(keys)) {
                res[k] = storageData[k] !== undefined ? storageData[k] : defaultVal;
              }
              cb(res);
            } else {
              cb(storageData);
            }
          },
          set: (obj, cb) => {
            Object.assign(storageData, obj);
            if (cb) cb();
          }
        }
      },
      alarms: {
        clear: async (name) => { alarms.delete(name); },
        create: (name, opts) => { alarms.set(name, opts); },
        onAlarm: { addListener: () => {} }
      },
      runtime: {
        onInstalled: { addListener: () => {} },
        onStartup: { addListener: () => {} },
        onMessage: {
          addListener: (fn) => { messageListener = fn; }
        }
      },
      action: {
        setBadgeText: () => {},
        setBadgeBackgroundColor: () => {}
      }
    }
  };

  vm.createContext(contextObj);

  const bgPath = path.resolve(__dirname, "..", "background.js");
  const bgCode = fs.readFileSync(bgPath, "utf8");
  vm.runInContext(bgCode, contextObj, { filename: bgPath });

  return {
    context: contextObj,
    evalInContext: (code) => vm.runInContext(code, contextObj),
    getMessageListener: () => messageListener
  };
}

test("background loads weather_utils without collision and no import warning is swallowed", () => {
  const warnings = [];
  const { evalInContext } = createServiceWorkerContext({
    onWarn: (...args) => warnings.push(args.join(" "))
  });

  // Verify import warning for weather_utils is NOT produced
  const importWarning = warnings.find(w => w.includes("importScripts weather_utils failed"));
  assert.strictEqual(
    importWarning,
    undefined,
    `Shared script import produced unexpected warning: ${importWarning}`
  );

  // Prove shared helpers are loaded and defined in SW context
  assert.strictEqual(evalInContext("typeof fetchOpenMeteoPoP"), "function");
  assert.strictEqual(evalInContext("typeof fetchOpenMeteoHourlyRain"), "function");
  assert.strictEqual(evalInContext("typeof CWA_API_BASE"), "string");
  assert.strictEqual(evalInContext("CWA_API_BASE"), "https://opendata.cwa.gov.tw/api/v1/rest/datastore");
});

test("FETCH_OPEN_METEO_POP returns true synchronously and asynchronously responds with expected data", async () => {
  const syntheticPoPResponse = {
    daily: {
      time: ["2026-10-24", "2026-10-25", "2026-10-26"],
      precipitation_probability_max: [10, 50, 85]
    }
  };

  let fetchedUrl = null;
  const customFetch = async (url) => {
    fetchedUrl = url;
    return {
      ok: true,
      status: 200,
      json: async () => syntheticPoPResponse
    };
  };

  const { getMessageListener } = createServiceWorkerContext({ customFetch });
  const listener = getMessageListener();
  assert.ok(listener, "chrome.runtime.onMessage listener must be registered");

  const responsePromise = new Promise((resolve) => {
    const keepOpen = listener(
      { type: "FETCH_OPEN_METEO_POP", lat: 25.136, lon: 121.498 },
      {},
      (response) => {
        resolve(response);
      }
    );
    // MV3 async channel requirement: listener MUST return true
    assert.strictEqual(keepOpen, true, "Listener must return true for async sendResponse");
  });

  const response = await responsePromise;
  assert.deepStrictEqual(toPlain(response), {
    ok: true,
    data: [
      { date: "2026-10-24", pop: 10 },
      { date: "2026-10-25", pop: 50 },
      { date: "2026-10-26", pop: 85 }
    ]
  });
  assert.ok(fetchedUrl && fetchedUrl.includes("latitude=25.136&longitude=121.498"));
});

test("FETCH_OPEN_METEO_HOURLY_RAIN returns true synchronously and asynchronously responds with expected data", async () => {
  const syntheticHourlyResponse = {
    hourly: {
      time: ["2026-10-24T00:00", "2026-10-24T01:00", "2026-10-24T02:00"],
      precipitation: [0.0, 1.2, 5.5]
    }
  };

  let fetchedUrl = null;
  const customFetch = async (url) => {
    fetchedUrl = url;
    return {
      ok: true,
      status: 200,
      json: async () => syntheticHourlyResponse
    };
  };

  const { getMessageListener } = createServiceWorkerContext({ customFetch });
  const listener = getMessageListener();
  assert.ok(listener, "chrome.runtime.onMessage listener must be registered");

  const responsePromise = new Promise((resolve) => {
    const keepOpen = listener(
      { type: "FETCH_OPEN_METEO_HOURLY_RAIN", lat: 25.033, lon: 121.565 },
      {},
      (response) => {
        resolve(response);
      }
    );
    assert.strictEqual(keepOpen, true, "Listener must return true for async sendResponse");
  });

  const response = await responsePromise;
  assert.deepStrictEqual(toPlain(response), {
    ok: true,
    data: [
      { time: "2026-10-24T00:00", precip: 0.0 },
      { time: "2026-10-24T01:00", precip: 1.2 },
      { time: "2026-10-24T02:00", precip: 5.5 }
    ]
  });
  assert.ok(fetchedUrl && fetchedUrl.includes("latitude=25.033&longitude=121.565"));
});

test("FETCH_OPEN_METEO_POP and FETCH_OPEN_METEO_HOURLY_RAIN handle network failure gracefully returning null data", async () => {
  const customFetch = async () => {
    throw new Error("Network offline");
  };

  const { getMessageListener } = createServiceWorkerContext({ customFetch });
  const listener = getMessageListener();

  const popPromise = new Promise((resolve) => {
    const keepOpen = listener(
      { type: "FETCH_OPEN_METEO_POP", lat: 25.0, lon: 121.5 },
      {},
      resolve
    );
    assert.strictEqual(keepOpen, true);
  });
  const popResult = await popPromise;
  assert.deepStrictEqual(toPlain(popResult), { ok: true, data: null });

  const hourlyPromise = new Promise((resolve) => {
    const keepOpen = listener(
      { type: "FETCH_OPEN_METEO_HOURLY_RAIN", lat: 25.0, lon: 121.5 },
      {},
      resolve
    );
    assert.strictEqual(keepOpen, true);
  });
  const hourlyResult = await hourlyPromise;
  assert.deepStrictEqual(toPlain(hourlyResult), { ok: true, data: null });
});