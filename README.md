# Travel Itineraries

把旅行整理成隨身行程的 App。以 [Expo](https://expo.dev)（React Native）撰寫，同一份程式碼輸出 **iOS、Android 與 Web**。

Web 版：<https://jamingli.github.io/travel-itineraries/>

## 功能

每趟旅行有五個分頁：

| 分頁 | 內容 |
| --- | --- |
| 總覽 | 航班、每日摘要、參考指南 |
| 每日行程 | 逐段時間軸（交通、停留、用餐）、營業時間、當日地點與預算 |
| 地圖 | 互動街道圖，依日期顯示景點與造訪順序，可開啟 Google Maps 導航 |
| 費用 | 交通／餐飲／門票總覽與每日明細，日圓與台幣並列 |
| 準備 | 可勾選、編輯、新增、搜尋的出發清單，支援備份匯出與匯入 |

目前收錄：**大阪・京都 2026**（8 天 7 夜，111 段時間軸）。

## 開始使用

需要 Node.js 24（見 `.nvmrc`）。iOS 需要 Xcode 與 CocoaPods，Android 需要 Android Studio。

```sh
npm install
npm run web        # 瀏覽器
npm run ios        # iOS 模擬器（會先建置原生專案）
npm run android    # Android 模擬器
```

原生地圖使用 MapLibre Native，不包含在 Expo Go 內，所以 iOS／Android 必須以上面的指令建置 development build。第一次建置需要數分鐘。

## 常用指令

| 指令 | 用途 |
| --- | --- |
| `npm run check` | lint、型別檢查與測試，送 PR 前執行 |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Jest 單元測試與行程資料檢查 |
| `npm run export:web` | 匯出靜態網站到 `dist/` |

## 專案結構

```
src/
  app/                  路由（expo-router）：旅行列表與 [tripId] 底下的五個分頁
  features/             各功能的畫面與邏輯
    overview/ itinerary/ map/ budget/ checklist/ guides/ trip/
  components/           跨功能共用元件（ui/、rich-content/）
  data/trips/           行程內容（JSON），每趟旅行一個資料夾
  types/                行程資料與富文字的型別
  theme/                顏色、間距、字級
  lib/                  平台工具（開啟連結、對話框）
assets/                 App 圖示與啟動畫面
.github/                CI、部署與 PR 範本
```

行程內容與畫面分離：`src/data/trips/` 的 JSON 是內容的唯一來源，元件只負責渲染。

## 編輯行程

- 每日行程在 `src/data/trips/<代號>/days/day-NN.json`，旅行層級的文案與指南在 `trip.json`，地圖座標在 `map.json`，準備清單在 `checklist.json`。
- 欄位定義見 `src/types/trip.ts`；備註與指南使用的富文字格式見 `src/types/content.ts`。
- 改完執行 `npm test`：測試會檢查時間格式、時間順序、每日預算加總是否等於旅行總額、連結與座標。
- 清單預設內容更新時，已儲存的清單只會更新「仍等於舊預設值」的欄位；使用者的勾選、編輯與自訂事項都會保留。

### 新增一趟旅行

1. 建立 `src/data/trips/<代號>/`，比照 `osaka-2026/` 放入 JSON 與 `index.ts`。
2. 在 `src/data/trips/index.ts` 的 `trips` 陣列登錄。

路由、分頁與 Web 靜態頁面會自動產生。

## 地圖

- 底圖為 [OpenFreeMap](https://openfreemap.org)／[OpenStreetMap](https://www.openstreetmap.org/copyright) 向量圖磚，需要網路。
- Web 使用 MapLibre GL JS，原生使用 MapLibre Native；兩者共用 `src/features/map/map-style.json` 深色樣式。
- 地圖上的虛線只表示景點造訪順序；實際道路或鐵路導航請開啟 Google Maps 連結。

## 部署

合併到 `main` 後，GitHub Actions 會匯出 Web 版並發布到 GitHub Pages（`.github/workflows/deploy.yml`）。

Repo 設定需為 **Settings → Pages → Source：GitHub Actions**。網站位於子路徑 `/travel-itineraries`，由 `app.json` 的 `experiments.baseUrl` 指定；更換 repo 名稱或改用自訂網域時要一併調整。

iOS／Android 目前以本機建置為主，尚未設定 EAS 或商店上架。`app.json` 內的 bundle identifier（`com.jamingli.travelitineraries`）與 App 圖示仍是初始值，上架前請更換。

## 協作

採用 GitHub Flow：從 `main` 開分支、送 Pull Request、CI 通過後合併。分支命名、commit 訊息與註解規範見 [CONTRIBUTING.md](CONTRIBUTING.md)；AI 代理的工作指引見 [AGENTS.md](AGENTS.md)。

## 授權與資料來源

地圖資料 © OpenStreetMap contributors，底圖由 OpenFreeMap 提供。MapLibre 以 BSD-3-Clause 授權，條款隨套件附於 `node_modules/`。

行程中的營業時間、票價與交通資訊為規劃時的整理，請以官方公告與實際訂單為準。
