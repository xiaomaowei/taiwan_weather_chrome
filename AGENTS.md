# taiwan_weather_chrome Agent 指南

本專案通用工程規範與委派原則繼承自 `C:\Users\020183\.codex\AGENTS.md`。本文件記錄本專案之特定差異、架構規範與邊界約束。

## Project Scope & Architecture
- **專案架構**：本專案為 Chrome Extension Manifest V3 架構，使用原生 HTML、CSS 與 ES6 JavaScript 開發；整合 CWA、MOENV 與 Open-Meteo APIs 提供即時氣象與預報資訊。
- **模組職責劃分**：
  - `manifest.json`：定義擴充功能設定、權限（permissions）、Popup 進入點與 Background Service Worker。
  - `popup.html` / `popup.css` / `popup.js`：Popup 介面結構、簡約科技風樣式與 DOM 操作邏輯。
  - `background.js`：Service Worker，負責背景快取（caching）、鬧鐘排程（alarms）與工具列圖示更新（toolbar-icon updates）。
  - `weather_utils.js`：純氣象與資料處理共用輔助函式（browser-context-neutral weather helpers）；純共享邏輯，嚴禁存取 `chrome.*` API 或 DOM。
  - `city_county_data.js`：臺灣縣市與鄉鎮區地理對應資料。
  - `i18n_data.js` 與 `_locales/{zh_TW,en}/messages.json`：多國語系（繁體中文 / 英文）字串與翻譯對應。
  - `icons/`：擴充功能各尺寸圖示。

## Coding Style & UI Conventions
- **程式碼風格**：遵循既有風格，採用 2 個空格縮排（two-space indentation）、分號（semicolons）、雙引號字串（double-quoted strings）。變數與函式使用 `camelCase`，常數與 Storage 鍵值使用 `UPPER_SNAKE_CASE`（例如 `CACHE_KEY`）。
- **職責分離**：DOM 操作邏輯保留於 `popup.js`；Chrome API 與背景處理集中於 `background.js`；純計算共享邏輯置於 `weather_utils.js`。
- **UI 風格與佈局**：採用簡約科技風（支援 Light / Dark 主題切換）與 Popup 窄畫面佈局，所有元件需嚴格考量寬度與空間限制。
- **雙語支援**：支援繁體中文（`zh_TW`）與英文（`en`）。新增或修改 UI 可見文字時，必須同步更新 `_locales/`、`i18n_data.js` 與 `README.md` / `README.en.md`。

## Runtime Protection & Security
- **API 金鑰管理**：CWA 與 MOENV API Keys 必須由使用者於 Extension 設定頁面手動輸入，並存放於 Chrome storage（`chrome.storage.local`）。
- **機密資料保護**：嚴禁將任何 API Keys、使用者個人設定、快照回應（captured API responses）或本機瀏覽資料（Local Browser Data）硬編碼或寫入原始碼、輸出檔、文件或 Commit。
- **權限變更審查**：任何對 `host_permissions`、擴充功能權限（permissions）或外部 API 端點的變更均屬安全敏感項目，必須在 Pull Request 中詳述必要性。

## Build, Test & Validation
- **開發環境**：未配置 package manager、編譯器、linter 或大型自動化測試套件。直接透過 Chrome 載入開發：
  ```text
  chrome://extensions/ → 開啟「開發人員模式」→ 點選「載入未封裝項目」→ 選擇本專案目錄
  ```
- **重新載入與除錯**：程式碼修改後，於擴充功能管理頁點選 **重新載入**（Reload），開啟 Popup 並透過 Popup DevTools 或 Service Worker Inspector 檢視錯誤。請勿提交產生的 `dist/` 檔案。
- **靜態語法檢查**：
  - 執行 `node --check` 驗證所有 JS 檔案語法。
  - 解析驗證 `manifest.json` 與 `_locales/` 下所有 JSON 確保格式正確。
- **擴充功能手動驗收**：
  - 變更驗證：受影響的 Popup 互動、強制重新整理（forced refresh）、關閉再重開 Popup 後設定持久化、檢查 Browser Console 與 Service Worker 錯誤。
  - 模式與主題：檢查中英雙語切換、Light / Dark 主題切換。使用 Demo 模式進行可預測的 UI 檢查；個人 CWA 與 MOENV 金鑰僅能透過 Chrome storage 測試。
  - 容錯與降級：針對 API 或快取變更，驗證網路斷線處理、過期快取容錯（stale-cache fallback），以及無 Key、Demo 模式與實際 API 可用時的降級行為。

## Source of Truth & Synchronization
- **版本一致性**：更新版本時，必須同步更新 `manifest.json`（`version`）、`README.md` / `README.en.md` 與 `CHANGELOG.md` / `CHANGELOG.en.md`。
- 僅在準備發布新版本（release-ready change）時才更新 Manifest 版本號與 Changelog。

## Commit & Pull Request Guidelines
- **Commit 規範**：遵照 Conventional Commits 前綴（`feat:`, `fix:`, `refactor:`, `docs:`, `chore:` 等）。Subject 需精確扼要、採祈使句；允許並常見中文描述；每個 Commit 應保持單一變更範疇（scoped to one change）。
- **Pull Request 規範**：PR 說明需詳述行為變更、列出手動驗證檢查項目、關聯 issue，若涉及視覺或排版調整須附上 Popup 截圖。

## Delivery & Release
- **發布限制**：僅在推送 `v*` tag 時由 `.github/workflows/release.yml` 自動打包建立 GitHub Release。禁止未經授權自行建立 tag、push tag 或發布 release。
- **產物控管**：Release ZIP 內容嚴格遵循 Workflow Allowlist，不得包含任何 API Keys、測試資料或無關檔案。
