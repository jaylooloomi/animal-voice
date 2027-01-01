(() => {
  const t = (line) => line.split("|")[languages.indexOf(locale)];
  function desk(id, area, icon, labels, setup) {
    const open = document.createElement("button"),
      d = document.createElement("dialog");
    open.id = id + "Open";
    open.setAttribute("aria-haspopup", "dialog");
    $("#hub-" + area).append(open);
    d.id = id;
    d.className = "desk63";
    d.innerHTML =
      '<div class="top63"><h2></h2><button>×</button></div><div></div>';
    d.setAttribute("aria-labelledby", id + "Title");
    d.querySelector("h2").id = id + "Title";
    document.body.append(d);
    const translate = () => {
      open.textContent = d.querySelector("h2").textContent =
        icon + " " + t(labels);
      d.querySelector("button").ariaLabel = gameText("close");
    };
    translate();
    new MutationObserver(translate).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    });
    d.querySelector("button").onclick = () => d.close();
    open.onclick = () => {
      halt();
      silence();
      d.showModal();
      d.scrollTop = 0;
      const box = d.lastElementChild;
      box.replaceChildren();
      setup(box, d);
    };
    activityLinks["#" + id] = open.id;
  }
  function save(data, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(data);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  function read(k, defaultValue) {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? defaultValue;
    } catch {
      return defaultValue;
    }
  }
  function write(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  }
  function menu(select, id) {
    select.replaceChildren(
      ...Array.from(
        petIndex.keys(),
        (k) => new Option(animalName(k.slice(0, -2)) + " · " + k, k),
      ),
    );
    select.value = id;
  }
  window.VoiceDesk = { t, desk, save, read, write, menu };
  desk(
    "lab",
    "create",
    "🔬",
    "聲音實驗室|Sound lab|音声ラボ|소리 실험실|声音实验室|Laboratorio|Laboratoire|Klanglabor|Laboratório|Lab suara|Phòng âm thanh|ห้องทดลองเสียง",
    (box, d) => {
      const label = t(
        "參考錄音|Reference audio|参照音源|참조 녹음|参考录音|Referencia|Référence|Referenz|Referência|Referensi|Tham chiếu|เสียงอ้างอิง",
      );
      box.innerHTML =
        '<div class="bar63 labPlayer"><i aria-hidden="true"></i><select aria-label="' +
        tr("animals") +
        '"></select><button class="gold">▶</button><button>■</button></div><div class="sheet63">…</div><a href="reports/spectral.json" download>↓ JSON · 600</a><div class="sheet63"><label>' +
        label +
        ' · ≤ 8 MB<input type="file" accept="audio/*"></label><div class="bar63" hidden><button>▶ A</button><button>▶ B</button><button>👁 ' +
        label +
        "</button></div><output></output></div>";
      const [play, stop, a, b, reveal] = box.querySelectorAll("button"),
        s = box.querySelector("select"),
        file = box.querySelector("input"),
        out = box.querySelector("output");
      menu(s, selectedId);
      const player=box.querySelector(".labPlayer");
      const portrait=()=>{const n=petIndex.get(s.value);player.querySelector("i").innerHTML=animalArt(Math.floor(n/50),Math.floor(n/5)%10)};
      portrait();
      const transport=shape=>'<svg viewBox="0 0 28 28" aria-hidden="true" fill="currentColor">'+shape+'</svg>';
      play.innerHTML=transport('<path d="M5 3Q5 1 7 2L26 13Q28 14 26 15L7 26Q5 27 5 25Z"/>');
      stop.innerHTML=transport('<rect x="3" y="3" width="22" height="22" rx="3"/>');
      play.ariaLabel=t("播放|Play|再生|재생|播放|Reproducir|Lire|Abspielen|Reproduzir|Putar|Phát|เล่น");
      stop.ariaLabel=tr("stop");
      const upload=box.lastElementChild;
      upload.classList.add("labUpload");
      upload.after(box.querySelector("a"));
      const duration=t("時長|Duration|長さ|길이|时长|Duración|Durée|Dauer|Duração|Durasi|Thời lượng|ระยะเวลา");
      const pitch=t("基頻|Pitch|基本周波数|기본 주파수|基频|Frecuencia base|Fréquence de base|Grundfrequenz|Frequência base|Frekuensi dasar|Tần số cơ bản|ความถี่พื้นฐาน");
      const similar=t("相近叫聲|Similar call|似た声|비슷한 소리|相似叫声|Sonido similar|Son similaire|Ähnlicher Ruf|Som parecido|Suara mirip|Âm tương tự|เสียงคล้ายกัน");
      let audio,
        source,
        ref,
        order,
        rows,
        seq = 0;
      const reset = () => {
        source?.stop();
        source = null;
      };
      stop.onclick = reset;
      function ctx() {
        if (!audio) audio = new AudioContext();
        audio.resume();
        return audio;
      }
      d.onclose = () => {
        seq++;
        reset();
        audio?.close();
      };
      function listen(real) {
        reset();
        if (!+level.value) {
          out.textContent = tr("請調高音量");
          return;
        }
        const c = ctx();
        source = c.createBufferSource();
        if (real) source.buffer = ref;
        else {
          const x = petSamples(petIndex.get(s.value));
          source.buffer = c.createBuffer(1, x.length, 48000);
          source.buffer.copyToChannel(x, 0);
        }
        const g = c.createGain();
        g.gain.value = (+level.value / 100) * 0.7;
        source.connect(g).connect(c.destination);
        source.start();
      }
      play.onclick = () => listen(false);
      a.onclick = () => listen(order);
      b.onclick = () => listen(!order);
      a.parentElement.style.display = "none";
      reveal.onclick = () => {
        out.textContent = label + " → " + (order ? "A" : "B");
      };
      file.onchange = async () => {
        const f = file.files[0],
          token = ++seq;
        reset();
        a.parentElement.style.display = "none";
        out.textContent = "";
        if (!f || f.size > 8e6) {
          out.textContent = "≤ 8 MB";
          return;
        }
        try {
          const buf = await ctx().decodeAudioData(await f.arrayBuffer());
          if (token !== seq) return;
          ref = buf;
          shuffleAB();
          a.parentElement.hidden = false;
          a.parentElement.style.display = "flex";
        } catch {
          out.textContent = tr("error");
        }
      };
      function shuffleAB() {
        order = Math.random() < 0.5;
        out.textContent = "";
      }
      function draw() {
        reset();
        shuffleAB();
        if (!rows) return;
        portrait();
        const r = rows.find((x) => x.id === s.value);
        box.querySelector(".sheet63").innerHTML =
          "<dl>" +
          [
            [duration, r.ms + " ms"],
            [pitch+" · F₀", (r.pitch || "—") + " Hz"],
            ["FFT ↑ Hz", r.peaks.join(" · ")],
            [
              t(
                "頻譜重心|Centroid|スペクトル重心|스펙트럼 중심|频谱重心|Centroide|Centroïde|Schwerpunkt|Centroide|Sentroid|Trọng tâm|จุดศูนย์กลาง",
              ),
              r.centroid + " Hz",
            ],
            [label, r.reference + " Hz"],
            ["P10 / max", r.floor + " dB"],
            ["≥ 0 dBFS", r.clip],
            ["|x| ↔", r.edge],

          ]
            .map(([k, v]) => '<div><dt>' + k + "</dt><dd>" + v + "</dd></div>")
            .join("") +
          '</dl><div class="bar63 labCompare"><span>'+similar+" · "+r.similarity+'%</span><button>▶ ' +
          r.nearest +
          "</button><label>" +
          t(
            "自然度|Naturalness|自然さ|자연스러움|自然度|Naturalidad|Naturel|Natürlichkeit|Naturalidade|Kealamian|Tự nhiên|ความเป็นธรรมชาติ",
          ) +
          " <select><option>—</option>" +
          [1, 2, 3, 4, 5]
            .map(
              (n) => '<option value="' + n + '">' + "★".repeat(n) + "</option>",
            )
            .join("") +
          "</select></label></div>";
        const stars = box.querySelector(".sheet63 select"),
          key = "voice.stars." + r.id;
        stars.value = read(key, "—");
        stars.onchange = () => write(key, stars.value);
        box.querySelector(".sheet63 button").onclick = () => {
          s.value = r.nearest;
          draw();
          listen(false);
        };
      }
      s.onchange = draw;
      fetch("reports/spectral.json?v=stage63")
        .then((r) => r.json())
        .then((data) => {
          rows = data;
          draw();
        })
        .catch(() => (box.querySelector(".sheet63").textContent = tr("error")));
    },
  );
})();
