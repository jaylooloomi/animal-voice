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
  const prev = current;
  current = null;
  document.querySelectorAll("button.active").forEach((el) => {
    el.classList.remove("active");
    el.setAttribute("aria-pressed", "false");
  });
  report(message, id);
  if (!prev) return;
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
  const index = petIndex.get(clip.id);
  if (index !== undefined) {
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
  }
}
function failed(clip) {
  if (clip !== current) return;
  halt("無法播放", clip.id);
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
  const clip = { id, url, abort: new AbortController() };
  current = clip;
  document.querySelectorAll('[data-call="' + id + '"]').forEach((el) => {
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
    '" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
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
const query = $("#query"),
  lengthFilter = $("#length"),
  empty = $("#empty");
const requested = new URLSearchParams(location.search).get("animal");
if (Object.keys(categories).includes(requested)) group = requested;
const curated = {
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
    "synth.html?v=audit17&lang=" +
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
  group = next;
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
    ].indexOf(group);
    const face = Math.floor(preset / 5) % 10;
    const html =
      '<i aria-hidden="true" class="toy" style="background-position:' +
      (face * 100) / 9 +
      "% " +
      (animal * 100) / 6 +
      '%"></i><span class="label">' +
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
  banner: [
    "日系可愛設計玩具音效板",
    "Animal Soundboard",
    "どうぶつサウンドボード",
    "동물 사운드보드",
  ],
  library: ["試聽音庫", "Library", "音声一覧", "소리 목록"],
  synth: ["開啟合成器", "Synth", "シンセ", "합성기"],
  nav: ["主要連結", "Navigation", "ナビゲーション", "탐색"],
  device: ["裝置音量鍵", "Device volume", "端末の音量", "기기 음량"],
  picks: ["精選叫聲", "Picks", "おすすめ", "추천"],
  all: ["全部版本", "All takes", "全種類", "전체"],
  views: ["音庫顯示", "Library view", "表示方法", "보기 방식"],
  tools: ["音庫工具", "Tools", "ツール", "도구"],
  query: [
    "搜尋編號或音型",
    "Find ID or call",
    "番号・声で検索",
    "번호 또는 소리 검색",
  ],
  length: ["全部時長", "Duration", "すべての長さ", "전체 길이"],
  短叫: ["短叫", "Short", "短い", "짧게"],
  中段: ["中段", "Medium", "普通", "보통"],
  長叫: ["長叫", "Long", "長い", "길게"],
  match: ["音量匹配", "Match volume", "音量を揃える", "음량 맞춤"],
  tune: ["調整這類聲音", "Tune sound", "音を調整", "소리 조절"],
  slot: ["調整第 # 組", "Tune #", "番号 # を調整", "#번 조절"],
  count: ["# 種", "# calls", "# 種", "#종"],
  takes: ["# 段", "# takes", "# 件", "#개"],
  popular: ["人氣試聽", "Popular calls", "人気の鳴き声", "인기 소리"],
  footer: [
    "70 種叫聲由 C++ 合成，動物溝通效果尚未驗證。請先調低音量，動物若有不安請立即停止。",
    "70 calls synthesized in C++. Communication with animals is unverified. Start quietly and stop if the animal seems distressed.",
    "C++ で合成した70種類の鳴き声です。動物との意思疎通は未検証です。音量を下げ、動物が不安そうならすぐに停止してください。",
    "C++로 합성한 소리 70종입니다. 동물과의 소통 효과는 검증되지 않았습니다. 음량을 낮추고 동물이 불안해하면 즉시 멈추세요.",
  ],
  docs: ["專案說明", "Project", "プロジェクト", "프로젝트"],
  zip: ["下載專案 ZIP", "Download ZIP", "ZIP を保存", "ZIP 다운로드"],
  top: ["回到頂端", "Back to top", "先頭へ", "맨 위로"],
  missing: [
    "找不到符合的聲音。試試 01 到 50 之間的編號。",
    "No results. Try a number from 01 to 50.",
    "該当なし。01～50 の番号をお試しください。",
    "결과가 없습니다. 01~50 사이의 번호를 입력하세요.",
  ],
  filtered: [
    "沒有符合所選時長的聲音。",
    "No calls match this duration.",
    "この長さの音はありません。",
    "선택한 길이의 소리가 없습니다.",
  ],
  clear: ["清除搜尋條件", "Clear search", "検索をクリア", "검색 지우기"],
  resetLength: [
    "清除時長限制",
    "Clear duration",
    "長さをリセット",
    "길이 초기화",
  ],
  openWave: ["直接開啟", "Open", "開く", "열기"],
  errorAudio: [
    "播放失敗，請檢查媒體音量。",
    "Playback failed. Check media volume.",
    "再生できません。音量をご確認ください。",
    "재생 실패. 미디어 음량을 확인하세요.",
  ],
  播放中: ["播放中", "Playing", "再生中", "재생 중"],
  靜音: ["靜音", "Muted", "消音", "음소거"],
  播放完畢: ["播放完畢", "Finished", "再生終了", "재생 완료"],
  無法播放: ["無法播放", "Cannot play", "再生エラー", "재생 실패"],
  請調高音量: [
    "請調高音量",
    "Turn up the volume",
    "音量を上げてください",
    "음량을 높이세요",
  ],
  載入中: ["載入中", "Loading", "読み込み中", "불러오는 중"],
  已暫停: ["已暫停", "Paused", "一時停止", "일시정지"],
};
const tr = (k) => (copy[k] || translations[k])[languages.indexOf(locale)];
const animalName = (id, lang = locale) =>
  translations.species[languages.indexOf(lang)].split(",")[
    Object.keys(categories).indexOf(id)
  ];
let localized = false;
function localize(lang) {
  locale = lang;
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
  if (current)
    document
      .querySelectorAll('[data-call="' + current.id + '"]')
      .forEach((el) => {
        el.classList.add("active");
        el.setAttribute("aria-pressed", "true");
      });
}
bindLanguage(localize);
