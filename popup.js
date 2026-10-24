// Taiwan Weather Chrome Extension — Popup Logic v2.2 (i18n)

// ── Constants & Storage Keys ──────────────────────────────────────────────────
const CACHE_KEY     = "weatherCache";
const LOCATIONS_KEY = "savedLocations";
const SETTINGS_KEY  = "settings";
const MAX_FAVORITES = 5;

const DEFAULT_SETTINGS = {
  apiKey: "",
  moenvApiKey: "",
  cacheTtlMinutes: 60,
  demoMode: false,
  theme: "cute-light-theme",
  lang: "auto"
};

const DEFAULT_LOCATIONS = [
  { county: "臺北市", township: "北投區", isPrimary: true }
];

// ── i18n State ────────────────────────────────────────────────────────────────
// Active UI language: "zh_TW" or "en"
let activeUILang = "zh_TW";

// Get a localized message string.
// Falls back to chrome.i18n if available, otherwise uses our own lookup table.
const I18N_STRINGS = {
  zh_TW: {
    settingsTitle: "設定", settingsAriaLabel: "設定", settingsPageTitle: "設定頁面",
    settingsClose: "關閉", settingsSave: "儲存設定", settingsSaved: "已儲存！✨",
    searchPlaceholder: "搜尋縣市或鄉鎮…", loadingText: "正在讀取天氣資料...",
    loadingDefault: "載入中", errorRetry: "重新嘗試", errorDefault: "糟糕！連線失敗了。",
    errorReadFailed: "讀取失敗，請檢查連線或 API Key。",
    errorNoLocation: "請先新增一個收藏位置。",
    errorApiKey: "未輸入 CWA API 授權碼，請在設定中填寫，或開啟「示範模式」。",
    errorInvalidApiKey: "無效的 API 授權碼，請重新檢查設定。",
    errorApiFailed: "氣象署 API 回傳失敗。",
    errorFetchFailed: "天氣資料抓取失敗。請確認 API 授權碼是否正確，或開啟示範模式。",
    cacheJustUpdated: "剛剛更新", cacheAgeBadgeDefault: "快取中",
    refreshTitle: "強制更新", refreshAria: "強制更新",
    labelApparentTemp: "體感溫度", labelHumidity: "相對濕度",
    labelRainProb: "降雨機率", labelDailyRain: "今日累積", labelHourlyRain: "時雨量",
    labelWindScale: "風速/陣風", labelWindScaleUnit: "m/s", labelWindDir: "風向",
    rainTrendTitle: "12 小時雨量", rainTrendNow: "現在", rainTrendUnit: "mm",
    forecastTitle: "一週天氣預報", forecastToday: "今天", forecastTomorrow: "明天",
    forecastSun: "週日", forecastMon: "週一", forecastTue: "週二",
    forecastWed: "週三", forecastThu: "週四", forecastFri: "週五", forecastSat: "週六",
    demoBanner: "目前處於「示範模式」，請至設定輸入 API Key 以獲取即時天氣。",
    apiKeyLabel: "中央氣象署 API 授權碼", apiKeyApply: "申請授權碼",
    apiKeyPlaceholder: "請貼上 CWA-XXXXXX 授權碼",
    apiKeyShow: "顯示", apiKeyHide: "隱藏",
    moenvApiKeyLabel: "環境部 API 授權碼（空氣品質）", moenvApiKeyApply: "申請授權碼",
    moenvApiKeyPlaceholder: "請貼上環境部 API Key",
    cacheTtlLabel: "資料更新頻率",
    cacheTtl1h: "每 1 小時更新", cacheTtl3h: "每 3 小時更新",
    cacheTtl6h: "每 6 小時更新", cacheTtl12h: "每 12 小時更新",
    demoModeLabel: "示範模式 (使用模擬資料)",
    themeLabel: "選擇主題配色", themeLightBtn: "可愛粉白 (Light)", themeDarkBtn: "舒適灰藍 (Dark)",
    languageLabel: "語言", langAuto: "自動偵測", langZhTW: "繁體中文", langEn: "English",
    favStarPrimaryTitle: "目前預設", favStarTitle: "設為預設", favRemoveTitle: "移除",
    favMaxAlert: "最多只能收藏 5 個位置！", favSaved: "已收藏",
    aqiNoKeyHint: "🌿 點此設定環境部 API 金鑰以顯示空氣品質",
    aqiStationNotFound: "找不到該縣市的測站", aqiStationSuffix: "測站",
    aqiStationSimSuffix: "測站（模擬）", aqiFetchFailed: "空氣品質資料讀取失敗",
    aqiGood: "良好", aqiModerate: "普通", aqiSensitive: "對敏感族群不健康",
    aqiUnhealthy: "對所有族群不健康", aqiVeryUnhealthy: "非常不健康", aqiHazardous: "危害",
    testKeyBtn: "🔌 測試連線", testKeyTesting: "⏳ 測試中…",
    testKeyOk: "✔ 可用", testKeyFail: "✘ 失敗",
    testKeyEmpty: "請先輸入 Key",
    aqiDetailHealthLabel: "健康建議",
    aqiHealthGood: "空氣清新，適合戶外活動 🌿",
    aqiHealthModerate: "一般敏感者可正常活動",
    aqiHealthSensitive: "敏感族群應減少戶外活動",
    aqiHealthUnhealthy: "請避免長時間戶外活動 😷",
    aqiHealthVeryUnhealthy: "外出請配戴口罩 🚨",
    aqiHealthHazardous: "盡量留在室內，避免外出 ⛔",
    summaryRainExtreme: "近 1 小時雨勢非常強，留意淹水及外出安全",
    summaryRainHeavy: "近 1 小時雨勢偏強，留意積水",
    summaryRainHighProb: "降雨機率高，記得攜帶雨具並留意路況",
    summaryRainToday: "午後有雨，出門記得帶傘",
    summaryGoodAqi: "空品良好，適合戶外活動",
    summaryHot: "天氣炎熱，注意防曬補水",
    summaryCool: "天氣清涼，出門可添件衣",
    summaryNormal: "天氣舒適，祝您有美好的一天",
    summaryAlertPrefix: "⚠️ 氣象警特報：",
    warningBannerLabel: "氣象警特報",
    warningDemoTag: "示範",
    warningUnavailable: "氣象警特報暫時無法更新",
    warningNoKey: "未設定 CWA API 授權碼，無法取得警特報",
    warningIssueTime: "發布時間：",
    warningMoreDetails: "查看其他警特報 ($COUNT$)",
    warningOfficialLink: "氣象署警特報詳情 ↗",
  },
  en: {
    settingsTitle: "Settings", settingsAriaLabel: "Settings", settingsPageTitle: "Settings",
    settingsClose: "Close", settingsSave: "Save Settings", settingsSaved: "Saved! ✨",
    searchPlaceholder: "Search city or township…", loadingText: "Loading weather data...",
    loadingDefault: "Loading", errorRetry: "Retry", errorDefault: "Oops! Connection failed.",
    errorReadFailed: "Failed to load. Please check your connection or API key.",
    errorNoLocation: "Please add a saved location first.",
    errorApiKey: "CWA API key not set. Please add it in Settings, or enable Demo Mode.",
    errorInvalidApiKey: "Invalid API key. Please check your settings.",
    errorApiFailed: "CWA API returned an error.",
    errorFetchFailed: "Failed to fetch weather data. Please verify your API key or enable Demo Mode.",
    cacheJustUpdated: "Just updated", cacheAgeBadgeDefault: "Cached",
    refreshTitle: "Force refresh", refreshAria: "Force refresh",
    labelApparentTemp: "Feels Like", labelHumidity: "Humidity",
    labelRainProb: "Rain Prob.", labelDailyRain: "Daily Total", labelHourlyRain: "Hourly Rain",
    labelWindScale: "Wind / Gust", labelWindScaleUnit: "m/s", labelWindDir: "Wind Direction",
    rainTrendTitle: "12-Hour Rainfall", rainTrendNow: "Now", rainTrendUnit: "mm",
    forecastTitle: "7-Day Forecast", forecastToday: "Today", forecastTomorrow: "Tomorrow",
    forecastSun: "Sun", forecastMon: "Mon", forecastTue: "Tue",
    forecastWed: "Wed", forecastThu: "Thu", forecastFri: "Fri", forecastSat: "Sat",
    demoBanner: "Demo Mode is active. Enter your API Key in Settings to get live weather.",
    apiKeyLabel: "CWA API Authorization Key", apiKeyApply: "Apply for key",
    apiKeyPlaceholder: "Paste your CWA-XXXXXX key here",
    apiKeyShow: "Show", apiKeyHide: "Hide",
    moenvApiKeyLabel: "MOENV API Key (Air Quality)", moenvApiKeyApply: "Apply for key",
    moenvApiKeyPlaceholder: "Paste your MOENV API Key here",
    cacheTtlLabel: "Update Frequency",
    cacheTtl1h: "Every 1 hour", cacheTtl3h: "Every 3 hours",
    cacheTtl6h: "Every 6 hours", cacheTtl12h: "Every 12 hours",
    demoModeLabel: "Demo Mode (use simulated data)",
    themeLabel: "Color Theme", themeLightBtn: "Cute Pink (Light)", themeDarkBtn: "Cool Grey-Blue (Dark)",
    languageLabel: "Language", langAuto: "Auto-detect", langZhTW: "繁體中文", langEn: "English",
    favStarPrimaryTitle: "Current default", favStarTitle: "Set as default", favRemoveTitle: "Remove",
    favMaxAlert: "You can only save up to 5 locations!", favSaved: "Saved",
    aqiNoKeyHint: "🌿 Click to set MOENV API key for air quality data",
    aqiStationNotFound: "No station found for this area", aqiStationSuffix: " Station",
    aqiStationSimSuffix: " Station (Demo)", aqiFetchFailed: "Failed to load air quality data",
    aqiGood: "Good", aqiModerate: "Moderate", aqiSensitive: "Unhealthy for Sensitive Groups",
    aqiUnhealthy: "Unhealthy", aqiVeryUnhealthy: "Very Unhealthy", aqiHazardous: "Hazardous",
    testKeyBtn: "🔌 Test", testKeyTesting: "⏳ Testing…",
    testKeyOk: "✔ OK", testKeyFail: "✘ Failed",
    testKeyEmpty: "Please enter a key first",
    aqiDetailHealthLabel: "Health Advice",
    aqiHealthGood: "Great for outdoor activities 🌿",
    aqiHealthModerate: "Normal activity is fine",
    aqiHealthSensitive: "Sensitive groups: reduce outdoor time",
    aqiHealthUnhealthy: "Avoid prolonged outdoor exposure 😷",
    aqiHealthVeryUnhealthy: "Wear a mask outdoors 🚨",
    aqiHealthHazardous: "Stay indoors, avoid going out ⛔",
    summaryRainExtreme: "Very heavy rain in the past hour — watch for flooding and stay safe",
    summaryRainHeavy: "Heavy rain in the past hour — watch for flooding",
    summaryRainHighProb: "High chance of rain — bring rain gear and watch the roads",
    summaryRainToday: "Rain expected later — bring an umbrella",
    summaryGoodAqi: "Good air quality — great for outdoor activities",
    summaryHot: "Hot day — stay hydrated and use sun protection",
    summaryCool: "Cool weather — bring a light jacket",
    summaryNormal: "Comfortable weather — enjoy your day",
    summaryAlertPrefix: "⚠️ Weather Alert: ",
    warningBannerLabel: "Weather Warnings",
    warningDemoTag: "DEMO",
    warningUnavailable: "Weather warnings temporarily unavailable",
    warningNoKey: "CWA API key not set for weather warnings",
    warningIssueTime: "Issued: ",
    warningMoreDetails: "View additional warnings ($COUNT$)",
    warningOfficialLink: "CWA Warning Details ↗",
  }
};

