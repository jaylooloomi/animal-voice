const $ = (selector) => document.querySelector(selector);
const grid = $("main"),
  info = $("#statusText"),
  level = $("#level");
let petURL;
const categories = petGroups;
let group = "cat",
  current = null,
  context;

// Some mobile browsers expose a read-only volume control.
const probe = new Audio();
try {
  probe.volume = 0.5;
} catch {}
const deviceVolume = Math.abs(probe.volume - 0.5) > 0.01;
if (deviceVolume) {
  document.body.classList.add("device-volume");
  $("#match").checked = false;
}

function gain(id) {
  return Math.min(
    1,
    (level.valueAsNumber / 100) * ($("#match").checked ? levels[id] : 1),
  );
}
function report(message, id = "") {
  if ($("#quiz").open) {
    $("#listen").textContent = (current ? "■ "+tr("stop").replace("■","").trim() : "▶︎ "+gameText("hear"));
    if (message==="請調高音量" || message==="無法播放" || message.startsWith("合成失敗"))
      $("#result").textContent=tr(message.startsWith("合成失敗")?"error":message);
    return;
  }
  lastMessage = [message, id];
  info.toggleAttribute(
    "data-alert",
    message === "請調高音量" || message.startsWith("合成失敗"),
  );
  info.textContent = id
    ? id + " " + tr(message.startsWith("合成失敗") ? "error" : message)
    : "";
}
function update() {
  if (!current) report("");
  level.style.setProperty("--fill", level.value + "%");
  $("#percent").textContent = level.value + "%";
  if (!current) return;
  if (current.node) {
    current.node.gain.setTargetAtTime(
      gain(current.id),
      context.currentTime,
      0.004,
    );
  } else if (current.player && !deviceVolume) {
    current.player.volume = gain(current.id);
  }
  if (current.started)
    report(level.valueAsNumber ? "播放中" : "靜音", current.id);
}
level.oninput = $("#match").onchange = update;

function halt(message = "點選試聽", id = "") {
  restPuppets();
  clearTimeout(nextClip);
  const prev = current;
  current = null;
  document.querySelectorAll("button.active").forEach((el) => {
    el.style.removeProperty("--played");
    el.classList.remove("active");
    el.setAttribute("aria-pressed", "false");
  });
  report(message, id);
  if (!prev) return;
  cancelAnimationFrame(prev.frame);
  clearTimeout(prev.timeout);
  prev.abort.abort();
  if (prev.player) {
    const player = prev.player;
    prev.player = null;
    player.pause();
    player.removeAttribute("src");
    player.load();
  }
  if (prev.source) {
    const t = context.currentTime;
    prev.node.gain.cancelScheduledValues(t);
    prev.node.gain.setTargetAtTime(0, t, 0.001);
    prev.source.stop(t + 0.008);
  }
}
$("#stopBtn").onclick = () => halt();
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") halt();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) halt();
});
window.addEventListener("pagehide", () => halt());

function started(clip) {
  if (clip !== current) return;
  clip.started = true;
  if(clip.quiz){
    game.heard=true;
    $("#answers").querySelectorAll("button").forEach(b=>b.disabled=!!game.pick);
  }else{
    const animal=clip.id.slice(0,-2);
    lastPlayed.set(animal,Number(clip.id.slice(-2)));
    selectedId = clip.id;
    if(animal!==group || !grid.querySelector('[data-call="'+clip.id+'"]')){
      query.value=lengthFilter.value="";
      if(!allVariants && !curated[animal].includes(Number(clip.id.slice(-2))))query.value=clip.id;
      show(animal,true);
    }
    document.dispatchEvent(new CustomEvent("voiceplayed",{detail:clip.id}));
    refreshShelf();
  }
  const startTime = context?.currentTime;
  function animate() {
    if (clip !== current) return;
    const time = clip.player ? clip.player.currentTime : context.currentTime - startTime;
    const duration = clip.player ? clip.player.duration : clip.source.buffer.duration;
    const progress = Math.min(1, time / duration) || 0;
    document.querySelectorAll("button.active").forEach(el => {
      el.style.setProperty("--played", progress * 100 + "%");
      const energy=waveforms[clip.id][Math.min(51,Math.floor(progress*52))]/100;
      perform(el.querySelector(".toy"),petIndex.get(clip.id),energy);
    });
    clip.frame = requestAnimationFrame(animate);
  }
  animate();
  const index = petIndex.get(clip.id);
  if (!clip.quiz && index !== undefined) {
    const animal = Object.keys(categories)[Math.floor(index / 50)];
    lastPlayed.set(animal, (index % 50) + 1);
    if (animal === group) updateDesignCall();
    $(".primary").href = synthLink(animal, (index % 50) + 1);
  }
  clearTimeout(clip.timeout);
  const seconds = clip.player?.duration ?? clip.source?.buffer?.duration;
  // If the device interrupts playback, avoid a permanently active button.
  clip.timeout = setTimeout(
    () => failed(clip),
    (Number.isFinite(seconds) ? seconds : 5) * 1000 + 4000,
  );
  report(level.valueAsNumber ? "播放中" : "靜音", clip.id);
}
function finished(clip) {
  if (clip === current) {
    clip.source = null;
    halt("播放完畢", clip.id);
    const [next,...rest] = clip.queue || [];
    if (next) nextClip = setTimeout(() => playSaved(next, rest), Number($("#gap").value));
  }
}
function failed(clip) {
  if (clip !== current) return;
  halt("無法播放", clip.id);
  if(clip.quiz)return;
  const message = $("#audioError");
  message.hidden = false;
  const link = message.querySelector("a");
  link.href = clip.url;
  link.dataset.id = clip.id;
  link.textContent = tr("openWave") + " " + clip.id + ".wav";
}
// The backup path is independent of the media element's streaming decoder.
// Stop or a later selection invalidates every pending asynchronous step.
async function backup(clip) {
  if (current !== clip || clip.backup || clip.started) {
    if (clip.started) failed(clip);
    return;
  }
  clip.backup = true;
  const player = clip.player;
  clip.player = null;
  if (player) {
    player.pause();
    player.removeAttribute("src");
    player.load();
  }
  clearTimeout(clip.timeout);
  clip.timeout = setTimeout(() => failed(clip), 6000);
  try {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) throw Error("No audio engine");
    if (!context || context.state === "closed")
      context = new AudioEngine({ latencyHint: "interactive" });
    await context.resume();
    if (current !== clip) return;
    const response = await fetch(clip.url, { signal: clip.abort.signal });
    if (!response.ok) throw Error(response.status);
    const buffer = await context.decodeAudioData(await response.arrayBuffer());
    if (current !== clip) return;
    const source = context.createBufferSource(),
      node = context.createGain();
    clip.node = node;
    source.buffer = buffer;
    source.connect(node).connect(context.destination);
    node.gain.value = gain(clip.id);
    source.onended = () => finished(clip);
    source.start();
    clip.source = source;
    started(clip);
  } catch {
    failed(clip);
  }
}
function play(id, button) {
  if (button.classList.contains("active")) {
    halt();
    return;
  }
  halt();
  $("#audioError").hidden = true;
  if (!level.valueAsNumber && !deviceVolume) {
    report("請調高音量", id);
    return;
  }
  // Start native media synchronously inside the tap. Do not await a fetch
  // before play(), especially on iPhone and in embedded browsers.
  try {
    if (navigator.audioSession) navigator.audioSession.type = "playback";
  } catch {}
  if (petURL) URL.revokeObjectURL(petURL);
  petURL = null;
  try {
    const preset = petIndex.get(id);
    petURL = URL.createObjectURL(wav(petSamples(preset), 2));
  } catch {
    report("合成失敗，請使用支援 WebAssembly 的瀏覽器", id);
    return;
  }
  const url = petURL;
  const clip = { id, url, quiz:button.id==="listen" || !!button.closest("#mistakes"), abort: new AbortController() };
  current = clip;
  if(!clip.quiz) document.querySelectorAll('[data-call="' + id + '"]').forEach((el) => {
    el.classList.add("active");
    el.setAttribute("aria-pressed", "true");
  });
  report("載入中", id);
  try {
    const player = (clip.player = new Audio());
    player.setAttribute("playsinline", "");
    player.muted = false;
    if (!deviceVolume) player.volume = gain(id);
    player.onplaying = () => {
      if (clip.player === player) started(clip);
    };
    player.onpause = () => {
      if (
        clip.player === player &&
        clip === current &&
        !player.ended &&
        clip.started
      )
        halt("已暫停", id);
    };
    player.onended = () => {
      if (clip.player === player) finished(clip);
    };
    player.onerror = () => {
      if (clip.player === player) backup(clip);
    };
    clip.timeout = setTimeout(() => backup(clip), 4000);
    player.src = url;
    player.play()?.catch(() => {
      if (clip.player === player) backup(clip);
    });
  } catch {
    backup(clip);
  }
}
function wave(id) {
  const shapes = waveforms[id] || [];
  const d = shapes
    .map((v, i) => {
      const height = Math.max(1.8, v * 0.29);
      return "M" + (i * 5 + 2) + " " + (32 - height) + "v" + 2 * height;
    })
    .join("");
  return (
    '<svg class="wave" viewBox="0 0 260 64" preserveAspectRatio="none" aria-hidden="true"><path d="' +
    d +
    '" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path class="played" d="' + d + '" stroke="#102552" stroke-width="3" stroke-linecap="round"/></svg>'
  );
}
function clip(id, html, style, label) {
  const button = document.createElement("button");
  button.className = style;
  button.dataset.call = id;
  button.innerHTML = html;
  button.setAttribute("aria-label", label);
  button.setAttribute("aria-pressed", "false");
  button.onclick = () => play(id, button);
  return button;
}
for (const [id, title, portrait] of [
  ["cat05", "貓咪 05", 0],
  ["dog03", "狗狗 03", 2],
  ["bird06", "鳥鳴 06", 1],
]) {
  $("#samples").append(
    clip(
      id,
      '<i aria-hidden="true" class="toy friend">'+animalArt(portrait)+'</i><span>'+
        title +
        "</span>" +
        wave(id) +
        '<span class="icon"></span>',
      "sample",
      title + " " + id,
    ),
  );
}
for(const [i,id] of Object.keys(categories).entries()){
  // Keep the seven original plush sprites declared in index.html.
  if(i<7)continue;
  const b=document.createElement("button");
  b.id=id;
  b.innerHTML='<i class="toy friend" aria-hidden="true">'+animalArt(i,0)+'</i><b></b><span>10</span>';
  $(".groups").append(b);
}
const query = $("#query"),
  lengthFilter = $("#length"),
  empty = $("#empty");
