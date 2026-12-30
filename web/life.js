// Shared by the board and the standalone synthesizer. No audio connections.
;(() => {
  const root = document.documentElement;
  const night = document.createElement("button");
  const calm = document.createElement("button");
  const system = matchMedia("(prefers-reduced-motion: reduce)");
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const theme = document.querySelector('meta[name="theme-color"]');
  const lightColor = theme?.content;
  const lowPower = (navigator.deviceMemory || 8) <= 2 ||
    (navigator.hardwareConcurrency || 8) <= 2 || navigator.connection?.saveData;
  const names = [
    ["夜間模式","Night mode","夜間モード","야간 모드","夜间模式","Modo nocturno","Mode nuit","Nachtmodus","Modo noturno","Mode malam","Chế độ đêm","โหมดกลางคืน"],
    ["減少動畫","Reduce motion","動きを減らす","동작 줄이기","减少动画","Reducir movimiento","Réduire les animations","Bewegung reduzieren","Reduzir movimento","Kurangi gerakan","Giảm chuyển động","ลดการเคลื่อนไหว"]
  ];
  const read = key => { try { return localStorage.getItem("voice-" + key) } catch { return null } };
  const write = (key,value) => { try { localStorage.setItem("voice-" + key, String(value)) } catch {} };
  night.type = calm.type = "button";
  night.id = "nightMode";
  calm.id = "reduceMotion";
  night.innerHTML = '<svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 14A9.2 9.2 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z"/><path d="M17 3v6m-3-3h6"/></svg>';
  document.querySelector("header .github").before(night);
  if(document.getElementById("hub-mine"))document.getElementById("hub-mine").append(calm);else document.getElementById("notice").before(calm);
  const label = () => {
    const i = typeof languages === "undefined" ? 1 : languages.indexOf(root.lang);
    night.setAttribute("aria-label", night.title = names[0][i] || names[0][1]);
    calm.textContent = names[1][i] || names[1][1];
  };
  new MutationObserver(label).observe(root,{attributeFilter:["lang"]});
  label();
  function apply(isDark = read("night") ?? String(dark.matches), quiet = read("calm") ?? String(lowPower)) {
    night.setAttribute("aria-pressed", isDark);
    root.classList.toggle("nightSky", isDark === "true");
    if (theme) theme.content = isDark === "true" ? "#102544" : lightColor;
    const reduced = system.matches || quiet === "true";
    root.classList.toggle("stillToys", reduced);
    calm.setAttribute("aria-pressed", String(reduced));
    calm.disabled = system.matches;
  }
  night.onclick = () => {
    const state = String(!root.classList.contains("nightSky"));
    write("night",state);
    apply(state,calm.getAttribute("aria-pressed"));
  };
  calm.onclick = () => {
    const state = String(!root.classList.contains("stillToys"));
    write("calm",state);
    apply(night.getAttribute("aria-pressed"), state);
  };
  for (const pref of [system,dark]) pref.addEventListener("change",() => apply());
  window.addEventListener("storage", e => {
    if (!e.key || ["voice-night","voice-calm"].includes(e.key)) apply();
  });
  apply();

  const row = document.querySelector(".groups, #animals");
  if (!row) return;
  const birds = ["java","bird","parrot","chick","duck"];
  const svg = "http://www.w3.org/2000/svg";
  // Rebuild only the new SVGs after switching the synth preset.
  function appendLimbs(){
    for (const b of row.children) {
      const g = b.querySelector("svg>g");
      if (!g || g.querySelector(".voiceLimb")) continue;
      const wing = birds.includes(b.id);
      if (!wing && b.id !== "dog") continue;
      const limb = document.createElementNS(svg,"path");
      limb.classList.add("voiceLimb",wing?"voiceWing":"voiceTail");
      limb.setAttribute("d",wing ? "M121 98Q147 97 156 77Q157 108 126 112Z" : "M110 110Q140 112 144 70Q157 77 151 95Q144 121 110 121Z");
      const coat = b.querySelector("radialGradient");
      if (coat) limb.setAttribute("fill","url(#"+coat.id+")");
      g.prepend(limb);
      if (wing) {
        const mirror = document.createElementNS(svg,"g");
        mirror.setAttribute("transform","translate(160 0) scale(-1 1)");
        mirror.append(limb.cloneNode());
        g.prepend(mirror);
      }
    }
  }
  appendLimbs();
  new MutationObserver(appendLimbs).observe(row,{childList:true,subtree:true});
  let timer, held, friend, frame;
  const moving = () => !root.classList.contains("stillToys");
  const pet = e => e.target.closest(".groups button,#animals button");
  function release(){
    clearTimeout(timer);
    held?.classList.remove("cuddled");
    held = null;
  }
  row.addEventListener("pointerdown", e => {
    release();
    if (!moving()) return;
    held = pet(e);
    if (held) timer = setTimeout(() => held.classList.add("cuddled"),450);
  });
  for (const type of ["pointerup","pointercancel","pointerleave"]) row.addEventListener(type, release);
  function reset(){
    cancelAnimationFrame(frame);
    if (friend) for (const item of friend.children) {
      item.style.removeProperty("--lookX");
      item.style.removeProperty("--lookY");
    }
    friend = null;
  }
  row.addEventListener("pointerleave",reset);
  row.addEventListener("pointermove", e => {
    if (!moving() || e.pointerType === "touch") return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      friend = row;
      const clamp = n => Math.max(-1,Math.min(n,1));
      const coords = Array.from(row.children, el => [el,el.getBoundingClientRect()]);
      for (const [el,r] of coords) {
        el.style.setProperty("--lookX", 3*clamp((e.clientX-r.left-r.width/2)/r.width)+"px");
        el.style.setProperty("--lookY", 2*clamp((e.clientY-r.top-r.height/2)/r.height)+"px");
      }
    });
  });
  // Jittered idle actions are staggered. No continuous animation loop.
  function idle(){
    if (document.hidden || !moving() || document.querySelector("dialog[open]")) return;
    const toys = Array.from(row.children).filter(b => {
      const r = b.getBoundingClientRect();
      return r.top >= 0 && r.top < innerHeight && r.left >= 0 && r.left < innerWidth;
    });
    if (!toys.length) return;
    const toy = toys[Math.floor(Math.random()*toys.length)];
    const act = Math.random()<.16 ? "dozing" : "peeking";
    toy.classList.add(act);
    setTimeout(() => toy.classList.remove(act),act === "dozing"?2800:1250);
  }
  setInterval(idle,2400);
})();