function t(key) {
  const strings = I18N_STRINGS[activeUILang] || I18N_STRINGS["zh_TW"];
  return strings[key] !== undefined ? strings[key] : (I18N_STRINGS["zh_TW"][key] || key);
}

// Resolve active UI language from settings
function resolveUILang(settings) {
  const pref = settings.lang || "auto";
  if (pref === "auto") {
    // Use chrome.i18n to detect browser UI language
    if (typeof chrome !== "undefined" && chrome.i18n?.getUILanguage) {
      const uiLang = chrome.i18n.getUILanguage();
      if (uiLang && uiLang.toLowerCase().startsWith("zh")) return "zh_TW";
      if (uiLang && uiLang.toLowerCase().startsWith("en")) return "en";
    }
    return "zh_TW"; // default fallback
  }
  if (pref === "en") return "en";
  return "zh_TW";
}

// Apply i18n to all DOM elements with data-i18n-* attributes
function applyI18nDOM() {
  // data-i18n="key" → sets textContent
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    el.textContent = t(key);
  });
  // data-i18n-placeholder="key" → sets placeholder
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.getAttribute("data-i18n-placeholder");
    el.placeholder = t(key);
  });
  // data-i18n-title="key" → sets title
  document.querySelectorAll("[data-i18n-title]").forEach(el => {
    const key = el.getAttribute("data-i18n-title");
    el.title = t(key);
  });
  // data-i18n-aria-label="key" → sets aria-label
  document.querySelectorAll("[data-i18n-aria-label]").forEach(el => {
    const key = el.getAttribute("data-i18n-aria-label");
    el.setAttribute("aria-label", t(key));
  });
  // Update html lang attribute
  document.documentElement.lang = activeUILang === "en" ? "en" : "zh-TW";
}

// ── State ─────────────────────────────────────────────────────────────────────
let currentSettings  = { ...DEFAULT_SETTINGS };
let savedLocations   = [...DEFAULT_LOCATIONS];
let activeLocationIdx = 0; // index in savedLocations being displayed

// ── DOM References ────────────────────────────────────────────────────────────
const favoritesBar       = document.getElementById("favorites-bar");
const settingsToggleBtn  = document.getElementById("settings-toggle-btn");
const settingsOverlay    = document.getElementById("settings-overlay");
const settingsCloseBtn   = document.getElementById("settings-close-btn");
const settingsSaveBtn    = document.getElementById("settings-save-btn");
const apiKeyInput        = document.getElementById("api-key-input");
const toggleKeyVisibility= document.getElementById("toggle-key-visibility");
const demoModeSwitch     = document.getElementById("demo-mode-switch");
const cacheTtlSelect     = document.getElementById("cache-ttl-select");
const themeBtnLight      = document.getElementById("theme-btn-light");
const themeBtnDark       = document.getElementById("theme-btn-dark");
const langSelect         = document.getElementById("lang-select");

const loadingPanel       = document.getElementById("loading-panel");
const errorPanel         = document.getElementById("error-panel");
const weatherContent     = document.getElementById("weather-content");
const errorRetryBtn      = document.getElementById("error-retry-btn");
const errorMessageEl     = document.getElementById("error-message");

const locationDisplay    = document.getElementById("location-display");
const cacheAgeContainer  = document.getElementById("cache-age-container");
const cacheAgeBadge      = document.getElementById("cache-age-badge");
const refreshBtn         = document.getElementById("refresh-btn");

const currentTempEl      = document.getElementById("current-temp");
const currentWxEl        = document.getElementById("current-wx");
const currentIconEl      = document.getElementById("current-icon");
const apparentTempEl     = document.getElementById("detail-apparent-temp");
const humidityEl         = document.getElementById("detail-humidity");
const rainProbEl         = document.getElementById("detail-rain-prob");
const rainItemEl         = document.getElementById("detail-rain-item");
const rainLabelEl        = document.getElementById("detail-rain-label");
const rainAmountEl       = document.getElementById("detail-rain-amount");
const windScaleEl        = document.getElementById("detail-wind-scale");
const windDirEl          = document.getElementById("detail-wind-dir");
const forecastListEl     = document.getElementById("forecast-list");
const rainTrendSection   = document.getElementById("rain-trend-section");
const rainTrendTotalEl   = document.getElementById("rain-trend-total");
const rainTrendChartEl   = document.getElementById("rain-trend-chart");
const demoModeBanner     = document.getElementById("demo-mode-banner");

// AQI DOM references
const aqiValueEl         = document.getElementById("aqi-value");
const pm25ValueEl        = document.getElementById("pm25-value");
const aqiStatusBadge     = document.getElementById("aqi-status-badge");
const aqiStationNameEl   = document.getElementById("aqi-station-name");
const aqiNoKeyHint       = document.getElementById("aqi-no-key-hint");
const moenvApiKeyInput   = document.getElementById("moenv-api-key-input");
const toggleMoenvKeyVis  = document.getElementById("toggle-moenv-key-visibility");

const locationSearchPanel = document.getElementById("location-search-panel");
const locationSearchInput = document.getElementById("location-search-input");
const searchResults       = document.getElementById("search-results");

// New v2.3 DOM references
const todaySummaryBar    = document.getElementById("today-summary-bar");
const todaySummaryIcon   = document.getElementById("today-summary-icon");
const todaySummaryText   = document.getElementById("today-summary-text");
const testCwaKeyBtn      = document.getElementById("test-cwa-key-btn");
const cwaKeyTestResult   = document.getElementById("cwa-key-test-result");
const testMoenvKeyBtn    = document.getElementById("test-moenv-key-btn");
const moenvKeyTestResult = document.getElementById("moenv-key-test-result");

// Compact weather prompt slot state
let isWarningActive = false;
let lastSummaryData = null;

// Weather Warning Banner DOM references
const weatherWarningBanner       = document.getElementById("weather-warning-banner");
const warningMainIconEl          = document.getElementById("warning-main-icon");
const warningDemoTagEl           = document.getElementById("warning-demo-tag");
const warningMainTitleEl         = document.getElementById("warning-main-title");
const warningCountyTagEl         = document.getElementById("warning-county-tag");
const warningMetaRowEl           = document.getElementById("warning-meta-row");
const warningIssueTimeEl         = document.getElementById("warning-issue-time");
const warningDetailsCollapseEl   = document.getElementById("warning-details-collapse");
const warningDetailsSummaryEl    = document.getElementById("warning-details-summary");
const warningAdditionalListEl    = document.getElementById("warning-additional-list");
const warningOfficialLinkEl      = document.getElementById("warning-official-link");

// ── Storage Helpers ────────────────────────────────────────────────────────────
const storage = {
  get: (keys, cb) => {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      chrome.storage.local.get(keys, cb);
    } else {
      const result = {};
      Object.keys(keys).forEach(k => {
        const v = localStorage.getItem(k);
        result[k] = v !== null ? JSON.parse(v) : keys[k];
      });
      cb(result);
    }
  },
  set: (items, cb) => {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      chrome.storage.local.set(items, cb);
    } else {
      Object.keys(items).forEach(k => localStorage.setItem(k, JSON.stringify(items[k])));
      if (cb) cb();
    }
  }
};

// ── Cache Helpers ──────────────────────────────────────────────────────────────
function makeCacheKey(county, township) { return `${county}_${township}`; }

function isCacheValid(entry) {
  if (!entry || !entry.fetchedAt) return false;
  const ttlMs = (currentSettings.cacheTtlMinutes || 60) * 60 * 1000;
  return Date.now() - entry.fetchedAt < ttlMs;
}

function getCacheAge(entry) {
  if (!entry?.fetchedAt) return "";
  const mins = Math.floor((Date.now() - entry.fetchedAt) / 60000);
  if (mins < 1) return t("cacheJustUpdated");
  if (mins < 60) return `${mins} ${activeUILang === "en" ? "min ago" : "分鐘前"}`;
  return `${Math.floor(mins / 60)} ${activeUILang === "en" ? "hr ago" : "小時前"}`;
}

async function readFromCache(county, township) {
  return new Promise(resolve => {
    storage.get({ [CACHE_KEY]: {} }, result => {
      const cache = result[CACHE_KEY];
      resolve(cache[makeCacheKey(county, township)] || null);
    });
  });
}

async function writeToCache(county, township, data) {
  return new Promise(resolve => {
    storage.get({ [CACHE_KEY]: {} }, result => {
      const cache = result[CACHE_KEY];
      cache[makeCacheKey(county, township)] = { fetchedAt: Date.now(), data };
      storage.set({ [CACHE_KEY]: cache }, resolve);
    });
  });
}

// ── Mock Data (Demo Mode) ──────────────────────────────────────────────────────
function getSeedRandom(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return function() { hash = Math.sin(hash) * 10000; return hash - Math.floor(hash); };
}

function getMockWeatherData(county, township) {
  const rand = getSeedRandom(county + township);
  let baseTemp = 24;
  if (["臺北市","新北市","基隆市","宜蘭縣"].includes(county)) baseTemp = 21;
  else if (["高雄市","屏東縣","臺南市","雲林縣"].includes(county)) baseTemp = 27;
  else if (["連江縣","金門縣","澎湖縣"].includes(county)) baseTemp = 18;
  if (/阿里山|和平|信義|仁愛|那瑪夏|茂林|桃源|大同|南澳/.test(township)) baseTemp -= 8;

  // Weather types stored as internal type codes; translated at render time
  const weatherTypes = [
    { wx:"晴天",type:"sunny"}, {wx:"多雲時晴",type:"cloudy"}, {wx:"多雲",type:"cloudy"},
    { wx:"陰天",type:"overcast"}, {wx:"多雲短暫雨",type:"rainy"}, {wx:"陰短暫雨",type:"rainy"},
    { wx:"雷陣雨",type:"thunderstorm"}
  ];
  const windDirs = ["偏北風","偏東北風","偏東風","偏東南風","偏南風","偏西南風","偏西風","偏西北風"];

  const idx = Math.floor(rand() * weatherTypes.length);
  const wx  = weatherTypes[idx];
  const temp = Math.round(baseTemp + (rand() * 6 - 3));

  const mockRainAmount = (() => {
    if (wx.type === "thunderstorm") {
      const past1hr = rand() < 0.4
        ? parseFloat((rand() * 50 + 30).toFixed(1))
        : parseFloat((rand() * 15 + 2).toFixed(1));
      const now = parseFloat((past1hr + rand() * 30).toFixed(1));
      return { now: now.toFixed(1), past1hr: past1hr.toFixed(1) };
    }
    if (wx.type === "rainy") {
      const v = rand();
      if (v < 0.08) return { now: "微量", past1hr: "0.0" };
      const now = parseFloat((v * 25 + 1).toFixed(1));
      const past1hr = parseFloat((now * 0.15 + rand() * 2).toFixed(1));
      return { now: now.toFixed(1), past1hr: past1hr.toFixed(1) };
    }
    return { now: "0.0", past1hr: "0.0" };
  })();

  const current = {
    temp: temp.toString(),
    apparentTemp: Math.round(temp + (wx.type==="rainy"?-2:1) + (rand()*2-1)).toString(),
    humidity: Math.round(65 + rand() * 25).toString(),
    rainProb: wx.type==="rainy" ? Math.round(50+rand()*50).toString() : wx.type==="thunderstorm" ? "85" : wx.type==="cloudy" ? "20" : "0",
    rainAmount: mockRainAmount,
    windSpeed: (rand() * 6 + 1).toFixed(1),
    windGust: (rand() * 8 + 3).toFixed(1),
    windDirection: windDirs[Math.floor(rand() * windDirs.length)],
    wx: wx.wx
  };

  // Forecast: store raw date strings only; day labels computed dynamically at render time
  const today = new Date();
  const forecast = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(today); d.setDate(today.getDate() + i);
    const dr = getSeedRandom(county + township + i);
    const wi = Math.floor(dr() * weatherTypes.length);
    const wo = weatherTypes[wi];
    const maxT = Math.round(baseTemp + (dr()*4+1));
    const minT = Math.round(baseTemp - (dr()*4+2));
    // Store date only; displayName is computed in renderWeather()
    forecast.push({
      date: d.toISOString().split("T")[0],
      dayOfWeek: d.getDay(), // 0=Sun,1=Mon,...,6=Sat
      dayIndex: i,
      minT, maxT, wx: wo.wx,
      rainProb: wo.type==="rainy"?Math.round(50+dr()*50): wo.type==="thunderstorm"?80: wo.type==="cloudy"?20:0
    });
  }
  return { current, forecast };
}

