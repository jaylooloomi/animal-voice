# 動物之聲 · Voice of All Things

用 C++17 合成動物叫聲。首頁新增 **18 段真實錄音**，另外保留 7 類、每類 50 組的聲音庫。先調低音量，再從音庫選擇動物，或在合成器調音、比較 A/B 版本及匯出 48 kHz、24 位元 WAV。

### 直接聽原聲

[狗狗](https://jaylooloomi.github.io/voice-of-all-things/?animal=dog#library) · [水豚](https://jaylooloomi.github.io/voice-of-all-things/?animal=capy#library) · [天竺鼠](https://jaylooloomi.github.io/voice-of-all-things/?animal=guinea#library)

三類預設開啟真實錄音，每類 6 段。切換「顆粒合成」可試聽取自實錄的可調音型。匯出與散布請遵守[原始授權](docs/FIELD.md)。請勿對動物反覆播放警戒或不安聲。[錄音清單與授權](sounds/field/README.md)

| 動物 | 合成器代號 | 音型舉例 |
|---|---|---|
| 貓咪 | feline | 短喵、呼嚕 |
| 狗狗 | dog | 雙吠、低吼、長嚎 |
| 白文鳥 | java | 雙啾、跳音、短轉音 |
| 水豚（卡比巴拉） | capy | 輕哨、低咕、短吠 |
| 虎皮與玄鳳鸚鵡 | parrot | 01–25 虎皮碎語等，26–50 玄鳳長哨等 |
| 天竺鼠 | guinea | 長咻、低咕嚕、顫叫 |
| 鳥鳴 | avian | 哨音、碎鳴 |

首頁保留 100 段貓與鳥的錄音重建，另有 250 組由瀏覽器即時合成。網頁合成器包含 150 組實錄顆粒合成與 200 組振盪器合成，每類 10 種音型各 5 個變體。物種名稱表示設計目標，尚未通過物種辨識或自然度盲測。

**[線上試聽](https://jaylooloomi.github.io/voice-of-all-things/)**　·　[線上合成器](https://jaylooloomi.github.io/voice-of-all-things/synth.html)　·　[實測報告](https://jaylooloomi.github.io/voice-of-all-things/review.html)

**[下載完整專案 ZIP](https://github.com/jaylooloomi/voice-of-all-things/archive/refs/heads/main.zip)**　·　[下載單檔合成器](https://github.com/jaylooloomi/voice-of-all-things/raw/refs/heads/main/synth.html)　·　[下載使用體驗報告](https://github.com/jaylooloomi/voice-of-all-things/raw/refs/heads/main/review.html)

## 新舊版試聽

[狗狗合成器](https://jaylooloomi.github.io/voice-of-all-things/synth.html?animal=dog) · [水豚合成器](https://jaylooloomi.github.io/voice-of-all-things/synth.html?animal=capy) · [天竺鼠合成器](https://jaylooloomi.github.io/voice-of-all-things/synth.html?animal=guinea)

在[首頁比較區](https://jaylooloomi.github.io/voice-of-all-things/#compare)可切換舊版 `9d36b87` 與新版。兩版共用相同控制參數與種子。狗狗、水豚、天竺鼠已更換引擎，部分編號改用其他叫聲，其餘四類維持原設定。詳見[實錄來源、授權與評估](docs/FIELD.md)及[逐組比較](reports/grains.csv)。未進行人工盲測。

## 目錄

| 路徑 | 內容 |
|---|---|
| `src/` | C++17 引擎、命令列、WASM 入口和 JUCE |
| `web/` | 首頁樣式與行為、網頁模板、舊版比較引擎 |
| `tools/` | 建置、建模、匯出、聲學分析與盲測工具 |
| `tests/` | 原生、瀏覽器與外掛測試 |
| `docs/`、`reports/` | 使用手冊、測試方法、音源索引與逐組數據 |
| `assets/`、`sounds/` | 圖片及預先重建的試聽 WAV |

根目錄保留網站入口、產生的瀏覽器資料、原生模型和建置設定。從根目錄執行所有指令。

### 鳥鳴音庫

50 段原音全數保留，可搜尋中文鳥名。依 [片段索引](catalog.txt) 對照 [原錄音標題](CREDITS)，以下標籤描述來源，個別片段未經鳥類專家鑑定。

| 編號 | 來源標示 |
|---|---|
| 10、14 | 歌鶇 Song thrush |
| 26、29、43 | 灰白喉林鶯 Sylvia communis |
| 17、24、28、41 | 混鳴錄音含鷦鷯 Wren |
| 19、25 | 混鳴錄音含黑頂林鶯 Blackcap |
| 其餘 39 段 | 鳥種待確認 |

合成器的 avian01–50 是通用鳥鳴音型，與首頁同編號的來源無物種對應關係。

![動物之聲首頁，包含貓叫與鳥鳴試聽、合成器入口和音庫波形](assets/landing.jpg)

## 第一次使用

開啟線上首頁，先調低裝置音量，再按「聽貓叫」或「聽鳥鳴」。網頁不會自動播放。首頁與音庫共用音量設定，若裝置禁止網頁調音，請用實體音量鍵。若在 App 內聽不到，請在 Safari 或 Chrome 開啟，或展開「聽不到聲音？」直接播放 WAV。

離線使用時，下載 ZIP 並完整解壓，雙擊 **`index.html`**。直接在 GitHub 點開 HTML 檔會看到原始碼，請先將檔案存到本機。

| 想做什麼 | 開啟哪個檔案 | 可以試試 |
|---|---|---|
| 聽一段叫聲 | `index.html` | 按「聽貓叫」或「聽鳥鳴」。往下可依編號及時長篩選，再按一次同張卡片或 Esc 停止。 |
| 設計音色 | `synth.html` | 選「拱形喵聲」變體 3，切到 B，把音高設為 0.88、時長設為 1.28，再與 A 比較。 |
| 查看操作實測 | `review.html` | 查看 3 位 AI 代理的桌面、觸控模擬與音庫操作紀錄，放大 9 張截圖，試聽 2 段原始匯出。 |

合成器與實測報告都可單檔離線開啟。首頁需要保留根目錄腳本、`web/`、`assets/` 和 `sounds/`。如果瀏覽器限制本機播放，可在專案根目錄執行下列指令，再開啟 [本機首頁](http://127.0.0.1:8000/)。

~~~sh
python3 -m http.server 8000 --bind 127.0.0.1
~~~

> **請先調低裝置音量。** 若有貓在場，請保持距離，讓牠自由離開。若牠躲避、壓耳或焦躁就停止。請勿用來引誘野鳥。叫聲編號代表不同片段或設定，尚未驗證動物語意或溝通效果。

## 選擇合成方式

| | Animal Studio · 錄音重建 | Animal Synth · 混合合成器 |
|---|---|---|
| 聲音來源 | 分析 ESC-50 錄音，再由振盪器重建 | 30 種實錄音型與 40 種手寫音型，每種 5 個變體 |
| 瀏覽器 | 首頁音庫，100 段預先合成的 WAV | C++ 編譯為 WebAssembly，350 組可調預設 |
| 識別碼 | `cat01`–`cat50`、`bird01`–`bird50` | `feline01`–`feline50`、`avian01`–`avian50` 及上表其餘五類各 01–50 |
| 適合用途 | 按波形、時長與主要頻率挑選片段 | 調整音高、時長、音色、氣息、微動和種子 |
| 操作文件 | [Studio 手冊](docs/STUDIO.md) | [Synth 音型索引與手冊](docs/SYNTH.md) |

兩版都提供 C++ 命令列工具，另可透過 JUCE 建置四聲部 MIDI 桌面樂器和 VST3。**目前為開發預覽版**。Linux 已完成編譯與 VST3 宿主測試，Windows、macOS 原生驗收及 AU 驗證仍待完成。網頁報告記錄的是版本 `4909e3d`，新版首頁已加入零結果提示和清除時長限制的按鈕。

## 用 C++ 批次匯出

只需支援 C++17 的編譯器與標準函式庫。請從專案根目錄執行範例，輸出至 `exports/`，保留網站內建音檔。

~~~sh
# Animal Studio，音高降至 0.92 倍，時長不變
g++ -O3 -std=c++17 src/main.cpp -o voice
./voice list
./voice cat01 0.92 --match --out exports

# Animal Synth，產生五個有細微音高變化的鳥鳴版本
g++ -O3 -std=c++17 -DPROCEDURAL_ONLY src/main.cpp -o synth
./synth avian23 --variation 0.3 --seed 18 --copies 5 --rate 48000 --bits 24 --out exports
~~~

音高倍率範圍為 0.65 到 1.5，預設為 1。輸出會覆寫同名檔案。省略 `--out` 時，Studio 會寫入 `sounds/`，Synth 會寫入 `exports/`。若更動首頁音檔，執行 `python3 tools/waveforms.py` 更新波形。音量校正與時長仍以原模型為準。

## 聲音如何重建

設計靈感來自 [Firing Order](https://github.com/Meenic/firing-order)。Studio 的 `tools/analyze.py` 根據音量包絡切段，以頻譜能量集中度、強度及時長排序，每個來源檔最多取四段。每 220 個取樣點分析一個 1024 點 Hann 窗，保留最多 18 個頻譜峰的頻率、振幅和相位。

`src/engine.h` 追蹤相鄰幀的峰值，以連續相位振盪器、線性滑音與平滑相位修正合成波形。Studio 預設從 `voices.txt` 載入，氣息效果另讀 `detail.txt`，執行時不需要原始錄音。背景聲可能殘留，快速顫音和大幅移調可能產生失真。Synth 則從 `src/procedural.h` 建立分音。

## 驗證與重建

[自動測試及發布驗收](docs/VALIDATION.md) · [匿名聽測流程](docs/STUDIO.md#盲測操作) · [產品路線圖](docs/ROADMAP.md)

Studio 錄音重建音庫有 100 段不同的 44.1 kHz、單聲道、16 位元 PCM。卡片波形是各段獨立正規化的振幅概覽，不能直接比較音量。`catalog.txt` 記錄編號、時長、強音區主頻中位數、來源檔和起始幀。主頻不一定是基頻。

以下為 Studio 預設輸出與建模來源對齊後的餘弦相似度。分析範圍為貓叫約 215–9240 Hz、鳥鳴約 1292–9240 Hz。

| 類別 | 頻譜中位數 | 頻譜最低 | 包絡中位數 |
|---|---:|---:|---:|
| 貓叫 | 0.9963 | 0.9851 | 0.9993 |
| 鳥鳴 | 0.9700 | 0.9447 | 0.9962 |

這些數字只衡量同一來源的重建結果，無法代表人耳自然度、混合合成器品質或動物反應。

<details>
<summary>從 ESC-50 重新產生模型、音檔和波形</summary>

需要 Python 3、NumPy、SciPy、GNU Make、awk、C++17 及 [ESC-50](https://github.com/karolpiczak/ESC-50) 的 audio 目錄。執行前請備份手動修改的音檔及 `reports/review.csv`，重建會覆寫它們。

~~~sh
python3 tools/verify.py
python3 tools/analyze.py /path/to/ESC-50/audio
make render
python3 tools/profile_calls.py /path/to/ESC-50/audio
python3 tools/verify.py /path/to/ESC-50/audio
~~~

</details>

## 來源與授權

K. J. Piczak, *ESC: Dataset for Environmental Sound Classification*, ACM Multimedia 2015. [資料集與原始署名](https://github.com/karolpiczak/ESC-50/blob/master/LICENSE)。Studio 的 ESC-50 衍生模型與音檔依 [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/) 提供，限非商業使用。轉載請保留 [原作者及個別授權](CREDITS)。署名表沿用舊版 .ogg 名稱，對應 WAV 檔名去掉最後的類別編號。

Animal Synth 無需 ESC-50 資料。商用及散布前仍須核實程式碼、JUCE 和工具鏈的授權條件。
