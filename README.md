# 動物之聲 · Voice of All Things

[自動測試與發布驗收](VALIDATION.md)

**新增純程序合成器** · [離線網頁](synth.html) · [100 組預設、編譯及使用說明](SYNTH.md)

Animal Synth 使用手寫音型與 C++ 振盪器，不讀取 ESC-50。下載後開啟 synth.html 即可調音、A/B 試聽及匯出 WAV。以下 Animal Studio 為原有的錄音重建版本。

**Animal Studio 0.4 開發預覽版** · [安裝、調音與外掛手冊](STUDIO.md) · [測試結果與產品路線圖](ROADMAP.md)

支援四聲部 MIDI、獨立音高和時長、氣息、固定種子、批次 24 位元匯出。下方是最簡試聽方式。

C++17 加法合成器，附 50 段貓叫、50 段鳥鳴和繁體中文試聽頁。每段取自不同的錄音時間區間，同一錄音可有多段。這些編號不代表不同物種、個體或語意。

## 試聽

[下載 ZIP](https://github.com/jaylooloomi/voice-of-all-things/archive/refs/heads/main.zip)，解壓後保留目錄結構，開啟 index.html。若瀏覽器限制本機檔案，在專案目錄執行以下指令，再開啟 [本機試聽頁](http://127.0.0.1:8000/)。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

先用耳機自己聽。若有貓在場，請把裝置音量調低，保持距離，只播一次並觀察。若牠躲避、壓耳或焦躁就停止。部分來源包含嚎叫，可能令動物緊張。請勿用於引誘野鳥。本工具沒有驗證動物語意或溝通效果。

## 編譯與調音

在專案根目錄執行。合成只需要支援 C++17 的編譯器與標準函式庫。

```sh
g++ -O3 -std=c++17 main.cpp -o voice
./voice list
./voice cat01 0.92
./voice bird07 1.08
./voice all
```

第二個參數是頻率倍率（0.65 到 1.5，預設 1），時長保持不變。會覆寫 sounds/ 中同名 WAV，重新執行 all 可還原。網頁播放預先合成的檔案，改音後請重新整理。卡片顯示預設模型的時長與強音區主頻中位數，主頻不一定等於基頻。

靈感來自 [Firing Order](https://github.com/Meenic/firing-order)。此處採用錄音分析後再合成。analyze.py 按音量包絡切段，以頻譜能量集中度、強度及時長排序，每個來源檔最多取四段。每 220 個取樣點取一次 1024 點 Hann 窗，保留最多 18 個頻譜峰的頻率、振幅和相位。main.cpp 追蹤相鄰幀的峰值，以連續相位振盪器、線性滑音與平滑相位修正重建波形。執行時只讀 voices.txt，不需原始錄音。背景聲可能殘留，快速顫音和大幅移調可能產生失真。

## 驗證與重建

Python 需安裝 numpy、scipy。完整重建另需 GNU Make、awk 和 [ESC-50](https://github.com/karolpiczak/ESC-50) 的 audio 目錄。

```sh
python3 verify.py
python3 analyze.py /path/to/ESC-50/audio
make render
python3 verify.py /path/to/ESC-50/audio
```

預設輸出 100 個不同的 44.1 kHz 單聲道 16 位元 PCM，峰值 12000。catalog.txt 逐行記錄編號、時長、主頻、來源檔及起始幀（乘 220 再除 44100 得秒數）。

與建模來源對齊後，計算分析頻帶內的幅度頻譜與能量包絡餘弦相似度。貓叫約 215–9240 Hz，鳥鳴約 1292–9240 Hz。

| 類別 | 頻譜中位數 | 頻譜最低 | 包絡中位數 |
|---|---:|---:|---:|
| 貓叫 | 0.9963 | 0.9851 | 0.9993 |
| 鳥鳴 | 0.9700 | 0.9447 | 0.9962 |

這是對同一來源的重建測試，未進行人耳盲測或動物行為實驗。

## 來源與授權

K. J. Piczak, *ESC: Dataset for Environmental Sound Classification*, ACM Multimedia 2015. [資料集與原始署名](https://github.com/karolpiczak/ESC-50/blob/master/LICENSE)。本專案將片段裁切、分析成參數後重新合成。模型資料及合成音檔依 [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/) 提供，限非商業使用，轉載請保留 [原作者及個別授權](CREDITS)。署名表使用舊版 .ogg 名稱，對應 WAV 檔名去掉最後的類別編號。