// ── Weather Icons ─────────────────────────────────────────────────────────────
// ── Today's Summary Generator (Normal Weather Summary) ─────────────────────────
function generateTodaySummary(current, aqiVal) {
  // Hourly rain intensity, tiered by CWA-style severity
  const rain = current.rainAmount;
  if (rain && typeof rain === 'object') {
    const past1hr = parseFloat(rain.past1hr);
    if (!isNaN(past1hr) && past1hr >= 40) {
      return { icon: '⛈️', text: t('summaryRainExtreme'), isAlert: true };
    }
    if (!isNaN(past1hr) && past1hr >= 15) {
      return { icon: '🌧️', text: t('summaryRainHeavy'), isAlert: true };
    }
  }
  // High rain probability — escalate wording even if hourly rain hasn't caught up yet
  const rainProb = parseInt(current.rainProb) || 0;
  if (rainProb >= 80) {
    return { icon: '☔', text: t('summaryRainHighProb'), isAlert: true };
  }
  if (rainProb >= 50) {
    return { icon: '☂️', text: t('summaryRainToday'), isAlert: false };
  }
  // Good AQI
  const aqi = parseInt(aqiVal) || 999;
  if (aqi <= 50 && rainProb < 30) {
    return { icon: '🌿', text: t('summaryGoodAqi'), isAlert: false };
  }
  // Temperature extremes
  const temp = parseInt(current.temp) || 25;
  if (temp >= 33) {
    return { icon: '☀️', text: t('summaryHot'), isAlert: false };
  }
  if (temp <= 15) {
    return { icon: '🧥', text: t('summaryCool'), isAlert: false };
  }
  // Default comfortable
  return { icon: '🌤️', text: t('summaryNormal'), isAlert: false };
}

function renderTodaySummary(current, aqiVal) {
  lastSummaryData = { current, aqiVal };
  const summary = generateTodaySummary(current, aqiVal);
  if (todaySummaryIcon) todaySummaryIcon.textContent = summary.icon;
  if (todaySummaryText) todaySummaryText.textContent = summary.text;
  if (todaySummaryBar) {
    todaySummaryBar.classList.remove('hidden', 'alert-mode');
    if (summary.isAlert) {
      todaySummaryBar.classList.add('alert-mode');
    }
    if (isWarningActive) {
      todaySummaryBar.classList.add('hidden');
    }
  }
}

// ── 12-Hour Rain Trend (actual + forecast) ───────────────────────────────────
// Slice the raw Open-Meteo hourly array down to a window centred on the current
// hour: HOURS_BACK hours behind → HOURS_FWD hours ahead. Recomputed on every
// render so the window always recentres on "now", even from a cached array.
const RAIN_TREND_HOURS_BACK = 6;
const RAIN_TREND_HOURS_FWD  = 6;

function buildRainTrendWindow(hourlyRaw) {
  if (!Array.isArray(hourlyRaw) || hourlyRaw.length === 0) return null;
  const nowMs = Date.now();
  // Open-Meteo times are Asia/Taipei local with no offset → anchor them to +08:00
  // so the comparison is correct regardless of the user's own timezone.
  const parsed = hourlyRaw
    .map(h => ({ time: h.time, precip: h.precip, ms: new Date(`${h.time}:00+08:00`).getTime() }))
    .filter(h => !isNaN(h.ms));
  if (parsed.length === 0) return null;

  // Current hour = last entry whose timestamp is at or before now.
  let nowIdx = 0;
  for (let i = 0; i < parsed.length; i++) {
    if (parsed[i].ms <= nowMs) nowIdx = i; else break;
  }

  const start = Math.max(0, nowIdx - RAIN_TREND_HOURS_BACK);
  const end   = Math.min(parsed.length, nowIdx + RAIN_TREND_HOURS_FWD + 1);
  const hours = parsed.slice(start, end).map(h => {
    const precip = (typeof h.precip === "number" && h.precip > 0) ? h.precip : 0;
    return {
      hour: parseInt(h.time.split("T")[1].slice(0, 2)),
      precip,
      isPast: h.ms < parsed[nowIdx].ms,
      isCurrent: h.ms === parsed[nowIdx].ms
    };
  });
  if (hours.length === 0) return null;

  const total = hours.reduce((s, h) => s + h.precip, 0);
  return { hours, total: Math.round(total * 10) / 10 };
}

// Demo-mode synthetic window (no network); seeded so it stays stable per hour.
function getMockRainWindow(county, township, current) {
  const baseNow = new Date();
  const rand = getSeedRandom(`${county}${township}rain${baseNow.getHours()}`);
  const rainy = /雨|雷/.test(current?.wx || "") ||
                (current?.rainAmount && parseFloat(current.rainAmount.now) > 0);
  const hours = [];
  let total = 0;
  for (let off = -RAIN_TREND_HOURS_BACK; off <= RAIN_TREND_HOURS_FWD; off++) {
    const d = new Date(baseNow);
    d.setHours(baseNow.getHours() + off, 0, 0, 0);
    let precip = 0;
    if (rainy) {
      precip = Math.max(0, parseFloat((rand() * 4 - 1).toFixed(1)));
    } else if (rand() < 0.2) {
      precip = parseFloat((rand() * 0.6).toFixed(1));
    }
    total += precip;
    hours.push({ hour: d.getHours(), precip, isPast: off < 0, isCurrent: off === 0 });
  }
  return { hours, total: Math.round(total * 10) / 10 };
}

function formatRainTrendVal(precip) {
  if (precip <= 0) return "";
  return precip >= 10 ? String(Math.round(precip)) : precip.toFixed(1);
}

function renderRainTrend(windowObj) {
  if (!windowObj || !Array.isArray(windowObj.hours) || windowObj.hours.length === 0) {
    rainTrendSection.classList.add("hidden");
    return;
  }
  const { hours, total } = windowObj;
  const maxP = Math.max(...hours.map(h => h.precip), 0);
  const ref  = Math.max(maxP, 1);   // mm value mapped to a full-height bar
  const MAX_BAR_H = 34;

  // No section title anymore — the droplet prefix signals this is the rainfall total.
  rainTrendTotalEl.textContent = `💧 ${total} ${t("rainTrendUnit")}`;
  rainTrendChartEl.innerHTML = "";

  hours.forEach(h => {
    const col = document.createElement("div");
    col.className = "rain-bar-col" +
      (h.isPast ? " past" : " future") +
      (h.isCurrent ? " current" : "");
    const hasRain = h.precip > 0;
    const barH = hasRain ? Math.max(4, Math.round((h.precip / ref) * MAX_BAR_H)) : 2;
    const hourLabel = h.isCurrent ? t("rainTrendNow") : String(h.hour).padStart(2, "0");
    col.innerHTML = `
      <span class="rain-bar-val">${formatRainTrendVal(h.precip)}</span>
      <span class="rain-bar-track"><span class="rain-bar" style="height:${barH}px"></span></span>
      <span class="rain-bar-hour">${hourLabel}</span>
    `;
    rainTrendChartEl.appendChild(col);
  });

  rainTrendSection.classList.remove("hidden");
}

// ── Dedicated Weather Warnings System (CWA W-C0033-001) ───────────────────────
function getAlertPriority(alert) {
  const text = `${alert.phenomena || ""} ${alert.significance || ""} ${alert.title || ""}`;
  if (/颱風/i.test(text)) return 1000;
  if (/超大豪雨/i.test(text)) return 900;
  if (/大豪雨/i.test(text)) return 850;
  if (/豪雨/i.test(text)) return 800;
  if (/大雨/i.test(text)) return 700;
  if (/海嘯/i.test(text)) return 650;
  if (/強風|陸上強風/i.test(text)) return 600;
  if (/低溫/i.test(text)) {
    if (/紅|非常寒冷/i.test(text)) return 550;
    if (/橙/i.test(text)) return 530;
    if (/黃|寒冷/i.test(text)) return 500;
    return 480;
  }
  if (/高溫/i.test(text)) {
    if (/紅/i.test(text)) return 450;
    if (/橙/i.test(text)) return 420;
    if (/黃/i.test(text)) return 400;
    return 380;
  }
  if (/濃霧/i.test(text)) return 300;
  if (/熱帶性低氣壓/i.test(text)) return 250;
  if (/長浪/i.test(text)) return 200;
  return 100;
}

function getAlertIcon(alert) {
  const text = `${alert.phenomena || ""} ${alert.significance || ""} ${alert.title || ""}`;
  if (/颱風/i.test(text)) return "🌀";
  if (/超大豪雨|大豪雨|豪雨/i.test(text)) return "⛈️";
  if (/大雨/i.test(text)) return "🌧️";
  if (/強風|陸上強風/i.test(text)) return "💨";
  if (/低溫/i.test(text)) return "❄️";
  if (/高溫/i.test(text)) return "☀️";
  if (/濃霧/i.test(text)) return "🌫️";
  if (/長浪|海嘯/i.test(text)) return "🌊";
  return "⚠️";
}

function parseWarningTimeMs(timeStr) {
  if (!timeStr) return NaN;
  const direct = Date.parse(timeStr);
  if (!isNaN(direct)) return direct;
  const withT = Date.parse(timeStr.replace(" ", "T"));
  if (!isNaN(withT)) return withT;
  if (!timeStr.includes("T")) {
    const withSlash = Date.parse(timeStr.replace(/-/g, "/"));
    if (!isNaN(withSlash)) return withSlash;
  }
  return NaN;
}

