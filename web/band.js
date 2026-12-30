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
    <div id="bandGrid"></div>
    <div class="bandWorks">
      <input type="text" maxlength="48" id="bandName">
      <button id="bandSave"></button><button id="bandShare"></button>
      <label><select id="bandWorks"></select></label><button id="bandLoad"></button><button id="bandDelete"></button>
    </div>
    <div id="bandFoot"><span id="bandStatus" role="status"></span><button id="bandWav"></button></div>
    <input id="bandLink" hidden readonly>`;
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
  const valid = data => data && Number.isInteger(data.bpm) && data.bpm >= 60 && data.bpm <= 160 &&
        Array.isArray(data.ids) && data.ids.length === 4 && data.ids.every(id => petIndex.has(id)) &&
        Array.isArray(data.masks) && data.masks.length === 4 &&
        data.masks.every(n=>Number.isInteger(n) && n>=0 && n<256);
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if(valid(data)) pattern=data;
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
    $("#bandWav").disabled=!pattern.masks.some(Boolean);
    tempo.value = pattern.bpm;
    $(".bandRate output").textContent = pattern.bpm + " BPM";
    hint.textContent = text(mode === "record" ? 4 : 3);
    rows.forEach((row,i)=>row.forEach((cell,j)=>{
      cell.setAttribute("aria-pressed", Boolean(pattern.masks[i] & (1<<j)));
    }));
  }
  function save() {
    resetLink();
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
  function sound(i, when, ids=pattern.ids) {
    const node = context.createBufferSource(), amp = context.createGain();
    node.buffer = sample(ids[i]);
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
    translateWorks();
    const list = document.createDocumentFragment();
    for (const animal of Object.keys(categories)) {
      const group = document.createElement("optgroup");
      group.label = animalName(animal);
      const slots=new Set(curated[animal]);
      for(const candidate of [selectedId,...pattern.ids]){
        if(candidate?.slice(0,-2)===animal)slots.add(Number(candidate.slice(-2)));
      }
      for (const slot of slots) {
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
    resetLink();
    songs=getSongs();
    translate();
    dialog.showModal();
    dialog.scrollTop=0;
  };
  $("#bandClose").onclick = () => dialog.close();
  dialog.addEventListener("close",stop);
  document.addEventListener("visibilitychange",()=>{ if (document.hidden) stop(); });
  window.addEventListener("pagehide",stop);
  new MutationObserver(()=>{ if (dialog.open) translate(); })
    .observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  const shelfKey="voice.songs.v1";
  const label = line=>line.split('|')[languages.indexOf(locale)];
  const songTitle=()=>label("作品名稱|Song name|作品名|작품 이름|作品名称|Nombre de la obra|Nom du morceau|Titel|Nome da obra|Nama karya|Tên tác phẩm|ชื่อผลงาน");
  const songsLabel=()=>label("我的作品|My songs|作品一覧|내 작품|我的作品|Mis obras|Mes morceaux|Meine Stücke|Minhas obras|Karyaku|Tác phẩm|ผลงานของฉัน");
  const fileName=$("#bandName"), menu=$("#bandWorks"), link=$("#bandLink"), message=$("#bandStatus");
  const loadButton=$("#bandLoad"), removeButton=$("#bandDelete");
  let incoming=null;
  const isSong = song=>song && typeof song.name==="string" && song.name.trim().length>0 && song.name.length<=48 && valid(song.pattern);
  function getSongs(){
    try{
      const entries=JSON.parse(localStorage.getItem(shelfKey));
      if(Array.isArray(entries))return entries.filter(isSong);
    }catch{}
    return [];
  }
  let songs=getSongs();
  function store(items){
    try{localStorage.setItem(shelfKey,JSON.stringify(items));}
    catch{
      message.textContent=label("無法儲存|Save failed|保存できません|저장 실패|无法保存|Error al guardar|Échec de sauvegarde|Speichern fehlgeschlagen|Falha ao salvar|Gagal menyimpan|Lưu thất bại|บันทึกไม่ได้");
      return false;
    }
    songs=items;
    return true;
  }
  function chosen(){
    return menu.value==="shared" ? incoming : songs.find(song=>menu.value===":"+song.name);
  }
  function listSongs(value=menu.value){
    const compact=label("作品|Songs|作品|작품|作品|Obras|Titres|Titel|Obras|Karya|Bài|เพลง");
    menu.replaceChildren(new Option(compact+" · "+songs.length,""));
    if(incoming)menu.add(new Option("↗ "+incoming.name,"shared"));
    for(const song of songs)menu.add(new Option(song.name,":"+song.name));
    menu.value=value;
    if(menu.selectedIndex<0)menu.selectedIndex=0;
    menu.onchange();
  }
  menu.onchange=()=>{
    loadButton.disabled=!chosen();
    removeButton.disabled=!chosen() || menu.value==="shared";
  };
  function translateWorks(){
    fileName.placeholder=songTitle();
    fileName.setAttribute("aria-label",songTitle());
    menu.setAttribute("aria-label",songsLabel());
    link.setAttribute("aria-label",tr("share"));
    $("#bandSave").textContent=tr("save");
    $("#bandShare").textContent=tr("share");
    $("#bandWav").textContent=tr("export");
    loadButton.textContent=tr("open");
    removeButton.textContent=label("刪除|Delete|削除|삭제|删除|Borrar|Supprimer|Löschen|Excluir|Hapus|Xóa|ลบ");
    listSongs();
  }
  function resetLink(){
    message.textContent="";
    link.hidden=true;
    link.value="";
  }
  fileName.oninput=resetLink;
  $("#bandSave").onclick=()=>{
    resetLink();
    const name=fileName.value.trim();
    if(!name){
      message.textContent=songTitle();
      fileName.focus();
      return;
    }
    const latest=getSongs();
    if(latest.some(song=>song.name===name) && !confirm(tr("save")+" · "+name+"?"))return;
    const item={name,pattern:structuredClone(pattern)};
    if(!store([item,...latest.filter(song=>song.name!==name)]))return;
    listSongs(":"+name);
    message.textContent="✓ "+name;
  };
  loadButton.onclick=()=>{
    const item=chosen();
    if(!item)return;
    stop();
    resetLink();
    previous=null;
    fileName.value=item.name;
    pattern=structuredClone(item.pattern);
    save();
    translate();
    message.textContent="✓ "+item.name;
  };
  removeButton.onclick=()=>{
    const item=chosen();
    if(!item || menu.value==="shared" || !confirm(removeButton.textContent+" · "+item.name+"?"))return;
    if(store(getSongs().filter(song=>song.name!==item.name))){
      resetLink();
      listSongs("");
    }
  };
  $("#bandShare").onclick=async()=>{
    const url=new URL(location.href);
    url.search="";
    const name=fileName.value.trim() || $("#bandTitle").textContent.trim();
    url.hash="song="+encodeURIComponent(JSON.stringify({name,pattern}));
    link.value=url.href;
    link.hidden=false;
    link.select();
    link.scrollIntoView({block:"nearest"});
    message.textContent=tr("share");
    try{
      await navigator.clipboard.writeText(link.value);
      if(link.value===url.href)message.textContent=tr("copied");
    }catch{}
  };
  link.onclick=()=>link.select();
  function receiveSong(){
    if(!location.hash.startsWith("#song="))return;
    incoming=null;
    try{
      if(location.hash.length<=2500){
        const item=JSON.parse(decodeURIComponent(location.hash.slice(6)));
        if(isSong(item)){
          const {bpm,ids,masks}=item.pattern;
          incoming={name:item.name,pattern:{bpm,ids,masks}};
        }
      }
    }catch{}
    history.replaceState(null,"",location.pathname+location.search);
    if(!dialog.open){
      const active=document.querySelector("dialog[open]");
      if(active)active.close();
      $("#bandOpen").click();
    }
    listSongs(incoming?"shared":"");
    message.textContent=incoming?"↗ "+incoming.name+" · "+tr("open")+"?":tr("invalid");
    loadButton.scrollIntoView({block:"nearest"});
  }
  $("#bandWav").onclick=()=>{
    // Render exactly one cycle. Wrap tails into the start, including tails
    // that outlast a whole cycle at high BPM. Limit only the final mix.
    const count=Math.round(48000*240/pattern.bpm);
    const mix=new Float32Array(count);
    pattern.masks.forEach((mask,i)=>{
      if(!mask)return;
      const data=petSamples(petIndex.get(pattern.ids[i]));
      for(let step=0;step<8;step++){
        if(!(mask & (1<<step)))continue;
        const offset=Math.round(step*count/8);
        for(let j=0;j<data.length;j++)mix[(offset+j)%count]+=data[j];
      }
    });
    let peak=0;
    for(const value of mix)peak=Math.max(peak,Math.abs(value));
    if(!peak)return;
    for(let i=0;i<count;i++)mix[i]*=Math.min(.4,.92/peak);
    const a=document.createElement("a");
    a.href=URL.createObjectURL(wav(mix,3));
    a.download=(fileName.value.trim() || "band")+"-"+pattern.bpm+"bpm.wav";
    dialog.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  addEventListener("hashchange",receiveSong);
  receiveSong();

  // Follow a short animal call sequence. One guess per beat, no background play.
  const rhythm=document.createElement("dialog");
  rhythm.id="rhythm";
  rhythm.setAttribute("aria-labelledby","rhythmTitle");
  rhythm.innerHTML=`
    <div class="bandHead"><h2 id="rhythmTitle"></h2><button id="rhythmClose">×</button></div>
    <p id="rhythmHint"></p>
    <div id="rhythmTrack" aria-hidden="true"></div>
    <div id="rhythmPads"></div>
    <div id="rhythmScore" role="status"></div>
    <div id="rhythmTools"><select id="rhythmRate" aria-label="BPM">
      <option value="60">60 BPM</option><option selected value="90">90 BPM</option><option value="120">120 BPM</option>
    </select><button id="rhythmPlay"></button></div>`;
  document.body.append(rhythm);
  const beats=12;
  const track=$("#rhythmTrack"), rate=$("#rhythmRate"), go=$("#rhythmPlay");
  let playingRound=false, roundToken=0, hits=0, turn=-1, cues=[], attempted=false, roundTimer, best=0;
  const recordId=()=>"voice.rhythm.v1."+rate.value;
  function showScore(){
    $("#rhythmScore").textContent="★ "+hits+"/"+beats+"　🏆 "+best+"/"+beats;
    go.textContent=playingRound?tr("stop"):tr("play");
    rate.disabled=playingRound;
  }
  function finish(){
    playingRound=false;
    roundToken++;
    clearTimeout(roundTimer);
    for(const player of players)player.stop();
    players.clear();
    tiles.forEach(button=>{button.disabled=true;button.classList.remove("cue","miss","hit")});
    showScore();
  }
  function resetRound(){
    hits=turn=best=0;
    try{best=Number(localStorage.getItem(recordId()))||0;}catch{}
    track.replaceChildren(...Array.from({length:beats},()=>document.createElement("span")));
    finish();
  }
  const tracks=["cat05","dog03","duck03","bird06"];
  const tiles=tracks.map((id,i)=>{
    const pad=document.createElement("button");
    pad.innerHTML='<i aria-hidden="true">'+animalArt(Math.floor(petIndex.get(id)/50),0)+'</i><b></b>';
    pad.onclick=()=>{
      if(!playingRound || attempted || turn<0)return;
      attempted=true;
      const correct=i===cues[turn];
      const state=correct?"hit":"miss";
      if(correct)hits++;
      track.children[turn].className=state;
      pad.classList.add(state);
      showScore();
    };
    $("#rhythmPads").append(pad);
    return pad;
  });
  function instructions(){
    $("#rhythmTitle").textContent=$("#rhythmOpen").textContent;
    $("#rhythmClose").setAttribute("aria-label",gameText("close"));
    $("#rhythmHint").textContent=label("跟著節拍點亮起的動物。每拍一次，共 12 拍。|Tap the glowing animal once per beat for 12 beats.|光る動物を1拍に1回、全12拍タップ。|12박 동안 빛나는 동물을 한 박에 한 번 누르세요.|跟着节拍点亮起的动物。每拍一次，共 12 拍。|Toca al animal iluminado una vez por pulso, durante 12 pulsos.|Touche l’animal qui brille une fois par temps, sur 12 temps.|Tippe 12 Schläge lang pro Schlag einmal auf das leuchtende Tier.|Toque no animal iluminado uma vez por batida por 12 batidas.|Ketuk hewan yang menyala sekali tiap ketukan selama 12 ketukan.|Chạm vào con vật sáng lên mỗi nhịp, tổng cộng 12 nhịp.|แตะสัตว์ที่สว่างหนึ่งครั้งต่อจังหวะ ทั้งหมด 12 จังหวะ");
    tiles.forEach((tile,i)=>tile.lastChild.textContent=(i+1)+" · "+animalName(tracks[i].slice(0,-2)));
    showScore();
  }
  function beat(){
    if(turn>=0 && !attempted)track.children[turn].className="miss";
    if(++turn===beats){
      best=Math.max(hits,best);
      try{localStorage.setItem(recordId(),String(best));}catch{}
      finish();
      return;
    }
    attempted=false;
    track.children[turn].className="cue";
    tiles.forEach((tile,i)=>{
      tile.disabled=false;
      tile.className=i===cues[turn]?"cue":"";
    });
    sound(cues[turn],context.currentTime,tracks);
    roundTimer=setTimeout(beat,60000/Number(rate.value));
  }
  go.onclick=async()=>{
    if(playingRound){finish();return;}
    resetRound();
    instructions();
    const token=roundToken;
    if(!level.valueAsNumber){$("#rhythmHint").textContent=tr("muted");return;}
    playingRound=true;
    showScore();
    try{
      if(!context || context.state==="closed")context=new (window.AudioContext||window.webkitAudioContext)();
      if(context.state!=="running")await context.resume();
      if(token!==roundToken || !rhythm.open || document.hidden)return;
      tracks.forEach(sample);
      cues=Array.from({length:3},()=>shuffle([0,1,2,3])).flat();
      turn=-1;
      beat();
    }catch{
      finish();
      $("#rhythmHint").textContent=tr("failed");
    }
  };
  $("#rhythmOpen").onclick=()=>{
    halt();
    resetRound();
    instructions();
    rhythm.showModal();
  };
  rate.onchange=resetRound;
  $("#rhythmClose").onclick=()=>rhythm.close();
  rhythm.onclose=finish;
  rhythm.onkeydown=e=>{
    if(!e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && /^[1-4]$/.test(e.key)) tiles[Number(e.key)-1].click();
  };
  document.addEventListener("visibilitychange",()=>{if(document.hidden && rhythm.open)finish()});
  addEventListener("pagehide",()=>{if(rhythm.open)finish()});
  new MutationObserver(()=>{if(rhythm.open)instructions()}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
