# 五種新增動物的頻譜比對

這次調整只改動網頁音庫第 351 至 600 組的 C++ 參數。參考錄音只在本機分析，不進入網站、編譯程序或聲音引擎。原有七類的 350 組 WAV 由 `tests/test_expansion.js` 核對。

## 比對結果

每類 50 組預設等權平均。距離是七個頻帶的能量百分比差值取絕對值，加總後除以二。越低代表頻帶分布越接近參考組。這是調音資料上的描述性比較，無法推算真人辨識率。

| 動物 | 參考段數 | 原版距離（百分點） | 新版距離（百分點） | 改動 |
|---|---:|---:|---:|---|
| 兔子 | 1 | 75.95 | 61.69 | 降低低吼的基頻與共鳴峰，減少氣流高頻 |
| 倉鼠 | 2 | 64.06 | 14.30 | 提升短吱音域，調整高頻泛音 |
| 鴨子 | 2 | 33.15 | 14.54 | 收窄主共鳴，減少尖銳高頻 |
| 小雞 | 1 | 9.23 | 7.29 | 依音域微調啾鳴的高低 |
| 刺蝟 | 3 | 24.15 | 21.58 | 調整鼻息與噴氣的噪音濾波 |

[頻帶數據與頻譜重心](../reports/companions-spectrum.csv) · [分析工具](../tools/companion_spectrum.py)

## 參考來源

- 兔子，iNaturalist [Oryctolagus cuniculus](https://www.inaturalist.org/observations/198221938)。
- 倉鼠，Freesound [lusania 的 Hamster Squeak](https://freesound.org/people/lusania/sounds/815243/) 與 [Martina_Leitschuh 的 Hamster_ranting_001](https://freesound.org/people/Martina_Leitschuh/sounds/582938/)，使用公開預覽分析。
- 鴨子，iNaturalist 綠頭鴨 [334325932](https://www.inaturalist.org/observations/334325932) 與 [334350558](https://www.inaturalist.org/observations/334350558)。
- 小雞，Orange Free Sounds [Baby Chicks Sounds](https://orangefreesounds.com/baby-chicks-sounds/)。
- 刺蝟，iNaturalist 歐洲刺蝟 [349879174](https://www.inaturalist.org/observations/349879174)、[361532161](https://www.inaturalist.org/observations/361532161)、[367239589](https://www.inaturalist.org/observations/367239589)。

## 方法與限制

以 FFmpeg 解碼為 48 kHz 單聲道。每 480 點取 2,048 點 Hann 窗，計算 100 Hz 至 12 kHz 的功率。保留功率大於該片段第 95 百分位十分之一的窗，取平均後正規化。頻帶分界為 100、200、400、800、1,600、3,200、6,400、12,000 Hz。舊版為 f4dc6d3，兩版皆採預設參數，關閉 V3 實驗音色。

每種動物僅有一至三段參考，未逐一匹配叫聲情境，野外錄音可能含風聲與其他動物。兔子參考的能量集中於最低頻帶，無法確定其中有多少來自發聲、踏地或環境音。新版仍有明顯距離。小雞和倉鼠的七頻帶距離雖然縮小，頻譜重心的絕對誤差反而稍增。這些結果不代表每組都更像真實動物，也沒有驗證動物溝通效果。