function parseCwaWarningPayload(json, targetCounty) {
  if (!json || typeof json !== "object") {
    return { status: "malformed", alerts: [] };
  }
  if (json.success !== "true") {
    return { status: "error", alerts: [] };
  }
  if (!json.records || typeof json.records !== "object") {
    return { status: "malformed", alerts: [] };
  }
  if (typeof targetCounty !== "string" || !targetCounty.trim()) {
    return { status: "malformed", alerts: [] };
  }

  const records = json.records;
  const rawLocations = records.location ?? records.record;
  if (!Array.isArray(rawLocations)) {
    return { status: "malformed", alerts: [] };
  }

  // Validate every location entry in the array
  for (const loc of rawLocations) {
    if (!loc || typeof loc !== "object" || typeof loc.locationName !== "string") {
      return { status: "malformed", alerts: [] };
    }
  }

  const normTarget = targetCounty.replace(/台/g, "臺").trim();
  const matchedLocations = rawLocations.filter(loc => {
    const locName = loc.locationName.replace(/台/g, "臺").trim();
    return locName === normTarget;
  });

  // Legitimate empty CWA data: if county is not listed, zero active warnings
  if (matchedLocations.length === 0) {
    return { status: "ok", alerts: [] };
  }

  const nowMs = Date.now();
  const activeAlerts = [];
  const seenKeys = new Set();

  for (const loc of matchedLocations) {
    if (!loc.hazardConditions || typeof loc.hazardConditions !== "object") {
      return { status: "malformed", alerts: [] };
    }

    const hazardConditions = loc.hazardConditions;
    let rawHazards = null;

    if (Array.isArray(hazardConditions.hazards)) {
      rawHazards = hazardConditions.hazards;
    } else if (Array.isArray(hazardConditions)) {
      rawHazards = hazardConditions;
    } else if (hazardConditions.hazards && typeof hazardConditions.hazards === "object") {
      rawHazards = [hazardConditions.hazards];
    } else {
      return { status: "malformed", alerts: [] };
    }

    for (const hazard of rawHazards) {
      if (!hazard || typeof hazard !== "object") {
        return { status: "malformed", alerts: [] };
      }

      if (hazard.info !== undefined && (hazard.info === null || typeof hazard.info !== "object")) {
        return { status: "malformed", alerts: [] };
      }

      const info = (hazard.info && typeof hazard.info === "object") ? hazard.info : hazard;
      const rawPhenomena = info.phenomena ?? info.Phenomena;
      if (rawPhenomena === undefined || rawPhenomena === null || typeof rawPhenomena !== "string") {
        return { status: "malformed", alerts: [] };
      }

      const phenomena = rawPhenomena.trim();
      if (!phenomena || phenomena === "無") continue;

      const rawSignificance = info.significance ?? info.Significance;
      if (rawSignificance !== undefined && rawSignificance !== null && typeof rawSignificance !== "string") {
        return { status: "malformed", alerts: [] };
      }
      const significance = (rawSignificance || "").trim();

      const validTime = hazard.validTime || info.validTime;
      if (validTime !== undefined && validTime !== null && typeof validTime !== "object") {
        return { status: "malformed", alerts: [] };
      }

      const vt = validTime || {};
      const startTime = String(vt.startTime || vt.StartTime || "").trim();
      const endTime = String(vt.endTime || vt.EndTime || "").trim();

      if (endTime) {
        const endMs = parseWarningTimeMs(endTime);
        // Only filter out if endMs is valid AND in the past
        if (!isNaN(endMs) && endMs <= nowMs) {
          continue; // genuinely expired
        }
        // If endMs is NaN, do not hide! Alert stays active.
      }

      const issueTime = String(
        hazard.issueTime ||
        info.issueTime ||
        records.datasetInfo?.issueTime ||
        records.issueTime ||
        ""
      ).trim();

      const title = significance ? `${phenomena}${significance}` : phenomena;
      const dedupeKey = `${title}_${startTime}_${endTime}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      activeAlerts.push({
        phenomena,
        significance,
        title,
        startTime,
        endTime,
        issueTime
      });
    }
  }

  activeAlerts.sort((a, b) => {
    const pDiff = getAlertPriority(b) - getAlertPriority(a);
    if (pDiff !== 0) return pDiff;
    return a.title.localeCompare(b.title, "zh-TW");
  });

  return { status: "ok", alerts: activeAlerts };
}

async function fetchCwaWarnings(county, apiKey) {
  try {
    const countyParam = (county || "").replace(/台/g, "臺");
    const url = `https://opendata.cwa.gov.tw/api/v1/rest/datastore/W-C0033-001?Authorization=${encodeURIComponent(apiKey)}&locationName=${encodeURIComponent(countyParam)}`;
    const res = await fetch(url);
    if (!res.ok) {
      return { status: "error", alerts: [] };
    }
    const json = await res.json();
    return parseCwaWarningPayload(json, county);
  } catch (err) {
    console.warn("[Popup] fetchCwaWarnings failed:", err.message);
    return { status: "error", alerts: [] };
  }
}

function getMockWeatherAlerts(county) {
  // Deterministic mock alerts for demo mode, clearly labeled and includes Typhoon prominently
  return [
    {
      phenomena: "颱風",
      significance: "警報",
      title: "陸上颱風警報",
      issueTime: "2026-10-22 10:00",
      startTime: "2026-10-22 10:00",
      endTime: "2026-10-23 20:00"
    },
    {
      phenomena: "豪雨",
      significance: "特報",
      title: "豪雨特報",
      issueTime: "2026-10-22 11:30",
      startTime: "2026-10-22 11:30",
      endTime: "2026-10-23 18:00"
    }
  ];
}

function renderWarningBanner({ status, county, alerts, isDemo }) {
  if (!weatherWarningBanner) return;

  // Confirmed zero alerts: hide completely and restore generic summary if available
  if (status === "ok" && (!alerts || alerts.length === 0)) {
    isWarningActive = false;
    weatherWarningBanner.classList.add("hidden");
    if (todaySummaryBar && lastSummaryData) {
      todaySummaryBar.classList.remove("hidden");
    }
    return;
  }

  isWarningActive = true;
  weatherWarningBanner.classList.remove("hidden");
  if (todaySummaryBar) {
    todaySummaryBar.classList.add("hidden");
  }
  const isEn = activeUILang === "en";

  warningDemoTagEl.classList.add("hidden");
  warningCountyTagEl.textContent = "";
  warningMetaRowEl.classList.add("hidden");
  if (warningDetailsCollapseEl) {
    warningDetailsCollapseEl.open = false;
    warningDetailsCollapseEl.classList.add("hidden");
  }
  warningAdditionalListEl.innerHTML = "";

  warningOfficialLinkEl.href = isEn
    ? "https://www.cwa.gov.tw/V8/E/P/Warning/FIFOWS.html"
    : "https://www.cwa.gov.tw/V8/C/P/Warning/FIFOWS.html";
  warningOfficialLinkEl.textContent = t("warningOfficialLink");

  if (status === "no_key") {
    warningMainIconEl.textContent = "ℹ️";
    warningMainTitleEl.textContent = t("warningNoKey");
    return;
  }

  if (status === "error" || status === "malformed") {
    warningMainIconEl.textContent = "⚠️";
    warningMainTitleEl.textContent = t("warningUnavailable");
    if (county) {
      warningCountyTagEl.textContent = isEn
        ? (typeof getCountyNameEn === "function" ? getCountyNameEn(county) : county)
        : county;
    }
    return;
  }

  if (isDemo) {
    warningDemoTagEl.classList.remove("hidden");
    warningDemoTagEl.textContent = t("warningDemoTag");
  }

  const primaryAlert = alerts[0];
  warningMainIconEl.textContent = getAlertIcon(primaryAlert);

  const displayTitle = isEn
    ? (typeof translateWarningTitle === "function" ? translateWarningTitle(primaryAlert.title, "en") : primaryAlert.title)
    : primaryAlert.title;
  warningMainTitleEl.textContent = displayTitle;

  if (county) {
    warningCountyTagEl.textContent = isEn
      ? (typeof getCountyNameEn === "function" ? getCountyNameEn(county) : county)
      : county;
  }

  if (primaryAlert.issueTime) {
    warningMetaRowEl.classList.remove("hidden");
    warningIssueTimeEl.textContent = `${t("warningIssueTime")}${primaryAlert.issueTime}`;
  }

  if (alerts.length > 1) {
    const secCount = alerts.length - 1;
    warningDetailsSummaryEl.textContent = t("warningMoreDetails").replace("$COUNT$", secCount);
    warningDetailsCollapseEl.classList.remove("hidden");

    for (let i = 1; i < alerts.length; i++) {
      const secAlert = alerts[i];
      const itemEl = document.createElement("div");
      itemEl.className = "warning-sub-item";

      const titleSpan = document.createElement("span");
      titleSpan.className = "warning-sub-title";
      const secIcon = getAlertIcon(secAlert);
      const secTitle = isEn
        ? (typeof translateWarningTitle === "function" ? translateWarningTitle(secAlert.title, "en") : secAlert.title)
        : secAlert.title;
      titleSpan.textContent = `${secIcon} ${secTitle}`;
      itemEl.appendChild(titleSpan);

      if (secAlert.issueTime) {
        const timeSpan = document.createElement("span");
        timeSpan.className = "warning-sub-time";
        timeSpan.textContent = secAlert.issueTime;
        itemEl.appendChild(timeSpan);
      }

      warningAdditionalListEl.appendChild(itemEl);
    }
  }
}

let warningFetchSeq = 0;

function resetWarningBanner() {
  warningFetchSeq++;
  isWarningActive = false;
  if (!weatherWarningBanner) return;
  weatherWarningBanner.classList.add("hidden");
  warningMainTitleEl.textContent = "";
  warningCountyTagEl.textContent = "";
  warningIssueTimeEl.textContent = "";
  warningMetaRowEl.classList.add("hidden");
  if (warningDetailsCollapseEl) {
    warningDetailsCollapseEl.open = false;
    warningDetailsCollapseEl.classList.add("hidden");
  }
  warningAdditionalListEl.innerHTML = "";
  warningDemoTagEl.classList.add("hidden");
  if (todaySummaryBar && lastSummaryData) {
    todaySummaryBar.classList.remove("hidden");
  }
}

async function updateWeatherWarnings(county) {
  const thisSeq = ++warningFetchSeq;
  if (weatherWarningBanner) {
    weatherWarningBanner.classList.add("hidden");
    warningDemoTagEl.classList.add("hidden");
    warningMetaRowEl.classList.add("hidden");
    if (warningDetailsCollapseEl) {
      warningDetailsCollapseEl.open = false;
      warningDetailsCollapseEl.classList.add("hidden");
    }
    warningAdditionalListEl.innerHTML = "";
  }

  if (currentSettings.demoMode) {
    const mockAlerts = getMockWeatherAlerts(county);
    renderWarningBanner({
      status: "ok",
      county,
      alerts: mockAlerts,
      isDemo: true
    });
    return;
  }

  const apiKey = currentSettings.apiKey?.trim();
  if (!apiKey) {
    renderWarningBanner({
      status: "no_key",
      county,
      alerts: [],
      isDemo: false
    });
    return;
  }

  try {
    const result = await fetchCwaWarnings(county, apiKey);
    if (thisSeq !== warningFetchSeq) return;
    renderWarningBanner({
      status: result.status,
      county,
      alerts: result.alerts || [],
      isDemo: false
    });
  } catch (err) {
    if (thisSeq !== warningFetchSeq) return;
    renderWarningBanner({
      status: "error",
      county,
      alerts: [],
      isDemo: false
    });
  }
}

function getWeatherIconKey(wxText) {
  if (!wxText) return "cloudy";
  if (wxText.includes("晴") && !wxText.includes("雨") && !wxText.includes("雲")) return "sunny";
  if (wxText.includes("晴") && wxText.includes("雲")) return "cloudy";
  if (wxText.includes("多雲") && !wxText.includes("雨")) return "cloudy";
  if (wxText.includes("陰") && !wxText.includes("雨")) return "overcast";
  if (wxText.includes("雷")) return "thunderstorm";
  if (wxText.includes("雨") || wxText.includes("落水") || wxText.includes("暴")) return "rainy";
  if (wxText.includes("雪")) return "snowy";
  if (wxText.includes("風") || wxText.includes("霧") || wxText.includes("霾") || wxText.includes("颱") || wxText.includes("颶")) return "windy";
  // Also handle English wx strings (for display, icon key detection uses original Chinese)
  if (wxText === "Sunny") return "sunny";
  if (wxText === "Partly Cloudy" || wxText === "Cloudy") return "cloudy";
  if (wxText === "Overcast") return "overcast";
  if (wxText === "Thunderstorm") return "thunderstorm";
  if (wxText === "Rainy") return "rainy";
  if (wxText === "Snowy") return "snowy";
  if (wxText === "Windy") return "windy";
  return "cloudy";
}

const WEATHER_SVGS = {
  sunny: `
    <svg class="animated-icon sun" viewBox="0 0 100 100">
      <line x1="50" y1="8" x2="50" y2="18" stroke="var(--border-color)" stroke-width="4.5" stroke-linecap="round" />
      <line x1="50" y1="82" x2="50" y2="92" stroke="var(--border-color)" stroke-width="4.5" stroke-linecap="round" />
      <line x1="8" y1="50" x2="18" y2="50" stroke="var(--border-color)" stroke-width="4.5" stroke-linecap="round" />
      <line x1="82" y1="50" x2="92" y2="50" stroke="var(--border-color)" stroke-width="4.5" stroke-linecap="round" />
      <line x1="20" y1="20" x2="27" y2="27" stroke="var(--border-color)" stroke-width="4.5" stroke-linecap="round" />
      <line x1="73" y1="73" x2="80" y2="80" stroke="var(--border-color)" stroke-width="4.5" stroke-linecap="round" />
      <line x1="80" y1="20" x2="73" y2="27" stroke="var(--border-color)" stroke-width="4.5" stroke-linecap="round" />
      <line x1="27" y1="73" x2="20" y2="80" stroke="var(--border-color)" stroke-width="4.5" stroke-linecap="round" />
      <circle cx="50" cy="50" r="23" fill="var(--accent-secondary)" stroke="var(--border-color)" stroke-width="4" />
      <circle cx="42" cy="46" r="2.5" fill="var(--border-color)" />
      <circle cx="58" cy="46" r="2.5" fill="var(--border-color)" />
      <circle cx="35" cy="52" r="3.5" fill="#ffaab3" opacity="0.85" />
      <circle cx="65" cy="52" r="3.5" fill="#ffaab3" opacity="0.85" />
      <path d="M45 54 Q50 59 55 54" stroke="var(--border-color)" stroke-width="3" fill="none" stroke-linecap="round" />
    </svg>`,
  cloudy: `
    <svg class="animated-icon cloud-bounce" viewBox="0 0 100 100">
      <circle cx="64" cy="36" r="16" fill="var(--accent-secondary)" stroke="var(--border-color)" stroke-width="3.5" />
      <line x1="64" y1="12" x2="64" y2="16" stroke="var(--border-color)" stroke-width="3.5" stroke-linecap="round" />
      <line x1="81" y1="19" x2="78" y2="22" stroke="var(--border-color)" stroke-width="3.5" stroke-linecap="round" />
      <line x1="88" y1="36" x2="84" y2="36" stroke="var(--border-color)" stroke-width="3.5" stroke-linecap="round" />
      <path fill="#ffffff" stroke="var(--border-color)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"
        d="M 26 64 c -6 0 -11 -5 -11 -11 c 0 -5 3 -9 8 -10 c 1 -6 6 -10 12 -10 c 4 0 8 2 10 5 c 3 -6 9 -10 16 -10 c 9 0 16 7 16 16 c 0 1 0 2 0 3 c 4 1 7 5 7 10 c 0 6 -5 12 -11 12 Z" />
      <circle cx="40" cy="50" r="2.5" fill="var(--border-color)" />
      <circle cx="54" cy="50" r="2.5" fill="var(--border-color)" />
      <circle cx="34" cy="55" r="3" fill="#ffaab3" opacity="0.8" />
      <circle cx="60" cy="55" r="3" fill="#ffaab3" opacity="0.8" />
      <path d="M 43 56 Q 47 59 51 56" stroke="var(--border-color)" stroke-width="2.5" fill="none" stroke-linecap="round" />
    </svg>`,
  overcast: `
    <svg class="animated-icon cloud-bounce" viewBox="0 0 100 100">
      <path fill="var(--accent-blue)" stroke="var(--border-color)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"
        d="M 28 62 c -6 0 -11 -5 -11 -11 c 0 -5 3 -9 8 -10 c 1 -6 6 -10 12 -10 c 4 0 8 2 10 5 c 3 -6 9 -10 16 -10 c 9 0 16 7 16 16 c 0 1 0 2 0 3 c 4 1 7 5 7 10 c 0 6 -5 12 -11 12 Z" />
      <circle cx="42" cy="48" r="2.5" fill="var(--border-color)" />
      <circle cx="56" cy="48" r="2.5" fill="var(--border-color)" />
      <circle cx="36" cy="53" r="3.5" fill="#ffaab3" opacity="0.85" />
      <circle cx="62" cy="53" r="3.5" fill="#ffaab3" opacity="0.85" />
      <path d="M 45 54 Q 49 57 53 54" stroke="var(--border-color)" stroke-width="2.5" fill="none" stroke-linecap="round" />
    </svg>`,
  rainy: `
    <svg class="animated-icon rain-fall" viewBox="0 0 100 100">
      <path fill="#b3c5d7" stroke="var(--border-color)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"
        d="M 28 58 c -6 0 -11 -5 -11 -11 c 0 -5 3 -9 8 -10 c 1 -6 6 -10 12 -10 c 4 0 8 2 10 5 c 3 -6 9 -10 16 -10 c 9 0 16 7 16 16 c 0 1 0 2 0 3 c 4 1 7 5 7 10 c 0 6 -5 12 -11 12 Z" />
      <circle cx="42" cy="44" r="2.5" fill="var(--border-color)" />
      <circle cx="56" cy="44" r="2.5" fill="var(--border-color)" />
      <path d="M 46 49 Q 49 52 52 49" stroke="var(--border-color)" stroke-width="2.5" fill="none" stroke-linecap="round" />
      <g class="rain-drops">
        <path class="rain-drop" d="M28 66 v8" stroke="var(--accent-blue)" stroke-width="3" stroke-linecap="round" style="animation-delay: 0s" />
        <path class="rain-drop" d="M42 66 v8" stroke="var(--accent-blue)" stroke-width="3" stroke-linecap="round" style="animation-delay: 0.3s" />
        <path class="rain-drop" d="M56 66 v8" stroke="var(--accent-blue)" stroke-width="3" stroke-linecap="round" style="animation-delay: 0.6s" />
        <path class="rain-drop" d="M70 66 v8" stroke="var(--accent-blue)" stroke-width="3" stroke-linecap="round" style="animation-delay: 0.15s" />
      </g>
    </svg>`,
  thunderstorm: `
    <svg class="animated-icon rain-fall" viewBox="0 0 100 100">
      <path fill="#8e9bb0" stroke="var(--border-color)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"
        d="M 28 58 c -6 0 -11 -5 -11 -11 c 0 -5 3 -9 8 -10 c 1 -6 6 -10 12 -10 c 4 0 8 2 10 5 c 3 -6 9 -10 16 -10 c 9 0 16 7 16 16 c 0 1 0 2 0 3 c 4 1 7 5 7 10 c 0 6 -5 12 -11 12 Z" />
      <circle cx="41" cy="43" r="2.5" fill="var(--border-color)" />
      <circle cx="57" cy="43" r="2.5" fill="var(--border-color)" />
      <circle cx="49" cy="49" r="3.5" fill="var(--border-color)" />
      <polygon points="46,58 37,73 45,73 42,88 56,69 47,69" fill="var(--accent-secondary)" stroke="var(--border-color)" stroke-width="2" stroke-linejoin="round" />
      <g class="rain-drops">
        <path class="rain-drop" d="M25 66 v8" stroke="var(--accent-blue)" stroke-width="3" stroke-linecap="round" style="animation-delay: 0.1s" />
        <path class="rain-drop" d="M62 66 v8" stroke="var(--accent-blue)" stroke-width="3" stroke-linecap="round" style="animation-delay: 0.4s" />
        <path class="rain-drop" d="M72 66 v8" stroke="var(--accent-blue)" stroke-width="3" stroke-linecap="round" style="animation-delay: 0.7s" />
      </g>
    </svg>`,
  snowy: `
    <svg class="animated-icon cloud-bounce" viewBox="0 0 100 100">
      <path fill="#f4f8fb" stroke="var(--border-color)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"
        d="M 28 58 c -6 0 -11 -5 -11 -11 c 0 -5 3 -9 8 -10 c 1 -6 6 -10 12 -10 c 4 0 8 2 10 5 c 3 -6 9 -10 16 -10 c 9 0 16 7 16 16 c 0 1 0 2 0 3 c 4 1 7 5 7 10 c 0 6 -5 12 -11 12 Z" />
      <path d="M 39 43 Q 42 39 45 43" stroke="var(--border-color)" stroke-width="2.5" fill="none" stroke-linecap="round" />
      <path d="M 53 43 Q 56 39 59 43" stroke="var(--border-color)" stroke-width="2.5" fill="none" stroke-linecap="round" />
      <path d="M 46 48 Q 49 51 52 48" stroke="var(--border-color)" stroke-width="2" fill="none" stroke-linecap="round" />
      <circle cx="28" cy="70" r="3.5" fill="#ffffff" stroke="var(--border-color)" stroke-width="1.5" />
      <circle cx="48" cy="73" r="3.5" fill="#ffffff" stroke="var(--border-color)" stroke-width="1.5" />
      <circle cx="68" cy="69" r="3.5" fill="#ffffff" stroke="var(--border-color)" stroke-width="1.5" />
    </svg>`,
  windy: `
    <svg class="animated-icon cloud-bounce" viewBox="0 0 100 100">
      <path d="M15 36 Q38 24 60 36 T90 32" fill="none" stroke="var(--border-color)" stroke-width="4.5" stroke-linecap="round" />
      <path d="M28 48 Q50 60 72 48 T95 52" fill="none" stroke="var(--border-color)" stroke-width="4.5" stroke-linecap="round" />
      <path d="M10 62 Q32 50 54 62 T78 57" fill="none" stroke="var(--border-color)" stroke-width="4.5" stroke-linecap="round" />
      <path d="M85 27 A5 5 0 1 1 80 32" fill="none" stroke="var(--border-color)" stroke-width="4" stroke-linecap="round" />
      <path d="M90 47 A4 4 0 1 0 86 51" fill="none" stroke="var(--border-color)" stroke-width="4" stroke-linecap="round" />
    </svg>`
};

function getSVGIconHtml(wxText) {
  return WEATHER_SVGS[getWeatherIconKey(wxText)] || WEATHER_SVGS.cloudy;
}

// ── CWA API Parser ─────────────────────────────────────────────────────────────
// parseCWAForecastData, calculateApparentTemp, windDegreeToCardinal
// are defined in weather_utils.js (shared with background.js)
const parseCWAWeatherData = parseCWAForecastData;

// ── Dynamic Forecast Day Label ─────────────────────────────────────────────────
// Returns localized day label based on dayIndex (0=today, 1=tomorrow, 2+=day of week)
const DAY_OF_WEEK_KEYS = ["forecastSun","forecastMon","forecastTue","forecastWed","forecastThu","forecastFri","forecastSat"];

function getForecastDayLabel(dayIndex, dayOfWeek) {
  if (dayIndex === 0) return t("forecastToday");
  if (dayIndex === 1) return t("forecastTomorrow");
  return t(DAY_OF_WEEK_KEYS[dayOfWeek]);
}

// ── UI State Helpers ──────────────────────────────────────────────────────────
function showLoading(on) {
  loadingPanel.classList.toggle("hidden", !on);
  if (on) {
    resetWarningBanner();
    weatherContent.classList.add("hidden");
    errorPanel.classList.add("hidden");
  }
}

function showError(msg) {
  resetWarningBanner();
  loadingPanel.classList.add("hidden");
  weatherContent.classList.add("hidden");
  errorPanel.classList.remove("hidden");
  errorMessageEl.textContent = msg || t("errorReadFailed");
}

function showWeatherContent() {
  loadingPanel.classList.add("hidden");
  errorPanel.classList.add("hidden");
  weatherContent.classList.remove("hidden");
}

// ── Render Weather Data ────────────────────────────────────────────────────────
function renderWeather(weatherData, fromCache = false, cacheAge = "") {
  const { current, forecast } = weatherData;

  currentTempEl.textContent  = `${current.temp}°`;
  // Translate Wx text based on active language
  currentWxEl.textContent    = (typeof translateWx === "function")
    ? translateWx(current.wx, activeUILang)
    : current.wx;
  currentIconEl.innerHTML    = getSVGIconHtml(current.wx);
  apparentTempEl.textContent = `${current.apparentTemp}°C`;
  humidityEl.textContent     = `${current.humidity}%`;
  rainProbEl.textContent     = `${current.rainProb}%`;

  // ── Rain amount with heavy-rain alert logic ──────────────────────────────
  const rain = current.rainAmount;
  const HEAVY_RAIN_THRESHOLD = 30.0;

  function formatRainVal(v) {
    if (v === null || v === undefined) return "-- mm";
    if (v === "微量") return activeUILang === "en" ? "Trace" : "微量";
    return `${v} mm`;
  }

  if (rain && typeof rain === "object") {
    const past1hrNum = parseFloat(rain.past1hr);
    const isHeavy = !isNaN(past1hrNum) && past1hrNum >= HEAVY_RAIN_THRESHOLD;

    if (isHeavy) {
      rainLabelEl.textContent = t("labelHourlyRain");
      rainAmountEl.textContent = formatRainVal(rain.past1hr);
      rainItemEl.classList.add("heavy-rain-alert");
    } else {
      rainLabelEl.textContent = t("labelDailyRain");
      rainAmountEl.textContent = formatRainVal(rain.now);
      rainItemEl.classList.remove("heavy-rain-alert");
    }
  } else {
    rainLabelEl.textContent = t("labelDailyRain");
    rainAmountEl.textContent = "-- mm";
    rainItemEl.classList.remove("heavy-rain-alert");
  }
  // ─────────────────────────────────────────────────────────────────────────

  // Wind speed / gust display
  const windSpeed = current.windSpeed;
  const windGust = current.windGust;
  if (windSpeed && windSpeed !== "--") {
    const unit = t("labelWindScaleUnit");
    const gustPart = (windGust && windGust !== "--") ? ` / ${windGust}` : "";
    windScaleEl.textContent = `${windSpeed}${gustPart} ${unit}`;
  } else {
    windScaleEl.textContent = "--";
  }

  // Wind direction translated
  const translatedWindDir = (typeof translateWindDir === "function")
    ? translateWindDir(current.windDirection, activeUILang)
    : current.windDirection;
  windDirEl.textContent = translatedWindDir || "--";

  if (cacheAge) {
    cacheAgeBadge.textContent = cacheAge;
    cacheAgeContainer.classList.remove("hidden");
  } else {
    cacheAgeContainer.classList.add("hidden");
  }

  // 7-column forecast grid
  forecastListEl.innerHTML = "";
  forecast.forEach((day, idx) => {
    const col = document.createElement("div");
    const isTomorrow = day.dayIndex === 1;
    col.className = "forecast-col" + (idx === 0 ? " today" : "") + (isTomorrow ? " tomorrow" : "");
    const hasPop = day.rainProb !== undefined ? true : (day.maxPop !== null && day.maxPop !== undefined);
    const popVal = day.rainProb !== undefined ? day.rainProb : day.maxPop;
    const popNum = parseInt(popVal) || 0;
    const rainProbStr = hasPop ? `💧${popVal}%` : `💧--`;
    // PoP CSS class for color coding
    const popClass = !hasPop ? 'pop-none' : popNum >= 70 ? 'pop-high' : popNum >= 40 ? 'pop-medium' : popNum >= 20 ? 'pop-low' : 'pop-none';
    // Data source badge (CWA for first 3, OM for the rest)
    const sourceLabel = idx < 3 ? 'CWA' : 'OM';
    const sourceTip = idx < 3 ? '中央氣象署 (CWA)' : 'Open-Meteo';
    // Translate forecast Wx
    const dayWxDisplay = (typeof translateWx === "function")
      ? translateWx(day.wx, activeUILang)
      : day.wx;
    // Compute day label dynamically
    const dayLabel = getForecastDayLabel(day.dayIndex !== undefined ? day.dayIndex : idx, day.dayOfWeek !== undefined ? day.dayOfWeek : 0);
    col.innerHTML = `
      <span class="forecast-day-label">${dayLabel}</span>
      <span class="forecast-col-icon">${getSVGIconHtml(day.wx)}</span>
      <span class="forecast-temp-max">${day.maxT}°</span>
      <span class="forecast-temp-min">${day.minT}°</span>
      <span class="forecast-pop ${popClass}" title="${hasPop ? popVal + '% 降雨機率' : '無資料'}">${rainProbStr}</span>
      <span class="forecast-source-badge ${sourceLabel.toLowerCase()}" title="${sourceTip}">${sourceLabel}</span>
    `;
    forecastListEl.appendChild(col);
  });

  showWeatherContent();

  // Tell background to update the toolbar icon
  if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
    chrome.runtime.sendMessage({ type: "UPDATE_ICON", temp: current.temp, wx: current.wx });
  }

  // Fetch air quality data alongside weather, then generate summary
  const loc = savedLocations[activeLocationIdx];

  // 12-hour rain trend: recompute the window from the (cached) hourly array so it
  // always recentres on the current time; demo mode uses a synthetic window.
  if (currentSettings.demoMode) {
    renderRainTrend(getMockRainWindow(loc.county, loc.township, current));
  } else {
    renderRainTrend(buildRainTrendWindow(weatherData.hourlyRain));
  }

  // Demo mode: render mock AQI + summary inline
  if (currentSettings.demoMode) {
    const mock = getMockAqiData(loc.county, loc.township);
    renderAirQuality(mock.aqi, mock.pm25, mock.stationName);
    renderTodaySummary({ temp: current.temp, rainProb: current.rainProb, rainAmount: current.rainAmount }, mock.aqi);
  } else {
    // Non-demo: initial summary, then fetchAirQuality updates it
    renderTodaySummary({ temp: current.temp, rainProb: current.rainProb, rainAmount: current.rainAmount }, "--");
    if (loc) fetchAirQuality(loc.county, loc.township);
  }

  // Independently trigger official weather warning check
  if (loc) {
    updateWeatherWarnings(loc.county);
  }
}

