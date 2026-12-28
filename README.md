# 動物之聲 · Voice of All Things

[開啟首頁](https://jaylooloomi.github.io/voice-of-all-things/?v=curated8) · [調音與 WAV 匯出](https://jaylooloomi.github.io/voice-of-all-things/synth.html?v=curated8) · [350 組播放紀錄](reports/library-v7.csv)

**7 類動物、70 種音型、350 組純合成預設。** 首頁、離線網頁合成器與預設 C++ 建置不讀取動物錄音、錄音切片或錄音重建模型。首頁每種音型只列一個[代表音](reports/curation.csv)。切換「全部版本」可聽每種音型的 5 個版本，也能直接搜尋原編號。先調低裝置音量，讓動物能自由離開。尚未驗證動物語意或溝通效果。

另有兩個[獨立 C++ 發聲模型](docs/SOLO.md)。編譯後執行 `./synth meow --seed 42 --match` 或 `./synth bark --seed 42 --match`，即可在 exports 取得新版試聽音檔。網頁與命令列的 feline05、dog03 也使用這兩個模型。

| 直接調音 | 編號 | 音型舉例 |
|---|---|---|
| [貓咪](https://jaylooloomi.github.io/voice-of-all-things/synth.html?v=curated8&animal=cat) | feline01–50 | 上揚喵聲、尾音鼻腔共鳴、呼嚕 |
| [白文鳥](https://jaylooloomi.github.io/voice-of-all-things/synth.html?v=curated8&animal=java) | java01–50 | 雙啾、跳音、快速碎鳴 |
| [鸚鵡](https://jaylooloomi.github.io/voice-of-all-things/synth.html?v=curated8&animal=parrot) | parrot01–50 | 01–25 虎皮鸚鵡、26–50 玄鳳鸚鵡 |
| [通用鳥鳴](https://jaylooloomi.github.io/voice-of-all-things/synth.html?v=curated8&animal=bird) | avian01–50 | 滑音、哨音、轉音，不指定鳥種 |
| [狗狗](https://jaylooloomi.github.io/voice-of-all-things/synth.html?v=curated8&animal=dog) | dog01–50 | 短吠、低吼、長嚎 |
| [水豚](https://jaylooloomi.github.io/voice-of-all-things/synth.html?v=curated8&animal=capy) | capy01–50 | 輕哨、低咕、短吠 |
| [天竺鼠](https://jaylooloomi.github.io/voice-of-all-things/synth.html?v=curated8&animal=guinea) | guinea01–50 | 長咻、碎咕、顫叫 |

## 從試聽接著調音

音庫播放後，按「調整第 37 組」等連結，就能在合成器打開相同動物和編號。比較區可按「調整新版聲音」。例如[直接開啟白文鳥第 37 組](https://jaylooloomi.github.io/voice-of-all-things/synth.html?v=curated8&animal=java&preset=37)。連結可指定 1 到 50，未指定或超出範圍時開啟第 03 組。WAV 與 JSON 檔名含 A/B 版本及調音參數。

## V7 試聽音庫

[新版發聲模型、限制及測試方法](docs/V7.md) · [350 組實錄比較](reports/vocal.csv)

首頁、合成器及命令列共用 V7 聲源與濾波器。貓 05、狗 03 保留已選定的聲音，其餘 348 張卡片更換發聲路徑。可先試貓 09、狗 08。A/B 舊版為 54b7f6e。預設種子的時頻距離有 247 組下降，101 組上升。

## 歷史版本的全音庫複查

[350 組逐筆比對](reports/bank.csv) · [調整方法與限制](docs/BANK.md)

278 組更新、72 組保留。平均時頻距離由 .7238 降至 .6784。兩個種子均參與篩選，不能由此推論真人盲聽結果。

## 前版貓狗發聲模型修訂

[貓咪 A/B](https://jaylooloomi.github.io/voice-of-all-things/?v=curated8&animal=cat#compare) · [狗狗 A/B](https://jaylooloomi.github.io/voice-of-all-things/?v=curated8&animal=dog#compare) · [350 組實錄對照](reports/dynamics.csv) · [方法與限制](docs/DYNAMICS.md)

貓狗停用上一輪逐組調音表。貓聲增加音高平滑與母音漸強，犬聲分開處理吠聲、低吼和長嚎。其他五類保留原聲。建議比較貓 26–30 的顫音與狗 21–25 的低吼。聲學指標無法代替人耳盲測。

## 前版 44db23c 的校準紀錄

[逐組比對](reports/acoustics.csv) · [換隨機種子複測](reports/acoustics187.csv) · [方法與來源](docs/CALIBRATION.md)

每組從 11 種音高、泛音、氣聲和衰減組合中選擇。固定參考片段後，平均加權誤差由 1.0477 降到 0.9812。349 組下降，feline34 保留原設定。換種子後有 342 組下降、7 組上升、1 組持平。這是同一批參考的校準結果，尚未做人工真假盲測。

載入舊設定會保留參數和編號，部分音型已改變。

## 建置與驗證

從專案根目錄執行。需要 C++17、Python 3、WASI SDK 25、Node.js 18+。網頁測試另需 Playwright 與 Chromium。

~~~sh
make synth
./synth feline03 --match --breath .17 --seed 42
python3 tests/test_procedural.py ./synth
g++ -O3 -std=c++17 tests/test_grains.cpp -o /tmp/animal-corners
/tmp/animal-corners
python3 tools/build_web.py /path/to/wasi-sdk/bin/clang++
python3 tests/test_no_samples.py /path/to/wasi-sdk/bin/clang++
python3 tests/test_synth_web.py
python3 tests/test_web.py
~~~

`test_no_samples.py` 在空目錄中只複製 C++ 原始碼、網頁模板與建置腳本，重建並逐位元核對 `synth.html` 和 `pets.js`。瀏覽器測試在 Chromium 桌面與 WebKit 觸控模擬中逐張核對音庫播放器 WAV。未測實體手機及喇叭。

## 目錄

- `src/` 放置 C++ 引擎、命令列、WASM 與 JUCE 入口。
- `web/` 放置播放器、樣式、模板和純合成比較基準。
- `tools/`、`tests/` 放置建置與驗證工具。
- `docs/`、`reports/` 放置[合成器手冊](docs/SYNTH.md)、測試紀錄和歷史報告。

舊版 Animal Studio 的錄音分析工具、模型及預先重建的 WAV 留供歷史重現，排除於正式網站與預設建置之外。授權見 [CREDITS](CREDITS)。若舊 CMake 目錄仍快取舊選項，請以 `-DPROCEDURAL_ONLY=ON` 重新設定。
