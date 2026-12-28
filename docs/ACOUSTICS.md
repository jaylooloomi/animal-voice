> 歷史文件。描述舊版流程及測量，現行網站與合成器不使用這些音源。請參閱[現行手冊](SYNTH.md)。

> 歷史報告。新版三類顆粒合成的來源與測試見 [FIELD.md](FIELD.md)。

# 合成音的頻帶比較

[新舊試聽](https://jaylooloomi.github.io/voice-of-all-things/#compare) · [逐組結果](../reports/comparison.csv) · [參考錄音索引](../reports/sources.csv)

## 結果與限制

以舊版 `ad1a779` 為基準，350 組程序音型的平均頻帶相似度從 0.785 提升到 0.915。261 組提高，89 組降低，最大降幅為 0.02856。每類 10 種音型各有 5 個變體，同一音型的變體彼此相關。

| 類別 | 舊版平均 | 新版平均 |
|---|---:|---:|
| 貓咪 | 0.946 | 0.945 |
| 通用鳥鳴 | 0.877 | 0.909 |
| 狗狗 | 0.839 | 0.924 |
| 文鳥 | 0.606 | 0.935 |
| 水豚 | 0.791 | 0.931 |
| 虎皮鸚鵡 | 0.794 | 0.894 |
| 玄鳳鸚鵡 | 0.528 | 0.887 |
| 天竺鼠 | 0.775 | 0.867 |

這些數字只比較聲音能量在各頻帶的分布。參考錄音也用於調音，部分參考是在迭代中選定，結果有選樣偏差。數字無法衡量時序、嘶啞感、動物語意或聽者辨識率。尚未完成人工聽評。首頁貓咪與鳥鳴分類內的 100 段重建 WAV 保持原樣，這裡測試的是 A/B 區和合成器的 350 組。

## 參考錄音

從 99 個錄音檔計算頻帶統計，最終有 37 個檔案用於逐組對照。未隨專案加入這一輪外部錄音。來源頁列出錄音者及各自授權，使用原檔須另行遵守。

- 貓與通用鳥鳴取自 ESC-50 類別 5、14，另以 Wikimedia Commons 的 Whiskers’ purr edit 比對呼嚕。犬吠、天竺鼠和玄鳳鸚鵡也取自 Wikimedia Commons。
- 文鳥使用 Cornell All About Birds 的 Java Sparrow Calls，音檔編號 550461。無法確認白色羽型。只有一段文鳥、一段犬吠與一段玄鳳錄音，因此對長嚎、低吼等音型的代表性有限。
- 水豚使用 Xeno-canto 的 Dante Buzzetti、Guillermo Treboux、Bernard Bousquet 錄音。虎皮鸚鵡使用 Marc Anderson 的 XC688909 和 Sonothèque ADVL 的 XC707108。野外錄音可能包含背景聲。

## 方法

外部壓縮音檔使用 FFmpeg 解碼為 44.1 kHz 單聲道，最多取前 45 秒。用 1024 點 Hann 窗、220 點步進，忽略 100 Hz 以下，保留能量超過該段最大窗能量 4% 的窗。12 個頻帶的功率占比開平方後做內積。CSV 的 peak Hz 是各有效窗最強頻率的中位數，peak share 是最強頻點占窗功率的中位數。頻率不等於基頻。

多數音型依舊版頻帶特徵選同類中最接近的錄音。呼嚕、通用哨音、天竺鼠長短咻、水豚哨聲分別固定使用同一參考檔，其餘分類規則見 [compare.py](../tools/compare.py)。新舊版同一列共用參考。比較時使用 44.1 kHz 命令列 WAV，瀏覽器另以 48 kHz 渲染。

## 重跑

在專案根目錄執行，需 Git、GNU Make、C++17、Python、NumPy 和 SciPy。使用已保存的 [參考統計](../reports/references.json)，不必重新下載錄音。

~~~sh
tmp=$(mktemp -d)
git archive ad1a779 main.cpp engine.h procedural.h | tar -x -C "$tmp"
g++ -O3 -std=c++17 -DPROCEDURAL_ONLY "$tmp/main.cpp" -o "$tmp/old"
make synth
"$tmp/old" all --match --breath .17 --seed 42 --variation .1 --out "$tmp/before"
./synth all --match --breath .17 --seed 42 --variation .1 --out "$tmp/after"
python3 tools/compare.py "$tmp/before" "$tmp/after" "$tmp/result.csv"
~~~

## 瀏覽器輸出

[播放紀錄](../reports/playback.csv)涵蓋 350 個新版預設，每個預設分配到一個環境。以 Playwright 控制 Chromium 和 WebKit 的桌面或手機觸控模擬頁，透過首頁比較區按下新版，等播放結束，從隔離的 PulseAudio 虛擬輸出擷取 48 kHz 單聲道訊號。每段皆有訊號。檔案的擷取樣本數包含播放前後的留白。沒有測量實體喇叭，沒有進行人工逐段聽評。