// ── Air Quality (AQI & PM2.5) ─────────────────────────────────────────────────
function getAqiLevel(aqi) {
  const val = parseInt(aqi);
  if (isNaN(val)) return { className: "aqi-level-unknown", label: "--" };
  if (val <= 50)  return { className: "aqi-level-good",           label: t("aqiGood") };
  if (val <= 100) return { className: "aqi-level-moderate",       label: t("aqiModerate") };
  if (val <= 150) return { className: "aqi-level-sensitive",      label: t("aqiSensitive") };
  if (val <= 200) return { className: "aqi-level-unhealthy",      label: t("aqiUnhealthy") };
  if (val <= 300) return { className: "aqi-level-very-unhealthy", label: t("aqiVeryUnhealthy") };
  return { className: "aqi-level-hazardous", label: t("aqiHazardous") };
}

function renderAirQuality(aqi, pm25, stationName) {
  aqiNoKeyHint.classList.add("hidden");

  aqiValueEl.textContent = aqi || "--";
  pm25ValueEl.innerHTML = pm25 ? `${pm25} <small>μg/m³</small>` : `-- <small>μg/m³</small>`;
  aqiStationNameEl.textContent = stationName ? `📍 ${stationName}` : "";

  const level = getAqiLevel(aqi);
  aqiStatusBadge.className = "aqi-status-badge " + level.className;
  aqiStatusBadge.textContent = level.label;
}

