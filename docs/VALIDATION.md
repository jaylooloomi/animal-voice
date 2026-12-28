# 發布驗收

目前兩款工具均為開發預覽版。這份流程把編譯出的執行檔直接交給 CTest，避免誤測專案根目錄上一次建置的程式。可在 Windows、macOS 和 Linux 使用相同命令，分開儲存每個作業系統的結果。

## 自動化測試

需 CMake 3.22+、C++17、Python 3.9+、NumPy、SciPy、Pedalboard 及 Playwright。請在開發環境安裝 Chromium。原生外掛的建置需求見 [STUDIO.md](STUDIO.md)。以下命令在專案根目錄執行，使用兩個不同建置目錄以隔離音庫。

~~~sh
python -m pip install numpy scipy pedalboard playwright
python -m playwright install chromium
cmake -S . -B build/studio -DCMAKE_BUILD_TYPE=Release -DSTUDIO=ON -DVALIDATE=ON -DTEST_BROWSER=ON
cmake --build build/studio --config Release --parallel 3
ctest --test-dir build/studio -C Release --output-on-failure --output-junit studio.xml
cmake -S . -B build/synth -DCMAKE_BUILD_TYPE=Release -DSTUDIO=ON -DVALIDATE=ON -DTEST_BROWSER=ON -DPROCEDURAL_ONLY=ON
cmake --build build/synth --config Release --parallel 3
ctest --test-dir build/synth -C Release --output-on-failure --output-junit synth.xml
~~~

若 Python 有多個版本，可為 CMake 指定 -DPython3_EXECUTABLE=/path/to/python。關閉 STUDIO 會略過外掛測試。關閉 TEST_BROWSER 會略過網頁測試。兩者都預設關閉。保存 XML 時一併記下 git rev-parse HEAD、作業系統、CPU、編譯器與建置選項。

| 測試 | Studio | Synth | 測量內容 |
| --- | --- | --- | --- |
| voice_bank | 有 | | 100 個預設 × 三組音高，PCM、波形變化和時長 |
| studio_export | 有 | | 24 位元匯出、RMS 校正、固定種子、音準 |
| synth_bank | | 有 | 100 個預設的唯一性、重現性和音庫隔離 |
| web_interface | 有 | 有 | 原版快速切換與停止，程序版離線合成、設定還原和匯出 |
| plugin_recall | 有 | 有 | VST3 四聲部、停止及重建實例後的狀態還原 |
| offline_timing | 有 | 有 | 10 秒模擬音訊，128 幀、48 kHz、四聲部，P99 小於 1.33 ms |

## 另行驗收

自動化測試全過仍須完成下列工作。報告應保留失敗項和測試版本。

- **實體設備**　在目標機器以 48 kHz、128 幀連續操作四聲部 30 分鐘，保存裝置型號、驅動、緩衝、掉音計數及回送錄音。以實際回送訊號量測延遲和停止後殘音。離線計時無法驗證零掉音。
- **原生平台**　在 Windows 與 macOS 各執行上述命令。另在目標 DAW 打開、播放、儲存及重開專案。macOS 的 AU 需另用 auval 及宿主測試，VST3 結果不能代替。桌面版還需鍵盤操作、裝置切換與輔助功能測試。
- **聽感**　原版使用 [STUDIO.md](STUDIO.md) 的陌生聽者測試，保存各人獨立的 key.csv 與 ratings.csv。依 [ROADMAP.md](ROADMAP.md) 評估至少 20 位聽者的結果。reports/review.csv 逐段檢查所有 pending 欄，優先處理 check 項。純程序版的音型需另做自然度評分，不能套用原版的頻譜數據。
- **發布權利**　原版資料限非商用。程序版需另外確認程式碼、JUCE、WebAssembly 與工具鏈的散布條件。記錄發布用途及權利人授權，簽章前保留最終二進位校驗值。
- **動物行為**　若計畫宣稱可傳達特定訊息，須先有獸醫行為專家參與的福利審查、研究設計及有效證據。在此之前維持試聽與聲音設計用途。
