const translations = {
  lab: ["聲音實驗室","Sound lab","音の実験室","소리 실험실","声音实验室","Laboratorio","Laboratoire","Klanglabor","Laboratório","Lab suara","Phòng âm","ห้องทดลอง"],
  spectrum: ["頻譜","Spectrum","スペクトル","스펙트럼","频谱","Espectro","Spectre","Spektrum","Espectro","Spektrum","Phổ âm","สเปกตรัม"],
  experiment: ["實驗音色","Experimental","実験音色","실험 음색","实验音色","Experimental","Expérimental","Experiment","Experimental","Eksperimen","Thử nghiệm","ทดลอง"],
  "mix": ["混音", "Mix", "ミックス", "믹스", "混音", "Mezcla", "Mix", "Mix", "Mix", "Mix", "Trộn", "ผสม"],
  "share": ["分享", "Share", "共有", "공유", "分享", "Compartir", "Partager", "Teilen", "Partilhar", "Bagikan", "Chia sẻ", "แชร์"],
  "copied": ["已複製", "Copied", "コピー済", "복사됨", "已复制", "Copiado", "Copié", "Kopiert", "Copiado", "Disalin", "Đã chép", "คัดลอกแล้ว"],
  "balance": ["混音平衡", "Balance", "バランス", "균형", "混音平衡", "Balance", "Balance", "Balance", "Balanço", "Imbang", "Cân bằng", "สมดุล"],
  "pause": ["間隔", "Gap", "間隔", "간격", "间隔", "Pausa", "Pause", "Pause", "Pausa", "Jeda", "Nghỉ", "เว้นช่วง"],
  "reverse": ["逆序", "Reverse", "逆順", "역순", "逆序", "Invertir", "Inverser", "Rückwärts", "Inverter", "Balik", "Đảo", "ย้อนกลับ"],
  "heading": ["動物合成器", "Animal Synth", "動物シンセ", "동물 소리 합성기", "动物合成器", "Sintetizador", "Synthé animal", "Tier-Synth", "Sintetizador", "Sintesis suara", "Tổng hợp âm", "สังเคราะห์เสียง"],
  "brand": ["動物之聲", "Voices", "動物の声", "동물 소리", "动物之声", "Voces", "Voix", "Stimmen", "Vozes", "Suara", "Âm", "เสียงสัตว์"],
  "home": ["音效板", "Library", "音声一覧", "소리 목록", "音效板", "Sonidos", "Sons", "Klänge", "Sons", "Koleksi", "Kho âm", "คลังเสียง"],
  "play": ["▶︎ 試聽", "▶︎ Play", "▶︎ 再生", "▶︎ 재생", "▶︎ 试听", "▶ Oír", "▶ Lire", "▶ Start", "▶ Ouvir", "▶ Putar", "▶ Phát", "▶ เล่น"],
  "stop": ["■ 停止", "■ Stop", "■ 停止", "■ 정지", "■ 停止", "■ Parar", "■ Stop", "■ Stopp", "■ Parar", "■ Stop", "■ Dừng", "■ หยุด"],
  "volLabel": ["音量", "Volume", "音量", "음량", "音量", "Volumen", "Volume", "Pegel", "Volume", "Volume", "Âm", "เสียง"],
  "export": ["匯出 WAV", "Save WAV", "WAV 保存", "WAV 저장", "汇出 WAV", "WAV", "WAV", "WAV", "WAV", "WAV", "WAV", "WAV"],
  "choose": ["選擇叫聲", "Choose call", "鳴き声", "소리 선택", "选择叫声", "Sonido", "Son", "Klang", "Som", "Suara", "Chọn âm", "เลือกเสียง"],
  "compare": ["切換至", "Switch to", "切替先", "전환", "切换至", "Ir a", "Vers", "Zu", "Ir a", "Ke", "Sang", "ไปที่"],
  "kind": ["音型", "Call", "種類", "소리", "音型", "Voz", "Voix", "Ruf", "Voz", "Tipe", "Âm", "เสียง"],
  "variant": ["版本", "Take", "番号", "버전", "版本", "Toma", "Essai", "Nr.", "Nº", "No.", "Bản", "แบบ"],
  "edit": ["調整聲音", "Fine-tune", "音の調整", "소리 조절", "调整声音", "Ajustes", "Réglages", "Klangform", "Ajustes", "Atur", "Chỉnh âm", "ปรับเสียง"],
  "undo": ["↶ 復原", "↶ Undo", "↶ 戻す", "↶ 취소", "↶ 复原", "Atrás", "Retour", "Zurück", "Voltar", "Batal", "Lùi", "ย้อน"],
  "reset": ["重設", "Reset", "リセット", "초기화", "重设", "Inicio", "RàZ", "Reset", "Zerar", "Reset", "Đặt lại", "รีเซ็ต"],
  "files": ["設定檔", "Presets", "設定", "설정", "设定档", "Ajustes", "Profils", "Profile", "Perfis", "Profil", "Hồ sơ", "โปรไฟล์"],
  "save": ["儲存設定", "Save", "保存", "저장", "储存设定", "Guardar", "Sauver", "Sichern", "Salvar", "Simpan", "Lưu", "บันทึก"],
  "open": ["載入設定", "Load", "読込", "불러오기", "载入设定", "Abrir", "Ouvrir", "Laden", "Abrir", "Buka", "Mở", "เปิด"],
  "note": ["請先調低音量，動物若有不安請立即停止。試聽音量不影響 WAV 匯出。", "Start quietly. Stop if the animal seems distressed. Preview volume does not affect WAV export.", "音量を下げてから再生し、動物が不安そうな場合はすぐに停止してください。試聴音量は WAV 出力に影響しません。", "작은 음량으로 시작하고 동물이 불안해하면 즉시 멈추세요. 재생 음량은 WAV 저장에 영향을 주지 않습니다.", "请先调低音量，动物若有不安请立即停止。试听音量不影响 WAV 汇出。", "Usa un volumen bajo. Para si el animal se inquieta. El volumen no afecta al WAV.", "Commencez à faible volume. Arrêtez si l’animal est inquiet. Le volume ne modifie pas le WAV.", "Leise starten. Bei Unruhe stoppen. Der Pegel hat keinen Einfluss auf den WAV-Export.", "Comece com volume baixo. Pare se o animal se agitar. O volume não afeta o WAV.", "Mulai pelan. Hentikan bila hewan gelisah. Volume tidak memengaruhi WAV.", "Bắt đầu với âm lượng nhỏ. Dừng nếu thú lo lắng. Âm lượng không ảnh hưởng WAV.", "เริ่มเบา ๆ และหยุดหากสัตว์กังวล ระดับเสียงไม่มีผลต่อ WAV"],
  "animals": ["選擇動物", "Choose animal", "動物を選択", "동물 선택", "选择动物", "Elige animal", "Animal", "Tier wählen", "Animal", "Pilih hewan", "Chọn thú", "เลือกสัตว์"],
  "wave": ["合成音訊波形", "Waveform", "波形", "파형", "合成音讯波形", "Onda", "Onde", "Wellenform", "Onda", "Gelombang", "Dạng sóng", "รูปคลื่น"],
  "repo": ["GitHub 專案", "GitHub repository", "GitHub リポジトリ", "GitHub 저장소", "GitHub 专案", "Proyecto GitHub", "Projet GitHub", "GitHub-Projekt", "Projeto GitHub", "Proyek GitHub", "Dự án GitHub", "โครงการ GitHub"],
  "language": ["語言", "Language", "言語", "언어", "语言", "Idioma", "Langue", "Sprache", "Idioma", "Bahasa", "Ngôn ngữ", "ภาษา"],
  "loading": ["正在載入合成器…", "Loading…", "読み込み中…", "불러오는 중…", "正在载入合成器…", "Cargando…", "Chargement…", "Lädt…", "Carregando…", "Memuat…", "Đang tải…", "กำลังโหลด"],
  "error": ["請使用支援 WebAssembly 的瀏覽器。", "Use a browser with WebAssembly support.", "WebAssembly 対応ブラウザをご利用ください。", "WebAssembly 지원 브라우저를 사용하세요.", "请使用支援 WebAssembly 的浏览器。", "Se requiere WebAssembly.", "WebAssembly requis.", "WebAssembly erforderlich.", "WebAssembly necessário.", "Perlu WebAssembly.", "Cần WebAssembly.", "ต้องใช้ WebAssembly"],
  "idle": ["待機", "Ready", "待機中", "대기", "待机", "Listo", "Prêt", "Bereit", "Pronto", "Siap", "Sẵn sàng", "พร้อม"],
  "failed": ["無法播放，請匯出 WAV 或換瀏覽器", "Playback failed. Save WAV.", "再生できません。WAV 保存をお試しください。", "재생 실패. WAV로 저장하세요.", "无法播放，请汇出 WAV 或换浏览器", "Error de audio", "Échec audio", "Audiofehler", "Erro de áudio", "Gagal", "Lỗi âm thanh", "เล่นไม่ได้"],
  "active": ["播放中", "Playing", "再生中", "재생 중", "播放中", "Sonando", "Lecture", "Wiedergabe", "Tocando", "Diputar", "Đang phát", "กำลังเล่น"],
  "muted": ["音量為零，請調高音量", "Turn up the volume", "音量を上げてください", "음량을 높이세요", "音量为零，请调高音量", "Sube el volumen", "Montez le son", "Lauter stellen", "Suba o volume", "Naikkan volume", "Tăng âm lượng", "เพิ่มเสียง"],
  "starting": ["準備播放", "Starting", "準備中", "준비 중", "准备播放", "Inicio", "Début", "Start", "Início", "Mulai", "Bắt đầu", "เริ่ม"],
  "invalid": ["設定檔無效", "Invalid preset", "無効な設定", "잘못된 설정", "设定档无效", "Ajustes no válidos", "Profil invalide", "Profil ungültig", "Perfil inválido", "Profil salah", "Hồ sơ lỗi", "โปรไฟล์ผิด"],
  "species": ["貓咪,鳥鳴,狗狗,白文鳥,水豚,鸚鵡,天竺鼠,兔子,倉鼠,鴨子,小雞,刺蝟", "Cat,Birds,Dog,Java sparrow,Capybara,Parrot,Guinea pig,Rabbit,Hamster,Duck,Chick,Hedgehog", "ネコ,野鳥,イヌ,白文鳥,カピバラ,インコ,モルモット,ウサギ,ハムスター,アヒル,ヒヨコ,ハリネズミ", "고양이,새소리,강아지,흰문조,카피바라,앵무새,기니피그,토끼,햄스터,오리,병아리,고슴도치", "猫咪,鸟鸣,狗狗,白文鸟,水豚,鹦鹉,天竺鼠,兔子,仓鼠,鸭子,小鸡,刺猬", "Gato,Aves,Perro,Capuchino,Capibara,Loro,Cobaya,Conejo,Hámster,Pato,Pollito,Erizo", "Chat,Oiseaux,Chien,Padda,Capybara,Perroquet,Cobaye,Lapin,Hamster,Canard,Poussin,Hérisson", "Katze,Vögel,Hund,Reisfink,Capybara,Papagei,Meeri,Kaninchen,Hamster,Ente,Küken,Igel", "Gato,Aves,Cão,Calafate,Capivara,Papagaio,Cobaia,Coelho,Hamster,Pato,Pintinho,Ouriço", "Kucing,Burung,Anjing,Gelatik,Kapibara,Betet,Marmut,Kelinci,Hamster,Bebek,Anak ayam,Landak", "Mèo,Chim,Chó,Di Java,Capybara,Vẹt,Bọ ú,Thỏ,Hamster,Vịt,Gà con,Nhím", "แมว,นก,สุนัข,นกชวา,คาปิบารา,นกแก้ว,หนูแกสบี้,กระต่าย,แฮมสเตอร์,เป็ด,ลูกไก่,เม่นแคระ"],
  "knobs": ["音高,時長,音色包絡,氣息,音高微動,隨機種子", "Pitch,Duration,Timbre,Breath,Pitch drift,Seed", "音の高さ,長さ,音色,息の量,揺らぎ,シード", "음높이,길이,음색,숨소리,떨림,시드", "音高,时长,音色包络,气息,音高微动,随机种子", "Tono,Duración,Timbre,Aire,Variación,Semilla", "Hauteur,Durée,Timbre,Souffle,Dérive,Graine", "Tonhöhe,Dauer,Klang,Luft,Drift,Startwert", "Tom,Duração,Timbre,Ar,Variação,Semente", "Nada,Durasi,Warna,Napas,Variasi,Benih", "Cao độ,Độ dài,Âm sắc,Hơi,Độ lệch,Hạt", "ระดับ,เวลา,โทน,ลม,การสั่น,ค่าเริ่ม"],
};
const callNames = {
  "zh-Hant": typeof petNames === "undefined" ? names : petNames,
  ...{
    en: [
      "Rise-fall meow",
      "Rising meow",
      "Falling meow",
      "Two short mews",
      "Soft murmur",
      "Trill",
      "High mew",
      "Long meow",
      "Purr",
      "Hoarse growl",
      "Upward glide",
      "Downward glide",
      "Whistle",
      "Bell trills",
      "Warble",
      "Coo",
      "Chatter",
      "Hooked note",
      "Wing flutter",
      "Rasp",
      "Short bark",
      "Double bark",
      "Deep bark",
      "Bark series",
      "Growl",
      "Whimper",
      "Long howl",
      "Yelp",
      "Soft bark",
      "Bark to howl",
      "Single chirp",
      "Double chirp",
      "Crisp chirp",
      "Rising whistle",
      "Falling whistle",
      "Bouncy notes",
      "Low chirp",
      "Short warble",
      "Trill",
      "Fast chatter",
      "Soft whistle",
      "Double whistle",
      "Thin chirp",
      "Low grunt",
      "Short bark",
      "Low call",
      "Nasal call",
      "Long whistle",
      "Pulsing hum",
      "Short rasp",
      "Budgie · Chirp",
      "Budgie · Chat",
      "Budgie · Warble",
      "Budgie · Chirps",
      "Budgie · Rasp",
      "Cockatiel · Rise",
      "Cockatiel · Long",
      "Cockatiel · Loop",
      "Cockatiel · Trill",
      "Cockatiel · Rasp",
      "Long wheek",
      "Short wheek",
      "Low purr",
      "Chutting",
      "Soft hum",
      "Rising squeak",
      "Double squeak",
      "Trill",
      "Low rumble",
      "Rapid chirps",
    ],
    ja: [
      "山なりのミャー",
      "上がるミャー",
      "下がるミャー",
      "短いニャッ二声",
      "小さなつぶやき",
      "トリル",
      "高く短い声",
      "長いミャー",
      "ゴロゴロ",
      "かすれた低い声",
      "上昇音",
      "下降音",
      "口笛",
      "連続する鈴の音",
      "さえずり",
      "クークー",
      "小刻みな声",
      "折り返す音",
      "羽ばたくような震え",
      "しわがれ声",
      "短いワン",
      "ワンワン",
      "低い吠え声",
      "連続吠え",
      "うなり声",
      "クンクン",
      "遠吠え",
      "キャン",
      "小さなワン",
      "吠えてから遠吠え",
      "一声のチュン",
      "二声のチュン",
      "澄んだ短い声",
      "上がる口笛",
      "下がる口笛",
      "跳ねる音",
      "低いチュン",
      "短いさえずり",
      "震え声",
      "速いさえずり",
      "小さな口笛",
      "二声の口笛",
      "細い鳴き声",
      "低いグーグー",
      "短い吠え声",
      "低い鳴き声",
      "鼻にかかる声",
      "長い口笛",
      "脈打つ低音",
      "短いしわがれ声",
      "セキセイインコ・短い声",
      "セキセイインコ・おしゃべり",
      "セキセイインコ・さえずり",
      "セキセイインコ・連続鳴き",
      "セキセイインコ・かすれ声",
      "オカメインコ・上がる口笛",
      "オカメインコ・長い口笛",
      "オカメインコ・回る音",
      "オカメインコ・震える口笛",
      "オカメインコ・しわがれ声",
      "長いキュー",
      "短いキュッ",
      "低いゴロゴロ",
      "プップッ",
      "小さな鼻歌",
      "上がるキーキー",
      "キュッキュッ",
      "震える鳴き声",
      "低いゴーッという声",
      "せわしい鳴き声",
    ],
    ko: [
      "오르내리는 야옹",
      "올라가는 야옹",
      "내려가는 야옹",
      "짧게 두 번 야옹",
      "낮은 속삭임",
      "떨림 소리",
      "짧고 높은 울음",
      "긴 야옹",
      "골골송",
      "쉰 저음",
      "올림음",
      "내림음",
      "휘파람",
      "연속 방울음",
      "지저귐",
      "구구 소리",
      "재잘거림",
      "꺾이는 소리",
      "날갯짓 떨림",
      "거친 울음",
      "짧은 짖음",
      "두 번 짖기",
      "낮게 짖기",
      "연속 짖기",
      "으르렁",
      "낑낑거림",
      "긴 하울링",
      "깽 소리",
      "약한 짖음",
      "짖고 하울링",
      "한 번 짹",
      "두 번 짹",
      "맑고 짧은 울음",
      "올라가는 휘파람",
      "내려가는 휘파람",
      "톡톡 튀는 소리",
      "낮게 짹",
      "짧은 지저귐",
      "떨리는 울음",
      "빠른 재잘거림",
      "약한 휘파람",
      "두 번 휘파람",
      "가느다란 울음",
      "낮은 꿀꿀 소리",
      "짧은 짖음",
      "낮은 울음",
      "콧소리",
      "긴 휘파람",
      "맥동하는 저음",
      "짧고 거친 울음",
      "사랑앵무 · 짧은 짹",
      "사랑앵무 · 재잘거림",
      "사랑앵무 · 지저귐",
      "사랑앵무 · 연속 짹",
      "사랑앵무 · 쉰 울음",
      "왕관앵무 · 올림 휘파람",
      "왕관앵무 · 긴 휘파람",
      "왕관앵무 · 굽이치는 소리",
      "왕관앵무 · 떨림 휘파람",
      "왕관앵무 · 거친 울음",
      "긴 삐익",
      "짧은 삑",
      "낮은 그르렁",
      "짧은 꾸르륵",
      "작은 흥얼거림",
      "올라가는 찍 소리",
      "두 번 찍",
      "떨리는 울음",
      "낮은 울림",
      "빠른 짹짹 소리",
    ],
  },
};
const companionNames = {
  "zh-Hant":["短咕","雙咕","低吼","興奮輕鳴","磨牙","鼻息","吸氣","連咕","低沉呼嚕","上揚細叫","短吱","雙吱","細長鳴","快吱","上揚雙鳴","沙沙低叫","三連吱","磨齒","下滑音","長吱","嘎叫","雙嘎","連嘎","急嘎","粗嘎","幼鴨鳴","五連嘎","短鼻音","上揚嘎","低長嘎","短啾","雙啾","三聲啾","連續啾","下滑啾","呼喚","急啾","上揚啾","三聲長啾","低啾","噴氣","雙噴氣","連續吸鼻","重鼻息","低咕","細吱","喀喀","吸氣","三聲哼","呼嚕"],
  "en":["Grunt","Double grunt","Growl","Soft chirps","Tooth purr","Snuffles","Inhale","Grunt run","Low rumble","High squeak","Squeak","Two squeaks","Long peep","Quick squeaks","Rising pair","Rasp","Three squeaks","Chatter","Downsweep","Long squeak","Quack","Double quack","Quack run","Fast quacks","Rough quack","Duckling","Five quacks","Snorts","Rising quack","Low quack","Peep","Two peeps","Three peeps","Peep run","Falling peep","Contact call","Fast peeps","Rising peep","Long trio","Low peep","Huff","Two huffs","Sniff run","Snort","Grunt","Squeaks","Clicks","Inhale","Three grunts","Snore"],
  "ja":["短いブー","二声","うなり","小さな声","歯ぎしり","鼻息","吸う息","連続音","低いゴロゴロ","高い声","チュッ","二声","長い声","速い声","上昇二声","かすれ声","三声","歯音","下降音","長いチュー","ガー","二声","連続音","速い声","しゃがれ声","ひな","五声","鼻音","上昇音","低い声","ピヨ","二声","三声","連続音","下降音","呼び声","速い声","上昇音","長い三声","低い声","フッ","二声","鼻をひく音","荒い息","低い声","高い声","クリック音","吸う息","三声","いびき"],
  "ko":["짧은 꿀꿀","두 번","으르렁","작은 울음","이갈이","콧소리","들숨","연속음","낮은 울림","높은 소리","찍","두 번","긴 소리","빠른 찍찍","오름 두 번","쉰 소리","세 번","이갈이","내림음","긴 찍","꽥","두 번","연속음","빠른 꽥","거친 꽥","새끼 오리","다섯 번","콧소리","오름음","낮은 꽥","삐약","두 번","세 번","연속음","내림음","부름","빠른 삐약","오름음","긴 세 번","낮은 삐약","훅","두 번","연속 킁킁","거친 숨","낮은 소리","찍찍","딸깍","들숨","세 번","코골이"]
};
for (const lang of ["en","ja","ko"]) callNames[lang].push(...companionNames[lang]);
Object.assign(callNames, {
  "zh-Hans": [
    "拱形喵声", "上扬喵声", "下滑喵声", "两声短喵", "低声呢喃", "颤音", "高音短叫", "长音", "呼噜", "沙哑低鸣",
    "上滑音", "下滑音", "哨音", "连续短铃", "转音", "咕咕声", "碎鸣", "回勾音", "振翅颤音", "粗鸣",
    "短吠", "双吠", "低沉吠", "连吠", "低吼", "呜咽", "长嚎", "尖叫", "轻吠", "吠转嚎",
    "单啾", "双啾", "清脆短鸣", "上扬哨", "下弯哨", "跳音", "低啾", "短转音", "颤鸣", "快速碎鸣",
    "轻哨", "双哨", "细啾", "低咕", "短吠", "低鸣", "鼻音", "长哨", "脉冲低鸣", "粗哑短叫",
    "虎皮鹦鹉・短啾", "虎皮鹦鹉・碎语", "虎皮鹦鹉・转音", "虎皮鹦鹉・连啾", "虎皮鹦鹉・沙鸣", "玄凤鹦鹉・上哨", "玄凤鹦鹉・长哨", "玄凤鹦鹉・回旋", "玄凤鹦鹉・颤哨", "玄凤鹦鹉・粗叫",
    "长咻", "短咻", "低咕噜", "碎咕", "轻哼", "上扬吱声", "双吱", "颤叫", "低隆声", "急促啾声",
    "短咕", "双咕", "低吼", "兴奋轻鸣", "磨牙", "鼻息", "吸气", "连咕", "低沉呼噜", "上扬细叫",
    "短吱", "双吱", "细长鸣", "快吱", "上扬双鸣", "沙沙低叫", "三连吱", "磨齿", "下滑音", "长吱",
    "嘎叫", "双嘎", "连嘎", "急嘎", "粗嘎", "幼鸭鸣", "五连嘎", "短鼻音", "上扬嘎", "低长嘎",
    "短啾", "双啾", "三声啾", "连续啾", "下滑啾", "呼唤", "急啾", "上扬啾", "三声长啾", "低啾",
    "喷气", "双喷气", "连续吸鼻", "重鼻息", "低咕", "细吱", "喀喀", "吸气", "三声哼", "呼噜",
  ],
  "es": [
    "Maullido curvo", "Ascendente", "Descendente", "Dos maullidos", "Murmullo", "Trino", "Agudo", "Largo", "Ronroneo", "Gruñido",
    "Subida", "Bajada", "Silbido", "Campanillas", "Canto", "Arrullo", "Charla", "Nota curva", "Aleteo", "Rasposo",
    "Ladrido corto", "Doble ladrido", "Grave", "Serie", "Gruñido", "Gemido", "Aullido", "Chillido", "Suave", "Ladra y aúlla",
    "Pío", "Dos píos", "Pío claro", "Silbo alto", "Silbo bajo", "Saltos", "Pío grave", "Canto corto", "Trino", "Parloteo",
    "Silbo suave", "Doble silbo", "Pío fino", "Gruñido", "Ladrido", "Grave", "Nasal", "Silbo largo", "Pulso", "Rasposo",
    "Perico · Pío", "Perico · Charla", "Perico · Canto", "Perico · Serie", "Perico · Ronco", "Ninfa · Sube", "Ninfa · Largo", "Ninfa · Serie", "Ninfa · Trino", "Ninfa · Ronco",
    "Chillido largo", "Chillido corto", "Ronroneo", "Castañeo", "Zumbido", "Subida", "Dos chillidos", "Trino", "Retumbo", "Píos rápidos",
    "Gruñido", "Doble", "Ronco", "Píos suaves", "Dientes", "Resoplido", "Inhalación", "Serie", "Retumbo", "Chillido",
    "Chillido", "Doble", "Pío largo", "Rápido", "Par alto", "Ronco", "Triple", "Dientes", "Bajada", "Largo",
    "Cuac", "Dos cuac", "Serie", "Rápido", "Ronco", "Patito", "Cinco cuac", "Resoplido", "Subida", "Grave",
    "Pío", "Dos píos", "Tres píos", "Serie", "Bajada", "Llamada", "Rápido", "Subida", "Trío largo", "Grave",
    "Bufido", "Doble", "Olfateo", "Resoplido", "Gruñido", "Chillidos", "Clics", "Inhalación", "Tres gruñidos", "Ronquido",
  ],
  "fr": [
    "Miaulement", "Montant", "Descendant", "Deux cris", "Murmure", "Trille", "Aigu", "Long", "Ronron", "Grogne",
    "Montée", "Descente", "Sifflet", "Clochettes", "Chant", "Roucoulement", "Bavardage", "Note courbe", "Battements", "Râle",
    "Aboiement", "Double", "Grave", "Série", "Gronde", "Plainte", "Hurlement", "Cri", "Doux", "Hurle à la fin",
    "Pépiement", "Double", "Clair", "Sifflet haut", "Sifflet bas", "Rebonds", "Grave", "Chant bref", "Trille", "Babil",
    "Sifflet doux", "Double sifflet", "Cri fin", "Grogne", "Aboiement", "Grave", "Nasal", "Sifflet long", "Pulsation", "Râle",
    "Perruche · Cri", "Perruche · Jeu", "Perruche · Air", "Perruche · Duo", "Perruche · Râle", "Calop. · Haut", "Calop. · Son", "Calop. · Bis", "Calop. · Trille", "Calop. · Cri",
    "Cri long", "Cri bref", "Ronron", "Claquement", "Bourdon", "Montée", "Double cri", "Trille", "Grondement", "Cris rapides",
    "Grogne", "Double", "Grondement", "Cris doux", "Dents", "Reniflement", "Inspiration", "Série", "Ronron", "Aigu",
    "Cri", "Deux cris", "Long", "Rapide", "Duo montant", "Râle", "Trois cris", "Dents", "Descente", "Cri long",
    "Coin", "Coin-coin", "Série", "Rapide", "Rauque", "Caneton", "Cinq cris", "Souffle", "Montant", "Grave",
    "Piou", "Deux cris", "Trois cris", "Série", "Descente", "Appel", "Rapide", "Montée", "Trio long", "Grave",
    "Souffle", "Double", "Reniflement", "Ébrouement", "Grogne", "Cris", "Clics", "Inspiration", "Trois sons", "Ronflement",
  ],
  "de": [
    "Miaubogen", "Steigend", "Fallend", "Zwei Miaus", "Murmeln", "Triller", "Hoch", "Lang", "Schnurren", "Knurren",
    "Anstieg", "Abstieg", "Pfiff", "Glocken", "Gesang", "Gurren", "Zwitschern", "Bogen", "Flattern", "Raspeln",
    "Kurz bellen", "Zweimal", "Tief bellen", "Bellfolge", "Knurren", "Winseln", "Heulen", "Jaulen", "Leise", "Bellheulen",
    "Piep", "Doppelpiep", "Hell", "Pfiff hoch", "Pfiff tief", "Sprünge", "Tief", "Kurzgesang", "Triller", "Geplapper",
    "Sanfter Pfiff", "Doppelpfiff", "Fein", "Grunzen", "Bellen", "Tiefruf", "Nasal", "Langpfiff", "Puls", "Kratzen",
    "Welli · Piep", "Welli · Plausch", "Welli · Lied", "Welli · Folge", "Welli · Rau", "Nymph · Hoch", "Nymph · Lang", "Nymph · Folge", "Nymph · Trill", "Nymph · Rau",
    "Langquiek", "Kurzquiek", "Schnurren", "Tuckern", "Summen", "Steigend", "Doppelruf", "Triller", "Brummen", "Schnell",
    "Grunzen", "Doppelruf", "Knurren", "Leise", "Zahnreiben", "Schnaufen", "Einatmen", "Serie", "Brummen", "Hoch",
    "Quiek", "Zweimal", "Lang", "Schnell", "Anstieg", "Rau", "Dreimal", "Nagen", "Abstieg", "Langquiek",
    "Quak", "Zweimal", "Serie", "Schnell", "Rau", "Küken", "Fünf Rufe", "Schnauben", "Steigend", "Tief",
    "Piep", "Zweimal", "Dreimal", "Serie", "Fallend", "Kontaktruf", "Schnell", "Steigend", "Langes Trio", "Tief",
    "Pusten", "Zweimal", "Schnüffeln", "Schnaufen", "Grunzen", "Quieken", "Klicken", "Einatmen", "Dreimal", "Schnarchen",
  ],
  "pt": [
    "Miado curvo", "Subindo", "Descendo", "Dois miados", "Murmúrio", "Trinado", "Agudo", "Longo", "Ronronar", "Rosnado",
    "Subida", "Descida", "Assobio", "Sinos", "Canto", "Arrulho", "Tagarelar", "Nota curva", "Asas", "Rouco",
    "Latido curto", "Duplo", "Grave", "Série", "Rosnado", "Choro", "Uivo", "Ganido", "Suave", "Latido e uivo",
    "Pio", "Dois pios", "Claro", "Assobio alto", "Assobio baixo", "Saltos", "Pio grave", "Canto curto", "Trinado", "Conversa",
    "Assobio leve", "Duplo", "Pio fino", "Grunhido", "Latido", "Grave", "Nasal", "Longo", "Pulsação", "Rouco",
    "Periquito · Pio", "Periquito · Fala", "Periquito · Som", "Periquito · Trio", "Periquito · Ar", "Calopsita · Alto", "Calopsita · Pio", "Calopsita · Eco", "Calopsita · Trilo", "Calopsita · Ar",
    "Grito longo", "Grito curto", "Ronronar", "Estalos", "Zumbido", "Subida", "Duplo", "Trinado", "Rumor", "Pios rápidos",
    "Grunhido", "Duplo", "Rosnado", "Pios suaves", "Dentes", "Bufar", "Inalar", "Série", "Rumor", "Agudo",
    "Grito", "Duplo", "Pio longo", "Rápido", "Par alto", "Rouco", "Triplo", "Dentes", "Descida", "Longo",
    "Quá", "Quá-quá", "Série", "Rápido", "Rouco", "Patinho", "Cinco sons", "Bufar", "Subida", "Grave",
    "Pio", "Dois pios", "Três pios", "Série", "Descida", "Chamado", "Rápido", "Subida", "Trio longo", "Grave",
    "Sopro", "Duplo", "Cheirar", "Bufar", "Grunhido", "Gritos", "Cliques", "Inalar", "Três sons", "Ronco",
  ],
  "id": [
    "Meong busur", "Naik", "Turun", "Dua meong", "Gumam", "Getar", "Tinggi", "Panjang", "Dengkur", "Geram",
    "Naik", "Turun", "Siul", "Lonceng", "Kicau", "Dekut", "Celoteh", "Lengkung", "Kepak", "Serak",
    "Guk pendek", "Dua kali", "Dalam", "Beruntun", "Geram", "Rengek", "Lolongan", "Pekik", "Pelan", "Guk melolong",
    "Cip", "Dua cip", "Jernih", "Siul naik", "Siul turun", "Pantul", "Rendah", "Kicau pendek", "Getar", "Celoteh",
    "Siul pelan", "Dua siul", "Tipis", "Gerutu", "Guk", "Rendah", "Sengau", "Siul panjang", "Denyut", "Serak",
    "Parkit · Cip", "Parkit · Obrol", "Parkit · Lagu", "Parkit · Seri", "Parkit · Serak", "Falk · Naik", "Falk · Lama", "Falk · Ulang", "Falk · Getar", "Falk · Serak",
    "Pekik lama", "Pekik cepat", "Dengkur", "Kertak", "Senandung", "Naik", "Dua pekik", "Getar", "Gemuruh", "Cip cepat",
    "Gerutu", "Dua kali", "Geram", "Cip pelan", "Gigi", "Dengus", "Tarik napas", "Beruntun", "Gemuruh", "Pekik",
    "Cit", "Dua cit", "Panjang", "Cepat", "Dua naik", "Serak", "Tiga cit", "Gigi", "Turun", "Cit panjang",
    "Kwek", "Dua kali", "Beruntun", "Cepat", "Serak", "Anak bebek", "Lima kali", "Dengus", "Naik", "Rendah",
    "Ciap", "Dua kali", "Tiga kali", "Beruntun", "Turun", "Panggilan", "Cepat", "Naik", "Trio lama", "Rendah",
    "Embus", "Dua kali", "Endus", "Dengus", "Gerutu", "Pekik", "Klik", "Tarik napas", "Tiga kali", "Dengkur",
  ],
  "vi": [
    "Meo vòng", "Đi lên", "Đi xuống", "Hai meo", "Rì rầm", "Rung", "Cao", "Dài", "Rừ rừ", "Gầm",
    "Lên", "Xuống", "Huýt", "Chuông", "Hót", "Gù", "Líu lo", "Nốt cong", "Vỗ cánh", "Khàn",
    "Sủa ngắn", "Hai tiếng", "Sủa trầm", "Liên tục", "Gầm", "Rên", "Hú", "Kêu ré", "Nhẹ", "Sủa rồi hú",
    "Chíp", "Hai chíp", "Trong", "Huýt lên", "Huýt xuống", "Nảy", "Trầm", "Hót ngắn", "Rung", "Líu lo",
    "Huýt nhẹ", "Hai huýt", "Mảnh", "Ụt", "Sủa", "Trầm", "Mũi", "Huýt dài", "Nhịp", "Khàn",
    "Yến phụng · Kêu", "Yến phụng · Nói", "Yến phụng · Hót", "Yến phụng · Bộ", "Yến phụng · Rè", "Vẹt mào · Lên", "Vẹt mào · Dài", "Vẹt mào · Lặp", "Vẹt mào · Rung", "Vẹt mào · Khàn",
    "Rít dài", "Rít ngắn", "Rừ rừ", "Lách cách", "Ù nhẹ", "Lên", "Hai tiếng", "Rung", "Rền", "Chíp nhanh",
    "Ụt", "Hai tiếng", "Gầm", "Chíp nhẹ", "Nghiến răng", "Khịt mũi", "Hít", "Liên tục", "Rền", "Cao",
    "Chít", "Hai chít", "Dài", "Nhanh", "Hai nốt lên", "Khàn", "Ba chít", "Cắn răng", "Xuống", "Chít dài",
    "Cạp", "Hai cạp", "Liên tục", "Nhanh", "Khàn", "Vịt con", "Năm tiếng", "Khịt", "Lên", "Trầm",
    "Chíp", "Hai chíp", "Ba chíp", "Liên tục", "Xuống", "Gọi", "Nhanh", "Lên", "Ba nốt dài", "Trầm",
    "Phì", "Hai tiếng", "Hít ngắn", "Khịt mũi", "Ụt", "Chít", "Tách", "Hít", "Ba tiếng", "Ngáy",
  ],
  "th": [
    "เหมียวโค้ง", "สูงขึ้น", "ต่ำลง", "สองครั้ง", "พึมพำ", "รัว", "สูง", "ยาว", "คราง", "ขู่",
    "สูงขึ้น", "ต่ำลง", "ผิวปาก", "กระดิ่ง", "ร้องเพลง", "คู", "เจื้อยแจ้ว", "โค้ง", "กระพือปีก", "แหบ",
    "เห่าสั้น", "สองครั้ง", "เห่าต่ำ", "เห่าต่อเนื่อง", "ขู่", "คราง", "หอน", "ร้องแหลม", "เห่าเบา", "เห่าหอน",
    "จิ๊บ", "สองครั้ง", "ใส", "หวีดขึ้น", "หวีดลง", "เด้ง", "ต่ำ", "เพลงสั้น", "รัว", "เจื้อยแจ้ว",
    "หวีดเบา", "สองครั้ง", "เสียงบาง", "คราง", "เห่า", "ต่ำ", "ขึ้นจมูก", "หวีดยาว", "เป็นจังหวะ", "แหบ",
    "หงส์หยก จิ๊บ", "หงส์หยก คุย", "หงส์หยก ร้อง", "หงส์หยก รัว", "หงส์หยก แหบ", "ค็อกคาเทล สูง", "ค็อกคาเทล ยาว", "ค็อกคาเทล ซ้ำ", "ค็อกคาเทล รัว", "ค็อกคาเทล แหบ",
    "ร้องยาว", "ร้องสั้น", "คราง", "กระทบ", "ฮัม", "สูงขึ้น", "สองครั้ง", "รัว", "ต่ำ", "จิ๊บเร็ว",
    "คราง", "สองครั้ง", "ขู่", "จิ๊บเบา", "ขบฟัน", "ฟุดฟิด", "สูดลม", "ต่อเนื่อง", "ครางต่ำ", "แหลม",
    "จี๊ด", "สองครั้ง", "ยาว", "เร็ว", "คู่สูง", "แหบ", "สามครั้ง", "ฟัน", "ต่ำลง", "จี๊ดยาว",
    "ก๊าบ", "สองครั้ง", "ต่อเนื่อง", "เร็ว", "แหบ", "ลูกเป็ด", "ห้าครั้ง", "พ่นลม", "สูงขึ้น", "ต่ำ",
    "เจี๊ยบ", "สองครั้ง", "สามครั้ง", "ต่อเนื่อง", "ต่ำลง", "เรียก", "เร็ว", "สูงขึ้น", "สามเสียงยาว", "ต่ำ",
    "ฟู่", "สองครั้ง", "ดม", "พ่นลม", "คราง", "จี๊ด", "คลิก", "สูดลม", "สามครั้ง", "กรน",
  ],
});
const moreLanguages = {"zh-Hans": "简中", "es": "Español", "fr": "Français", "de": "Deutsch", "pt": "Português", "id": "Indonesia", "vi": "Tiếng Việt", "th": "ไทย"};
const languages = ["zh-Hant", "en", "ja", "ko", ...Object.keys(moreLanguages)];