function findBestStation(records, county, township) {
  const townBase = township.replace(/[區鄉鎮市村]$/g, "");
  const countyRecords = records.filter(r => (r.county || r.County) === county);
  if (countyRecords.length === 0) return null;

  const getName = r => r.sitename || r.SiteName || "";
  const exactMatch = countyRecords.find(r => getName(r) === townBase);
  if (exactMatch) return exactMatch;

  const partialMatch = countyRecords.find(r =>
    getName(r).includes(townBase) || townBase.includes(getName(r))
  );
  if (partialMatch) return partialMatch;

  return countyRecords[0];
}

function getMockAqiData(county, township) {
  const rand = getSeedRandom(county + township + "aqi");
  let baseAqi = 35;
  if (["高雄市","屏東縣","雲林縣","嘉義縣","嘉義市","臺南市"].includes(county)) baseAqi = 55;
  else if (["花蓮縣","臺東縣","宜蘭縣"].includes(county)) baseAqi = 25;
  else if (["澎湖縣","金門縣","連江縣"].includes(county)) baseAqi = 40;

  const aqi = Math.round(baseAqi + (rand() * 30 - 10));
  const pm25 = Math.round(aqi * 0.35 + rand() * 5);
  const townBase = township.replace(/[區鄉鎮市村]$/g, "");
  const simSuffix = t("aqiStationSimSuffix");
  return { aqi: String(Math.max(0, aqi)), pm25: String(Math.max(0, pm25)), stationName: `${townBase}${simSuffix}` };
}

