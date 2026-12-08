# 協作規範

本專案採用 [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow)：`main` 永遠可部署，所有變更都經由短命分支與 Pull Request 進入 `main`。

## 流程

1. **從最新的 `main` 開分支。** 不直接 commit 到 `main`。
2. **小步 commit**，每個 commit 只做一件事，訊息依下方格式。
3. **推上遠端並開 PR**，填寫 PR 範本。尚未完成可先開 Draft PR。
4. **CI 通過後才合併。** CI 會跑 lint、型別檢查、測試與 Web 匯出。
5. **以 Squash merge 合併**，合併後刪除分支。合併到 `main` 會自動部署 Web 版。

一個 PR 只處理一個主題。行程內容更新與程式改動分開送，方便回溯。

## 分支命名

`<類型>/<簡短描述>`，全小寫、以連字號分隔。

| 類型 | 用途 | 範例 |
| --- | --- | --- |
| `feat` | 新功能或新畫面 | `feat/offline-map` |
| `fix` | 修正錯誤 | `fix/checklist-import` |
| `content` | 行程資料更新 | `content/osaka-day3-dinner` |
| `docs` | 文件 | `docs/readme-setup` |
| `chore` | 工具、依賴、CI | `chore/upgrade-expo-59` |
| `refactor` | 不改變行為的重構 | `refactor/map-geo-helpers` |

## Commit 訊息

採用 [Conventional Commits](https://www.conventionalcommits.org/)：

```
<類型>(<範圍>): <祈使句摘要，50 字元內，不加句號>

<內文：說明「為什麼」，必要時再寫「做了什麼」。每行 72 字元內。>
```

- 類型與分支相同：`feat`、`fix`、`content`、`docs`、`chore`、`refactor`，另有 `test`、`style`。
- 範圍可省略；有的話用功能資料夾名稱，例如 `itinerary`、`map`、`checklist`、`budget`，或旅行代號 `osaka-2026`。
- 摘要寫這個 commit 套用後會發生什麼，例如 `fix(checklist): keep ticks when a backup is merged`。
- 破壞相容的變更在類型後加 `!`，並在內文以 `BREAKING CHANGE:` 說明。

## 程式碼註解

註解寫「為什麼」，不寫「做了什麼」——後者由命名與型別表達。

- **語言：** 程式碼與註解一律英文；畫面文字與文件使用繁體中文。
- **匯出的函式、元件、型別**用 `/** ... */` 寫一句用途；參數有單位、格式或不明顯的限制時才補充（例如座標順序、時間格式）。
- **檔案開頭**只在檔案有不明顯的角色時加說明，例如平台專屬檔（`*.web.tsx`）或刻意保持純函式的模組。
- **行內註解**留給看程式碼看不出來的事：必須保留的相容行為、平台差異、繞過的問題。
- **不寫**複述程式碼的註解、被註解掉的程式碼、沒有 issue 連結的 `TODO`。
- 改程式時同步更新旁邊的註解；過時的註解比沒有註解更糟。

## Pull Request

- 標題比照 commit 摘要格式，因為 Squash merge 後它會成為 `main` 上的 commit 訊息。
- 描述說明目的與驗證方式；畫面改動附截圖。
- 送出前在本機跑 `npm run check`。
