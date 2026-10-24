// tests/weather_alerts.test.js — Regression tests for Weather Warning Banner
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// ── Lightweight Mock DOM Environment for popup.js ──────────────────────────────
class MockElement {
  constructor(id = "", tagName = "div") {
    this.id = id;
    this.tagName = tagName.toUpperCase();
    this.textContent = "";
    this.innerHTML = "";
    this.href = "";
    this.open = false;
    this.attributes = {};
    this.children = [];
    this.classList = {
      _classes: new Set(),
      add: (...cls) => cls.forEach(c => this.classList._classes.add(c)),
      remove: (...cls) => cls.forEach(c => this.classList._classes.delete(c)),
      toggle: (c, force) => {
        if (force === undefined) {
          if (this.classList._classes.has(c)) this.classList._classes.delete(c);
          else this.classList._classes.add(c);
        } else if (force) {
          this.classList._classes.add(c);
        } else {
          this.classList._classes.delete(c);
        }
      },
      contains: (c) => this.classList._classes.has(c)
    };
  }

  setAttribute(k, v) { this.attributes[k] = v; }
  getAttribute(k) { return this.attributes[k] || ""; }
  appendChild(child) {
    this.children.push(child);
    return child;
  }
  addEventListener() {}
  removeEventListener() {}
}

const mockElements = new Map();
function getOrCreateMockElement(id, tagName = "div") {
  if (!mockElements.has(id)) {
    mockElements.set(id, new MockElement(id, tagName));
  }
  return mockElements.get(id);
}

globalThis.document = {
  getElementById: (id) => getOrCreateMockElement(id),
  createElement: (tagName) => new MockElement("", tagName),
  querySelectorAll: () => [],
  documentElement: { lang: "zh-TW" },
  addEventListener: () => {}
};
globalThis.window = globalThis;
globalThis.chrome = {
  storage: { local: { get(k, cb) { cb({}); }, set(k, cb) { if (cb) cb(); } } },
  runtime: { sendMessage() {} },
  i18n: { getUILanguage: () => "zh-TW" }
};

// Load scripts in global scope (simulating script tags in popup.html)
function loadScriptInGlobal(filename) {
  const code = fs.readFileSync(path.join(__dirname, "..", filename), "utf8");
  vm.runInThisContext(code, { filename });
}

loadScriptInGlobal("city_county_data.js");
loadScriptInGlobal("weather_utils.js");

// Load dependencies
const i18n = require("../i18n_data.js");
globalThis.translateWarningTitle = i18n.translateWarningTitle;
globalThis.getCountyNameEn = i18n.getCountyNameEn;

const popup = require("../popup.js");
const {
  parseCwaWarningPayload,
  getAlertPriority,
  getAlertIcon,
  getMockWeatherAlerts,
  generateTodaySummary,
  renderWarningBanner,
  resetWarningBanner,
  updateWeatherWarnings,
  currentSettings
} = popup;

// Helper: generate dynamic ISO date relative to current test execution time
function getRelativeTime(offsetMs) {
  return new Date(Date.now() + offsetMs).toISOString();
}

// ── Test Suites ───────────────────────────────────────────────────────────────

