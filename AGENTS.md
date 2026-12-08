# AGENTS.md

旅行行程 App：Expo（React Native）單一程式碼，輸出 iOS、Android 與 Web。行程內容是資料，畫面是通用的渲染器。

## 先查版本，不要憑記憶

這個專案的 Expo SDK、React Native、expo-router、MapLibre 都比多數模型的訓練資料新，API 已改名或搬家。動到這些套件前，先讀 `package.json` 的版本，再讀 `node_modules/<套件>` 裡的型別定義或 <https://docs.expo.dev/llms.txt> 指到的對應版本文件。新增依賴一律用 `npx expo install <套件>`。

## 完成的定義

`npm run check`（lint、型別、測試）通過，且改到畫面時實際開過受影響的平台。改到路由或 `src/app/+html.tsx` 時另外跑 `npm run export:web`——型別檢查抓不到預先渲染失敗。

## 協作流程

依 GitHub Flow：從 `main` 開分支、Conventional Commits、開 PR、CI 通過後 Squash merge。分支命名、commit 格式與註解規範都在 [CONTRIBUTING.md](CONTRIBUTING.md)，commit 或寫註解前先讀。不直接 commit 到 `main`。

## 架構

- `src/app/`：只放路由檔，每個檔案只轉出一個 feature 的畫面。
- `src/features/<功能>/`：畫面、該功能專用的元件與邏輯。跨功能共用的才放 `src/components/`。
- `src/data/trips/<旅行代號>/`：行程 JSON，是內容的唯一來源。
- `src/types/`：`trip.ts` 定義行程資料形狀，`content.ts` 定義富文字 AST。
- `src/theme/tokens.ts`：顏色、間距、字級。元件不寫死色碼。

狀態規則寫成不依賴 React 的純函式（例如 `checklist-state.ts`、`geo.ts`、`currency.ts`），測試放在同資料夾的 `*.test.ts`。

## 行程內容

- 改行程只改 JSON，不改元件。金額由每日 `budget` 計算，不在別處手寫總額。
- JSON 匯入時以 `as unknown as` 轉型，編譯期不會檢查。`src/data/trips/trip-content.test.ts` 才是實際的結構檢查；新增欄位或區塊類型時同步更新型別、渲染器與這份測試。
- 文案（備註、指南、表格）用 `Block` / `Inline` AST 表達，由 `RichBlocks` / `RichText` 渲染。需要新樣式時新增 variant，不在資料裡塞版面。
- 新增旅行：建立 `src/data/trips/<代號>/`，在 `src/data/trips/index.ts` 登錄。路由與靜態頁會自動產生。
- 地圖座標必須查證，不從店名推測。

## 容易踩到的地方

- **地圖有兩份實作：** `TripMap.tsx`（原生，MapLibre Native）與 `TripMap.web.tsx`（MapLibre GL JS），共用 `TripMap.types.ts` 的介面與 `geo.ts`。改行為要兩邊一起改。
- **原生地圖需要 development build**（`npm run ios` / `npm run android`），Expo Go 無法執行。`ios/`、`android/` 由 prebuild 產生，不手動編輯、不進版控。
- **Web 用 MapLibre GL JS 5。** 6 版改為純 ESM 加獨立 worker 檔，尚未驗證能通過 Metro 打包，升級前先實測匯出。
- **Web 部署在子路徑** `/travel-itineraries`（`app.json` 的 `experiments.baseUrl`）。連結一律用 expo-router 的 `Link` / `router`，不手寫絕對路徑。
- **`src/app/+html.tsx` 必須渲染 `useServerDocumentContext()` 給的 `headNodes` 與 `bodyNodes`**，否則匯出的頁面沒有樣式也不會載入 JavaScript。
- **清單儲存格式不可破壞：** 儲存鍵 `<代號>-prepare-checklist-v1` 與 payload 形狀沿用舊版網站，使用者瀏覽器裡已有資料。
- **macOS 檔名不分大小寫**，同資料夾不要有只差大小寫的檔名（例如 `Money.tsx` 與 `money.ts`）。
- Jest 已關閉 watchman（`package.json`），因為它在部分環境會卡住不回應。
