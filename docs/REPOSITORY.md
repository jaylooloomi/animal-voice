# AnimalVoice 專案結構

## 從哪裡開始

| 要做的事 | 檔案與目錄 |
| --- | --- |
| 修改音庫與分頁 | [index.html](../index.html)、[web/landing.js](../web/landing.js)、[web/landing.css](../web/landing.css) |
| 修改合成器 | [web/synth.template.html](../web/synth.template.html) 與 [src/](../src/)。用 [tools/build_web.py](../tools/build_web.py) 重新產生網頁檔。 |
| 調整圖片與樣式 | [assets/](../assets/) 放圖集與圖示，[web/](../web/) 放介面程式與樣式。 |
| 重跑檢查 | [tests/](../tests/) 放測試，[tools/](../tools/) 放建置和分析程式，[reports/](../reports/) 放測量結果。 |
| 查閱實驗與授權 | [開發紀錄](PROJECT-NOTES.md)、[CREDITS](../CREDITS)、[LICENSE](../LICENSE) |

## 根目錄與舊版檔案

- `index.html`、`synth.html` 是公開入口。分享連結會指定動物、編號、語系或分頁。移動前須保留原網址。
- `sw.js`、`manifest.webmanifest` 管理離線快取與安裝範圍。`pets.js` 是首頁直接引用的建置產物。調整路徑時要同步檢查快取清單與建置腳本。
- `Makefile`、`CMakeLists.txt` 是原生建置入口。`_config.yml` 控制 GitHub Pages 發布範圍。
- 下表的舊版檔案和 `sounds/` 已從 Pages 排除。移動時要同步修改 [_config.yml](../_config.yml)，避免舊資料重新發布。

| 舊版檔案 | 目前用途與相依項目 |
| --- | --- |
| `legacy/models/voices.txt`、`legacy/models/detail.txt` | 舊版模型。CMake、命令列、壓力測試和分析工具會讀寫這兩個路徑。 |
| `legacy/data/catalog.txt`、`legacy/data/catalog.js` | `make render` 產生的音庫索引。分析和驗證工具仍會讀取文字索引。 |
| `legacy/data/levels.js`、`legacy/data/waveforms.js` | 由 `tools/profile_calls.py` 和 `tools/waveforms.py` 產生。 |
| `reports/review.html` | 獨立的早期介面體驗報告。 |

## 分支與發布

[發布流程](../.github/workflows/voices.yml) 在 main 驗證通過後更新 gh-pages。
[清理流程](../.github/workflows/cleanup.yml) 只刪除已合併至 main 的同庫 PR 來源分支。若來源分支有新提交，或另有開啟中的 PR 以它為目標，流程會保留它。main 與 gh-pages 永遠排除在自動清理之外。
