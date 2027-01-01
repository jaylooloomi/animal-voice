# Animal Studio 0.4｜開發預覽版

產品方向是讓飼主低音量試聽，讓聲音設計師保存、修改並重現相同音色。現階段資料來自 ESC-50，限非商用。沒有經過動物溝通驗證。請先降低系統音量，不要對著動物連續播放。

## 三種使用方式

1. 直接開啟 index.html，或使用 README 的本機伺服器。可按編號、時長篩選，以 Esc 停止。音量匹配預設開啟，只依有效段 RMS 調整。首頁與音庫共用 55% 的初始音量。原生播放失敗時會嘗試 Web Audio，也可直接開啟 WAV。若瀏覽器不支援網頁音量控制，請用裝置音量鍵，此時音量匹配關閉。
2. 編譯 CLI，從根目錄使用下列範例。可用 all 取代 cat01。會覆寫同名輸出，請為新專案指定獨立目錄。
3. 用 CMake 建置桌面版或在 DAW 掃描 VST3。桌面版選擇 Call，再按 Play。用 Stop 或 Esc 停止，MIDI 音符 60 對應所選原調。輸出音量即時平滑調整，其他參數在下一個音符起生效。四個聲部用完後輪流取代。A / B 交換目前狀態與開啟面板時的狀態，再按可切回。Undo 使用 JUCE 編輯紀錄，載入預設或交換狀態會清除復原紀錄。Save 和 Open 存取 .animal 預設，格式版本 1，相同參數也保存在宿主專案。第一次啟動請確認音訊裝置。

~~~sh
make
./voice cat01 0.96 --stretch 1.15 --formant 1.08 --breath 0.2 --variation 0.35 --seed 42 --copies 10 --prefix demo_ --rate 48000 --bits 24 --match --out exports
~~~

| 參數 | 範圍與作用 |
| --- | --- |
| 位置參數 pitch | 0.65–1.5 倍，不改變時長 |
| --stretch | 0.5–2 倍時長 |
| --formant | 0.7–1.4，依平滑頻譜包絡調整各分音振幅，近似音色變化。未分離基頻或估計動物聲道 |
| --breath | 0–1，加入三頻帶殘差估計的濾波噪聲。可能帶入環境噪聲特性 |
| --variation、--seed | 0–1 的細微音高漂移，種子 1–1000000000。桌面種子上限 99999 |
| --copies、--prefix | 1–100 份，種子逐次加一。多份且氣息和變化都關閉時自動使用 0.4 變化量。前綴限英數字、底線及連字號 |
| --rate、--bits | 44100 或 48000，16 或 24 位元。預設 44100 / 16 |
| --match | 每 10 ms 取平均能量，高於峰值 −30 dB 的區塊合計後調至 −24 dBFS RMS，峰值最多 0.8。省略時沿用原版峰值。外掛採原調校正值，調音後實際電平會改變 |

## 原生建置

CMake 3.22+、Git、C++17。預設只建 CLI 和壓力測試。STUDIO=ON 會取得 JUCE 8.0.6，離線可加上 -DFETCHCONTENT_SOURCE_DIR_JUCE=/path/to/JUCE。Linux 需安裝 [JUCE 的音訊與圖形相依套件](https://github.com/juce-framework/JUCE/blob/8.0.6/docs/Linux%20Dependencies.md)，本專案不使用 WebKit 或 curl。Windows 請用 Visual Studio 2022，macOS 請用 Xcode。AU 僅在 Apple 平台啟用。

~~~sh
cmake -S . -B build -DSTUDIO=ON -DCMAKE_BUILD_TYPE=Release
cmake --build build --config Release --parallel 3
~~~

成品位於 build/AnimalStudio_artefacts/Release/ 的 Standalone 和 VST3 目錄。Linux 可將整個 .vst3 目錄放在使用者的 ~/.vst3 下。執行時模型已內嵌。JUCE 模組有 [AGPLv3 或商用授權](https://github.com/juce-framework/JUCE/blob/8.0.6/LICENSE.md)，散布前需另確認框架、程式及資料權利。專案沒有授予商用素材授權。

## 測試與更新

於根目錄執行。Python 測試需要 numpy、scipy，宿主測試另需 pedalboard，網頁測試需 playwright 與 Chromium。Windows 可將建置目錄的 voice.exe 複製到根目錄。壓力測試為離線逐區塊計時，執行時間通常短於實際音訊時長。

~~~sh
make
python3 tests/benchmark.py
python3 tests/test_studio.py
python3 tests/test_web.py
python3 tests/test_plugin.py "build/AnimalStudio_artefacts/Release/VST3/Animal Studio.vst3"
build/stress 1800
~~~

更換音庫後需執行 README 的重建流程，再執行下列指令。請先備份人工審核紀錄，tools/profile_calls.py 會重寫 reports/review.csv、legacy/models/detail.txt 與 legacy/data/levels.js。edge_review 標為 check 代表首尾 10 ms 有樣本超過 0.1，需聽測確認是否截尾。手動欄位為 pending 的項目尚未審核。額外模型分析以原始錄音和重建音訊的頻譜差估算每個頻帶的包絡。修改音庫後需重新建置外掛，並維持編號及排序以相容既有專案。

~~~sh
python3 tools/profile_calls.py /path/to/ESC-50/audio
~~~

## 盲測操作

每人建立一個新目錄和獨立種子。先還原原調 sounds/。只在本機使用，提供給受試者的畫面限定 listen/，不要揭露 key.csv。每人 24 組，每組四段，含原錄音、目前重建、氣息 0.25 版及低通對照，角色順序隨機。這是同源重建比較，無法推論未見個體的泛化能力。

~~~sh
python3 tools/listening.py /path/to/ESC-50/audio sessions/S01 123
python3 -m http.server 8001 --bind 127.0.0.1 --directory sessions/S01/listen
~~~

開啟 http://127.0.0.1:8001/ ，評分完成後將下載的 ratings-編號.csv 原檔存入 sessions/S01/。每個目錄只對應一人。所有人完成後執行下列指令。報表依聽者與來源交叉重抽樣 2000 次估計平均分數差的信賴區間。沒有收滿預定樣本前不作發布決策。

~~~sh
python3 tools/listening.py score sessions/S01 sessions/S02
~~~

### 一次產生 20 份匿名題組

~~~sh
python3 tools/listening.py group /path/to/ESC-50/audio sessions/study 460120 20
python3 tests/test_listening.py sessions/study
python3 tools/listening.py score-group sessions/study
~~~

第一行建立新目錄與 S01 至 S20。每個題組只給一人，只展示該題組的 listen/ 子目錄。種子和 key.csv 留給主持人。新研究請使用與之前各批次不重疊的整數種子區間。聽者須聽完四段才可提交該組，頁面未保存中途進度。瀏覽器在本機產生評分檔，不會上傳。

第二行是選用的功能測試，需安裝 Playwright 與 Chromium。測試使用暫存資料，不會寫入真人評分。第三行需等待回收全部題組才執行，若有缺漏、編號錯配或同一題組重複計入，程式會停止。計分只需要 Python 和 NumPy。早期無編號的舊題組仍可用原本的 ratings.csv，但無法確認評分與題組是否一致。

詳細的發展目標與發布門檻見 [ROADMAP.md](ROADMAP.md)。