async function fetchAirQuality(county, township) {
  // Demo mode is handled inline in renderWeather()
  if (currentSettings.demoMode) return;

  const moenvKey = currentSettings.moenvApiKey?.trim();
  if (!moenvKey) {
    aqiNoKeyHint.classList.remove("hidden");
    return;
  }

  aqiNoKeyHint.classList.add("hidden");

  try {
    const url = `https://data.moenv.gov.tw/api/v2/aqx_p_432?format=json&api_key=${moenvKey}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`MOENV API error: ${res.status}`);

    const json = await res.json();
    const records = Array.isArray(json) ? json : (json.records || []);
    if (records.length === 0) throw new Error("MOENV API returned no records");

    const station = findBestStation(records, county, township);
    if (!station) {
      renderAirQuality("--", "--", t("aqiStationNotFound"));
      return;
    }

    const stationName = station.sitename || station.SiteName || "--";
    const aqiVal = station.aqi || station.AQI || "--";
    const pm25Val = station["pm2.5"] || station["PM2.5"] || "--";
    const stationSuffix = t("aqiStationSuffix");
    renderAirQuality(aqiVal, pm25Val, `${stationName}${stationSuffix}`);

    // Update today summary now we have real AQI
    const tempStr = currentTempEl.textContent.replace('°','');
    const rainPStr = rainProbEl.textContent.replace('%','');
    const past1hrTxt = rainAmountEl.textContent.replace(' mm','');
    const currentSnap = { temp: tempStr, rainProb: rainPStr, rainAmount: { past1hr: past1hrTxt, now: '0' } };
    renderTodaySummary(currentSnap, aqiVal);
  } catch (err) {
    console.warn("AQI fetch error:", err.message);
    renderAirQuality("--", "--", t("aqiFetchFailed"));
  }
}

// ── Favorites Bar ─────────────────────────────────────────────────────────────
function renderFavoritesBar() {
  favoritesBar.innerHTML = "";
  savedLocations.forEach((loc, i) => {
    const chip = document.createElement("button");
    chip.className = "fav-chip" + (i === activeLocationIdx ? " active" : "") + (loc.isPrimary ? " primary" : "");
    chip.title = formatLocationDisplay(loc.county, loc.township, activeUILang);

    const starTitle   = loc.isPrimary ? t("favStarPrimaryTitle") : t("favStarTitle");
    const removeTitle = t("favRemoveTitle");
    const chipLabel   = formatChipLabel(loc.county, loc.township, activeUILang);
    const starHtml = loc.isPrimary 
      ? `<span class="fav-star primary" title="${starTitle}">⭐</span>` 
      : `<span class="fav-star" title="${starTitle}">☆</span>`;
    chip.innerHTML = `${starHtml}<span class="fav-label">${chipLabel}</span><span class="fav-remove" data-idx="${i}" title="${removeTitle}">✕</span>`;

    chip.addEventListener("click", (e) => {
      if (e.target.classList.contains("fav-remove") || e.target.classList.contains("fav-star")) return;
      switchToLocation(i);
    });

    chip.querySelector(".fav-star").addEventListener("click", (e) => {
      e.stopPropagation();
      if (!loc.isPrimary) {
        setPrimaryLocation(i);
      }
    });

    chip.querySelector(".fav-remove").addEventListener("click", (e) => {
      e.stopPropagation();
      removeLocation(i);
    });

    favoritesBar.appendChild(chip);
  });
}

function switchToLocation(idx) {
  resetWarningBanner();
  activeLocationIdx = idx;
  renderFavoritesBar();
  fetchWeather();
}

function setPrimaryLocation(idx) {
  savedLocations.forEach((loc, i) => {
    loc.isPrimary = (i === idx);
  });
  activeLocationIdx = idx;
  saveFavorites(() => {
    renderFavoritesBar();
    fetchWeather();
    if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: "RESET_ALARM" });
    }
  });
}

function removeLocation(idx) {
  savedLocations.splice(idx, 1);
  const wasPrimary = !savedLocations.find(l => l.isPrimary);
  if (savedLocations.length > 0 && wasPrimary) {
    savedLocations[0].isPrimary = true;
  }
  if (activeLocationIdx >= savedLocations.length) activeLocationIdx = 0;
  saveFavorites(() => {
    renderFavoritesBar();
    if (savedLocations.length > 0) {
      fetchWeather();
      if (wasPrimary && typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
        chrome.runtime.sendMessage({ type: "RESET_ALARM" });
      }
    } else {
      showError(t("errorNoLocation"));
    }
  });
}

function addLocation(county, township) {
  if (savedLocations.length >= MAX_FAVORITES) {
    alert(t("favMaxAlert"));
    return;
  }
  const exists = savedLocations.findIndex(l => l.county === county && l.township === township);
  if (exists !== -1) {
    switchToLocation(exists);
    return;
  }
  const newLoc = { county, township, isPrimary: savedLocations.length === 0 };
  savedLocations.push(newLoc);
  activeLocationIdx = savedLocations.length - 1;
  saveFavorites(() => {
    renderFavoritesBar();
    fetchWeather();
    if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: "RESET_ALARM" });
    }
  });
}

function saveFavorites(cb) {
  storage.set({ [LOCATIONS_KEY]: savedLocations }, cb);
}

// Update location label above weather card
function updateLocationLabel() {
  if (savedLocations.length === 0) { locationDisplay.textContent = "--"; return; }
  const loc = savedLocations[activeLocationIdx];
  if (loc) locationDisplay.textContent = formatLocationDisplay(loc.county, loc.township, activeUILang);
}

// ── Search Panel ──────────────────────────────────────────────────────────────
let searchDebounceTimer = null;

function closeSearchPanel() {
  locationSearchInput.value = "";
  searchResults.classList.add("hidden");
}

function performSearch(query) {
  const q = query.trim();
  if (q.length === 0) { searchResults.classList.add("hidden"); return; }

  // Use unified bilingual search from i18n_data.js
  const results = (typeof searchGeoData === "function")
    ? searchGeoData(q)
    : (() => {
        // Fallback: Chinese-only search
        const r = [];
        CITY_COUNTY_DATA.forEach(city => {
          const countyMatch = city.cityName.includes(q);
          city.townships.forEach(town => {
            if (countyMatch || town.includes(q)) {
              r.push({ county: city.cityName, township: town });
            }
          });
        });
        return r;
      })();

  if (results.length === 0) {
    const noResultMsg = activeUILang === "en"
      ? `No results found for "${q}"`
      : `找不到「${q}」的相關地點`;
    searchResults.innerHTML = `<div class="search-no-result">${noResultMsg}</div>`;
  } else {
    searchResults.innerHTML = "";
    results.slice(0, 8).forEach(r => {
      const item = document.createElement("div");
      item.className = "search-result-item";
      const alreadySaved = savedLocations.some(l => l.county === r.county && l.township === r.township);
      const countyDisplay   = activeUILang === "en" ? (typeof getCountyNameEn === "function" ? getCountyNameEn(r.county) : r.county) : r.county;
      const townshipDisplay = activeUILang === "en" ? (typeof getTownshipNameEn === "function" ? getTownshipNameEn(r.county, r.township) : r.township) : r.township;
      item.innerHTML = `
        <span class="result-county">${countyDisplay}</span>
        <span class="result-township">${townshipDisplay}</span>
        ${alreadySaved ? `<span class="result-saved">${t("favSaved")}</span>` : ''}
      `;
      item.addEventListener("click", () => {
        addLocation(r.county, r.township);
        closeSearchPanel();
      });
      searchResults.appendChild(item);
    });
  }
  searchResults.classList.remove("hidden");
}

// ── Open-Meteo PoP Supplement ────────────────────────────────────────────────
// fetchRainAmount, fetchRealTimeObservation, fetchOpenMeteoPoP, calculateApparentTemp,
// windDegreeToCardinal are all defined in weather_utils.js.
// Popup prefers routing the Open-Meteo fetch through background.js (more reliable for
// CORS/CSP/Host permissions in MV3), falling back to the shared direct fetch.
async function fetchOpenMeteoPoPViaBackground(lat, lon) {
  if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
    try {
      const response = await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage({ type: "FETCH_OPEN_METEO_POP", lat, lon }, (res) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
          } else {
            resolve(res);
          }
        });
      });
      if (response && response.ok) return response.data;
      console.warn("[Popup] Background fetchOpenMeteoPoP returned error:", response?.error);
    } catch (err) {
      console.warn("[Popup] Background message FETCH_OPEN_METEO_POP failed, falling back to local fetch:", err.message);
    }
  }
  return fetchOpenMeteoPoP(lat, lon);
}

// Same background-first strategy for the hourly rain array (MV3 host-permission safety).
async function fetchOpenMeteoHourlyRainViaBackground(lat, lon) {
  if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
    try {
      const response = await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage({ type: "FETCH_OPEN_METEO_HOURLY_RAIN", lat, lon }, (res) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
          } else {
            resolve(res);
          }
        });
      });
      if (response && response.ok) return response.data;
      console.warn("[Popup] Background fetchOpenMeteoHourlyRain returned error:", response?.error);
    } catch (err) {
      console.warn("[Popup] Background FETCH_OPEN_METEO_HOURLY_RAIN failed, falling back to local fetch:", err.message);
    }
  }
  return fetchOpenMeteoHourlyRain(lat, lon);
}

async function supplementMissingPoPInPopup(forecast, county, township) {
  const coords = TOWNSHIP_COORDS[`${county}_${township}`];
  return supplementMissingPoP(forecast, county, township, coords, fetchOpenMeteoPoPViaBackground);
}

// ── Fetch Weather (cache-first) ───────────────────────────────────────────────
async function fetchWeather(force = false) {
  if (savedLocations.length === 0) { showError(t("errorNoLocation")); return; }

  const loc = savedLocations[activeLocationIdx];
  if (!loc) return;

  updateLocationLabel();
  showLoading(true);

  // Demo mode: use mock data
  if (currentSettings.demoMode) {
    demoModeBanner.classList.remove("hidden");
    setTimeout(() => {
      try { renderWeather(getMockWeatherData(loc.county, loc.township), false, t("cacheJustUpdated")); }
      catch (e) { showError(t("errorFetchFailed")); }
    }, 350);
    return;
  }

  demoModeBanner.classList.add("hidden");

  if (!currentSettings.apiKey?.trim()) {
    showError(t("errorApiKey"));
    return;
  }

  // Try cache first. Skip pre-windSpeed/windGust caches so upgraded users
  // refetch instead of seeing a stale "--" for the new wind speed / gust field.
  if (!force) {
    const cacheEntry = await readFromCache(loc.county, loc.township);
    if (cacheEntry && isCacheValid(cacheEntry) && cacheEntry.data?.current?.windSpeed !== undefined) {
      const age = getCacheAge(cacheEntry);
      renderWeather(cacheEntry.data, true, age);
      return;
    }
  }

  // Cache miss / expired: fetch from API
  try {
    const cityInfo = CITY_COUNTY_DATA.find(c => c.cityName === loc.county);
    if (!cityInfo) throw new Error(`不支援該縣市：${loc.county}`);

    const url = `https://opendata.cwa.gov.tw/api/v1/rest/datastore/${cityInfo.datasetId}?Authorization=${currentSettings.apiKey}&locationName=${encodeURIComponent(loc.township)}`;
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 401) throw new Error(t("errorInvalidApiKey"));
      throw new Error(`${activeUILang === "en" ? "Connection error, status:" : "連線錯誤，狀態碼:"} ${res.status}`);
    }

    const json = await res.json();
    if (json.success !== "true" || !json.records) throw new Error(t("errorApiFailed"));

    const parsedData = parseCWAWeatherData(json, loc.township);
    const coords = TOWNSHIP_COORDS[`${loc.county}_${loc.township}`];
    const [_, rainAmount, realTimeObs, hourlyRain] = await Promise.all([
      supplementMissingPoPInPopup(parsedData.forecast, loc.county, loc.township),
      fetchRainAmount(loc.county, loc.township, currentSettings.apiKey, coords),
      fetchRealTimeObservation(loc.county, loc.township, currentSettings.apiKey, coords),
      coords ? fetchOpenMeteoHourlyRainViaBackground(coords.lat, coords.lon) : Promise.resolve(null)
    ]);
    if (realTimeObs) {
      if (realTimeObs.temp !== null) parsedData.current.temp = realTimeObs.temp;
      if (realTimeObs.humidity !== null) parsedData.current.humidity = realTimeObs.humidity;
      if (realTimeObs.windSpeed !== null) parsedData.current.windSpeed = String(realTimeObs.windSpeed);
      if (realTimeObs.windGust !== null) parsedData.current.windGust = String(realTimeObs.windGust);
      if (realTimeObs.windDirection !== null) parsedData.current.windDirection = realTimeObs.windDirection;
      if (realTimeObs.wx !== null) parsedData.current.wx = realTimeObs.wx;
      if (realTimeObs.temp !== null && realTimeObs.humidity !== null && realTimeObs.windSpeed !== null) {
        const at = calculateApparentTemp(realTimeObs.temp, realTimeObs.humidity, realTimeObs.windSpeed);
        if (at !== null) parsedData.current.apparentTemp = String(at);
      }
    }
    parsedData.current.rainAmount = rainAmount;
    parsedData.hourlyRain = hourlyRain;
    await writeToCache(loc.county, loc.township, parsedData);
    renderWeather(parsedData, false, t("cacheJustUpdated"));
  } catch (err) {
    console.error("CWA API Error:", err);
    const cacheEntry = await readFromCache(loc.county, loc.township);
    if (cacheEntry?.data) {
      const age = getCacheAge(cacheEntry);
      renderWeather(cacheEntry.data, true, `⚠ ${activeUILang === "en" ? "Cache" : "快取"}(${age})`);
    } else {
      showError(err.message || t("errorFetchFailed"));
    }
  }
}

