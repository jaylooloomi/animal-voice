const $ = (selector) => document.querySelector(selector);
const grid = $("main"),
  info = $("output"),
  level = $("#level");
let group = "cat",
  current = null,
  context,
  serial = 0;
function gain(id) {
  return (level.value / 100) * ($("#match").checked ? levels[id] : 1);
}
function update() {
  if (!current) return;
  if (current.node)
    current.node.gain.setTargetAtTime(
      gain(current.id),
      context.currentTime,
      0.004,
    );
  else current.player.volume = Math.min(1, gain(current.id));
}
level.oninput = $("#match").onchange = update;
function halt() {
  ++serial;
  const previous = current;
  current = null;
  document.querySelectorAll("button.active").forEach((button) => {
    button.classList.remove("active");
    button.setAttribute("aria-pressed", "false");
  });
  info.textContent = "";
  if (!previous) return;
  if (previous.node) {
    const t = context.currentTime;
    previous.node.gain.cancelScheduledValues(t);
    previous.node.gain.setTargetAtTime(0, t, 0.001);
    previous.source.stop(t + 0.008);
  } else previous.player.pause();
}
$("#stopBtn").onclick = halt;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") halt();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) halt();
});
async function play(id, button) {
  if (button.classList.contains("active")) {
    halt();
    return;
  }
  halt();
  const ticket = serial;
  document.querySelectorAll('[data-call="' + id + '"]').forEach((el) => {
    el.classList.add("active");
    el.setAttribute("aria-pressed", "true");
  });
  info.textContent = id;
  const done = () => {
    if (ticket === serial) {
      current = null;
      halt();
    }
  };
  try {
    const url = "sounds/" + id + ".wav";
    if (location.protocol === "file:" || !window.AudioContext) {
      const player = new Audio(url);
      current = { id, player };
      update();
      player.onended = done;
      await player.play();
    } else {
      context ??= new AudioContext({ latencyHint: "interactive" });
      const earliest = context.currentTime + 0.009;
      await context.resume();
      const response = await fetch(url);
      if (ticket !== serial) return;
      if (!response.ok) throw Error(response.status);
      const buffer = await context.decodeAudioData(
        await response.arrayBuffer(),
      );
      if (ticket !== serial) return;
      const source = context.createBufferSource(),
        node = context.createGain();
      source.buffer = buffer;
      source.connect(node).connect(context.destination);
      const t = Math.max(earliest, context.currentTime);
      node.gain.setValueAtTime(0, t);
      node.gain.linearRampToValueAtTime(gain(id), t + 0.005);
      source.onended = done;
      current = { id, source, node };
      source.start(t);
    }
  } catch (error) {
    if (ticket === serial) {
      halt();
      info.textContent = "播放失敗，請檢查 WAV 檔";
    }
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
function show(next) {
  halt();
  group = next;
  grid.replaceChildren();
  for (const id of ["cat", "bird"])
    $("#" + id).setAttribute("aria-pressed", id === group);
  const key = query.value.trim().toLowerCase().replace(/\s/g, "");
  let matches = 0;
  for (const [id, ms, hz] of calls) {
    const kind = ms < 500 ? "短叫" : ms < 1000 ? "中段" : "長叫";
    const name = (group === "cat" ? "貓叫 " : "鳥鳴 ") + id.slice(-2);
    if (
      !id.startsWith(group) ||
      (!id.includes(key) && !name.replace(" ", "").includes(key))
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
      wave(id) +
      '<span class="meta"><span>' +
      ms +
      " ms</span><span>" +
      hz +
      " Hz</span></span>";
    grid.append(
      clip(
        id,
        html,
        "call",
        name + " " + kind + "，" + ms + " 毫秒，" + hz + " 赫茲",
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
for (const id of ["cat", "bird"])
  $("#" + id).onclick = () => {
    if (group !== id) {
      query.value = "";
      lengthFilter.value = "";
    }
    show(id);
  };
query.oninput = lengthFilter.onchange = () => show(group);
show(group);
