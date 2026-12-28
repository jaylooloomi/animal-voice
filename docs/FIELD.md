> 歷史文件。描述舊版流程及測量，現行網站與合成器不使用這些音源。請參閱[現行手冊](SYNTH.md)。

# 犬、水豚與天竺鼠的實錄顆粒合成

[逐組比較](../reports/grains.csv) · [18 段實錄及授權](https://github.com/jaylooloomi/voice-of-all-things/blob/44a06e6/sounds/field/README.md) · [切片時間表](https://github.com/jaylooloomi/voice-of-all-things/blob/44a06e6/tools/grains.py)

每種動物取 10 個聲音片段，每個片段產生 5 個可調變體。合計 150 組，來自 21 份錄音。中央變體最接近來源音高。每個變體都經過合成器，不是 150 次獨立錄音。舊有編號仍可載入，未能對應錄音的音型已重新命名。歌唱犬短嚎與長嚎來自新幾內亞歌唱犬，不能代表所有家犬。

## 來源和再利用

實錄中的犬吠、水豚及天竺鼠取自[音庫清單](https://github.com/jaylooloomi/voice-of-all-things/blob/44a06e6/sounds/field/README.md)。下表是新增的犬聲來源。按列出的檔案名下載至同一目錄即可重建。原錄音未隨這三個新檔案完整散布。

| 檔名 | 原錄音與作者 | 使用範圍與授權 |
|---|---|---|
| growl.ogg | [Faragó T, Pongrácz P, Miklósi Á, Huber L, Virányi Z, Range F，PLOS ONE 2010，Audio S3](https://doi.org/10.1371/journal.pone.0015175.s007) · [音檔](https://upload.wikimedia.org/wikipedia/commons/4/44/Dogs%27-Expectation-about-Signalers%27-Body-Size-by-Virtue-of-Their-Growls-pone.0015175.s007.ogg) | dog21–25 · [CC BY 2.5](https://creativecommons.org/licenses/by/2.5/) |
| singing.wav | [New Guinea Singing Dogs vocalizations，IllaZilla](https://commons.wikimedia.org/wiki/File:New_Guinea_Singing_Dogs_vocalizations.wav) · [音檔](https://upload.wikimedia.org/wikipedia/commons/5/5c/New_Guinea_Singing_Dogs_vocalizations.wav) | dog26–35 · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| rottweiler.oga | [Rottweiler Barking，MichaeltheFox8621](https://commons.wikimedia.org/wiki/File:Rottweiler_Barking.oga) · [音檔](https://upload.wikimedia.org/wikipedia/commons/b/b6/Rottweiler_Barking.oga) | dog46–50 · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

所有片段經裁切、95 Hz 高通、音量正規化、淡入淡出及對數壓縮。模型和變體中的各段音訊改編沿用各原檔授權，請按 [input 欄](../reports/grains.csv) 核對作者與條款。散布或分享匯出音訊時保留署名、來源、授權及修改資訊。含 ShareAlike 的改編需依相同條款分享。水豚素材為 CC BY-NC-SA 4.0，限非商用。未另獲授權時請勿商用含這些素材的整包合成器。

## 聲音設計

C++ 引擎以 22.05 kHz 單聲道素材為基礎，每隔 24 毫秒產生新音粒。用正規化相關性在前後約 5 毫秒搜尋接點，讓相鄰音粒平滑交疊。音高與時長使用獨立時鐘，音色控制高低頻平衡，氣息控制與音量包絡連動的噪聲。不同變體微調音高、時長、頻譜傾斜和音高曲線。高哨每級 0.24 半音，持續嚎聲 0.36 半音，其他 0.65 半音。匯出取樣率不會增加原始錄音的頻寬。

## 聲學檢查

與 9d36b87 相同編號的預設比較。命令列輸出轉到 22.05 kHz，以 512 點 Hann 窗每 110 點分析。比較 80–10500 Hz 的 32 個對數頻帶能量分布平方根，及正規化至 100 個時間點的音量包絡。下表為餘弦相似度平均值，兩個指標越接近 1 越相似。

| 動物 | 舊頻譜 | 新頻譜 | 舊包絡 | 新包絡 |
|---|---:|---:|---:|---:|
| 狗狗 | 0.669 | 0.970 | 0.543 | 0.999 |
| 水豚 | 0.732 | 0.975 | 0.545 | 0.999 |
| 天竺鼠 | 0.704 | 0.990 | 0.591 | 0.997 |

參考片段也用於合成，因此這是來源保留程度的量測。部分編號改變了叫聲種類，舊版的低分也反映音型差異。尚未取得人類盲聽、物種辨識或動物行為結果。請勿對動物重複播放不安和警戒聲。

## 重現

請在專案根目錄執行，需 C++17、Python、NumPy、SciPy、FFmpeg。一般編譯已使用內嵌片段，重新產生片段與比較報告才需要額外音檔。

~~~sh
tmp=$(mktemp -d)
git archive 9d36b87 src | tar -x -C "$tmp"
g++ -O3 -std=c++17 -DPROCEDURAL_ONLY "$tmp/src/main.cpp" -o "$tmp/old"
python3 tools/grains.py /path/to/extra "$tmp/reference"
make synth
"$tmp/old" all --match --breath .17 --variation .1 --seed 42 --out "$tmp/before"
./synth all --match --breath .17 --variation .1 --seed 42 --out "$tmp/after"
python3 tools/compare_grains.py "$tmp/reference" "$tmp/before" "$tmp/after" "$tmp/results.csv"
g++ -O3 -std=c++17 tests/test_grains.cpp -o "$tmp/check"
"$tmp/check"
~~~

## 播放及壓力測試

[新版 150 筆播放紀錄](../reports/grain-playback.csv)分配至 Chromium 與 WebKit 的桌面和手機觸控模擬。按合成器試聽鍵，從隔離的 PulseAudio 48 kHz 虛擬輸出記錄，全部有訊號。擷取長度含首尾留白。未使用實體手機。另以 44.1 和 48 kHz、兩端音高和時長組合、最高氣息和微動測試 1,200 次，檢查輸出長度、有限值、首尾和能量。

原生四聲部、48 kHz、128 幀、120 秒模擬共 45,000 個區塊。瀏覽器測試同時執行時有 15 個超過區塊時間，p99 為 0.192 ms。分開重跑時 0 個逾時，p99 為 0.100 ms。主機負載會影響結果，這項測量不能保證所有裝置即時播放無中斷。