const requested = new URLSearchParams(location.search).get("animal");
if (Object.keys(categories).includes(requested)) group = requested;
const curated = {
  rabbit: [3, 8, 13, 18, 23, 28, 33, 38, 43, 48],
  hamster: [3, 8, 13, 18, 23, 28, 33, 38, 43, 48],
  duck: [3, 8, 13, 18, 23, 28, 33, 38, 43, 48],
  chick: [3, 8, 13, 18, 23, 28, 33, 38, 43, 48],
  hedgehog: [3, 8, 13, 18, 23, 28, 33, 38, 43, 48],
  cat: [5, 10, 15, 18, 24, 29, 32, 40, 45, 49],
  bird: [2, 6, 11, 19, 21, 30, 32, 40, 44, 49],
  dog: [3, 9, 13, 16, 22, 26, 31, 36, 41, 49],
  java: [5, 9, 12, 20, 22, 27, 34, 38, 45, 46],
  capy: [1, 7, 13, 17, 25, 27, 34, 36, 43, 48],
  parrot: [4, 7, 11, 16, 23, 30, 31, 36, 42, 49],
  guinea: [1, 9, 15, 16, 22, 30, 31, 36, 45, 49],
};
let allVariants = false;
const lastPlayed = new Map();
function synthLink(animal, slot) {
  return (
    "synth.html?v=stage74&lang=" +
    locale +
    "&animal=" +
    animal +
    "&preset=" +
    slot
  );
}
function updateDesignCall() {
  const slot = Number(selectedId.slice(-2));
  const link = $("#designCall");
  link.dataset.action = tr("synth");
  link.href = synthLink(group, slot ?? curated[group][0]);
  link.textContent = slot
    ? animalName(group)+" · "+tr("slot").replace("#", String(slot).padStart(2, "0"))
    : tr("tune");
}
function show(next, translating = false) {
  if (!translating) halt();
  if (next !== group || !selectedId) selectedId = next + String(lastPlayed.get(next) ?? curated[next][0]).padStart(2,"0");
  group = next;
  refreshShelf();
  $("#category").textContent = animalName(group);
  updateDesignCall();
  $(".primary").href = $("#designCall").href;
  grid.replaceChildren();
  for (const id of Object.keys(categories))
    $("#" + id).setAttribute("aria-pressed", id === group);
  const rail=$(".groups"), chip=$("#"+group);
  if(rail.scrollWidth>rail.clientWidth){
    const r=rail.getBoundingClientRect(), c=chip.getBoundingClientRect();
    if(c.left<r.left || c.right>r.right)rail.scrollLeft+=c.left-r.left-(r.width-c.width)/2;
  }
  const key = query.value.trim().toLowerCase().replace(/\s/g, "");
  const numbered = /[0-9]/.test(key);
  const expanded = allVariants || numbered;
  grid.classList.toggle("featured", !expanded);
  for (const badge of document.querySelectorAll(".groups span"))
    badge.textContent = allVariants ? 50 : 10;
  let matches = 0;
  for (const [id, ms] of calls) {
    const kind = ms < 500 ? "短叫" : ms < 1000 ? "中段" : "長叫";
    if (!id.startsWith(group)) continue;
    const preset = petIndex.get(id);
    if (!expanded && !curated[group].includes(Number(id.slice(-2)))) continue;
    const index = Math.floor(preset / 5);
    const species = callNames[locale][index];
    const name = animalName(group) + " " + id.slice(-2);
    if (
      key &&
      !id.includes(key) &&
      id !== key.replace(/^feline/, "cat").replace(/^avian/, "bird") &&
      !languages.some((lang) => {
        const text =
          animalName(group, lang) + id.slice(-2) + callNames[lang][index];
        return text.toLowerCase().replace(/\s/g, "").includes(key);
      }) &&
      !(group === "cat" && key === "貓叫" + id.slice(-2))
    )
      continue;
    matches++;
    if (lengthFilter.value && lengthFilter.value !== kind) continue;
    const animal = Math.floor(preset/50);
    const face = Math.floor(preset/5)%10;
    const portrait = '<i class="toy friend" data-pose="'+face+'" aria-hidden="true">'+animalArt(animal,face)+'</i>';
    const html = portrait + '<span class="label">' +
      species +
      '<span class="icon"></span></span>' +
      "<small>" +
      name +
      " · " +
      tr(kind) +
      "</small>" +
      wave(id) +
      '<span class="meta"><span>' +
      ms +
      " ms</span><span>" +
      (expanded ? tr("variant") + " " + ((preset % 5) + 1) : id) +
      "</span></span>";
    const tile=document.createElement("div");
    tile.className="soundTile";
    const save=document.createElement("button");
    save.className="saveCall";
    save.dataset.save=id;
    save.setAttribute("aria-label",tr("favorite")+" "+id);
    save.setAttribute("aria-pressed",favorites.has(id));
    save.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12C-3 5 6-2 12 5c6-7 15 0 9 7Z"/></svg>';
    save.onclick=()=>toggleSaved(id);
    grid.append(tile);
    tile.append(
      clip(
        id,
        html,
        "call",
        name + " " + tr(kind) + " " + species + "，" + ms + " ms",
      ),
      save,
    );
  }
  const total = grid.children.length;
  if(total===1){
    selectedId=grid.querySelector(".call").dataset.call;
    refreshShelf();
    updateDesignCall();
    $(".primary").href=$("#designCall").href;
  }
  $("#count").textContent =
    locale === "en" && total === 1
      ? (expanded ? "1 take" : "1 call")
      : tr(expanded ? "takes" : "count").replace("#", total);
  empty.hidden = grid.children.length > 0;
  if (empty.hidden) return;
  const reset = empty.querySelector("button");
  empty.querySelector("p").textContent = tr(matches ? "filtered" : "missing");
  reset.textContent = tr(matches ? "resetLength" : "clear");
  reset.onclick = () => {
    if (!matches) query.value = "";
    lengthFilter.value = "";
    show(group);
    grid.querySelector("button")?.focus();
  };
}
for (const id of Object.keys(categories))
  $("#" + id).onclick = () => {
    if (group !== id || query.value) {
      query.value = "";
      lengthFilter.value = "";
    }
    show(id);
  };