test("parseCwaWarningPayload - parses actual-shaped CWA W-C0033-001 payload", () => {
  const futureEndTime1 = getRelativeTime(86400000);
  const futureEndTime2 = getRelativeTime(43200000);

  const samplePayload = {
    success: "true",
    result: { resource_id: "W-C0033-001" },
    records: {
      datasetDescription: "各別縣市地區目前之天氣警特報情形",
      location: [
        {
          locationName: "臺北市",
          hazardConditions: {
            hazards: [
              {
                info: {
                  phenomena: "大雨",
                  significance: "特報"
                },
                validTime: {
                  startTime: getRelativeTime(-3600000),
                  endTime: futureEndTime1
                }
              }
            ]
          }
        },
        {
          locationName: "新北市",
          hazardConditions: {
            hazards: [
              {
                info: {
                  phenomena: "陸上強風",
                  significance: "特報"
                },
                validTime: {
                  startTime: getRelativeTime(-7200000),
                  endTime: futureEndTime2
                }
              }
            ]
          }
        }
      ]
    }
  };

  // Test with '臺北市'
  const resultTaipei = parseCwaWarningPayload(samplePayload, "臺北市");
  assert.strictEqual(resultTaipei.status, "ok");
  assert.strictEqual(resultTaipei.alerts.length, 1);
  assert.strictEqual(resultTaipei.alerts[0].phenomena, "大雨");
  assert.strictEqual(resultTaipei.alerts[0].significance, "特報");
  assert.strictEqual(resultTaipei.alerts[0].title, "大雨特報");

  // Test normalization: '台北市' matches '臺北市'
  const resultTaipeiNorm = parseCwaWarningPayload(samplePayload, "台北市");
  assert.strictEqual(resultTaipeiNorm.status, "ok");
  assert.strictEqual(resultTaipeiNorm.alerts.length, 1);
  assert.strictEqual(resultTaipeiNorm.alerts[0].title, "大雨特報");

  // Test with '新北市'
  const resultNewTaipei = parseCwaWarningPayload(samplePayload, "新北市");
  assert.strictEqual(resultNewTaipei.status, "ok");
  assert.strictEqual(resultNewTaipei.alerts.length, 1);
  assert.strictEqual(resultNewTaipei.alerts[0].title, "陸上強風特報");
});

test("parseCwaWarningPayload - sorts most important alert first (typhoon prominently)", () => {
  const futureEndTime = getRelativeTime(86400000);

  const payloadWithMultiple = {
    success: "true",
    records: {
      location: [
        {
          locationName: "高雄市",
          hazardConditions: {
            hazards: [
              {
                info: { phenomena: "大雨", significance: "特報" },
                validTime: { endTime: futureEndTime }
              },
              {
                info: { phenomena: "颱風", significance: "警報" },
                validTime: { endTime: futureEndTime }
              },
              {
                info: { phenomena: "陸上強風", significance: "特報" },
                validTime: { endTime: futureEndTime }
              },
              {
                info: { phenomena: "豪雨", significance: "特報" },
                validTime: { endTime: futureEndTime }
              }
            ]
          }
        }
      ]
    }
  };

  const res = parseCwaWarningPayload(payloadWithMultiple, "高雄市");
  assert.strictEqual(res.status, "ok");
  assert.strictEqual(res.alerts.length, 4);

  // Deterministic order: 颱風 (1000) > 豪雨 (800) > 大雨 (700) > 強風 (600)
  assert.strictEqual(res.alerts[0].title, "颱風警報");
  assert.strictEqual(res.alerts[1].title, "豪雨特報");
  assert.strictEqual(res.alerts[2].title, "大雨特報");
  assert.strictEqual(res.alerts[3].title, "陸上強風特報");
});

test("parseCwaWarningPayload - confirmed zero alerts returns empty array", () => {
  const payloadEmptyLocation = {
    success: "true",
    records: {
      location: [
        {
          locationName: "臺南市",
          hazardConditions: { hazards: [] }
        }
      ]
    }
  };

  const res1 = parseCwaWarningPayload(payloadEmptyLocation, "臺南市");
  assert.strictEqual(res1.status, "ok");
  assert.deepStrictEqual(res1.alerts, []);

  // County not present in records.location (documented CWA empty behavior)
  const res2 = parseCwaWarningPayload(payloadEmptyLocation, "宜蘭縣");
  assert.strictEqual(res2.status, "ok");
  assert.deepStrictEqual(res2.alerts, []);

  // records.location is empty array
  const res3 = parseCwaWarningPayload({ success: "true", records: { location: [] } }, "花蓮縣");
  assert.strictEqual(res3.status, "ok");
  assert.deepStrictEqual(res3.alerts, []);
});

test("parseCwaWarningPayload - filters out expired alerts using relative time", () => {
  const pastTime = getRelativeTime(-3600000); // 1 hour ago
  const futureTime = getRelativeTime(3600000); // 1 hour ahead

  const payloadWithExpired = {
    success: "true",
    records: {
      location: [
        {
          locationName: "臺中市",
          hazardConditions: {
            hazards: [
              {
                info: { phenomena: "濃霧", significance: "特報" },
                validTime: { endTime: pastTime } // expired
              },
              {
                info: { phenomena: "大雨", significance: "特報" },
                validTime: { endTime: futureTime } // active
              }
            ]
          }
        }
      ]
    }
  };

  const res = parseCwaWarningPayload(payloadWithExpired, "臺中市");
  assert.strictEqual(res.status, "ok");
  assert.strictEqual(res.alerts.length, 1);
  assert.strictEqual(res.alerts[0].title, "大雨特報");
});