// ── Settings ──────────────────────────────────────────────────────────────────
function applyTheme(themeClass) {
  document.body.className = themeClass;
  themeBtnLight.classList.toggle("active", themeClass === "cute-light-theme");
  themeBtnDark.classList.toggle("active", themeClass === "cute-dark-theme");
}

function saveSettings() {
  const key        = apiKeyInput.value.trim();
  const moenvKey   = moenvApiKeyInput.value.trim();
  const demo       = demoModeSwitch.checked;
  const ttl        = parseInt(cacheTtlSelect.value) || 60;
  const newLang    = langSelect.value;

  const langChanged = newLang !== currentSettings.lang;

  currentSettings.apiKey           = key;
  currentSettings.moenvApiKey      = moenvKey;
  currentSettings.demoMode         = demo;
  currentSettings.cacheTtlMinutes  = ttl;
  currentSettings.lang             = newLang;

  storage.set({ [SETTINGS_KEY]: currentSettings }, () => {
    // If language changed, re-resolve and re-apply UI
    if (langChanged) {
      activeUILang = resolveUILang(currentSettings);
      applyI18nDOM();
    }

    const origText = settingsSaveBtn.textContent;
    settingsSaveBtn.textContent = t("settingsSaved");
    settingsSaveBtn.style.backgroundColor = "var(--accent-secondary)";
    setTimeout(() => {
      settingsSaveBtn.textContent = t("settingsSave");
      settingsSaveBtn.style.backgroundColor = "";
      settingsOverlay.classList.add("hidden");
      if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
        chrome.runtime.sendMessage({ type: "RESET_ALARM" });
      }
      // Re-render with new language
      renderFavoritesBar();
      updateLocationLabel();
      fetchWeather();
    }, 800);
  });
}

// ── Event Bindings ────────────────────────────────────────────────────────────
function bindEvents() {
  // Search panel
  locationSearchInput.addEventListener("input", () => {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => performSearch(locationSearchInput.value), 150);
  });

  // Refresh button
  refreshBtn.addEventListener("click", async () => {
    if (refreshBtn.classList.contains("spinning")) return;
    refreshBtn.classList.add("spinning");
    try {
      await fetchWeather(true);
    } catch (e) {
      console.error(e);
    } finally {
      setTimeout(() => {
        refreshBtn.classList.remove("spinning");
      }, 500);
    }
  });

  // Settings open
  settingsToggleBtn.addEventListener("click", () => {
    apiKeyInput.value  = currentSettings.apiKey;
    moenvApiKeyInput.value = currentSettings.moenvApiKey || "";
    demoModeSwitch.checked = currentSettings.demoMode;
    cacheTtlSelect.value = String(currentSettings.cacheTtlMinutes || 60);
    langSelect.value = currentSettings.lang || "auto";
    settingsOverlay.classList.remove("hidden");
  });
  settingsCloseBtn.addEventListener("click", () => settingsOverlay.classList.add("hidden"));
  settingsOverlay.addEventListener("click", e => { if (e.target === settingsOverlay) settingsOverlay.classList.add("hidden"); });
  settingsSaveBtn.addEventListener("click", saveSettings);

  // API key visibility
  toggleKeyVisibility.addEventListener("click", () => {
    const isPass = apiKeyInput.type === "password";
    apiKeyInput.type = isPass ? "text" : "password";
    toggleKeyVisibility.textContent = isPass ? t("apiKeyHide") : t("apiKeyShow");
  });

  // MOENV API key visibility
  toggleMoenvKeyVis.addEventListener("click", () => {
    const isPass = moenvApiKeyInput.type === "password";
    moenvApiKeyInput.type = isPass ? "text" : "password";
    toggleMoenvKeyVis.textContent = isPass ? t("apiKeyHide") : t("apiKeyShow");
  });

  // ── API Key Test Buttons ────────────────────────────────────────
  async function testApiKey(type, inputEl, resultEl, btn) {
    const key = inputEl.value.trim();
    if (!key) { resultEl.className='key-test-result error'; resultEl.textContent = t('testKeyEmpty'); return; }
    btn.disabled = true;
    resultEl.className = 'key-test-result testing';
    resultEl.textContent = t('testKeyTesting');
    try {
      let url;
      if (type === 'cwa') {
        // Minimal test: fetch one row of any weather forecast
        url = `https://opendata.cwa.gov.tw/api/v1/rest/datastore/F-C0032-001?Authorization=${key}&limit=1`;
      } else {
        url = `https://data.moenv.gov.tw/api/v2/aqx_p_432?format=json&api_key=${key}&limit=1`;
      }
      const res = await fetch(url);
      if (res.status === 401 || res.status === 403) throw new Error('401');
      const json = await res.json();
      const ok = type === 'cwa'
        ? json.success === 'true' || json.success === true
        : Array.isArray(json) || Array.isArray(json.records) || json.records?.length > 0;
      if (ok) {
        resultEl.className = 'key-test-result success';
        resultEl.textContent = t('testKeyOk');
      } else {
        throw new Error('invalid');
      }
    } catch (err) {
      resultEl.className = 'key-test-result error';
      const msg = err.message === '401' ? `${t('testKeyFail')}：授權碼錯誤` :
                  err.message === 'invalid' ? `${t('testKeyFail')}：回傳格式異常` :
                  `${t('testKeyFail')}：${err.message.slice(0,30)}`;
      resultEl.textContent = msg;
    } finally {
      btn.disabled = false;
    }
  }

  if (testCwaKeyBtn) {
    testCwaKeyBtn.addEventListener('click', () => testApiKey('cwa', apiKeyInput, cwaKeyTestResult, testCwaKeyBtn));
  }
  if (testMoenvKeyBtn) {
    testMoenvKeyBtn.addEventListener('click', () => testApiKey('moenv', moenvApiKeyInput, moenvKeyTestResult, testMoenvKeyBtn));
  }

  // AQI no-key hint: open settings
  aqiNoKeyHint.addEventListener("click", () => {
    apiKeyInput.value  = currentSettings.apiKey;
    moenvApiKeyInput.value = currentSettings.moenvApiKey || "";
    demoModeSwitch.checked = currentSettings.demoMode;
    cacheTtlSelect.value = String(currentSettings.cacheTtlMinutes || 60);
    langSelect.value = currentSettings.lang || "auto";
    settingsOverlay.classList.remove("hidden");
  });

  // Theme
  themeBtnLight.addEventListener("click", () => {
    currentSettings.theme = "cute-light-theme";
    applyTheme("cute-light-theme");
    storage.set({ [SETTINGS_KEY]: currentSettings });
  });
  themeBtnDark.addEventListener("click", () => {
    currentSettings.theme = "cute-dark-theme";
    applyTheme("cute-dark-theme");
    storage.set({ [SETTINGS_KEY]: currentSettings });
  });

  // Error retry
  errorRetryBtn.addEventListener("click", fetchWeather);
}

// ── Initialization ────────────────────────────────────────────────────────────
function init() {
  bindEvents();

  storage.get(
    { [SETTINGS_KEY]: DEFAULT_SETTINGS, [LOCATIONS_KEY]: DEFAULT_LOCATIONS },
    result => {
      currentSettings = { ...DEFAULT_SETTINGS, ...(result[SETTINGS_KEY] || {}) };
      savedLocations  = result[LOCATIONS_KEY]?.length ? result[LOCATIONS_KEY] : [...DEFAULT_LOCATIONS];

      const primaryIdx = savedLocations.findIndex(l => l.isPrimary);
      activeLocationIdx = primaryIdx !== -1 ? primaryIdx : 0;

      // Resolve language first, then apply i18n to DOM
      activeUILang = resolveUILang(currentSettings);
      applyI18nDOM();

      // 設定設定頁面左下角版本號
      const settingsVersion = document.getElementById("settings-version");
      if (settingsVersion) {
        let version = "2.3.8"; // 預設的 fallback 版本號
        if (typeof chrome !== "undefined" && chrome.runtime?.getManifest) {
          try {
            const manifest = chrome.runtime.getManifest();
            if (manifest && manifest.version) {
              version = manifest.version;
            }
          } catch (e) {
            console.warn("無法取得 manifest 版本號:", e);
          }
        }
        settingsVersion.textContent = `v${version}`;
      }

      applyTheme(currentSettings.theme || "cute-light-theme");
      renderFavoritesBar();
      fetchWeather();
    }
  );
}

document.addEventListener("DOMContentLoaded", init);
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    parseCwaWarningPayload,
    getAlertPriority,
    getAlertIcon,
    getMockWeatherAlerts,
    generateTodaySummary,
    renderWarningBanner,
    resetWarningBanner,
    updateWeatherWarnings,
    currentSettings
  };
}
