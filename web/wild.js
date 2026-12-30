// The expansion uses an independent WASM instance, leaving all original preset IDs untouched.
(() => {
  const keys =
    "owl goose rooster frog sheep cow horse pig fox monkey elephant lion".split(
      " ",
    );
  const icons = Array.from("🦉🪿🐓🐸🐑🐄🐴🐷🦊🐒🐘🦁");
  const words = [
    "野外音庫|變體|貓頭鷹|鵝|公雞|青蛙|綿羊|乳牛|馬|豬|狐狸|猴子|大象|獅子",
    "Wild calls|Variant|Owl|Goose|Rooster|Frog|Sheep|Cow|Horse|Pig|Fox|Monkey|Elephant|Lion",
    "野生の声|種類|フクロウ|ガチョウ|雄鶏|カエル|ヒツジ|ウシ|ウマ|ブタ|キツネ|サル|ゾウ|ライオン",
    "야생의 소리|변형|올빼미|거위|수탉|개구리|양|소|말|돼지|여우|원숭이|코끼리|사자",
    "野外音库|变体|猫头鹰|鹅|公鸡|青蛙|绵羊|奶牛|马|猪|狐狸|猴子|大象|狮子",
    "Voces silvestres|Variante|Búho|Ganso|Gallo|Rana|Oveja|Vaca|Caballo|Cerdo|Zorro|Mono|Elefante|León",
    "Cris sauvages|Variante|Hibou|Oie|Coq|Grenouille|Mouton|Vache|Cheval|Cochon|Renard|Singe|Éléphant|Lion",
    "Tierstimmen|Variante|Eule|Gans|Hahn|Frosch|Schaf|Kuh|Pferd|Schwein|Fuchs|Affe|Elefant|Löwe",
    "Sons selvagens|Variante|Coruja|Ganso|Galo|Sapo|Ovelha|Vaca|Cavalo|Porco|Raposa|Macaco|Elefante|Leão",
    "Suara alam|Variasi|Burung hantu|Angsa|Ayam jantan|Katak|Domba|Sapi|Kuda|Babi|Rubah|Monyet|Gajah|Singa",
    "Tiếng muông thú|Biến thể|Cú mèo|Ngỗng|Gà trống|Ếch|Cừu|Bò|Ngựa|Lợn|Cáo|Khỉ|Voi|Sư tử",
    "เสียงสัตว์ป่า|รูปแบบ|นกฮูก|ห่าน|ไก่ตัวผู้|กบ|แกะ|วัว|ม้า|หมู|สุนัขจิ้งจอก|ลิง|ช้าง|สิงโต",
  ].map((row) => row.split("|"));
  const word = (i) => words[languages.indexOf(locale)][i];
  const name = (k, i = languages.indexOf(locale)) =>
    words[i][keys.indexOf(k) + 2];
  const url = new URL(
    "wild.wasm" + new URL(document.currentScript.src).search,
    document.currentScript.src,
  );
  let engine;
  async function samples(k, preset) {
    const index = keys.indexOf(k);
    if (index < 0 || !Number.isInteger(preset) || preset < 1 || preset > 50)
      throw RangeError("Wild preset");
    if (!engine)
      engine = fetch(url)
        .then((r) => r.arrayBuffer())
        .then((b) => WebAssembly.instantiate(b))
        .then((m) => m.instance.exports)
        .catch((e) => {
          engine = null;
          throw e;
        });
    const api = await engine;
    const n = api.render(index, preset);
    if (!n) throw RangeError("Wild render");
    return new Float32Array(api.memory.buffer, api.data(), n).slice();
  }
  window.voiceWild = { keys, name, samples, rate: 48000, icons };
  const open = document.createElement("button");
  open.id = "wildOpen";
  open.setAttribute("aria-haspopup", "dialog");
  $("#hub-explore").append(open);
  const d = document.createElement("dialog");
  d.className = "wild";
  d.id = "wildBank";
  d.setAttribute("aria-labelledby", "wildTitle");
  d.innerHTML =
    '<div class="quizHead"><h2 id="wildTitle"></h2><button id="wildClose">×</button></div><div id="wildSpecies"></div><div id="wildTools"><b></b><div id="wildVariant"></div><button id="wildSave">↓ WAV</button></div><output role="status"></output><div id="wildCalls"></div><section id="wildStats"><h3></h3><dl></dl><a download>↓ JSON · 600</a></section>';
  document.body.append(d);
  const status = d.querySelector("output");
  let animal = 0,
    variant = 0,
    shape = 0,
    source,
    ticket = 0;
  const slot = (i) => 5 * i + variant + 1;
  const ref = (i) => keys[animal] + String(slot(i)).padStart(2, "0");
  const reportUrl = new URL("../reports/wild-spectral.json" + url.search, url);
  $("#wildStats a").href = reportUrl;
  let audit;
  async function stats() {
    if (!d.open) return;
    const id = ref(shape);
    const dl = $("#wildStats dl");
    $("#wildStats h3").textContent = tr("spectrum") + " · " + id;
    dl.textContent = "…";
    try {
      if (!audit)
        audit = fetch(reportUrl)
          .then((r) => r.json())
          .then((rows) => new Map(rows.map((r) => [r.id, r])));
      const r = (await audit).get(id);
      if (id !== ref(shape) || !d.open) return;
      const t = (str) => str.split("|")[languages.indexOf(locale)];
      const centroid = t(
        "頻譜重心|Centroid|スペクトル重心|스펙트럼 중심|频谱重心|Centroide|Centroïde|Schwerpunkt|Centroide|Sentroid|Trọng tâm|จุดศูนย์กลาง",
      );
      const nearest = t(
        "音庫內最相近|Nearest in bank|音庫内で最も近い音|가장 유사한 소리|音库内最相近|Más parecido|Son le plus proche|Ähnlichster Klang|Som mais próximo|Paling mirip|Gần giống nhất|เสียงคล้ายที่สุด",
      );
      dl.replaceChildren();
      for (const [label, value] of [
        ["F₀ ≈", r.pitch ? r.pitch + " Hz" : "—"],
        [centroid, r.centroid + " Hz"],
        ["FFT ↑ Hz", r.peaks.join(" · ")],
        ["≥ 0 dBFS", r.clip],
        [nearest, r.nearest + " · " + r.similarity + "%"],
      ]) {
        const dt = document.createElement("dt"),
          dd = document.createElement("dd");
        dt.textContent = label;
        dd.textContent = value;
        dl.append(dt, dd);
      }
    } catch {
      audit = null;
      if (id === ref(shape)) dl.textContent = tr("error");
    }
  }
  function stop() {
    ticket++;
    if (source) {
      source.stop();
      source = null;
    }
    d.querySelector(".calling")?.classList.remove("calling");
  }
  async function play(i) {
    const again = shape === i && source;
    stop();
    if (again) return;
    shape = i;
    updateSelection();
    if (!deviceVolume && !level.valueAsNumber) {
      status.textContent = tr("請調高音量");
      return;
    }
    const token = ticket;
    const b = $("#wildCalls").children[i];
    try {
      if (!context || context.state === "closed") {
        context = new (window.AudioContext || window.webkitAudioContext)();
        buffers.clear();
      }
      const [x] = await Promise.all([
        samples(keys[animal], slot(i)),
        context.resume(),
      ]);
      if (token !== ticket || !d.open || document.hidden) return;
      const y = context.createBuffer(1, x.length, 48000);
      y.copyToChannel(x, 0);
      source = context.createBufferSource();
      source.buffer = y;
      const amp = context.createGain();
      amp.gain.value = deviceVolume ? 0.35 : level.valueAsNumber / 100;
      source.connect(amp).connect(context.destination);
      source.onended = () => {
        amp.disconnect();
        if (ticket === token) {
          source = null;
          b.classList.remove("calling");
        }
      };
      source.start();
      const face = b.querySelector("svg");
      if (face && !document.documentElement.classList.contains("stillToys")) {
        const zero = context.currentTime;
        function bounce() {
          if (ticket !== token || !source) {
            face.style.transform = "";
            return;
          }
          const start = Math.floor((context.currentTime - zero) * 48000);
          let peak = 0;
          for (let j = start; j < Math.min(start + 720, x.length); j += 3)
            peak = Math.max(peak, Math.abs(x[j]));
          face.style.transform =
            "translateY(" + -6 * peak + "px) scale(" + (1 + 0.15 * peak) + ")";
          requestAnimationFrame(bounce);
        }
        bounce();
      }
      b.classList.add("calling");
      status.textContent = ref(i) + " · " + Math.round(x.length / 48) + " ms";
      document.dispatchEvent(new CustomEvent("wildplayed", { detail: ref(i) }));
    } catch {
      if (ticket === token) status.textContent = tr("無法播放");
    }
  }
  $("#wildSave").onclick = async () => {
    const a = document.createElement("a");
    a.download = ref(shape) + ".wav";
    try {
      a.href = URL.createObjectURL(
        wav(await samples(keys[animal], slot(shape)), 3),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } catch {
      status.textContent = tr("無法播放");
    }
  };
  const buttons = (target, count, onClick) => {
    for (let i = 0; i < count; i++) {
      const b = document.createElement("button");
      b.onclick = () => onClick(i);
      $(target).append(b);
    }
  };
  buttons("#wildSpecies", 12, (i) => {
    stop();
    animal = i;
    updateSelection();
  });
  buttons("#wildVariant", 5, (i) => {
    stop();
    variant = i;
    updateSelection();
  });
  buttons("#wildCalls", 10, play);
  function updateSelection() {
    for (const [id, selected] of [
      ["#wildSpecies", animal],
      ["#wildVariant", variant],
      ["#wildCalls", shape],
    ]) {
      Array.from($(id).children).forEach((b, i) => {
        b.setAttribute("aria-pressed", i === selected);
        if (id === "#wildSpecies")
          b.innerHTML =
            '<span aria-hidden="true">' +
            wildPortrait(keys[i]) +
            "</span>" +
            name(keys[i]);
        if (id === "#wildVariant") {
          b.textContent = i + 1;
          b.setAttribute("aria-label", word(1) + " " + (i + 1));
        }
        if (id === "#wildCalls") {
          b.innerHTML = wildPortrait(keys[animal], i) + "▶ " + ref(i);
          b.setAttribute(
            "aria-label",
            tr("play") + " " + name(keys[animal]) + " " + slot(i),
          );
        }
      });
    }
    status.textContent = name(keys[animal]) + " · " + ref(shape);
    stats();
  }
  function translate() {
    open.textContent = "🦉 " + word(0);
    $("#wildTitle").textContent = word(0) + " · 600";
    $("#wildClose").setAttribute("aria-label", gameText("close"));
    $("#wildTools b").textContent = word(1);
    updateSelection();
  }
  translate();
  new MutationObserver(translate).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  open.onclick = () => {
    halt();
    silence();
    d.showModal();
    d.scrollTop = 0;
    updateSelection();
  };
  $("#wildClose").onclick = () => d.close();
  d.onclose = stop;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  window.addEventListener("pagehide", stop);
  function route() {
    const match = /^#wild(?:=([a-z]+)(\d\d))?$/.exec(location.hash);
    if (!match || document.querySelector("dialog[open]")) return;
    if (match[1]) {
      const n = Number(match[2]) - 1;
      if (!keys.includes(match[1]) || n < 0 || n >= 50) return;
      animal = keys.indexOf(match[1]);
      variant = n % 5;
      shape = Math.floor(n / 5);
    }
    open.click();
  }
  addEventListener("hashchange", route);
  route();
})();
