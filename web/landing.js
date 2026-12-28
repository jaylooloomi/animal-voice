const $ = (selector) => document.querySelector(selector);
const grid = $("main"),
  info = $("#statusText"),
  level = $("#level");
const heroLevel = $("#heroLevel"),
  heroStatus = $("#heroStatus");
let petURL;
const categories = {cat:"貓咪", bird:"鳥鳴", ...petGroups};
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
  heroStatus.textContent = message;
  $("#abStatus").textContent = id === "before" || id === "after"
    ? (id === "before" ? "舊版 · " : "新版 · ") + message : "點選試聽";
  info.textContent = id ? id + " " + message : "";
}
function update() {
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
level.oninput = () => {
  heroLevel.value = level.value;
  update();
};
heroLevel.oninput = () => {
  level.value = heroLevel.value;
  update();
};
$("#match").onchange = update;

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
  link.textContent = "直接開啟 " + clip.id + (fieldClips[clip.id] ? ".mp3" : ".wav");
  const heroLink = $("#direct");
  heroLink.href = clip.url;
  heroLink.hidden = false;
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
  $("#direct").hidden = true;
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
  let url = fieldClips[id] ? "sounds/field/"+id+".mp3" : "sounds/" + id + ".wav";
  if (petIndex.has(id) || id === "before" || id === "after") {
    try {
      petURL = URL.createObjectURL(wav(petSamples(petIndex.get(id) ?? Number(patch.value), id === "before"), 2));
      url = petURL;
    } catch {
      report("合成失敗，請使用支援 WebAssembly 的瀏覽器", id);
      return;
    }
  }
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
for (const [id, title] of [
  ["cat01", "聽貓叫"],
  ["bird06", "聽鳥鳴"],
]) {
  $("#samples").append(
    clip(
      id,
      '<span class="icon"></span>' + title + wave(id),
      "sample",
      title + " " + id,
    ),
  );
}
const query = $("#query"),
  lengthFilter = $("#length"),
  empty = $("#empty");
// Original recording titles in CREDITS, matched via catalog.txt.
function birdLabel(id) {
  if (!id.startsWith("bird")) return "";
  const n = Number(id.slice(4));
  if ([10, 14].includes(n)) return "來源標示 · 歌鶇";
  if ([26, 29, 43].includes(n)) return "來源標示 · 灰白喉林鶯";
  if ([17, 24, 28, 41].includes(n)) return "混鳴來源 · 含鷦鷯";
  if ([19, 25].includes(n)) return "混鳴來源 · 含黑頂林鶯";
  return "鳥種待確認";
}
const fieldGroups = ["dog","capy","guinea"];
const requested = new URLSearchParams(location.search).get("animal");
if (fieldGroups.includes(requested)) group = requested;
let live = true;
function renderField() {
  const licenses = {
    "CC BY-SA 3.0":"by-sa/3.0",
    "CC BY-NC-SA 4.0":"by-nc-sa/4.0",
    "ESC-50":"by/3.0"
  };
  const list = $("#credits ol");
  list.replaceChildren();
  for (const [id, item] of Object.entries(fieldClips)) {
    if (!id.startsWith(group)) continue;
    levels[id] = 1;
    waveforms[id] = item.wave;
    const time = (item.ms/1000).toFixed(2)+" 秒";
    const html = '<span class="label">'+item.name+'<span class="icon"></span></span>'+
      wave(id)+'<span class="meta"><span>實錄 '+id.slice(-2)+'</span><span>'+time+'</span></span>';
    grid.append(clip(id, html, "call", categories[group]+"實錄 "+item.name+" "+time));
    const row = document.createElement("li");
    const license = licenses[item.license];
    const terms = license ? '<a href="https://creativecommons.org/licenses/'+license+'/">'+
      (item.license==="ESC-50" ? "CC BY 3.0" : item.license)+'</a>' : item.license;
    row.innerHTML = '<a href="'+item.url+'">'+item.name+' · '+item.author+'</a> · '+terms+
      ' · 從 '+item.start+' 秒起';
    list.append(row);
  }
}
$("#live").onclick=()=>{live=true;show(group)};
$("#model").onclick=()=>{live=false;show(group)};
function show(next) {
  halt();
  group = next;
  $("#category").textContent = categories[group] + (fieldGroups.includes(group) ? " · 顆粒合成" : petGroups[group] ? " · 程序合成" : " · 錄音重建");
  grid.replaceChildren();
  for (const id of Object.keys(categories))
    $("#" + id).setAttribute("aria-pressed", id === group);
  const hasField = fieldGroups.includes(group);
  const useField = hasField && live;
  $("#modes").hidden = !hasField;
  $("#designCall").href = "synth.html?v=grain1&animal="+group;
  $("#live").setAttribute("aria-pressed",live);
  $("#model").setAttribute("aria-pressed",!live);
  $(".filters").hidden = useField;
  $("#credits").hidden = !useField;
  $(".hint").hidden = useField;
  empty.hidden = true;
  if(useField){
    $("#category").textContent=categories[group]+" · 真實錄音";
    renderField();
    return;
  }
  const key = query.value.trim().toLowerCase().replace(/\s/g, "");
  let matches = 0;
  for (const [id, ms, hz] of calls) {
    const kind = ms < 500 ? "短叫" : ms < 1000 ? "中段" : "長叫";
    if (!id.startsWith(group)) continue;
    const preset = petIndex.get(id);
    const species = preset ? petNames[Math.floor((preset-100)/5)] : birdLabel(id);
    const name = (group === "cat" ? "貓叫 " : categories[group]+" ") + id.slice(-2);
    if (
      (!id.includes(key) && !(name + species).replace(/\s/g, "").includes(key))
    )
      continue;
    matches++;
    if (lengthFilter.value && lengthFilter.value !== kind) continue;
    const html =
      '<span class="label">' +
      name +
      " · " +
      kind +
      '<span class="icon"></span></span>' +
      (species ? "<small>" + species + "</small>" : "") +
      wave(id) +
      '<span class="meta"><span>' +
      ms +
      " ms</span><span>" +
      (preset ? "變體 " + (preset%5+1) : hz+" Hz") +
      "</span></span>";
    grid.append(
      clip(
        id,
        html,
        "call",
        name + " " + kind + " " + species + "，" + ms + " 毫秒，" + (preset ? "變體 " + (preset%5+1) : hz + " 赫茲"),
      ),
    );
  }
  $("#count").textContent = grid.children.length + " 段";
  empty.hidden = grid.children.length > 0;
  if (empty.hidden) return;
  const reset = empty.querySelector("button");
  empty.querySelector("p").textContent = matches
    ? "找到 " + matches + " 段，但都不屬於「" + lengthFilter.value + "」。"
    : "找不到符合的聲音。試試 01 到 50 之間的編號。";
  reset.textContent = matches ? "清除時長限制" : "清除搜尋條件";
  reset.onclick = () => {
    if (!matches) query.value = "";
    lengthFilter.value = "";
    show(group);
    grid.querySelector("button")?.focus();
  };
}
for (const id of Object.keys(categories))
  $("#" + id).onclick = () => {
    live = true;
    if (group !== id) {
      query.value = "";
      lengthFilter.value = "";
    }
    show(id);
  };
query.oninput = lengthFilter.onchange = () => show(group);
show(group);

// Both versions render the same preset with identical controls and seed.
const family = $("#family"), patch = $("#patch");
const families = ["貓咪","通用鳥鳴",...Object.values(petGroups)];
families.forEach((label,i)=>family.add(new Option(label,i)));
family.value="2";
function fillPatches(){
  const g=Number(family.value);
  patch.replaceChildren();
  for(let i=0;i<50;i++){
    const index=g*50+i;
    const label=petNames[Math.floor((index-100)/5)] || families[g];
    patch.add(new Option(String(i+1).padStart(2,"0")+" · "+label,index));
  }
}
fillPatches();
family.onchange=()=>{ halt(); fillPatches(); };
patch.onchange=()=>halt();
$("#nextCall").onclick=()=>{ halt(); patch.selectedIndex=(patch.selectedIndex+1)%50; };
for(const [id,label] of [["before","舊版"],["after","新版"]]){
  levels[id]=1;
  $("#versions").append(clip(id,'<span class="icon"></span>'+label,"version", "試聽"+label));
}