test("parseCwaWarningPayload - treats specific malformed structures as malformed, not no-alert", () => {
  // 1. location array contains empty object without locationName
  const emptyLocObj = { success: "true", records: { location: [{}] } };
  assert.strictEqual(parseCwaWarningPayload(emptyLocObj, "臺北市").status, "malformed");

  // 2. target matching location with hazardConditions: { hazards: 'invalid' }
  const invalidHazards = {
    success: "true",
    records: {
      location: [
        {
          locationName: "臺北市",
          hazardConditions: { hazards: "invalid" }
        }
      ]
    }
  };
  assert.strictEqual(parseCwaWarningPayload(invalidHazards, "臺北市").status, "malformed");

  // 3. target loc missing hazardConditions
  const missingHazardConditions = {
    success: "true",
    records: {
      location: [
        { locationName: "臺北市" }
      ]
    }
  };
  assert.strictEqual(parseCwaWarningPayload(missingHazardConditions, "臺北市").status, "malformed");

  // 4. invalid/null hazard
  const nullHazard = {
    success: "true",
    records: {
      location: [
        {
          locationName: "臺北市",
          hazardConditions: { hazards: [null] }
        }
      ]
    }
  };
  assert.strictEqual(parseCwaWarningPayload(nullHazard, "臺北市").status, "malformed");

  // 5. invalid/null info
  const nullInfo = {
    success: "true",
    records: {
      location: [
        {
          locationName: "臺北市",
          hazardConditions: { hazards: [{ info: null }] }
        }
      ]
    }
  };
  assert.strictEqual(parseCwaWarningPayload(nullInfo, "臺北市").status, "malformed");

  // 6. other malformed payload cases
  const otherMalformedCases = [
    null,
    undefined,
    "not-json",
    {},
    { success: "false" },
    { success: "true" },
    { success: "true", records: null },
    { success: "true", records: "string" },
    { success: "true", records: { location: "not-array" } },
    { success: "true", records: { unknown: 123 } }
  ];
  for (const tc of otherMalformedCases) {
    const res = parseCwaWarningPayload(tc, "臺北市");
    assert.notStrictEqual(res.status, "ok", `Expected error/malformed for ${JSON.stringify(tc)}`);
  }
});

test("parseCwaWarningPayload - malformed endTime does not hide active alert", () => {
  const payloadMalformedTime = {
    success: "true",
    records: {
      location: [
        {
          locationName: "臺北市",
          hazardConditions: {
            hazards: [
              {
                info: { phenomena: "大雨", significance: "特報" },
                validTime: { endTime: "invalid-date-string" }
              }
            ]
          }
        }
      ]
    }
  };

  const res = parseCwaWarningPayload(payloadMalformedTime, "臺北市");
  assert.strictEqual(res.status, "ok");
  // Alert must not be silently discarded as expired due to malformed time string
  assert.strictEqual(res.alerts.length, 1);
  assert.strictEqual(res.alerts[0].title, "大雨特報");
});

test("getMockWeatherAlerts - deterministic demo data includes typhoon prominently", () => {
  const mockAlerts = getMockWeatherAlerts("臺北市");
  assert.ok(Array.isArray(mockAlerts));
  assert.ok(mockAlerts.length >= 2);

  // Must include Typhoon prominently
  const typhoon = mockAlerts.find(a => a.title.includes("颱風") || a.phenomena.includes("颱風"));
  assert.ok(typhoon, "Demo data must include typhoon alert");
  assert.strictEqual(mockAlerts[0].title, "陸上颱風警報");

  // Determinism check: multiple calls return identical data
  const repeat = getMockWeatherAlerts("臺北市");
  assert.deepStrictEqual(mockAlerts, repeat);
});

