> 本文記錄 44db23c 版。現行比較見 [DYNAMICS.md](DYNAMICS.md)。

# 純合成的聲學校準

首頁 A/B 左側使用 d68c802，右側使用新版。兩者只靠公式發聲。新版每組只新增一個選擇參數組合的索引。沒有將錄音、錄音音粒、逐幀音高或頻譜寫入合成器。

## 固定比對對象

350 組共用 103 個不同的參考片段標記。先以舊版選定同類候選中誤差最低的片段，之後鎖定同一段。所有參考只供離線分析。這些配對無法證實叫聲的情緒、用途或特定品種。

- 貓與通用鳥鳴使用 [ESC-50](https://github.com/karolpiczak/ESC-50) 的 cat 和 chirping_birds。依 [legacy/data/catalog.txt](../legacy/data/catalog.txt) 切段，排除 161303，尾碼 h 的單位是 220/44100 秒。呼嚕另用 Wikimedia Commons 的 Purr.ogg。通用鳥鳴不推定鳥種。
- 文鳥使用 [Cornell Java Sparrow](https://www.allaboutbirds.org/guide/assets/sound/550461.mp3)，無法確認羽色。虎皮鸚鵡使用 [XC688909](https://xeno-canto.org/688909) 和 [XC707108](https://xeno-canto.org/707108)，玄鳳使用 Wikimedia Commons 的 Nymphicus_hollandicus_call.ogg。以能量峰值附近的片段比對，@ 後是 22050 Hz 下的起點與長度，單位為樣本。
- 狗、水豚、天竺鼠依音型使用[過往來源清單](../reports/grains.csv)的 input、start_s、end_s 欄，來源授權見[歷史文件](https://github.com/jaylooloomi/animal-voice/blob/44a06e6/docs/FIELD.md)。檔名索引從 0 起算，每 5 組一類。天竺鼠低鳴 41–45 改用第 2 號低咕嚕，狗 26–30 用短嚎近似。歷史報告的分數與這次無關。

## 如何讀分數

[分析工具](../tools/realism.py) 統一到 22050 Hz，以 512 點 Hann 窗、110 點步進計算功率。比較 70–10000 Hz 的 30 個對數頻帶能量比例開根號後的歐氏距離，以及 32 點正規化音量包絡的歐氏距離。總誤差為頻譜距離 + 0.46 × 包絡距離 + 0.21 × 時長比的自然對數絕對值。越小越接近。這輪保持節奏與時長，調整音高倍率、泛音斜率、氣聲倍率與單音衰減。

兩版各用以下參數輸出，第二輪換成 187。分析需 NumPy、SciPy、FFmpeg，以及本機的 ref、real、ref30 參考目錄。原始錄音不隨專案散布。

~~~sh
./synth all --match --breath .17 --variation .1 --seed 42 --out new42
python tools/realism.py REF_ROOT old42 new42
python tools/realism.py REF_ROOT old187 new187 old42 reports/acoustics187.csv
~~~

種子 42 用於調音，187 檢查隨機變化。兩輪共用參考片段，不能據此推論對未見錄音的效果或聽者辨識率。環境雜音也可能影響距離。
