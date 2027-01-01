<h1 align="center">動物之聲 · AnimalVoice</h1>

<p align="center">點一下貓咪，聽牠拖長尾音撒嬌。換成白文鳥，把兩聲短啾排進節拍，再讓狗狗接下一拍。AnimalVoice 用 C++ 合成 24 類動物的 1,200 組叫聲，可以直接在瀏覽器試聽、調音、編曲和匯出 WAV。</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="license MIT"></a>
  <img src="https://img.shields.io/badge/platform-Web%20%7C%20Windows%20%7C%20macOS%20%7C%20Linux-lightgrey" alt="platform Web | Windows | macOS | Linux">
  <img src="https://img.shields.io/badge/C%2B%2B-17-00599C" alt="C++ 17">
  <img src="https://img.shields.io/badge/WebAssembly-WASI%20SDK%2025-654FF0" alt="WebAssembly WASI SDK 25">
  <a href="README.md"><img src="https://img.shields.io/badge/lang-English-green" alt="English"></a>
</p>

<p align="center"><img src="docs/images/hero.webp" alt="羊毛氈風格的貓、狗、白文鳥、獅子和青蛙在彩色聲波、頻譜條與音符間一起唱歌" width="100%"></p>

**[開啟動物音效板](https://jaylooloomi.github.io/animal-voice/)** · [開啟合成器](https://jaylooloomi.github.io/animal-voice/synth.html) · [聽獅子第 50 組](https://jaylooloomi.github.io/animal-voice/#wild=lion50) · [下載原始碼 ZIP](https://github.com/jaylooloomi/animal-voice/archive/refs/heads/main.zip)

和寵物一起聽時，先調低音量，一次只播一段，讓牠能自由離開。如果牠躲避或顯得不安，請立即停止。這些合成叫聲的語意和溝通效果尚未經過驗證。

| 音庫 · 點圖試聽 | 創作 · 調音與編曲 | 遊戲 · 聽聲辨認 |
| :---: | :---: | :---: |
| [![貓咪的叫聲卡片和波形](docs/screenshots/library.png)](https://jaylooloomi.github.io/animal-voice/) | [![合成器、動物鋼琴與樂團](docs/screenshots/create.png)](https://jaylooloomi.github.io/animal-voice/#hub-create) | [![每日挑戰、聲音翻牌和節奏挑戰](docs/screenshots/games.png)](https://jaylooloomi.github.io/animal-voice/#hub-games) |

## 從一聲短啾開始

1. [開啟白文鳥第 37 組](https://jaylooloomi.github.io/animal-voice/synth.html?animal=java&preset=37)，按播放聽原本的聲音。分享連結打開後不會自動播放。
2. 用 A 保留原聲，切到 B 選同一組，調整音高和時長。來回切換 A、B，聽尾音的差別。
3. 想讓兩種聲音一起響，勾選混音並調整比例。下載 WAV 保留結果，或複製分享連結，讓對方接著調音。

回到音庫，每種動物先列出 10 種叫聲。點「全部版本」可以聽同一種叫聲的 5 個版本。知道編號時，按右上角放大鏡搜尋 `dog50`，按一次 Enter 找到卡片，再按一次播放。

## 換個玩法

| 想做什麼 | 從這裡開始 |
| --- | --- |
| 認識動物 | 在[聲音圖鑑](https://jaylooloomi.github.io/animal-voice/#guide)聽同一種動物的不同叫聲，再到[森林遊樂場](https://jaylooloomi.github.io/animal-voice/#park)搭配棲地和天氣。 |
| 排一段節奏 | 在[動物樂團](https://jaylooloomi.github.io/animal-voice/#band)點動物試聽，點格子安排出聲的拍子。用[多軌編曲](https://jaylooloomi.github.io/animal-voice/#timeline)調整各軌音量和左右聲道。 |
| 聽聲音猜動物 | 先玩[猜猜我是誰](https://jaylooloomi.github.io/animal-voice/#quiz)，再試試每天五題的[每日挑戰](https://jaylooloomi.github.io/animal-voice/#daily)。 |
| 做自己的音板 | 點卡片右上角的 ♡，到[我的](https://jaylooloomi.github.io/animal-voice/#hub-mine)依序播放收藏。收藏兩段以上可以設定間隔或逆序播放。 |

介面支援 12 種語言。到「我的」切換語言、夜間模式或減少動畫。第一次連線開啟並完成快取後，首頁和合成器可以離線使用。

## 聲音怎麼來的

主音庫與[野外音庫](https://jaylooloomi.github.io/animal-voice/#wild)各有 12 類動物、600 組預設。兩套 C++ 引擎編譯成 WebAssembly，在瀏覽器裡產生聲音。正式版播放時不讀取動物錄音或錄音切片。

- **主音庫**支援合成器、個人音板與多軌編曲。想比較自己的錄音，可以在[聲音實驗室](https://jaylooloomi.github.io/animal-voice/#lab)載入本機音檔做 A/B 盲聽。檔案只在目前頁面解碼。
- **野外音庫**使用[獨立引擎](src/wild.cpp)，可以切換版本、查看頻譜和下載 WAV。
- [主音庫測量](reports/spectral.json)和[野外音庫測量](reports/wild-spectral.json)記錄了頻譜和音量變化。庫內相似度用來找出接近的聲音，無法判定人耳聽起來有多逼真。

## 本機執行

下載原始碼並解壓縮，在專案根目錄執行以下指令。儲存庫已包含網頁版需要的檔案，使用 Python 3 即可啟動。

```sh
python3 -m http.server 8071 --bind 127.0.0.1
```

開啟[本機音庫](http://127.0.0.1:8071/)或[本機合成器](http://127.0.0.1:8071/synth.html)。

## 建置與驗證

使用 Make 和支援 C++17 的編譯器建置命令列合成器。以下範例輸出一段貓叫。

```sh
make synth
./synth feline03 --match --breath .17 --seed 42
```

使用 Node.js 18 以上驗證兩套音庫。第一項比對主音庫的 600 組 WAV，第二項檢查野外音庫的 600 組預設是否重複、無聲或削波。

```sh
node tests/test_expansion.js
node tests/test_wild.js
```

重建網頁版需要 WASI SDK 25。完整指令、瀏覽器測試和歷史音源的適用範圍見[開發與驗證紀錄](docs/PROJECT-NOTES.md)。

[合成器手冊](docs/SYNTH.md) · [聲音來源與授權](CREDITS) · [回報問題](https://github.com/jaylooloomi/animal-voice/issues)

舊版錄音與分析模型僅供重現歷史實驗，已排除於預設建置。商用前請分別確認程式、圖片與聲音的授權。

## 授權

[MIT](LICENSE)：可自由使用、修改、商用，只要附上作者與來源連結即可。

MIT 只適用本專案自己寫的程式碼。第三方錄音、模型與其他素材照原授權保留，見 [CREDITS](CREDITS) 與各來源旁的說明；其中部分（例如 CC BY-NC 片段）不允許商用。