test("renderWarningBanner - renders alerts, verified official URL, and collapses details", () => {
  const banner = getOrCreateMockElement("weather-warning-banner");
  const demoTag = getOrCreateMockElement("warning-demo-tag");
  const mainTitle = getOrCreateMockElement("warning-main-title");
  const countyTag = getOrCreateMockElement("warning-county-tag");
  const metaRow = getOrCreateMockElement("warning-meta-row");
  const collapse = getOrCreateMockElement("warning-details-collapse");
  const collapseSummary = getOrCreateMockElement("warning-details-summary");
  const officialLink = getOrCreateMockElement("warning-official-link");

  // Case 1: Confirmed zero alerts -> hides banner
  renderWarningBanner({ status: "ok", county: "臺北市", alerts: [], isDemo: false });
  assert.ok(banner.classList.contains("hidden"), "Banner should be hidden when alerts is empty");

  // Case 2: Demo mode with multiple alerts
  const demoAlerts = getMockWeatherAlerts("臺北市");
  renderWarningBanner({ status: "ok", county: "臺北市", alerts: demoAlerts, isDemo: true });

  assert.ok(!banner.classList.contains("hidden"), "Banner should be visible");
  assert.ok(!demoTag.classList.contains("hidden"), "Demo tag should be visible in demo mode");
  assert.strictEqual(mainTitle.textContent, "陸上颱風警報");
  assert.strictEqual(countyTag.textContent, "臺北市");
  assert.ok(!metaRow.classList.contains("hidden"), "Meta row should be visible when issueTime is provided");
  assert.ok(!collapse.classList.contains("hidden"), "Collapse details should be visible when >1 alert");
  assert.ok(collapseSummary.textContent.includes("1"), "Summary should indicate 1 additional warning");
  assert.strictEqual(collapse.open, false, "Details must start collapsed on render");
  // Verified official static URL
  assert.strictEqual(officialLink.href, "https://www.cwa.gov.tw/V8/C/P/Warning/FIFOWS.html");

  // Case 3: Error state -> banner is visible with distinct error status
  renderWarningBanner({ status: "error", county: "臺北市", alerts: [], isDemo: false });
  assert.ok(!banner.classList.contains("hidden"), "Banner should be visible on error");
  assert.ok(mainTitle.textContent.includes("無法更新") || mainTitle.textContent.includes("暫時"), "Title should indicate error");

  // Case 4: No key state -> banner is visible with not-configured state
  renderWarningBanner({ status: "no_key", county: "臺北市", alerts: [], isDemo: false });
  assert.ok(!banner.classList.contains("hidden"), "Banner should be visible when key is missing");
  assert.ok(mainTitle.textContent.includes("未設定"), "Title should indicate key missing");
});

test("resetWarningBanner - resets banner state immediately and explicitly resets details.open to false", () => {
  const banner = getOrCreateMockElement("weather-warning-banner");
  const collapse = getOrCreateMockElement("warning-details-collapse");

  banner.classList.remove("hidden");
  collapse.open = true; // user previously expanded

  resetWarningBanner();

  assert.ok(banner.classList.contains("hidden"), "resetWarningBanner must add hidden class immediately");
  assert.strictEqual(collapse.open, false, "resetWarningBanner must reset open to false to avoid stale expanded state");
});

test("AQI-Independent behavior - no-MOENV-key still triggers weather warnings", async () => {
  const origKey = currentSettings.apiKey;
  const origMoenv = currentSettings.moenvApiKey;
  const origDemo = currentSettings.demoMode;
  const origFetch = globalThis.fetch;

  currentSettings.apiKey = "TEST_CWA_KEY";
  currentSettings.moenvApiKey = ""; // No MOENV key!
  currentSettings.demoMode = false;

  let warningsFetched = false;
  globalThis.fetch = async (url) => {
    if (url.includes("W-C0033-001")) {
      warningsFetched = true;
      return {
        ok: true,
        json: async () => ({
          success: "true",
          records: {
            location: [
              {
                locationName: "臺北市",
                hazardConditions: {
                  hazards: [{ info: { phenomena: "大雨", significance: "特報" } }]
                }
              }
            ]
          }
        })
      };
    }
    return { ok: false };
  };

  try {
    // Calling updateWeatherWarnings directly as renderWeather does
    await updateWeatherWarnings("臺北市");
    assert.strictEqual(warningsFetched, true, "Warnings must be fetched even when MOENV key is missing");

    const mainTitle = getOrCreateMockElement("warning-main-title");
    assert.strictEqual(mainTitle.textContent, "大雨特報");
  } finally {
    globalThis.fetch = origFetch;
    currentSettings.apiKey = origKey;
    currentSettings.moenvApiKey = origMoenv;
    currentSettings.demoMode = origDemo;
  }
});

