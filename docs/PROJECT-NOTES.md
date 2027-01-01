# AnimalVoice 開發與驗證紀錄

> 本文保留歷次版本的操作與測量方式。現行入口與操作請看[專案首頁](../README.zh-TW.md)。


[開啟首頁](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1) · [調音與 WAV 匯出](https://jaylooloomi.github.io/animal-voice/synth.html?v=animalvoice-1) · [原有 350 組播放紀錄](../reports/library-v7.csv)

**第 63 版共有 24 類動物、240 種音型、1,200 組純合成預設。** 主音庫與[野外音庫](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#wild)各 600 組。原有調音器、音板與多軌編曲使用主音庫。野外音庫使用獨立 C++ 模組，支援切換變體、播放、頻譜資訊與 WAV 下載。兩套音庫共用圖鑑、日誌和場景。 首頁、離線網頁合成器與預設 C++ 建置不讀取動物錄音、錄音切片或錄音重建模型。首頁每種音型只列一個代表音。切換「全部版本」可聽每種音型的 5 個版本，也能直接搜尋原編號。先調低裝置音量，讓動物能自由離開。尚未驗證動物語意或溝通效果。

搜尋欄可直接輸入其他動物的完整編號，例如 `dog50`、`feline09`、`avian06`。按 Enter 會移到第一筆結果，再按一次才播放。捲到「全部版本」清單下方時，可直接收藏目前編號或進入調音。從合成器返回音庫會保留動物與編號，清空搜尋即可繼續瀏覽。

另有兩個[獨立 C++ 發聲模型](SOLO.md)。編譯後執行 `./synth meow --seed 42 --match` 或 `./synth bark --seed 42 --match`，即可在 exports 取得新版試聽音檔。網頁與命令列的 feline05、dog03 也使用這兩個模型。

| 直接調音 | 編號 | 音型舉例 |
|---|---|---|
| [貓咪](https://jaylooloomi.github.io/animal-voice/synth.html?v=animalvoice-1&animal=cat) | feline01–50 | 上揚喵聲、尾音鼻腔共鳴、呼嚕 |
| [白文鳥](https://jaylooloomi.github.io/animal-voice/synth.html?v=animalvoice-1&animal=java) | java01–50 | 雙啾、跳音、快速碎鳴 |
| [鸚鵡](https://jaylooloomi.github.io/animal-voice/synth.html?v=animalvoice-1&animal=parrot) | parrot01–50 | 01–25 虎皮鸚鵡、26–50 玄鳳鸚鵡 |
| [通用鳥鳴](https://jaylooloomi.github.io/animal-voice/synth.html?v=animalvoice-1&animal=bird) | avian01–50 | 滑音、哨音、轉音，不指定鳥種 |
| [狗狗](https://jaylooloomi.github.io/animal-voice/synth.html?v=animalvoice-1&animal=dog) | dog01–50 | 短吠、低吼、長嚎 |
| [水豚](https://jaylooloomi.github.io/animal-voice/synth.html?v=animalvoice-1&animal=capy) | capy01–50 | 輕哨、低咕、短吠 |
| [天竺鼠](https://jaylooloomi.github.io/animal-voice/synth.html?v=animalvoice-1&animal=guinea) | guinea01–50 | 長咻、碎咕、顫叫 |
| [兔子](https://jaylooloomi.github.io/animal-voice/synth.html?v=animalvoice-1&animal=rabbit) | rabbit01–50 | 短咕、磨牙、鼻息 |
| [倉鼠](https://jaylooloomi.github.io/animal-voice/synth.html?v=animalvoice-1&animal=hamster) | hamster01–50 | 短吱、連吱、磨齒 |
| [鴨子](https://jaylooloomi.github.io/animal-voice/synth.html?v=animalvoice-1&animal=duck) | duck01–50 | 雙嘎、短鼻音、幼鴨鳴 |
| [小雞](https://jaylooloomi.github.io/animal-voice/synth.html?v=animalvoice-1&animal=chick) | chick01–50 | 連續啾、呼喚、低啾 |
| [刺蝟](https://jaylooloomi.github.io/animal-voice/synth.html?v=animalvoice-1&animal=hedgehog) | hedgehog01–50 | 噴氣、吸鼻、呼嚕 |

## 第 65 版 · 絨毛圖示

- 首頁與合成器保留七種原版選單圖示。叫聲卡片共使用 240 張表情圖，每類動物 10 張，同音型的五個聲音版本共用表情。
- 圖集依序為原版 `assets/faces.webp`、主音庫新增五類 `assets/friends.webp`、野外音庫十二類 `assets/wild.webp`。播放時依音量變化輕晃同一張圖，減少動態效果設定可關閉動畫。
- 以 `python3 tests/test_plush.py http://127.0.0.1:8365/` 測試本機網站的動物、表情、跨頁播放與圖片載入。

## 第 54 至 63 階段

- 右上角切換日夜色彩。「我的」可減少動態效果。動物按鈕支援長按、指標追視與隨機表情。
- [聲音實驗室](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#lab)顯示頻譜、相近預設與個人星等。可自選本機參考音檔做 A/B 盲聽。檔案只在目前頁面解碼，不上傳也不參與合成。
- 野外音庫收錄貓頭鷹、鵝、公雞、青蛙、綿羊、乳牛、馬、豬、狐狸、猴子、大象和獅子。每類有 10 種音型，各有 5 個版本。例子可從[獅子 50](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#wild=lion50)開始。
- [動物世界](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#park)提供八個場景與自訂棲地，可選六位成員、天氣、漫遊時間與環境音量。
- [多軌編曲](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#timeline)點選四軌中的格子建立節奏，可拖曳換位、選音、調整音量與左右聲道。支援 16、32、64 步、復原、複製整軌、立體聲 24-bit WAV、MIDI 音符與 JSON 專案。分享連結可編輯，請下載 JSON 留存分享版本。外接 MIDI 需瀏覽器支援並授權。
- [遊戲中心](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#arcade)新增尋聲、接龍、混音辨識、排序、找不同、拼圖與雙人對戰。原有猜聲、翻牌、節奏挑戰保留獨立入口。
- [圖鑑](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#guide)有簡易與進階檢視，地圖定位是代表地點，完整分布與數據請查各頁來源。
- [探索日誌](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#journal)提供四個本機檔案、頭像、收聽任務、里程碑與最近七天遊戲紀錄。備份 JSON 只含目前檔案，匯入需空白位置。切換使用者前請先關閉其他正在編輯本站的分頁。舊護照仍按原音庫 600 組計算。

### 音質驗證與建置

- 執行 `node tests/test_expansion.js` 比對原始 600 組 WAV，`node tests/test_wild.js` 驗證新增 600 組。用 WASI SDK 25 的 clang++ 依 [C++ 檔頭](../src/wild.cpp)指令重建擴充模組。
- `python3 tools/spectral_audit.py` 需 Node、NumPy 與 SciPy。產生[主音庫報告](../reports/spectral.json)與[野外音庫報告](../reports/wild-spectral.json)。F₀ 由峰值幀自相關估計，缺乏週期時留空。P10 為短時能量包絡第十百分位相對峰值，並非底噪的直接量測。相似率是庫內頻譜與包絡的餘弦相似度，無法代表逼真度。
- 主音庫的參考重心來自歷史報告，前 350 組按編號，其餘 250 組按動物類別。計算方法不同，僅作參考。新音庫尚無可靠實錄基準，欄位為 null。
- 本機靜態伺服器啟動後，執行 `python3 tests/test_release63.py http://127.0.0.1:8363/` 與 `python3 tests/test_wild_web.py http://127.0.0.1:8363/`。需 Playwright、Chromium 與 WebKit。網頁版離線快取包含兩套合成引擎與報告，不含外部參考網站。
- 第三方聲音來源見 [CREDITS](../CREDITS)。本版未替程式、圖片或匯出檔新增商用授權。正式發布前須分別確認權利。

## 探索與創作

- 手機底部可直接切換音庫、探索、創作、遊戲和我的音板。搜尋只剩一筆時，收藏與調音會同步選取該筆。
- [森林遊樂場](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#park)可點選移動中的動物，位置會影響聲音遠近與左右。可切換日夜與雨景，漫遊時可調整程式合成環境音的音量。
- [探索護照](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#passport)記錄聽過的不同編號。也可以玩[聲音翻牌](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#memory)、[節奏挑戰](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#rhythm)，或在猜聲後重聽錯題。
- 樂團作品可命名、另存、分享與匯出 WAV。音板可分開管理，分享前可先試聽。最近播放可單筆刪除或清空復原。
- 合成器可保存音色、比較波形並批次匯出三個版本。預設音板分享連結不含自訂音色。草稿、音色、作品與進度保存在目前瀏覽器，清除網站資料前請先匯出需要的作品。


- [我的音板](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#collection) 可排列、試聽收藏。用 JSON 備份或複製分享連結，收件者確認後才合併，保留原有收藏並去重。最近播放單獨保留本機最近 24 個不同編號，可隨時清除，不隨收藏分享。
- [聲音圖鑑](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#guide) 提供 12 類動物的聆聽情境，每類可試聽 10 種代表音。描述供辨識聲音特徵，無法判定動物意圖。
- [動物樂團](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#band) 有四條音軌，每條可選 120 種代表音。點格子編排八步循環，或按錄製後敲動物圖案疊加節拍。速度 60–160 BPM，節奏和音色存在本機，不錄麥克風。播放一分鐘後自動停止。
- [每日挑戰](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#daily) 依裝置當地日期產生五題。當天可重玩，語言切換不改題，最高分保存在本機。
- [兒童探索](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#kids) 用大圖點播，按「換一組」探索下一組動物聲音。臉頰、眼神和嘴型隨播放強度變化，可使用裝置的減少動態效果設定。

## 動物鋼琴、環境混音與猜聲遊戲

[動物鋼琴](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#piano) · [環境混音](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#scenes) · [五種動物的頻譜比較](SPECTRUM.md)

- 鋼琴使用選取的合成音色，提供一個自然大調八度的相對音程。可觸控或按 A S D F G H J K，切換音色後原有音符會停止。動物叫聲會滑音，琴鍵代表移調比例，沒有固定的絕對音高。
- 森林和農場各有四種動物。可分別調整音量，按播放後以不規則間隔鳴叫，45 秒自動停止，關閉或切換分頁也會停止。
- 十二類共用分層絨毛角色。依聲音強度驅動嘴型與耳朵，鳥喙和哺乳類的開合速度不同。


[直接玩猜猜我是誰](https://jaylooloomi.github.io/animal-voice/?v=animalvoice-1#quiz)

- 每局五種動物。入門、一般、困難分別有 2、4、6 個選項，困難會從所有版本出題。切換難度會重新開始。連續答對累計連勝，答錯歸零。首次答對、三連勝、滿分和困難滿分會解鎖四枚本機成就。按「聽叫聲」後才可作答，可重聽。綠色標出正解，答對得一分。播完不會自動跳題。遊戲不會改寫你的收藏或合成器選擇。
- 首頁卡片與合成器播放時，嘴部會根據聲音強度開合。開啟裝置的「減少動態效果」即可停用角色動畫。手機橫向且畫面較矮時，控制列會隨頁面捲動。
- 兔子、倉鼠、鴨子、小雞和刺蝟改用分層絨毛角色。這五類的合成器分別處理鼻息、齒音、嘎聲、口哨音與氣流，全部由 C++ 產生。這些變化尚未經真人盲聽確認。
- 原有七類的 350 組預設維持原本的 WAV 輸出。執行下方測試可比對 24 位元 WAV 的版本指紋。

## 網頁版功能

- 播放時可看角色動作與波形進度。按 ♡ 收藏剛才選取的編號，從收藏選單重播，或按 ▶ 依序播放。收藏至少兩個聲音後可設定間隔與逆序。停止鍵或 Esc 會取消待播項目。收藏儲存在目前瀏覽器，清除網站資料會一併刪除。
- 首次連線開啟後，等瀏覽器下載完成即可離線使用首頁和合成器。可透過支援安裝的瀏覽器加入主畫面。另可直接下載合成器 HTML 單檔使用。
- 支援繁中、簡中、英、日、韓、西、法、德、葡、印尼、越南、泰語。初次使用依瀏覽器偏好選擇，也能用網址指定語言，例如 `?lang=ja`。
- 合成器可在 A 和 B 分別選擇聲音，再勾選混音。滑桿控制兩者的比例，匯出 WAV 會包含混音結果。分享按鈕會複製含設定的連結，收件者開啟時不會自動播放。舊版 JSON 仍可載入。
- 聲音實驗室使用 2,048 點 Hann 視窗分析峰值附近的音訊。圖上顯示 0–12 kHz 頻帶內的相對幅度、最強頻率和整段 RMS。最強頻率未必是基頻。
- V3 實驗音色預設關閉。勾選後，C++ 會加入發聲時序微變、呼吸噪音與動態共鳴。可隨時取消勾選還原。新增的五種動物及 V3 尚未做真人盲測。下列歷史比對與原生 CLI 的音庫範圍是原有 350 組。

## 從試聽接著調音

音庫播放後，按「調整第 37 組」等連結，就能在合成器打開相同動物和編號。合成器的 A、B 可分別儲存兩組調音參數，切換時會更新動物圖示與波形。例如[直接開啟白文鳥第 37 組](https://jaylooloomi.github.io/animal-voice/synth.html?v=animalvoice-1&animal=java&preset=37)。連結可指定 1 到 50，未指定或超出範圍時貓咪開啟第 05 組，其他動物開啟第 03 組。WAV 與 JSON 檔名含 A/B 版本及調音參數。

## V7 試聽音庫

[新版發聲模型、限制及測試方法](V7.md) · [350 組實錄比較](../reports/vocal.csv)

首頁、合成器及命令列共用 V7 聲源與濾波器。貓 05、狗 03 保留已選定的聲音，其餘 348 張卡片更換發聲路徑。可先試貓 09、狗 08。A/B 舊版為 54b7f6e。預設種子的時頻距離有 247 組下降，101 組上升。

## 歷史版本的全音庫複查

[350 組逐筆比對](../reports/bank.csv) · [調整方法與限制](BANK.md)

278 組更新、72 組保留。平均時頻距離由 .7238 降至 .6784。兩個種子均參與篩選，不能由此推論真人盲聽結果。

## 前版貓狗發聲模型修訂

[350 組實錄對照](../reports/dynamics.csv) · [方法與限制](DYNAMICS.md)

貓狗停用上一輪逐組調音表。貓聲增加音高平滑與母音漸強，犬聲分開處理吠聲、低吼和長嚎。其他五類保留原聲。建議比較貓 26–30 的顫音與狗 21–25 的低吼。聲學指標無法代替人耳盲測。

## 前版 44db23c 的校準紀錄

[逐組比對](../reports/acoustics.csv) · [換隨機種子複測](../reports/acoustics187.csv) · [方法與來源](CALIBRATION.md)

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
node tests/test_expansion.js
# 先在另一個終端執行 python3 -m http.server 8071 --bind 127.0.0.1
python3 tests/test_activities.py
python3 tests/test_quiz.py
python3 tests/test_install.py
python3 tests/test_mix.py
python3 tests/test_lab.py
python3 tests/test_home_locales.py http://127.0.0.1:8071/ chromium
python3 tests/test_synth_locales.py http://127.0.0.1:8071/synth.html chromium
~~~

`test_no_samples.py` 在空目錄中只複製 C++ 原始碼、網頁模板與建置腳本，重建並逐位元核對 `synth.html` 和 `pets.js`。瀏覽器測試在 Chromium 桌面與 WebKit 觸控模擬中逐張核對音庫播放器 WAV。未測實體手機及喇叭。

## 目錄

- `src/` 放置 C++ 引擎、命令列、WASM 與 JUCE 入口。
- `web/` 放置播放器、樣式、模板和純合成比較基準。
- `tools/`、`tests/` 放置建置與驗證工具。
- `docs/`、`reports/` 放置[合成器手冊](SYNTH.md)、測試紀錄和歷史報告。

舊版 Animal Studio 的錄音分析工具、模型及預先重建的 WAV 留供歷史重現，排除於正式網站與預設建置之外。授權見 [CREDITS](../CREDITS)。若舊 CMake 目錄仍快取舊選項，請以 `-DPROCEDURAL_ONLY=ON` 重新設定。
