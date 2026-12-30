// A four-track, eight-step loop. Only instrument IDs and timing are persisted.
(() => {
  const dialog = document.createElement("dialog");
  dialog.id = "band";
  dialog.setAttribute("aria-labelledby", "bandTitle");
  dialog.innerHTML = `
    <div class="bandHead"><h2 id="bandTitle"></h2><button id="bandClose">×</button></div>
    <div class="bandTools">
      <button id="bandPlay"></button>
      <button id="bandRecord"></button>
      <button id="bandClear"></button>
    </div>
    <label class="bandRate"><input id="bandTempo" type="range" min="60" max="160" step="1" aria-label="BPM"><output for="bandTempo"></output></label>
    <div id="bandHint" role="status"></div>
    <div id="bandPads"></div>
    <div id="bandGrid"></div>`;
  document.body.append(dialog);
  const fields = [
    ["錄節奏","Record","録音","녹음","录节奏","Grabar","Enregistrer","Aufnahme","Gravar","Rekam","Ghi nhịp","อัดจังหวะ"],
    ["清空","Clear","クリア","지우기","清空","Borrar","Effacer","Leeren","Limpar","Hapus","Xóa","ล้าง"],
    ["復原","Undo","元に戻す","실행 취소","撤销","Deshacer","Annuler","Zurück","Desfazer","Urungkan","Hoàn tác","เลิกทำ"],
    ["點動物試聽，點格子編節奏。","Tap an animal to listen. Tap the grid to edit beats.","動物で試聴、マスでリズムを編集。","동물을 눌러 듣고 칸을 눌러 리듬을 만드세요.","点动物试听，点格子编节奏。","Toca un animal para oírlo y las casillas para editar el ritmo.","Touchez un animal pour l’écouter et les cases pour créer un rythme.","Tiere antippen zum Anhören, Felder zum Bearbeiten.","Toque nos animais para ouvir e nas casas para editar o ritmo.","Ketuk hewan untuk mendengar dan kotak untuk mengatur irama.","Chạm vào con vật để nghe và các ô để chỉnh nhịp.","แตะสัตว์เพื่อฟัง แตะช่องเพื่อปรับจังหวะ"],
    ["錄製中 • 跟著亮格點動物，加入循環。","Recording • Tap animals in time to add to the loop.","録音中 • 動物をタップしてループに追加。","녹음 중 • 박자에 맞춰 동물을 누르세요.","录制中 • 跟着亮格点动物，加入循环。","Grabando • Toca animales al ritmo para añadirlos al bucle.","Enregistrement • Touchez les animaux en rythme pour les ajouter à la boucle.","Aufnahme • Tiere im Takt antippen, um den Loop zu ergänzen.","Gravando • Toque nos animais no ritmo para adicionar ao loop.","Merekam • Ketuk hewan sesuai irama untuk menambah pola.","Đang ghi • Chạm vào con vật theo nhịp để thêm vào vòng lặp.","กำลังอัด • แตะสัตว์ตามจังหวะเพื่อเพิ่มเสียงในลูป"]
  ];
  const text = n => fields[n][languages.indexOf(locale)];
  const key = "voice.band.v1";
  let pattern = {bpm:100, ids:["cat05","dog03","duck03","bird06"], masks:[1,16,68,0]};
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data && Number.isInteger(data.bpm) && data.bpm >= 60 && data.bpm <= 160 &&
        Array.isArray(data.ids) && data.ids.length === 4 && data.ids.every(id => petIndex.has(id)) &&
        Array.isArray(data.masks) && data.masks.length === 4 &&
        data.masks.every(n=>Number.isInteger(n) && n>=0 && n<256)) pattern = data;
  } catch {}
  let previous = null, mode = "", ticket = 0, timer, limit, origin, period, next, last;
  const pads = [], rows = [], players = new Set(), samples = new Map();
  const tempo = $("#bandTempo");
  const playButton = $("#bandPlay"), recordButton = $("#bandRecord");
  const hint = $("#bandHint");
  function update() {
    playButton.textContent = mode ? tr("stop") : tr("play");
    recordButton.textContent = "● " + text(0);
    recordButton.setAttribute("aria-pressed",mode === "record");
    $("#bandClear").textContent = text(previous ? 2 : 1);
    tempo.value = pattern.bpm;
    $(".bandRate output").textContent = pattern.bpm + " BPM";
    hint.textContent = text(mode === "record" ? 4 : 3);
    rows.forEach((row,i)=>row.forEach((cell,j)=>{
      cell.setAttribute("aria-pressed", Boolean(pattern.masks[i] & (1<<j)));
    }));
  }
  function save() {
    try { localStorage.setItem(key,JSON.stringify(pattern)); } catch {}
    update();
  }
  function stop() {
    ticket++;
    clearInterval(timer);
    clearTimeout(limit);
    mode = "";
    for (const player of players) player.stop();
    players.clear();
    dialog.querySelectorAll(".lit").forEach(el=>el.classList.remove("lit"));
    update();
  }
  function fail() {
    stop();
    hint.textContent = tr("無法播放");
  }
  async function ready() {
    const token = ticket;
    if (!level.valueAsNumber) {
      hint.textContent = tr("請調高音量");
      return false;
    }
    if (!context || context.state === "closed") {
      context = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (context.state !== "running") await context.resume();
    return token === ticket && dialog.open && !document.hidden;
  }
  function sample(id) {
    if (!samples.has(id)) {
      const data = petSamples(petIndex.get(id));
      const buffer = context.createBuffer(1, data.length, 48000);
      buffer.copyToChannel(data,0);
      if (samples.size >= 8) samples.delete(samples.keys().next().value);
      samples.set(id, buffer);
    }
    return samples.get(id);
  }
  function sound(i, when) {
    const node = context.createBufferSource(), amp = context.createGain();
    node.buffer = sample(pattern.ids[i]);
    // Keep the original samples at native pitch and reserve headroom for chords.
    amp.gain.value = .11 * level.valueAsNumber / 100;
    if (players.size >= 12) {
      const oldest = players.values().next().value;
      oldest.stop();
      players.delete(oldest);
    }
    node.connect(amp).connect(context.destination);
    players.add(node);
    node.onended = () => { players.delete(node); amp.disconnect(); };
    node.start(when);
  }
  // Schedule against the audio clock. Skip missed beats after a long UI stall.
  function tick() {
    try {
      const now = context.currentTime;
      next = Math.max(next,Math.ceil((now-origin-.03)/period));
      while (origin + next*period < now + .08) {
        pattern.masks.forEach((mask,i)=>{
          if (mask & (1<<(next%8))) sound(i, origin + next*period);
        });
        next++;
      }
      const step = Math.floor((now-origin)/period)%8;
      if (step >= 0 && step !== last) {
        rows.forEach((row,i)=>{
          row[last]?.classList.remove("lit");
          row[step].classList.add("lit");
          pads[i].classList.toggle("lit",Boolean(pattern.masks[i] & (1<<step)));
        });
        last = step;
      }
    } catch { fail(); }
  }
  async function start(record) {
    stop();
    try {
      if (!await ready()) return;
      pattern.ids.forEach(sample);
      mode = record ? "record" : "play";
      period = 30 / pattern.bpm;
      origin = context.currentTime + .035;
      next = 0;
      last = -1;
      update();
      timer = setInterval(tick,25);
      limit = setTimeout(stop,60000);
      tick();
    } catch { fail(); }
  }
  async function tap(i) {
    try {
      if (!await ready()) return;
      if (mode === "record") {
        const step = Math.max(0, Math.round((context.currentTime-origin)/period)) % 8;
        previous = null;
        pattern.masks[i] |= 1<<step;
        save();
        if (origin + next*period > context.currentTime &&
            step === next%8) return;
      }
      sound(i,context.currentTime);
    } catch { fail(); }
  }
  pattern.ids.forEach((_,i)=>{
    const strip = document.createElement("div");
    strip.innerHTML = '<button type="button"></button><label><span aria-hidden="true"></span><select></select></label>';
    $("#bandPads").append(strip);
    const pad = strip.firstChild;
    pads.push(pad);
    pad.onclick = () => tap(i);
    strip.querySelector("select").onchange = e => {
      pattern.ids[i] = e.target.value;
      nameTrack(i);
      save();
      if (!mode) tap(i);
    };
    const row = document.createElement("div");
    $("#bandGrid").append(row);
    rows.push(Array.from({length:8},(_,j)=>{
      const cell = document.createElement("button");
      cell.textContent = j+1;
      cell.onclick = () => {
        previous = null;
        pattern.masks[i] ^= 1<<j;
        save();
        if (!mode && pattern.masks[i] & (1<<j)) tap(i);
      };
      row.append(cell);
      return cell;
    }));
  });
  function nameTrack(i) {
    const id = pattern.ids[i], index = petIndex.get(id);
    const title = animalName(id.slice(0,-2))+" "+id.slice(-2);
    pads[i].innerHTML = '<i aria-hidden="true">'+animalArt(Math.floor(index/50),Math.floor(index/5)%10)+'</i>';
    pads[i].setAttribute("aria-label",tr("play")+" "+title);
    pads[i].nextSibling.firstChild.textContent = id.slice(-2);
    pads[i].nextSibling.lastChild.setAttribute("aria-label",tr("animals")+" "+(i+1));
    rows[i].forEach((cell,j)=>cell.setAttribute("aria-label",title+" · "+(j+1)+"/8"));
  }
  function translate() {
    $("#bandTitle").textContent = $("#bandOpen").textContent;
    $("#bandClose").setAttribute("aria-label",gameText("close"));
    const list = document.createDocumentFragment();
    for (const animal of Object.keys(categories)) {
      const group = document.createElement("optgroup");
      group.label = animalName(animal);
      for (const slot of curated[animal]) {
        const id = animal+String(slot).padStart(2,"0");
        const option = new Option(group.label+" "+id.slice(-2)+" · "+callNames[locale][Math.floor(petIndex.get(id)/5)],id);
        group.append(option);
      }
      list.append(group);
    }
    pads.forEach((pad,i)=>{
      const menu = pad.nextSibling.lastChild;
      menu.replaceChildren(list.cloneNode(true));
      menu.value = pattern.ids[i];
      nameTrack(i);
    });
    update();
  }
  playButton.onclick = () => mode ? stop() : start(false);
  recordButton.onclick = () => {
    if (!mode) start(true);
    else {
      mode = mode === "record" ? "play" : "record";
      update();
    }
  };
  tempo.oninput = () => {
    pattern.bpm = tempo.valueAsNumber;
    if (mode) {
      const now = context.currentTime, phase = (now-origin)/period;
      period = 30 / pattern.bpm;
      origin = now-phase*period;
    }
    save();
  };
  $("#bandClear").onclick = () => {
    const old = pattern.masks;
    pattern.masks = previous || [0,0,0,0];
    previous = previous ? null : old;
    save();
  };
  $("#bandOpen").onclick = () => {
    halt();
    translate();
    dialog.showModal();
  };
  $("#bandClose").onclick = () => dialog.close();
  dialog.addEventListener("close",stop);
  document.addEventListener("visibilitychange",()=>{ if (document.hidden) stop(); });
  window.addEventListener("pagehide",stop);
  new MutationObserver(()=>{ if (dialog.open) translate(); })
    .observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