test("AQI-Independent behavior - generateTodaySummary does not couple with weather alerts", () => {
  // Normal rain condition
  const currentRain = { temp: "26", rainProb: "85", rainAmount: { past1hr: "0.0" } };
  const summaryRain = generateTodaySummary(currentRain, "35");
  assert.strictEqual(summaryRain.icon, "☔");
  assert.strictEqual(summaryRain.isAlert, true);

  // Normal comfortable condition
  const currentComfortable = { temp: "24", rainProb: "10", rainAmount: { past1hr: "0.0" } };
  const summaryComfort = generateTodaySummary(currentComfortable, "30");
  assert.strictEqual(summaryComfort.icon, "🌿");
  assert.strictEqual(summaryComfort.isAlert, false);

  // Ensure weatherAlerts argument is no longer overriding the normal summary
  const summaryNoAlerts = generateTodaySummary(currentComfortable, "30", ["陸上颱風警報"]);
  assert.strictEqual(summaryNoAlerts.icon, "🌿", "generateTodaySummary must ignore any passed weatherAlerts");
});

test("i18n translation - translates warning titles into English", () => {
  assert.strictEqual(i18n.translateWarningTitle("陸上颱風警報", "en"), "Land Typhoon Warning");
  assert.strictEqual(i18n.translateWarningTitle("豪雨特報", "en"), "Extremely Heavy Rain Advisory");
  assert.strictEqual(i18n.translateWarningTitle("大雨特報", "en"), "Heavy Rain Advisory");
  assert.strictEqual(i18n.translateWarningTitle("陸上強風特報", "en"), "Strong Wind Advisory");
  assert.strictEqual(i18n.translateWarningTitle("高溫資訊", "en"), "High Temperature Information");

  // In Chinese (zh_TW), returns original
  assert.strictEqual(i18n.translateWarningTitle("陸上颱風警報", "zh_TW"), "陸上颱風警報");
});

test("race condition guard - discard stale responses from earlier location switches", async () => {
  const origFetch = globalThis.fetch;
  const origKey = currentSettings.apiKey;
  const origDemo = currentSettings.demoMode;

  currentSettings.apiKey = "TEST_KEY";
  currentSettings.demoMode = false;

  const mainTitle = getOrCreateMockElement("warning-main-title");
  const countyTag = getOrCreateMockElement("warning-county-tag");

  // Mock fetch to simulate latency:
  // Taipei takes 80ms, Kaohsiung takes 20ms
  globalThis.fetch = async (url) => {
    if (url.includes(encodeURIComponent("臺北市"))) {
      await new Promise(r => setTimeout(r, 80));
      return {
        ok: true,
        json: async () => ({
          success: "true",
          records: {
            location: [
              {
                locationName: "臺北市",
                hazardConditions: {
                  hazards: [{ info: { phenomena: "大雨", significance: "特報" } }]
                }
              }
            ]
          }
        })
      };
    }
    if (url.includes(encodeURIComponent("高雄市"))) {
      await new Promise(r => setTimeout(r, 20));
      return {
        ok: true,
        json: async () => ({
          success: "true",
          records: {
            location: [
              {
                locationName: "高雄市",
                hazardConditions: {
                  hazards: [{ info: { phenomena: "颱風", significance: "警報" } }]
                }
              }
            ]
          }
        })
      };
    }
    return { ok: false };
  };

  try {
    // Switch to Taipei first, then quickly switch to Kaohsiung
    const pTaipei = updateWeatherWarnings("臺北市");
    const pKaohsiung = updateWeatherWarnings("高雄市");

    await Promise.all([pTaipei, pKaohsiung]);

    // Even though Taipei's response resolves later, Kaohsiung's warning MUST remain displayed!
    assert.strictEqual(countyTag.textContent, "高雄市");
    assert.strictEqual(mainTitle.textContent, "颱風警報");
  } finally {
    globalThis.fetch = origFetch;
    currentSettings.apiKey = origKey;
    currentSettings.demoMode = origDemo;
  }
});