function bindLanguage(render) {
  const picker = document.getElementById("lang");
  for(const [key,title] of Object.entries(moreLanguages))picker.add(new Option(title,key));
  const key = "synthLanguage";
  function apply(lang, persist) {
    if (!languages.includes(lang)) return;
    picker.value = lang;
    document.documentElement.lang = lang;
    render(lang);
    if (persist)
      try {
        localStorage.setItem(key, lang);
      } catch {}
    const url = new URL(location.href);
    if (url.searchParams.has("lang") && url.searchParams.get("lang") !== lang) {
      url.searchParams.set("lang", lang);
      try {
        history.replaceState(history.state, "", url);
      } catch {}
    }
  }
  function saved() {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  const requested = new URLSearchParams(location.search).get("lang");
  const initial = languages.includes(requested) ? requested : saved();
  const preferred=navigator.languages.map(code=>{
    if(/^zh-(CN|SG|Hans)/i.test(code))return "zh-Hans";
    return code.startsWith("zh")?"zh-Hant":code.split("-")[0];
  }).find(lang=>languages.includes(lang));
  apply(languages.includes(initial) ? initial : preferred || "zh-Hant", true);
  picker.onchange = () => apply(picker.value, true);
  addEventListener("storage", (e) => {
    if (e.key === key && e.newValue !== picker.value) apply(e.newValue, false);
  });
  addEventListener("pageshow", (e) => {
    if (e.persisted && saved() !== picker.value) apply(saved(), false);
  });
}

if (location.protocol !== "file:" && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

// The pile is procedural so the same layered puppet works in the offline HTML.
let puppetSerial = 0;
function animalArt(group, variant=0) {
  const id="plush"+(++puppetSerial);
  const [light,coat,rim]=[
    ["#ffda97","#f99a39","#ad4f20"],["#aad9ff","#548adb","#263872"],
    ["#ffedd1","#dd985c","#934522"],["#fff","#fff3ed","#d1aaa0"],
    ["#f5c08b","#ce8645","#854023"],["#fffbd4","#ffdd52","#d38a25"],
    ["#fff9f0","#eca153","#9f4b28"],["#fff","#fff1e8","#cd948d"],
    ["#fff3cd","#efaf66","#ae5726"],["#fff","#fffcdb","#cf9b54"],
    ["#fffcc2","#ffdf46","#e49319"],["#fff0ce","#f7d19c","#a85c35"]
  ][group];
  const bird=[1,3,5,9,10].includes(group);
  const tilt=[0,7,-6,4,0,-9,10,-4,5,-8][variant];
  const fill=name=>'url(#'+id+name+')';
  const ellipse=(x,y,a,b,c,extra='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'" '+extra+'/>';
  const shape=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
  const pair=s=>s+'<g transform="translate(160 0) scale(-1 1)">'+s+'</g>';
  const gradient=(name,a,b,c)=>'<radialGradient id="'+id+name+'" cx=".38" cy=".27" r=".77"><stop stop-color="'+a+'"/><stop offset=".54" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>';
  const fur=fill('coat'),cream=fill('milk'),pink=fill('rose');
  let ears=ellipse(40,57,21,22,fur)+ellipse(40,57,13,14,pink);
  if(group===7) ears='<g transform="rotate(-14 55 62)">'+ellipse(55,41,15,36,fur)+ellipse(55,42,9,27,pink)+'</g>';
  if(group===0) ears=shape('M20 79Q17 5 35 22L68 48Z',fur)+shape('M28 62L30 32L53 49Z',pink);
  if(group===2) ears=ellipse(32,77,21,36,fill("brown"),'transform="rotate(26 32 77)"');
  if(bird) ears=shape('M73 56Q49 21 77 35Q76 12 92 25L85 55',fur);
  if(group===3||group===1)ears="";
  if(group===5)ears=shape("M65 51Q30 44 28 19Q54 39 70 30L47 8Q101 16 96 52",fur);
  if(group===4)ears=ellipse(35,58,13,14,fill('brown'));
  if(group===6)ears=ellipse(34,61,18,12,fill('brown'));
  if(group===11){
    ears='';
    for(let i=0;i<17;i++) ears+='<g transform="rotate('+(-100+i*12.5)+' 80 93)">'+shape('M57 63Q58 43 74 '+(16+6*(i%2))+'Q91 34 95 65Z',fill('brown'))+'</g>';
  }
  const markings=[
    pair(shape("M55 43Q66 62 59 62L48 46M74 40L80 61L80 39",rim)+shape("M17 83L37 89L16 92M16 95L38 96L19 101",rim)),
    shape("M18 101Q25 83 60 85Q117 82 142 106Q81 153 18 101",fill("milk")),
    ellipse(48,76,25,30,fill("brown"))+shape("M67 40Q85 36 93 40L86 84H73Z",cream),
    pair(ellipse(41,87,18,20,cream)),
    ellipse(80,99,38,27,fill("brown")),
    pair(ellipse(36,97,13,14,fill("bill"))),
    shape("M37 64Q49 41 78 40L63 94L23 94Z",fill("brown"))
  ][group]||"";
  const muzzle=bird||group===4?'':pair(ellipse(67,102,23,18,cream));
  const eyes=[2,4,8].includes(variant)?'<path d="M43 85Q51 73 60 82" fill="none" stroke="#462722" stroke-linecap="round" stroke-width="5"/>':
    ellipse(52,80,7,9,fill("eye"))+ellipse(50,77,2.1,2.5,'white');
  const lip=bird?ellipse(80,97,group===9?23:14,group===3?11:8,group===3?pink:fill("bill")):
    ellipse(80,94,group===11?10:7,5,group===7?pink:fill("eye"));
  const mouth=bird ? ellipse(80,103,group===9?19:12,10,"#cb5624")+ellipse(80,101,group===9?17:10,6,"#76271d"):
    shape("M69 100Q80 104 91 100Q92 118 80 118Q68 118 69 100","#69222b")+ellipse(80,112,8,5,"#ff8a86");
  const bib=[0,2,6,8,11].includes(group)?shape('M21 102Q37 87 58 92Q76 50 92 84Q132 89 139 104Q125 129 80 129Q33 128 21 102',cream):'';
  return '<svg aria-hidden="true" viewBox="0 0 160 140"><defs>'+
    gradient("coat",light,coat,rim)+gradient("milk","#fffefa","#fff1d9","#d8ac86")+
    gradient("brown","#c08960","#894a2e","#46291e")+gradient("rose","#ffd1c3","#ff9888","#bc5d4d")+
    gradient("bill","#ffe880","#ffa429","#e46519")+gradient("eye","#613e35","#321d20","#140a11")+
    '<filter id="'+id+'pile" color-interpolation-filters="sRGB"><feTurbulence baseFrequency=".53" numOctaves="3" type="fractalNoise" seed="8" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="3.6" xChannelSelector="R" yChannelSelector="G" result="wool"/><feColorMatrix in="grain" type="saturate" values="0"/><feComposite in2="wool" operator="in"/><feBlend in2="wool" mode="soft-light"/></filter></defs>'+
    '<g transform="rotate('+tilt+' 80 75)"><g filter="'+fill("pile")+'">'+
    (group===11?ears:pair('<g class="ear">'+ears+'</g>'))+
    shape("M15 94C15 24 145 20 145 94C145 143 15 143 15 94",fur)+markings+bib+muzzle+
    pair('<g class="cheek">'+ellipse(36,97,10,6,pink)+'</g>')+'</g>'+
    pair('<g class="lid">'+eyes+'</g>')+
    '<g class="jaw" style="--rest:'+(variant%3===0?.69:.12)+'">'+mouth+'</g><g class="snout">'+lip+'</g>'+'</g></svg>';
}

const motionPreference=matchMedia("(prefers-reduced-motion: reduce)");
const puppetStyle=document.createElement("style");
puppetStyle.textContent=`
.cheek{opacity:.46;transform-origin:36px 97px}
.performing .cheek{opacity:var(--blush);transform:scale(var(--puff))}
.performing .lid{translate:0 var(--gaze)}
.jaw{transform-origin:80px 97px;transform:scaleY(var(--rest))}
.performing{background-image:none!important}
.performing svg{display:block;width:100%;height:100%}
.performing .jaw{transform:scale(var(--width),var(--jaw))}
.performing .lid{transform-origin:52px 81px;animation:blink var(--blink) .04s infinite}
.performing .ear{transform-origin:52px 62px;transform:rotate(var(--angle));transition:transform 85ms ease-out}
@keyframes blink{0%,10%,22%,100%{transform:scaleY(1)}16%{transform:scaleY(.1)}}
.performing .snout{transform:translateY(var(--lift))}
@media(prefers-reduced-motion:reduce){.performing *{animation:none!important;transition:none!important}}
`;
document.head.append(puppetStyle);
function perform(el,index,energy){
  if(!el || motionPreference.matches)return;
  if(!el.classList.contains("performing")){
    if(!el.firstElementChild){
      el.innerHTML=animalArt(Math.floor(index/50),Math.floor(index/5)%10);
      el.dataset.temporary="1";
    }
    el.style.setProperty("--blink",1.1+(index%9)*.12+"s");
    el.classList.add("performing");
  }
  // Fast attack, slower jaw release. Use elapsed time, independent of display rate.
  const now=performance.now(), prev=el.motion || {time:now-20,value:0};
  const target=Math.sqrt(Math.min(1,Math.max(0,energy-.018)));
  const bird=[1,3,5,9,10].includes(Math.floor(index/50));
  const tau=target>prev.value ? (bird?10:20) : (bird?37:74);
  const v=target+(prev.value-target)*Math.exp((prev.time-now)/tau);
  el.motion={time:now,value:v};
  // Cheeks swell on mammal calls, birds lift their eyes on sharp attacks.
  el.style.setProperty("--puff",1+v*(bird?.16:.39));
  el.style.setProperty("--blush",.46+v*.45);
  el.style.setProperty("--gaze",(-v*(bird?3:1.8))+"px");
  el.style.setProperty("--jaw",.08+v);
  el.style.setProperty("--width",1.02-v*.2);
  el.style.setProperty("--angle",(v*12-4)+"deg");
  el.style.setProperty("--lift",(-v*(bird?4:1.8))+"px");
}
function restPuppets(){
  document.querySelectorAll(".performing").forEach(el=>{
    el.classList.remove("performing");
    delete el.motion;
    for(const key of ["jaw","width","angle","lift","blink","puff","blush","gaze"])el.style.removeProperty("--"+key);
    if(el.dataset.temporary){el.replaceChildren();delete el.dataset.temporary}
  });
}