for (const mode of ["picks", "variants"]) {
  $("#" + mode).onclick = () => {
    allVariants = mode === "variants";
    $("#picks").setAttribute("aria-pressed", !allVariants);
    $("#variants").setAttribute("aria-pressed", allVariants);
    query.value = "";
    lengthFilter.value = "";
    show(group);
    $("#"+(allVariants?"picks":"variants")).focus({preventScroll:true});
  };
}
// A full library ID can come from another animal or a synth export.
query.oninput = () => {
  const key = query.value.toLowerCase().replace(/\s/g, "");
  const id = key.replace(/^feline/, "cat").replace(/^avian/, "bird");
  const normalize=s=>s.toLowerCase().replace(/\s/g,"");
  const keys=Object.keys(categories);
  const name=key.replace(/\d+$/,"");
  const exact=name && keys.find(k=>languages.some(l=>normalize(animalName(k,l))===name));
  const byCall=key && [group,...keys].find(k=>curated[k].some(slot=>{
    const i=Math.floor(petIndex.get(k+String(slot).padStart(2,"0"))/5);
    return languages.some(l=>normalize(callNames[l][i]).includes(key));
  }));
  show(petIndex.has(id)?id.slice(0,-2):exact||byCall||group);
};
lengthFilter.onchange = () => show(group);
// Enter jumps to the results
// without starting playback or interrupting East Asian IME composition.
query.addEventListener("keydown", e => {
  if (e.key !== "Enter" || e.isComposing || e.keyCode === 229 ||
      e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const target = grid.querySelector("button") || empty.querySelector("button");
  e.preventDefault();
  target.focus({preventScroll: true});
  target.scrollIntoView({block: "center"});
});
let locale = "zh-Hant",
  lastMessage = ["", ""];
const copy = {
  "favorite": ["收藏", "Save", "お気に入り", "즐겨찾기", "收藏", "Guardar", "Favori", "Merken", "Salvar", "Simpan", "Lưu", "บันทึก"],
  "meetVoices": ["認識 24 種動物","Meet 24 animals","24 種の動物を知ろう","동물 24종 만나기","认识 24 种动物","Conoce 24 animales","Découvre 24 animaux","24 Tiere entdecken","Conheça 24 animais","Kenali 24 hewan","Khám phá 24 loài","รู้จักสัตว์ 24 ชนิด"],
  "listenGuess": ["聽聲音猜動物","Listen and guess","鳴き声で当てよう","소리로 맞혀요","听声音猜动物","Escucha y adivina","Écoute et devine","Lauschen und raten","Ouça e adivinhe","Dengar dan tebak","Nghe và đoán","ฟังแล้วทาย"],
  "savedRecent": ["收藏與最近播放","Favorites and history","お気に入りと履歴","즐겨찾기와 재생 기록","收藏与最近播放","Favoritos e historial","Favoris et historique","Favoriten und Verlauf","Favoritos e histórico","Favorit dan riwayat","Yêu thích và lịch sử","รายการโปรดและประวัติ"],
  "list": ["我的收藏", "Favorites", "お気に入り", "즐겨찾기", "我的收藏", "Favoritos", "Favoris", "Favoriten", "Favoritos", "Favorit", "Đã lưu", "รายการโปรด"],
  "sequence": ["依序播放收藏", "Play favorites", "順番に再生", "순서대로 재생", "依序播放收藏", "Oír favoritos", "Lire les favoris", "Favoriten abspielen", "Ouvir favoritos", "Putar favorit", "Phát mục đã lưu", "เล่นรายการโปรด"],
  "banner": ["日系可愛設計玩具音效板", "Animal Soundboard", "どうぶつサウンドボード", "동물 사운드보드", "动物音效板", "Voces animales", "Voix animales", "Tierstimmen", "Vozes animais", "Suara hewan", "Tiếng động vật", "เสียงสัตว์"],
  "library": ["試聽音庫", "Library", "音声一覧", "소리 목록", "试听音库", "Sonidos", "Sons", "Klänge", "Sons", "Koleksi", "Thư viện", "คลังเสียง"],
  "synth": ["開啟合成器", "Synth", "シンセ", "합성기", "开启合成器", "Sinte", "Synthé", "Synth", "Sinte", "Sintesis", "Chỉnh âm", "ปรับเสียง"],
  "nav": ["主要連結", "Navigation", "ナビゲーション", "탐색", "主要连结", "Navegación", "Navigation", "Navigation", "Navegação", "Navigasi", "Điều hướng", "เมนู"],
  "device": ["裝置音量鍵", "Device volume", "端末の音量", "기기 음량", "装置音量键", "Volumen móvil", "Volume mobile", "Gerätepegel", "Volume local", "Volume HP", "Âm thiết bị", "เสียงเครื่อง"],
  "picks": ["精選叫聲", "Picks", "おすすめ", "추천", "精选叫声", "Selección", "Choix", "Auswahl", "Seleção", "Pilihan", "Chọn lọc", "แนะนำ"],
  "all": ["全部版本", "All takes", "全種類", "전체", "全部版本", "Todas", "Tous", "Alle", "Todos", "Semua", "Tất cả", "ทั้งหมด"],
  "views": ["音庫顯示", "Library view", "表示方法", "보기 방식", "音库显示", "Vista", "Vue", "Ansicht", "Vista", "Tampilan", "Hiển thị", "มุมมอง"],
  "tools": ["音庫工具", "Tools", "ツール", "도구", "音库工具", "Filtros", "Filtres", "Filter", "Filtros", "Filter", "Bộ lọc", "ตัวกรอง"],
  "query": ["搜尋編號或音型", "Find ID or call", "番号・声で検索", "번호 또는 소리 검색", "搜寻编号或音型", "ID o sonido", "ID ou son", "ID oder Ruf", "ID ou som", "ID atau suara", "ID hoặc âm", "รหัสหรือเสียง"],
  "length": ["全部時長", "Duration", "すべての長さ", "전체 길이", "全部时长", "Duración", "Durée", "Dauer", "Duração", "Durasi", "Độ dài", "เวลา"],
  "短叫": ["短叫", "Short", "短い", "짧게", "短叫", "Corto", "Bref", "Kurz", "Curto", "Singkat", "Ngắn", "สั้น"],
  "中段": ["中段", "Medium", "普通", "보통", "中段", "Medio", "Moyen", "Mittel", "Médio", "Sedang", "Vừa", "กลาง"],
  "長叫": ["長叫", "Long", "長い", "길게", "长叫", "Largo", "Long", "Lang", "Longo", "Panjang", "Dài", "ยาว"],
  "match": ["音量匹配", "Match volume", "音量を揃える", "음량 맞춤", "音量匹配", "Igualar", "Égaliser", "Anpassen", "Igualar", "Samakan", "Cân âm", "ปรับระดับ"],
  "tune": ["調整這類聲音", "Tune sound", "音を調整", "소리 조절", "调整这类声音", "Ajustar", "Régler", "Ändern", "Ajustar", "Atur", "Chỉnh", "ปรับเสียง"],
  "slot": ["調整第 # 組", "Tune #", "番号 # を調整", "#번 조절", "调整第 # 组", "Ajustar #", "Régler #", "Ändern #", "Ajustar #", "Atur #", "Chỉnh #", "ปรับ #"],
  "count": ["# 種", "# calls", "# 種", "#종", "# 种", "# tipos", "# sons", "# Rufe", "# sons", "# jenis", "# loại", "# ชนิด"],
  "takes": ["# 段", "# takes", "# 件", "#개", "# 段", "# tomas", "# essais", "# Varianten", "# versões", "# versi", "# bản", "# แบบ"],
  "popular": ["人氣試聽", "Popular calls", "人気の鳴き声", "인기 소리", "人气试听", "Populares", "Les plus écoutés", "Beliebt", "Populares", "Populer", "Phổ biến", "ยอดนิยม"],
  "footer": ["120 種叫聲由 C++ 合成，動物溝通效果尚未驗證。請先調低音量，動物若有不安請立即停止。", "120 calls synthesized in C++. Communication with animals is unverified. Start quietly and stop if the animal seems distressed.", "C++ で合成した120種類の鳴き声です。動物との意思疎通は未検証です。音量を下げ、動物が不安そうならすぐに停止してください。", "C++로 합성한 소리 120종입니다. 동물과의 소통 효과는 검증되지 않았습니다. 음량을 낮추고 동물이 불안해하면 즉시 멈추세요.", "120 种叫声由 C++ 合成，动物沟通效果尚未验证。请先调低音量，动物若有不安请立即停止。", "120 sonidos en C++. No se ha verificado la comunicación. Baja el volumen y para si el animal se inquieta.", "120 sons en C++. Communication non vérifiée. Baissez le volume et arrêtez si l’animal est inquiet.", "120 C++-Klänge. Kommunikation nicht belegt. Leise starten und bei Unruhe stoppen.", "120 sons em C++. Comunicação não verificada. Abaixe o volume e pare se o animal se agitar.", "120 suara C++. Komunikasi belum teruji. Kecilkan volume dan hentikan bila hewan gelisah.", "120 âm C++. Chưa kiểm chứng khả năng giao tiếp. Giảm âm lượng và dừng nếu thú lo lắng.", "120 เสียงจาก C++ ยังไม่ยืนยันผลการสื่อสาร ลดเสียงและหยุดหากสัตว์กังวล"],
  "docs": ["專案說明", "Project", "プロジェクト", "프로젝트", "专案说明", "Proyecto", "Projet", "Projekt", "Projeto", "Proyek", "Dự án", "โครงการ"],
  "zip": ["下載專案 ZIP", "Download ZIP", "ZIP を保存", "ZIP 다운로드", "下载专案 ZIP", "Descargar ZIP", "Télécharger ZIP", "ZIP laden", "Baixar ZIP", "Unduh ZIP", "Tải ZIP", "ดาวน์โหลด ZIP"],
  "top": ["回到頂端", "Back to top", "先頭へ", "맨 위로", "回到顶端", "Arriba", "Haut", "Nach oben", "Topo", "Atas", "Lên đầu", "บนสุด"],
  "missing": ["找不到符合的聲音。試試 01 到 50 之間的編號。", "No results. Try a number from 01 to 50.", "該当なし。01～50 の番号をお試しください。", "결과가 없습니다. 01~50 사이의 번호를 입력하세요.", "找不到符合的声音。试试 01 到 50 之间的编号。", "Sin resultados. Prueba 01–50.", "Aucun résultat. Essayez 01–50.", "Nichts gefunden. 01–50 versuchen.", "Sem resultados. Tente 01–50.", "Tidak ada hasil. Coba 01–50.", "Không tìm thấy. Thử 01–50.", "ไม่พบ ลอง 01–50"],
  "filtered": ["沒有符合所選時長的聲音。", "No calls match this duration.", "この長さの音はありません。", "선택한 길이의 소리가 없습니다.", "没有符合所选时长的声音。", "Sin resultados para esta duración.", "Aucune durée correspondante.", "Keine passende Dauer.", "Sem sons com esta duração.", "Durasi tidak cocok.", "Không có độ dài phù hợp.", "ไม่ตรงกับเวลา"],
  "clear": ["清除搜尋條件", "Clear search", "検索をクリア", "검색 지우기", "清除搜寻条件", "Borrar", "Effacer", "Löschen", "Limpar", "Hapus", "Xóa", "ล้าง"],
  "resetLength": ["清除時長限制", "Clear duration", "長さをリセット", "길이 초기화", "清除时长限制", "Sin filtro", "Tout afficher", "Alle Längen", "Toda duração", "Semua durasi", "Mọi độ dài", "ทุกเวลา"],
  "openWave": ["直接開啟", "Open", "開く", "열기", "直接开启", "Abrir", "Ouvrir", "Öffnen", "Abrir", "Buka", "Mở", "เปิด"],
  "errorAudio": ["播放失敗，請檢查媒體音量。", "Playback failed. Check media volume.", "再生できません。音量をご確認ください。", "재생 실패. 미디어 음량을 확인하세요.", "播放失败，请检查媒体音量。", "Revisa el volumen.", "Vérifiez le volume.", "Lautstärke prüfen.", "Confira o volume.", "Periksa volume.", "Kiểm tra âm lượng.", "ตรวจระดับเสียง"],
  "播放中": ["播放中", "Playing", "再生中", "재생 중", "播放中", "Sonando", "Lecture", "Wiedergabe", "Tocando", "Diputar", "Đang phát", "กำลังเล่น"],
  "靜音": ["靜音", "Muted", "消音", "음소거", "静音", "Silencio", "Muet", "Stumm", "Mudo", "Bisu", "Tắt âm", "ปิดเสียง"],
  "播放完畢": ["播放完畢", "Finished", "再生終了", "재생 완료", "播放完毕", "Fin", "Fin", "Fertig", "Fim", "Selesai", "Xong", "จบ"],
  "無法播放": ["無法播放", "Cannot play", "再生エラー", "재생 실패", "无法播放", "Error", "Échec", "Fehler", "Erro", "Gagal", "Lỗi", "ผิดพลาด"],
  "請調高音量": ["請調高音量", "Turn up the volume", "音量を上げてください", "음량을 높이세요", "请调高音量", "Sube el volumen", "Montez le son", "Lauter stellen", "Suba o volume", "Naikkan volume", "Tăng âm lượng", "เพิ่มเสียง"],
  "載入中": ["載入中", "Loading", "読み込み中", "불러오는 중", "载入中", "Cargando", "Chargement", "Lädt", "Carregando", "Memuat", "Đang tải", "โหลด"],
  "已暫停": ["已暫停", "Paused", "一時停止", "일시정지", "已暂停", "Pausa", "Pause", "Pause", "Pausa", "Jeda", "Tạm dừng", "หยุดชั่วคราว"],
};
const tr = (k) => (copy[k] || translations[k])[languages.indexOf(locale)];
const animalName = (id, lang = locale) =>
  translations.species[languages.indexOf(lang)].split(",")[
    Object.keys(categories).indexOf(id)
  ];
let localized = false;
function localize(lang) {
  locale = lang;
  labelActivities();
  drawQuiz();
  translateStudio();
  document.title = tr("banner") + " · Voice of All Things";
  $('meta[name="description"]').content = tr("footer");
  $("h1").setAttribute("aria-label", tr("banner"));
  $("h1 img").alt = tr("banner");
  $("textPath").textContent = tr("banner");
  for (const [selector, key] of Object.entries({
    ".brand b": "brand",
    "nav a:first-child": "library",
    ".device": "device",
    ".tray .volume b": "volLabel",

    "#picks": "picks",
    "#variants": "all",
    ".filters b": "tools",
    ".feature h2": "popular",
    "footer p": "footer",
  }))
    $(selector).textContent = tr(key);
  for (const [selector, key] of Object.entries({
    ".brand": "brand",
    nav: "nav",
    ".github": "repo",
    "#lang": "language",
    "#level": "volLabel",
    "#library": "library",
    ".groups": "animals",
    ".views": "views",
    main: "library",
    ".filters": "tools",
    "#query": "query",
    "#length": "length",
    "#samples": "popular",
  }))
    $(selector).setAttribute("aria-label", tr(key));
  $(".github").title = tr("repo");
  $("#stopBtn").textContent=tr("stop").replace("■","").trim();
  $(".primary").lastChild.nodeValue = tr("synth");
  $("#match").parentElement.lastChild.nodeValue = tr("match");
  $("#audioError").firstChild.nodeValue = tr("errorAudio") + " ";
  if ($("#direct").dataset.id)
    $("#direct").textContent =
      tr("openWave") + " " + $("#direct").dataset.id + ".wav";
  document
    .querySelectorAll("footer a")
    .forEach((a, i) => (a.textContent = tr(["docs", "zip", "top"][i])));
  query.placeholder = tr("query");
  Array.from(lengthFilter.options).forEach(
    (o, i) =>
      (o.textContent =
        tr(o.value || "length") + ["", " <0.5s", " 0.5–1s", " ≥1s"][i]),
  );
  for (const id of Object.keys(categories))
    $("#" + id + " b").textContent = animalName(id);
  document.querySelectorAll("#samples button").forEach((b) => {
    const id = b.dataset.call;
    const title = animalName(id.slice(0, -2)) + " " + id.slice(-2);
    b.querySelector("span").textContent = title;
    b.setAttribute("aria-label", title);
  });

  show(group, true);

  localized = true;
  report(...lastMessage);
  if (current && !current.quiz)
    document
      .querySelectorAll('[data-call="' + current.id + '"]')
      .forEach((el) => {
        el.classList.add("active");
        el.setAttribute("aria-pressed", "true");
      });
}
const favoriteKey = "voice.favorites";
let selectedId, nextClip;
function readShelf() {
  try {
    return new Set(JSON.parse(localStorage.getItem(favoriteKey) || "[]").filter(id => petIndex.has(id)));
  } catch { return new Set(); }
}
let favorites = readShelf();
function refreshShelf() {
  for(const btn of grid.querySelectorAll(".saveCall"))
    btn.setAttribute("aria-pressed",favorites.has(btn.dataset.save));
  const saved = favorites.has(selectedId);
  const star = $("#star");
  star.textContent = (saved ? "♥ " : "♡ ") + selectedId;
  star.setAttribute("aria-pressed",saved);
  star.setAttribute("aria-label",tr("favorite")+" "+selectedId);
  const shortcut = $("#quickStar");
  shortcut.textContent = star.textContent;
  shortcut.setAttribute("aria-label",star.getAttribute("aria-label"));
  shortcut.setAttribute("aria-pressed",saved);
  $("#quickTune").textContent = tr("tune")+" ↗";
  $("#quickTune").href = synthLink(selectedId.slice(0,-2), Number(selectedId.slice(-2)));
  const menu = $("#favorites");
  menu.setAttribute("aria-label",tr("list"));
  menu.replaceChildren(new Option(tr("list")+" ("+favorites.size+")",""));
  menu.disabled=!favorites.size;
  if(menu.disabled)menu.options[0].textContent=tr("list")+" · ♡ "+("點愛心加入|Tap ♡ to save|ハートで追加|하트로 추가|点爱心添加|Toca para guardar|Touchez pour ajouter|Herz antippen|Toque para salvar|Ketuk hati|Chạm để lưu|แตะเพื่อบันทึก").split("|")[languages.indexOf(locale)];
  for (const id of favorites) {
    const i = petIndex.get(id);
    menu.add(new Option(animalName(id.slice(0,-2))+" "+id.slice(-2)+" · "+callNames[locale][Math.floor(i/5)],id));
  }
  $(".order").hidden=favorites.size<2;
  $(".order label:first-child span").textContent=tr("reverse");
  $(".order label:last-child span").textContent=tr("pause");
  $("#runList").disabled = !favorites.size;
  $("#runList").title = tr("sequence");
  $("#runList").setAttribute("aria-label",tr("sequence"));
}
$("#star").onclick = () => toggleSaved(selectedId);
function toggleSaved(id) {
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  try {localStorage.setItem(favoriteKey,JSON.stringify([...favorites]));} catch {}
  refreshShelf();
};
addEventListener("storage", e => {
  if (e.key === favoriteKey) { favorites = readShelf(); refreshShelf(); }
});
function playSaved(id, rest=[]) {
  if (!id) return;
  query.value = lengthFilter.value = "";
  if (!allVariants && !curated[id.slice(0,-2)].includes(Number(id.slice(-2)))) $("#variants").click();
  show(id.slice(0,-2));
  const button = grid.querySelector('[data-call="'+id+'"]');
  play(id, button);
  if (current) current.queue = rest;
}
$("#favorites").onchange = e => playSaved(e.target.value);
$("#runList").onclick = () => {
  const [id,...rest] = $("#reverse").checked ? [...favorites].reverse() : favorites;
  playSaved(id, rest);
};

// One round per species, with a separate shuffle for answer positions.
const gameCopy={
  easy:["入門","Easy","初級","초급","入门","Fácil","Facile","Leicht","Fácil","Mudah","Dễ","ง่าย"],
  normal:["一般","Normal","中級","중급","普通","Normal","Moyen","Mittel","Normal","Sedang","Vừa","กลาง"],
  hard:["困難","Hard","上級","고급","困难","Difícil","Difficile","Schwer","Difícil","Sulit","Khó","ยาก"],
  streak:["連勝","Streak","連勝","연속","连胜","Racha","Série","Serie","Série","Seri","Chuỗi","ชนะติด"],
  badges:["成就","Awards","実績","업적","成就","Logros","Trophées","Erfolge","Prêmios","Prestasi","Huy hiệu","รางวัล"],
  piano:["動物鋼琴","Piano","ピアノ","피아노","动物钢琴","Piano","Piano","Klavier","Piano","Piano","Piano","เปียโน"],
  scene:["環境混音","Soundscapes","環境音","환경음","环境混音","Ambientes","Ambiances","Klangwelt","Ambientes","Suasana","Âm cảnh","เสียงรอบตัว"],
  forest:["森林","Forest","森","숲","森林","Bosque","Forêt","Wald","Floresta","Hutan","Rừng","ป่า"],
  farm:["農場","Farm","牧場","농장","农场","Granja","Ferme","Bauernhof","Fazenda","Ladang","Nông trại","ฟาร์ม"],
  title:["猜猜我是誰","Guess the animal","鳴き声クイズ","동물 소리 퀴즈","猜猜我是谁","¿Qué animal es?","Quel animal ?","Tierquiz","Que animal é?","Tebak hewan","Đoán con vật","ทายเสียงสัตว์"],
  hear:["聽叫聲","Listen","聴く","듣기","听叫声","Escuchar","Écouter","Anhören","Ouvir","Dengar","Nghe","ฟัง"],
  next:["下一題","Next","次へ","다음","下一题","Siguiente","Suivant","Weiter","Próxima","Lanjut","Tiếp","ถัดไป"],
  again:["再玩一次","Play again","もう一度","다시 하기","再玩一次","Otra vez","Rejouer","Nochmal","De novo","Lagi","Chơi lại","เล่นอีก"],
  close:["關閉","Close","閉じる","닫기","关闭","Cerrar","Fermer","Schließen","Fechar","Tutup","Đóng","ปิด"],
};
const gameText=key=>gameCopy[key][languages.indexOf(locale)];
const quiz=$("#quiz");
let game,difficulty=1,streak=0;
const awardKey="voices-awards-1";
const modes=["easy","normal","hard"];
const milestones=["✓ 1","🔥 3","★ 5/5","🏆 5/5"];
let awards=new Set();
try{awards=new Set(JSON.parse(localStorage.getItem(awardKey)||"[]"))}catch{}
function recordAnswer(correct){
  streak=correct?streak+1:0;
  if(correct)awards.add(0);
  if(streak>=3)awards.add(1);
  if(game.score===5){
    awards.add(2);
    if(difficulty===2)awards.add(3);
  }
  try{localStorage.setItem(awardKey,JSON.stringify([...awards]))}catch{}
}
Array.from($("#difficulty").children).forEach((button,i)=>{
  button.onclick=()=>{
    if(i===difficulty)return;
    difficulty=i;streak=0;beginQuiz();
  };
});
// Local calendar day, independent of language and unrelated random actions.
function calendarDay(date = new Date()) {
  return [date.getFullYear(), date.getMonth()+1, date.getDate()]
    .map(n=>String(n).padStart(2,"0")).join("-");
}
function dailyRandom(day) {
  let seed = Number(day.replaceAll("-",""));
  return () => {
    seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const bestKey="voices.daily.v1";
function dailyScore(){
  try {
    const best=JSON.parse(localStorage.getItem(bestKey));
    if(best?.date===game.day && Number.isInteger(best.score) && best.score>=0 && best.score<=5)
      return best.score;
  }catch{}
  return 0;
}
function saveDaily(){
  if(!game.day || game.round!==5 || game.day!==calendarDay())return;
  game.best=Math.max(game.score,dailyScore());
  try{localStorage.setItem(bestKey,JSON.stringify({date:game.day,score:game.best}));}catch{}
}
let daily=false, previousDifficulty=1;
$("#dailyOpen").onclick=()=>{
  halt();
  previousDifficulty=difficulty;
  daily=true;
  difficulty=1;
  streak=0;
  quiz.showModal();
  beginQuiz();
};
function shuffle(list,random=Math.random){
  const items=list.slice();
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}
function beginQuiz(){
  const day=daily?calendarDay():null;
  const random=daily?dailyRandom(day):Math.random;
  game={day,random,misses:[],deck:shuffle(Object.keys(categories),random).slice(0,5),score:0,round:0};
  if(day)game.best=dailyScore();
  nextQuestion();
}
function nextQuestion(){
  halt();
  const animal=game.deck[game.round++];
  const slots=difficulty===2?Array.from({length:50},(_,i)=>i+1):curated[animal];
  game.id=animal+String(slots[Math.floor(game.random()*slots.length)]).padStart(2,"0");
  game.animal=animal;
  game.pick=null;
  game.heard=false;
  const others=shuffle(Object.keys(categories).filter(x=>x!==animal),game.random);
  game.options=shuffle([animal,...others.slice(0,[1,3,5][difficulty])],game.random);
  drawQuiz();
  $("#listen").focus();
}
function drawQuiz(){
  $("#quizOpen").textContent="♫  "+gameText("title");
  if(!quiz.open)return;
  $("#quizTitle").textContent=daily?activityLabel("daily"):gameText("title");
  $("#difficulty").hidden=daily;
  $("#dailyBest").hidden=!daily;
  if(daily)$("#dailyBest").textContent=game.day+" · "+activityLabel("best")+" ★ "+game.best+"/5";
  $("#quizClose").setAttribute("aria-label",gameText("close"));
  Array.from($("#difficulty").children).forEach((button,i)=>{
    button.textContent=gameText(modes[i]);
    button.setAttribute("aria-pressed",difficulty===i);
  });
  $("#streak").textContent="🔥 "+gameText("streak")+" "+streak;
  $("#badges").setAttribute("aria-label",gameText("badges"));
  $("#badges").replaceChildren(...milestones.map((label,i)=>{
    const badge=document.createElement("span");
    badge.textContent=(awards.has(i)?"":"🔒 ")+label;
    if(awards.has(i))badge.className="won";
    return badge;
  }));
  $("#answers").classList.toggle("six",difficulty===2);
  $("#round").textContent=game.round+" / 5";
  $("#points").textContent="★ "+game.score;
  $("#listen").textContent="▶︎ "+gameText("hear");
  $("#result").textContent=game.pick?
    (game.pick===game.animal?"✓ ":"✗ → ")+animalName(game.animal)+(game.round===5?"  ·  ★ "+game.score+"/5":""):"";
  $("#advance").textContent=gameText(game.round===5?"again":"next");
  $("#advance").disabled=!game.pick;
  const review=$("#mistakes");
  review.replaceChildren();
  if(game.pick && game.round===5)for(const [id,pick] of game.misses){
    const row=document.createElement("div");
    const correct=id.slice(0,-2);
    for(const [key,mark] of [[correct,"✓"],[pick,"✗"]]){
      const button=document.createElement("button");
      button.textContent=mark+" ▶ "+animalName(key);
      button.onclick=()=>play(key===correct?id:key+String(curated[key][0]).padStart(2,"0"),button);
      row.append(button);
    }
    const link=document.createElement("button");
    link.textContent="📖";
    link.setAttribute("aria-label",activityLabel("guide")+" "+animalName(correct));
    link.onclick=()=>{quiz.close();$("#guideOpen").click();const el=$("#guideAnimal");el.value=correct;el.dispatchEvent(new Event("change"))};
    row.append(link);
    review.append(row);
  }
  $("#answers").replaceChildren(...game.options.map(key=>{
    const b=document.createElement("button");
    const icon=document.createElement("i");
    icon.className="toy friend";
    icon.innerHTML=animalArt(Object.keys(categories).indexOf(key));
    b.append(icon,document.createTextNode(animalName(key)));
    b.disabled=!game.heard||!!game.pick;
    if(game.pick && key===game.animal)b.className="correct";
    else if(game.pick===key)b.className="wrong";
    b.onclick=()=>{
      if(!game.heard||game.pick)return;
      halt();
      game.pick=key;
      if(key===game.animal)game.score++;
      else game.misses.push([game.id,key]);
      recordAnswer(key===game.animal);
      saveDaily();
      drawQuiz();
      $("#advance").focus();
    };
    return b;
  }));
}
$("#quizOpen").onclick=()=>{
  halt();
  streak=0;
  quiz.showModal();
  beginQuiz();
};
$("#listen").onclick=()=>{
  if(current){halt();return}
  if(!game.pick)$("#result").textContent="";
  play(game.id,$("#listen"));
};
$("#advance").onclick=()=>game.round===5?beginQuiz():nextQuestion();
$("#quizClose").onclick=()=>quiz.close();
quiz.onclose=()=>{
  halt();
  if(daily)difficulty=previousDifficulty;
  daily=false;
  game=null;
};

// The keyboard and ambient mixer synthesize their own buffers on demand.
// Keep at most twelve decoded voices. The WASM heap is reused on each render.
const studio=$("#studio"), master=$("#master"), instrument=$("#instrument");
const notes=[0,2,4,5,7,9,11,12], shortcuts="ASDFGHJK";
let session=0, bus=null;
const buffers=new Map(), voices=new Set();
function silence(){
  session++;
  for(const source of voices)source.stop();
  voices.clear();
  if(bus)bus.disconnect();
  bus=null;
  $("#keys").querySelectorAll(".down").forEach(k=>k.classList.remove("down"));
  stopScene();
}
async function unlock(){
  const ticket=session;
  if(!master.valueAsNumber){$("#soundMessage").textContent=tr("請調高音量");return false}
  if(!context||context.state==="closed"){
    context=new (window.AudioContext||window.webkitAudioContext)();
    buffers.clear();
  }
  if(context.state!=="running")await context.resume();
  if(ticket!==session||!studio.open||document.hidden)return false;
  if(!bus){
    bus=context.createGain();
    bus.gain.value=master.valueAsNumber/100;
    bus.connect(context.destination);
  }
  return true;
}
function trigger(id,ratio,output,volume){
  if(!buffers.has(id)){
    const x=petSamples(petIndex.get(id));
    const buffer=context.createBuffer(1,x.length,48000);
    buffer.copyToChannel(x,0);
    if(buffers.size>=12)buffers.delete(buffers.keys().next().value);
    buffers.set(id,buffer);
  }
  if(voices.size>=8)voices.values().next().value.stop();
  const source=context.createBufferSource(),amp=context.createGain();
  source.buffer=buffers.get(id);
  source.playbackRate.value=ratio;
  amp.gain.value=volume;
  source.connect(amp).connect(output);
  voices.add(source);
  source.onended=()=>{voices.delete(source);amp.disconnect()};
  source.start();
  return source;
}
function showInstrument(){
  const index=petIndex.get(instrument.value);
  $("#mascot").innerHTML=animalArt(Math.floor(index/50),Math.floor(index/5)%10);
}
function fillInstrument(id){
  instrument.replaceChildren(...Object.keys(categories).map(key=>{
    const options=document.createElement("optgroup");
    options.label=animalName(key);
    const slots=curated[key].slice();
    if(id.slice(0,-2)===key)slots[Math.floor((Number(id.slice(-2))-1)/5)]=Number(id.slice(-2));
    for(const slot of slots){
      const value=key+String(slot).padStart(2,"0");
      options.append(new Option(options.label+" · "+callNames[locale][Math.floor(petIndex.get(value)/5)],value));
    }
    return options;
  }));
  instrument.value=id;
  showInstrument();
}
instrument.onchange=()=>{silence();showInstrument();storeStudio("piano",instrument.value)};
function studioError(){
  silence();
  $("#soundMessage").textContent=tr("無法播放");
}
async function strike(i){
  try{
    if(!await unlock())return;
    const key=$("#keys").children[i];
    const source=trigger(instrument.value,2**(notes[i]/12),bus,.32);
    key.classList.add("down");
    key.lastSource=source;
    source.addEventListener("ended",()=>{if(key.lastSource===source)key.classList.remove("down")});
  }catch{studioError()}
}
notes.forEach((_,i)=>{
  const key=document.createElement("button");
  key.innerHTML="<b>"+"CDEFGABC"[i]+"</b><small>"+shortcuts[i]+"</small>";
  key.onpointerdown=e=>{if(e.button===0)strike(i)};
  key.onclick=e=>{if(!e.detail)strike(i)};
  $("#keys").append(key);
});
studio.addEventListener("keydown",e=>{
  if($("#piano").hidden||e.target===instrument||e.ctrlKey||e.altKey||e.metaKey)return;
  const i=shortcuts.indexOf(e.key.toUpperCase());
  if(i>=0&&!e.repeat){e.preventDefault();strike(i)}
});
master.oninput=()=>{
  $("#soundMessage").textContent=master.valueAsNumber?"":tr("請調高音量");
  $(".master output").textContent=master.value+"%";
  if(bus)bus.gain.setTargetAtTime(master.valueAsNumber/100,context.currentTime,.015);
};

// Independently timed calls, each layer with its own live gain. No audio assets.
const places={
  forest:[["bird",65],["java",47],["hedgehog",28],["rabbit",32]],
  farm:[["duck",56],["chick",52],["dog",32],["cat",36]]
};
function readStudio(key){
  try{return localStorage.getItem("studio."+key)}catch{return null}
}
function storeStudio(key,val){
  try{localStorage.setItem("studio."+key,val)}catch{}
}
let place=readStudio("place")==="farm"?"farm":"forest", running=false;
const tracks=[], timers=new Set();
function stopScene(){
  timers.forEach(clearTimeout);
  timers.clear();
  running=false;
  tracks.forEach(t=>{t.gain?.disconnect();t.gain=null});
  $("#ambience").textContent=tr("play")+" · 45 s";
}
function choosePlace(name){
  silence();
  place=name;storeStudio("place",name);
  for(const k of Object.keys(places))$("#"+k).setAttribute("aria-pressed",k===name);
  tracks.length=0;
  $("#channels").replaceChildren(...places[name].map(([key,volume])=>{
    const saved=readStudio(name+"."+key);
    if(saved!==null && /^([0-9]{1,2}|100)$/.test(saved))volume=Number(saved);
    const row=document.createElement("label"),track={key,volume};
    tracks.push(track);
    row.innerHTML='<i>'+animalArt(Object.keys(categories).indexOf(key))+'</i><span></span><input type="range" min="0" max="100" value="'+volume+'"><output>'+volume+'%</output>';
    row.querySelector("span").textContent=animalName(key);
    row.querySelector("input").oninput=e=>{
      track.volume=e.target.valueAsNumber;storeStudio(name+"."+key,track.volume);
      row.querySelector("output").textContent=track.volume+"%";
      if(track.gain)track.gain.gain.setTargetAtTime(track.volume/100,context.currentTime,.02);
    };
    return row;
  }));
}
function schedule(fn,delay){
  const timer=setTimeout(()=>{timers.delete(timer);fn()},delay);
  timers.add(timer);
}
function layer(track){
  if(!running)return;
  try{
    const slots=curated[track.key],slot=slots[Math.floor(Math.random()*slots.length)];
    const id=track.key+String(slot).padStart(2,"0");
    const source=trigger(id,.97+Math.random()*.06,track.gain,.45);
    schedule(()=>layer(track),1000*source.buffer.duration+1500+Math.random()*4700);
  }catch{studioError()}
}
$("#ambience").onclick=async()=>{
  if(running){silence();return}
  try{
    if(!master.valueAsNumber){master.oninput();return}
    running=true;
    $("#ambience").textContent=tr("stop");
    if(!await unlock())return;
    tracks.forEach((track,i)=>{
      track.gain=context.createGain();
      track.gain.gain.value=track.volume/100;
      track.gain.connect(bus);
      schedule(()=>layer(track),i*630);
    });
    schedule(silence,45000);
  }catch{studioError()}
};
$("#forest").onclick=()=>choosePlace("forest");
$("#farm").onclick=()=>choosePlace("farm");
function translateStudio(){
  $("#pianoOpen").textContent="♫ "+gameText("piano");
  $("#sceneOpen").textContent="♬ "+gameText("scene");
  $("#studioClose").setAttribute("aria-label",gameText("close"));
  $("#studioTitle").textContent=gameText($("#piano").hidden?"scene":"piano");
  instrument.setAttribute("aria-label",tr("animals"));
  $(".master span").textContent=tr("volLabel");
  $("#forest").textContent="🌳 "+gameText("forest");
  $("#farm").textContent="🌾 "+gameText("farm");
  $("#ambience").textContent=running?tr("stop"):tr("play")+" · 45 s";
  if(instrument.value)fillInstrument(instrument.value);
  tracks.forEach((t,i)=>$("#channels").children[i].querySelector("span").textContent=animalName(t.key));
}
function openStudio(scene){
  halt();
  master.value=Math.min(level.valueAsNumber,master.valueAsNumber);
  master.oninput();
  $("#piano").hidden=scene;
  $("#scenes").hidden=!scene;
  if(scene)choosePlace(place);
  else {
    const saved=readStudio("piano");
    fillInstrument(petIndex.has(saved)?saved:selectedId);
  }
  translateStudio();
  studio.showModal();
}
$("#pianoOpen").onclick=()=>openStudio(false);
$("#sceneOpen").onclick=()=>openStudio(true);
$("#studioClose").onclick=()=>studio.close();
studio.onclose=silence;
document.addEventListener("visibilitychange",()=>{if(document.hidden)silence()});
addEventListener("pagehide",silence);
// Keep the current take within reach deep in the 50-take list.
$("#quickStar").onclick = () => $("#star").click();
function updateQuickActions() {
  const bounds = grid.getBoundingClientRect();
  $("#quick").hidden = !allVariants || bounds.top > 0 || bounds.bottom < 100;
}
addEventListener("scroll", updateQuickActions, {passive:true});
new ResizeObserver(updateQuickActions).observe(grid);

const incoming = Number(new URLSearchParams(location.search).get("preset"));
if (group === requested && Number.isInteger(incoming) && incoming >= 1 && incoming <= 50) {
  lastPlayed.set(group,incoming);
  query.value = group + String(incoming).padStart(2,"0");
}
const activityText={
  collection:["我的音板","My board","マイボード","내 보드","我的音板","Mi panel","Mon tableau","Mein Board","Meu painel","Papan saya","Bảng âm","บอร์ดของฉัน"],
  guide:["聲音圖鑑","Field guide","声の図鑑","소리 도감","声音图鉴","Guía sonora","Guide sonore","Tierlexikon","Guia sonoro","Panduan","Cẩm nang","คู่มือเสียง"],
  band:["動物樂團","Band","動物バンド","동물 밴드","动物乐团","Banda","Orchestre","Band","Banda","Band","Ban nhạc","วงดนตรี"],
  kids:["兒童探索","Kids","キッズ","어린이","儿童探索","Infantil","Enfants","Kinder","Crianças","Anak","Trẻ em","เด็ก"],
  daily:["每日挑戰","Daily quiz","毎日クイズ","오늘의 퀴즈","每日挑战","Reto diario","Défi du jour","Tagesquiz","Desafio diário","Kuis harian","Đố mỗi ngày","ทายเสียงรายวัน"],
  best:["今日最佳","Best today","今日の最高点","오늘 최고","今日最佳","Récord de hoy","Record du jour","Tagesrekord","Melhor de hoje","Terbaik hari ini","Cao nhất hôm nay","ดีที่สุดวันนี้"],
  change:["換一組","New sounds","声を変える","소리 바꾸기","换一组","Otros sonidos","Autres sons","Andere Laute","Outros sons","Ganti suara","Đổi âm","เปลี่ยนเสียง"]
};
const activityLabel=k=>activityText[k][languages.indexOf(locale)];
const kids=$("#kids");
let kidRound=0;
function labelActivities(){
  for(const [id,icon] of Object.entries({collection:"♥",guide:"📖",band:"🥁",kids:"🐾",daily:"☀"}))
    $("#"+id+"Open").textContent=icon+" "+activityLabel(id);
  $("#kidsTitle").textContent=activityLabel("kids");
  $("#kidsClose").setAttribute("aria-label",gameText("close"));
  $("#kidsStop").textContent=tr("stop").replace("■","").trim();
  $("#kidsNext").textContent="↻ "+activityLabel("change");
  if(kids.open)drawKids();
}
function drawKids(){
  $("#kidTiles").replaceChildren(...Object.keys(categories).map((key,i)=>{
    const id=key+String(curated[key][kidRound]).padStart(2,"0");
    return clip(id,'<i class="toy friend">'+animalArt(i,kidRound)+'</i><b>'+animalName(key)+'</b>',"kidTile",animalName(key));
  }));
}
$("#kidsOpen").onclick=()=>{
  halt();
  drawKids();
  kids.showModal();
  kids.scrollTop=0;
};
$("#kidsNext").onclick=()=>{
  halt();
  kidRound=(kidRound+1)%10;
  drawKids();
  kids.scrollTop=0;
};
$("#kidsStop").onclick=()=>halt();
$("#kidsClose").onclick=()=>kids.close();
kids.onclose=()=>halt();
bindLanguage(localize);
if (query.value && !location.hash)
  grid.querySelector("button")?.scrollIntoView({block:"center"});
// Resolve activity links only after the optional dialog scripts are bound.
const activityLinks={
  "#quiz":"quizOpen", "#piano":"pianoOpen", "#scenes":"sceneOpen",
  "#collection":"collectionOpen", "#guide":"guideOpen", "#band":"bandOpen",
  "#rhythm":"rhythmOpen","#park":"parkOpen","#passport":"passportOpen","#memory":"memoryOpen","#daily":"dailyOpen", "#kids":"kidsOpen"
};
function openActivityLink(){
  const entry=activityLinks[location.hash];
  if(entry && !document.querySelector("dialog[open]")) $("#"+entry).click();
}
document.addEventListener("DOMContentLoaded",openActivityLink,{once:true});
addEventListener("hashchange",openActivityLink);

// Activity hub labels follow the shared language selector, including storage events.
const hubLabels={
  library:"音庫|Library|音ライブラリ|소리|音库|Sonidos|Sons|Klänge|Sons|Suara|Thư viện|คลังเสียง",
  explore:"探索|Explore|探す|탐색|探索|Explorar|Explorer|Entdecken|Explorar|Jelajah|Khám phá|สำรวจ",
  create:"創作|Create|作る|창작|创作|Crear|Créer|Kreativ|Criar|Kreasi|Sáng tạo|สร้าง",
  games:"遊戲|Games|ゲーム|게임|游戏|Juegos|Jeux|Spiele|Jogos|Gim|Trò chơi|เกม",
  mine:"我的|Mine|自分|내 보드|我的|Mi zona|Moi|Meine|Meu|Saya|Cá nhân|ของฉัน",
  rhythm:"節奏挑戰|Rhythm challenge|リズムゲーム|리듬 도전|节奏挑战|Reto rítmico|Défi rythmique|Rhythmusspiel|Desafio rítmico|Tantangan irama|Thử thách nhịp|ท้าจังหวะ",
  park:"森林遊樂場|Forest playground|森の広場|숲 놀이터|森林游乐场|Parque del bosque|Parc forestier|Waldspielplatz|Parque da floresta|Taman hutan|Sân chơi rừng|สนามเล่นในป่า",
  passport:"探索護照|Passport|探検パスポート|탐험 여권|探索护照|Pasaporte|Passeport|Entdeckerpass|Passaporte|Paspor|Hộ chiếu|สมุดสำรวจ",
  memory:"聲音翻牌|Sound pairs|音合わせ|소리 짝맞추기|声音翻牌|Parejas sonoras|Paires sonores|Klangpaare|Pares sonoros|Pasangan suara|Ghép âm|จับคู่เสียง"
};
const hubName=key=>hubLabels[key].split("|")[languages.indexOf(locale)];
function hubLanguage(){
  for(const btn of document.querySelectorAll("#dock button")){
    const name=hubName(btn.dataset.hub);
    btn.lastElementChild.textContent=name;
    const title=$("#hub-"+btn.dataset.hub+" h2");
    if(title)title.textContent=name;
  }
  for(const [key,icon] of Object.entries({rhythm:"🥁",park:"🌳",passport:"🏅",memory:"🃏"}))
    $("#"+key+"Open").textContent=icon+" "+hubName(key);
  $("#dock").setAttribute("aria-label",tr("nav"));
}
hubLanguage();
new MutationObserver(hubLanguage).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
// Independent, bookmarkable views. Keep the player and its controls mounted.
function setupViews(){
  const tabs=[...document.querySelectorAll("#dock button")];
  const mine=$("#hub-mine"), create=$("#hub-create");
  const nav=$("header nav"), filters=$(".filters");
  const paths={
    library:"M3 10v4M7.5 5v14M12 2v20M16.5 6v12M21 9v6",
    explore:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 8l-2.5 5.5L8 16l2.5-5.5Z",
    create:"M4 3v4m0 5v9M12 3v10m0 5v3M20 3v4m0 5v9M6.5 9.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M14.5 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M22.5 9.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
    games:"M7 5h10q3 0 4 5l1 7q0 5-6-1H8q-6 6-6 1l1-7q1-5 4-5ZM6 11h4m-2-2v4m7-1h.2m2-2h.2",
    mine:"M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0Z",
    search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6"
  };
  const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
  for(const tab of tabs)tab.firstElementChild.innerHTML=icon(tab.dataset.hub);
  const settings=document.createElement("div");
  settings.className="preferences";
  settings.append($("#lang"),$("#nightMode"),$("#reduceMotion"),$("#match").parentElement,$(".github"));
  settings.querySelector(".github").append(" GitHub");
  mine.append(settings);
  const languageRow=document.createElement("label"),languageTitle=document.createElement("span");
  languageRow.className="languageRow";
  settings.prepend(languageRow);
  languageRow.append(languageTitle,$("#lang"));
  const nightLabel=document.createElement("span");
  $("#nightMode").append(nightLabel);
  function settingLabels(){
    languageTitle.textContent=tr("language");
    nightLabel.textContent=$("#nightMode").title;
  }
  settingLabels();
  new MutationObserver(settingLabels).observe($("#nightMode"),{attributes:true,attributeFilter:["title"]});
  const search=document.createElement("button");
  search.id="searchBoard";
  search.innerHTML=icon("search");
  nav.append(search);
  filters.id="boardFilters";
  search.setAttribute("aria-controls",filters.id);
  function searchMode(on){
    filters.hidden=!on;
    search.setAttribute("aria-expanded",on);
  }
  searchMode(!!query.value);
  search.onclick=()=>{
    const open=filters.hidden;
    if(!open && (query.value||lengthFilter.value)){
      query.value=lengthFilter.value="";
      show(group);
    }
    searchMode(open);
    if(open)query.focus();
  };
  filters.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&!e.isComposing){search.click();search.focus()}
  });
  const labelSearch=()=>search.setAttribute("aria-label",tr("query"));
  labelSearch();
  new MutationObserver(labelSearch).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  // Surface the existing wild bank from the end of the animal rail.
  const more=document.createElement("button");
  more.id="moreAnimals";
  more.setAttribute("aria-haspopup","dialog");
  more.innerHTML='<i class="toy friend" aria-hidden="true">'+wildPortrait("owl")+'</i><b></b>';
  const labelMore=()=>more.querySelector("b").textContent=$("#wildOpen").textContent.replace(/^🦉\s*/u,"");
  new MutationObserver(labelMore).observe($("#wildOpen"),{childList:true});
  labelMore();
  more.onclick=()=>$("#wildOpen").click();
  $(".groups").append(more);
  const captions={guide:"meetVoices",daily:"listenGuess",collection:"savedRecent"};
  for(const key of Object.keys(captions)){
    const entry=$("#"+key+"Open");
    entry.parentElement.querySelector("h2").after(entry);
    entry.classList.add("featuredTool");
  }
  $(".preferences").before($(".shelf"), $(".order"));
  const saved=document.createElement("button");
  saved.id="savedCard";
  saved.onclick=()=>{
    if(!favorites.size) return $('[data-hub="library"]').click();
    $("#favorites").focus();
    $("#favorites").click();
  };
  $("#journalOpen").after(saved);
  function savedLabel(){
    saved.innerHTML=animalArt(1,2);
    saved.append(document.createTextNode(tr("list")+" · "+favorites.size));
    if(!favorites.size){
      const hint=document.createElement("small");
      hint.textContent=$("#favorites").options[0].textContent.split(" · ").pop();
      saved.append(hint);
    }
  }
  savedLabel();
  new MutationObserver(savedLabel).observe($("#favorites"),{childList:true});

  create.querySelector("h2").after($("#designCall"));
  // Keep localized button labels intact, with decorative portraits of their own.
  const art={guide:0,kids:7,park:4,passport:2,wild:"owl",piano:3,scene:9,band:5,lab:0,timeline:1,
    quiz:2,daily:10,rhythm:6,memory:8,arcade:"lion",collection:0,journal:11};
  for(const [key,index] of Object.entries(art)){
    const button=$("#"+key+"Open");
    if(!button)continue;
    const decorate=()=>{
      if(button.querySelector(".hubArt"))return;
      const label=button.textContent.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u,"");
      const badge=document.createElement("i");
      badge.className="hubArt";
      badge.ariaHidden="true";
      badge.innerHTML=typeof index==="string"?wildPortrait(index):animalArt(index,key.length%10);
      button.replaceChildren(badge,document.createTextNode(label.replace(/^[♫♬]\s*/u,"")));
      if(captions[key]){
        const hint=document.createElement("small");
        hint.textContent=tr(captions[key]);
        button.append(hint);
      }
    };
    decorate();
    new MutationObserver(decorate).observe(button,{childList:true});
  }
  const shortcut=$("#designCall");
  shortcut.classList.add("featuredTool");
  function designPortrait(){
    if(shortcut.querySelector("i"))return;
    const n=petIndex.get(selectedId);
    const badge=document.createElement("i");
    badge.className="hubArt";
    badge.ariaHidden="true";
    badge.innerHTML=animalArt(Math.floor(n/50),Math.floor(n/5)%10);
    const hint=document.createElement("small");
    hint.textContent=shortcut.textContent;
    shortcut.replaceChildren(badge,document.createTextNode(shortcut.dataset.action),hint);
  }
  designPortrait();
  new MutationObserver(designPortrait).observe(shortcut,{childList:true});
  const positions=new Map();
  let active;
  function render(){
    const requested=location.hash.slice(5);
    const key=location.hash.startsWith("#hub-") && tabs.some(t=>t.dataset.hub===requested)
      ? requested : "library";
    if(active===key)return;
    const first=!active;
    if(active){positions.set(active,scrollY);halt();}
    active=key;
    document.body.dataset.view=key;
    for(const tab of tabs){
      const id=tab.dataset.hub;
      const panel=$(id==="library"?"#library":"#hub-"+id);
      panel.hidden=id!==key;
      tab.setAttribute("aria-controls",panel.id);
      if(id===key)tab.setAttribute("aria-current","page");
      else tab.removeAttribute("aria-current");
    }
    $(".activities").hidden=key==="library";
    $(".feature").hidden=key!=="explore";
    if(!first||key!=="library")scrollTo({top:positions.get(key)||0,behavior:"instant"});
    if(key==="library"){
      const rail=$(".groups"), chip=$(".groups [aria-pressed=true]");
      if(chip && rail.scrollWidth>rail.clientWidth){
        const c=chip.getBoundingClientRect(),r=rail.getBoundingClientRect();
        if(c.left<r.left||c.right>r.right)rail.scrollLeft+=c.left-r.left-(r.width-c.width)/2;
      }
    }
  }
  function go(key){
    if(active===key){scrollTo({top:0,behavior:"smooth"});return}
    history.pushState(null,"",key==="library"?location.pathname+location.search:"#hub-"+key);
    render();
  }
  for(const tab of tabs)tab.onclick=()=>go(tab.dataset.hub);
  $('nav a[href="#library"]').onclick=e=>{e.preventDefault();go("library")};
  for(const id of ["favorites","runList"])
    $("#"+id).addEventListener(id==="favorites"?"change":"click",()=>go("library"),true);
  $(".brand").onclick=e=>{e.preventDefault();go("library")};
  addEventListener("popstate",render);
  addEventListener("hashchange",render);
  history.scrollRestoration="manual";
  render();
}
document.addEventListener("DOMContentLoaded",setupViews,{once:true});
// Offer a modest volume explicitly. Never unmute on entry or start playback.
new MutationObserver(changes=>{
  for(const {target:d} of changes){
    if(d.tagName!=="DIALOG" || !d.open)continue;
    d.querySelector(".resumeSound")?.remove();
    if(level.valueAsNumber || deviceVolume || d===studio)continue;
    const resume=document.createElement("button");
    resume.className="resumeSound";
    resume.textContent="🔈 "+tr("請調高音量")+" · 25%";
    resume.onclick=()=>{level.value=25;update();resume.remove()};
    d.prepend(resume);
  }
}).observe(document.body,{subtree:true,attributes:true,attributeFilter:["open"]});
