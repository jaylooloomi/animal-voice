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
    selectedId = clip.id;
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
  const clip = { id, url, quiz:button.id==="listen", abort: new AbortController() };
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
  ["dog03", "狗狗 03", 1],
  ["bird06", "鳥鳴 06", 6],
]) {
  $("#samples").append(
    clip(
      id,
      '<i aria-hidden="true" class="toy t' +
        portrait +
        '"></i><span>' +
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
    "synth.html?v=plush41&lang=" +
    locale +
    "&animal=" +
    animal +
    "&preset=" +
    slot
  );
}
function updateDesignCall() {
  const slot = lastPlayed.get(group);
  const link = $("#designCall");
  link.href = synthLink(group, slot ?? curated[group][0]);
  link.textContent = slot
    ? tr("slot").replace("#", String(slot).padStart(2, "0"))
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
    const animal = [
      "cat",
      "dog",
      "java",
      "capy",
      "parrot",
      "guinea",
      "bird",
      "rabbit","hamster","duck","chick","hedgehog",
    ].indexOf(group);
    const face = Math.floor(preset / 5) % 10;
    const portrait = animal>=7 ? '<i class="toy friend" aria-hidden="true">'+animalArt(animal,face)+'</i>' :
      '<i aria-hidden="true" class="toy" style="background-position:' +
      (face * 100) / 9 +
      "% " +
      (animal * 100) / 6 +
      '%"></i>';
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
    grid.append(
      clip(
        id,
        html,
        "call",
        name + " " + tr(kind) + " " + species + "，" + ms + " ms",
      ),
    );
  }
  const total = grid.children.length;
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
    if (group !== id) {
      query.value = "";
      lengthFilter.value = "";
    }
    show(id);
  };
for (const mode of ["picks", "variants"]) {
  $("#" + mode).onclick = () => {
    allVariants = mode === "variants";
    if (allVariants) grid.before($(".filters"));
    else grid.after($(".filters"));
    $("#picks").setAttribute("aria-pressed", !allVariants);
    $("#variants").setAttribute("aria-pressed", allVariants);
    query.value = "";
    lengthFilter.value = "";
    show(group);
  };
}
query.oninput = lengthFilter.onchange = () => show(group);
let locale = "zh-Hant",
  lastMessage = ["", ""];
const copy = {
  "favorite": ["收藏", "Save", "お気に入り", "즐겨찾기", "收藏", "Guardar", "Favori", "Merken", "Salvar", "Simpan", "Lưu", "บันทึก"],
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
  drawQuiz();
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
    "#stopBtn": "stop",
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
  const target = new URL($(".primary").href).searchParams;
  show(group, true);
  if (localized && target.has("animal"))
    $(".primary").href = synthLink(target.get("animal"), target.get("preset"));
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
  const saved = favorites.has(selectedId);
  const star = $("#star");
  star.textContent = (saved ? "♥ " : "♡ ") + selectedId;
  star.setAttribute("aria-pressed",saved);
  star.setAttribute("aria-label",tr("favorite")+" "+selectedId);
  const menu = $("#favorites");
  menu.setAttribute("aria-label",tr("list"));
  menu.replaceChildren(new Option(tr("list")+" ("+favorites.size+")",""));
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
$("#star").onclick = () => {
  if (favorites.has(selectedId)) favorites.delete(selectedId);
  else favorites.add(selectedId);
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

// One round per species, with a separate shuffle for the four answer positions.
const gameCopy={
  title:["猜猜我是誰","Guess the animal","鳴き声クイズ","동물 소리 퀴즈","猜猜我是谁","¿Qué animal es?","Quel animal ?","Tierquiz","Que animal é?","Tebak hewan","Đoán con vật","ทายเสียงสัตว์"],
  hear:["聽叫聲","Listen","聴く","듣기","听叫声","Escuchar","Écouter","Anhören","Ouvir","Dengar","Nghe","ฟัง"],
  next:["下一題","Next","次へ","다음","下一题","Siguiente","Suivant","Weiter","Próxima","Lanjut","Tiếp","ถัดไป"],
  again:["再玩一次","Play again","もう一度","다시 하기","再玩一次","Otra vez","Rejouer","Nochmal","De novo","Lagi","Chơi lại","เล่นอีก"],
  close:["關閉","Close","閉じる","닫기","关闭","Cerrar","Fermer","Schließen","Fechar","Tutup","Đóng","ปิด"],
};
const gameText=key=>gameCopy[key][languages.indexOf(locale)];
const quiz=$("#quiz");
let game;
function shuffle(list){
  const items=list.slice();
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}
function beginQuiz(){
  game={deck:shuffle(Object.keys(categories)).slice(0,5),score:0,round:0};
  nextQuestion();
}
function nextQuestion(){
  halt();
  const animal=game.deck[game.round++];
  const slots=curated[animal];
  game.id=animal+String(slots[Math.floor(Math.random()*slots.length)]).padStart(2,"0");
  game.animal=animal;
  game.pick=null;
  game.heard=false;
  const others=shuffle(Object.keys(categories).filter(x=>x!==animal));
  game.options=shuffle([animal,...others.slice(0,3)]);
  drawQuiz();
  $("#listen").focus();
}
function drawQuiz(){
  $("#quizOpen").textContent="♫  "+gameText("title");
  if(!quiz.open)return;
  $("#quizTitle").textContent=gameText("title");
  $("#quizClose").setAttribute("aria-label",gameText("close"));
  $("#round").textContent=game.round+" / 5";
  $("#points").textContent="★ "+game.score;
  $("#listen").textContent="▶︎ "+gameText("hear");
  $("#result").textContent=game.pick?
    (game.pick===game.animal?"✓ ":"✗ → ")+animalName(game.animal)+(game.round===5?"  ·  ★ "+game.score+"/5":""):"";
  $("#advance").textContent=gameText(game.round===5?"again":"next");
  $("#advance").disabled=!game.pick;
  $("#answers").replaceChildren(...game.options.map(key=>{
    const b=document.createElement("button");
    b.append($("#"+key+" .toy").cloneNode(true),document.createTextNode(animalName(key)));
    b.disabled=!game.heard||!!game.pick;
    if(game.pick && key===game.animal)b.className="correct";
    else if(game.pick===key)b.className="wrong";
    b.onclick=()=>{
      if(!game.heard||game.pick)return;
      halt();
      game.pick=key;
      if(key===game.animal)game.score++;
      drawQuiz();
      $("#advance").focus();
    };
    return b;
  }));
}
$("#quizOpen").onclick=()=>{
  halt();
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
quiz.onclose=()=>{halt();game=null};
bindLanguage(localize);
if(location.hash==="#quiz")$("#quizOpen").click();
