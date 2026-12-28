# Animal Synth｜純程序版

本版在 C++ 內以解析函數直接建立分音，無需任何錄音、頻譜模型、網路或推論服務。與 Animal Studio 共用振盪器和介面，分開音庫、外掛識別碼及預設檔標記。請勿將原版 ESC-50 模型或 WAV 混入純程序版的發行包。

## 立即試聽

下載並在支援 WebAssembly 的瀏覽器開啟 [synth.html](synth.html)，或在專案目錄執行下列指令，再前往 [本機合成器](http://127.0.0.1:8000/synth.html)。

~~~sh
python3 -m http.server 8000 --bind 127.0.0.1
~~~

1. 從七個分類選一款音型和變體。網頁試聽音量預設為 55%，先用耳機低音量檢查，請勿對著動物反覆播放。瀏覽器和系統音量都會影響最終聲壓。
2. 微調音高、時長、音色包絡、氣息和音高微動。調整時停止播放，按「試聽」播放一次，Esc 會淡出停止。
3. 切換 A/B 可保留兩組設定。網頁版 A、B 各自保留復原紀錄。用 JSON 保存目前一組設定，下次重新載入。網頁 JSON 與 JUCE 的 .animal 格式分開。
4. 匯出 48 kHz、單聲道、24 位元 PCM WAV。網頁使用整段 RMS 0.055 與 0.72 峰值上限，命令列的 --match 採有效段 RMS，兩種輸出的音量可能不同。

### 音型索引

每列五個變體，以中央編號為基準改變基頻、曲線和時長。呼嚕以約 25 Hz 的週期與多個泛音建立，小型喇叭可能無法播放低頻。鳴聲特徵為手工設計，物種是模擬目標，沒有標註情緒。350 組預設包含 70 種音型，目前尚未做自然度盲測。

| 貓咪 | 音型 | 鳥鳴 | 音型 |
|---|---|---|---|
| feline01–05 | 拱形喵聲 | avian01–05 | 上滑音 |
| feline06–10 | 上揚喵聲 | avian06–10 | 下滑音 |
| feline11–15 | 下滑喵聲 | avian11–15 | 哨音 |
| feline16–20 | 兩聲短喵 | avian16–20 | 連續短鈴 |
| feline21–25 | 低聲呢喃 | avian21–25 | 轉音 |
| feline26–30 | 顫音 | avian26–30 | 咕咕聲 |
| feline31–35 | 高音短叫 | avian31–35 | 碎鳴 |
| feline36–40 | 長音 | avian36–40 | 回勾音 |
| feline41–45 | 呼嚕 | avian41–45 | 振翅顫音 |
| feline46–50 | 沙啞低鳴 | avian46–50 | 粗鳴 |

## 編譯與重現

命令列只需 C++17 與 src/main.cpp、src/engine.h、src/procedural.h。輸出預設在 exports/，同名檔案會覆寫。完整選項見 [參數表](STUDIO.md)。list 印出的 Hz 代表設計基頻，聲源欄為音型名稱。

~~~sh
make synth
./synth list
./synth feline03 1.02 --breath 0.17 --match --rate 48000 --bits 24
./synth avian23 --variation 0.3 --seed 18 --copies 5 --out exports/birds
python3 tests/test_procedural.py ./synth
~~~

用 CMake 編譯桌面版與 VST3。若只需命令列，省略 -DSTUDIO=ON 即可，不下載 JUCE。請使用獨立的建置目錄，避免混入另一版本的產物。

~~~sh
cmake -S . -B build/synth -DPROCEDURAL_ONLY=ON -DSTUDIO=ON -DCMAKE_BUILD_TYPE=Release
cmake --build build/synth --config Release --parallel 3
python3 tests/test_plugin.py "build/synth/AnimalStudio_artefacts/Release/VST3/Animal Synth.vst3" --procedural
~~~

瀏覽器版本由 src/browser.cpp 與 web/synth.template.html 生成。需 [WASI SDK 25](https://github.com/WebAssembly/wasi-sdk/releases/tag/wasi-sdk-25)。修改介面或核心後重建單一檔案，再以 Playwright 和 Chromium 測試。

~~~sh
# 需 Node.js 18+ 生成首頁波形資料，同步更新 pets.js 與 synth.html
python3 tools/build_web.py /path/to/wasi-sdk/bin/clang++
python3 tests/test_synth_web.py
~~~

## 發布前檢查

- 在不含 voices.txt、detail.txt、sounds/ 的目錄執行測試。tests/test_procedural.py 比較完全空白目錄和放入無效模型檔兩種情境，檢查 350 個檔案的格式、音量、頭尾、唯一性和逐位元重現。
- 使用 tests/test_plugin.py 的 --other 加入另一款外掛路徑，驗證預設不會跨音庫套用。Web 測試覆蓋手機和桌面寬度、斷網操作、參數還原、24 位元匯出及全部 350 組預設。
- 以上屬於功能測試。聲音是否自然、不同裝置聽感及動物的行為反應仍需要獨立評估。
- 不依賴 ESC-50 只解決錄音素材來源問題。專案程式碼的授權由權利人決定。JUCE、WASI SDK 與工具鏈的授權也須在散布前分別核實。本文件未授予商用權利。
