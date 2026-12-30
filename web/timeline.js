(() => {
  const { desk, t, save, menu, read, write } = VoiceDesk;
  const key = "voice.sequence.1",
    clone = (x) => JSON.parse(JSON.stringify(x));
  const valid = (p) =>
    p &&
    [16, 32, 64].includes(p.n) &&
    Number.isInteger(p.bpm) &&
    p.bpm >= 60 &&
    p.bpm <= 180 &&
    Array.isArray(p.tracks) &&
    p.tracks.length === 4 &&
    p.tracks.every(
      (r) =>
        petIndex.has(r.id) &&
        Number.isInteger(r.v) &&
        r.v >= 0 &&
        r.v <= 100 &&
        Number.isInteger(r.pan) &&
        Math.abs(r.pan) <= 100 &&
        Array.isArray(r.steps) &&
        r.steps.length === 64 &&
        r.steps.every((x) => Number.isInteger(x) && x >= -1 && x <= 24),
    );
  const packed = (p) => btoa(JSON.stringify(p));
  const unpacked = (x) => JSON.parse(atob(x));
  desk(
    "timeline",
    "create",
    "🎛️",
    "多軌編曲|Sequencer|シーケンサー|시퀀서|多轨编曲|Secuenciador|Séquenceur|Sequenzer|Sequenciador|Sekuenser|Bộ tạo nhịp|เครื่องเรียงเสียง",
    (box, d) => {
      let project = read(key, null),
        shared = false;
      if (location.hash.startsWith("#score=")) {
        try {
          const p = unpacked(location.hash.slice(7));
          if (valid(p)) {
            project = p;
            shared = true;
          }
        } catch {}
      }
      if (!valid(project))
        project = {
          bpm: 100,
          n: 16,
          tracks: [selectedId, "dog03", "bird06", "duck01"].map((id) => ({
            id,
            v: 60,
            pan: 0,
            steps: Array(64).fill(-1),
          })),
        };
      const copy = t(
        "複製|Copy|コピー|복사|复制|Copiar|Copier|Kopieren|Copiar|Salin|Chép|คัดลอก",
      );
      const paste = t(
        "貼上|Paste|貼付|붙이기|粘贴|Pegar|Coller|Einfügen|Colar|Tempel|Dán|วาง",
      );
      box.innerHTML =
        '<div class="bar63"><button class="gold" id="seqStart">▶ ↻</button><button id="seqStop">■</button><label>BPM <input type="number" min="60" max="180" style="width:86px"></label><select aria-label="♩"><option>16</option><option>32</option><option>64</option></select><button>↶</button><button>↷</button></div><div class="rail63"></div><div class="sheet63"><div class="bar63"><select aria-label="1–4"></select><select aria-label="' +
        tr("animals") +
        '"></select><button>▶</button><button>' +
        copy +
        "</button><button>" +
        paste +
        '</button></div><div class="bar63"><label>🔊<input type="range"></label><label>L ↔ R<input type="range" min="-100"></label></div><div class="bar63"><select aria-label="♬"><option>♬</option><option>♯ / ♭</option><option>🥁</option></select><span></span></div></div><div class="bar63"><button>↓ WAV</button><button>↓ MIDI</button><button>↓ JSON</button><button>↑ JSON</button><button>🔗</button><button>🎹 MIDI</button></div><input type="file" accept=".json" hidden><output></output>';
      const [
        start,
        stop,
        undo,
        redo,
        preview,
        cp,
        ps,
        audio,
        midi,
        json,
        load,
        link,
        keyboard,
      ] = box.querySelectorAll("button");
      const [bpm, vol, pan, file] = box.querySelectorAll("input"),
        [length, track, id, scale] = box.querySelectorAll("select");
      const rail = box.querySelector(".rail63"),
        out = box.querySelector("output"),
        keys = box.querySelector("span");
      let row = 0,
        note = 0,
        buffer = null,
        c = null,
        loop = null,
        timer,
        drag,
        access,
        version = 0;
      const back = [],
        forward = [],
        cache = new Map();
      for (let i = 1; i <= 4; i++) track.add(new Option("♬ " + i, i - 1));
      menu(id, project.tracks[0].id);
      function sound(ctx, r, n, when, output) {
        let x = cache.get(r.id);
        if (!x) {
          let a = petSamples(petIndex.get(r.id));
          x = ctx.createBuffer(1, a.length, 48000);
          x.copyToChannel(a, 0);
          if (cache.size >= 8) cache.clear();
          cache.set(r.id, x);
        }
        const s = ctx.createBufferSource(),
          g = ctx.createGain(),
          p = ctx.createStereoPanner();
        s.buffer = x;
        s.playbackRate.value = 2 ** (n / 12);
        g.gain.value = (r.v / 100) * 0.32;
        p.pan.value = r.pan / 100;
        s.connect(g).connect(p).connect(output);
        s.start(when);
      }
      function ready() {
        if (!c) c = new AudioContext();
        c.resume();
        return c;
      }
      function tap(n) {
        note = n;
        const ctx = ready(),
          g = ctx.createGain();
        g.gain.value = level.value / 100;
        g.connect(ctx.destination);
        sound(ctx, project.tracks[row], n, 0, g);
        keys
          .querySelectorAll("button")
          .forEach((b) => (b.ariaPressed = String(+b.value === note)));
      }
      function haltLoop() {
        version++;
        loop?.stop();
        loop = null;
        clearInterval(timer);
        rail
          .querySelectorAll("[data-beat]")
          .forEach((b) => delete b.dataset.beat);
      }
      stop.onclick = haltLoop;
      async function mix() {
        const step = 15 / project.bpm,
          ctx = new OfflineAudioContext(
            2,
            Math.round(48000 * step * project.n),
            48000,
          );
        project.tracks.forEach((r) =>
          r.steps.slice(0, project.n).forEach((n, i) => {
            if (n >= 0) sound(ctx, r, n, i * step, ctx.destination);
          }),
        );
        const buf = await ctx.startRendering();
        for (let j = 0; j < 2; j++) {
          const x = buf.getChannelData(j);
          for (let i = 0; i < x.length; i++)
            x[i] =
              Math.tanh(x[i]) * Math.min(1, i / 120, (x.length - i - 1) / 120);
        }
        return buf;
      }
      start.onclick = async () => {
        haltLoop();
        if (!+level.value) {
          out.textContent = tr("請調高音量");
          return;
        }
        const ctx = ready(),
          v = version,
          buf = await mix();
        if (version !== v) return;
        loop = ctx.createBufferSource();
        loop.buffer = buf;
        loop.loop = true;
        const g = ctx.createGain();
        g.gain.value = level.value / 100;
        loop.connect(g).connect(ctx.destination);
        let zero = ctx.currentTime;
        loop.start();
        timer = setInterval(() => {
          let i =
            Math.floor(((ctx.currentTime - zero) * project.bpm) / 15) %
            project.n;
          rail
            .querySelectorAll("button")
            .forEach((b) => b.toggleAttribute("data-beat", +b.dataset.i === i));
        }, 55);
      };
      function draw() {
        bpm.value = project.bpm;
        length.value = project.n;
        track.value = row;
        const r = project.tracks[row];
        id.value = r.id;
        vol.value = r.v;
        pan.value = r.pan;
        undo.disabled = !back.length;
        redo.disabled = !forward.length;
        ps.disabled = !buffer;
        const scroll = rail.scrollLeft;
        rail.replaceChildren();
        project.tracks.forEach((r, j) => {
          const line = document.createElement("div");
          line.className = "row63";
          line.innerHTML = "<b>" + (j === row ? "◆ " : "") + (j + 1) + "</b>";
          line.firstChild.onclick = () => {
            row = j;
            draw();
          };
          r.steps.slice(0, project.n).forEach((n, i) => {
            const b = document.createElement("button");
            b.dataset.i = i;
            b.textContent = n < 0 ? "·" : n ? "+" + n : "●";
            b.ariaPressed = String(n >= 0);
            b.ariaLabel = r.id + " · " + (i + 1);
            b.draggable = n >= 0;
            b.onclick = () => {
              row = j;
              edit(() => (r.steps[i] = n < 0 ? note : -1));
              if (n < 0) tap(note);
              rail.children[j].children[i + 1].focus({ preventScroll: true });
            };
            b.ondragstart = (e) => {
              drag = [j, i];
              e.dataTransfer.setData("text/plain", r.id);
            };
            b.ondragover = (e) => e.preventDefault();
            b.ondrop = (e) => {
              e.preventDefault();
              if (!drag) return;
              const [a, k] = drag;
              edit(() => {
                let x = project.tracks[a].steps;
                x[k] = n;
                r.steps[i] = back.at(-1).tracks[a].steps[k];
              });
              drag = null;
            };
            b.ondragend = () => (drag = null);
            line.append(b);
          });
          rail.append(line);
        });
        rail.scrollLeft = scroll;
      }
      function update() {
        haltLoop();
        if (!shared && !write(key, project)) out.textContent = tr("error");
        draw();
      }
      function edit(f) {
        back.push(clone(project));
        if (back.length > 64) back.shift();
        forward.length = 0;
        f();
        update();
      }
      undo.onclick = () => {
        forward.push(project);
        project = back.pop();
        update();
      };
      redo.onclick = () => {
        back.push(project);
        project = forward.pop();
        update();
      };
      cp.onclick = () => {
        buffer = clone(project.tracks[row]);
        draw();
      };
      ps.onclick = () => edit(() => (project.tracks[row] = clone(buffer)));
      bpm.onchange = () =>
        edit(
          () =>
            (project.bpm = Math.max(60, Math.min(180, Math.round(+bpm.value)))),
        );
      length.onchange = () => edit(() => (project.n = +length.value));
      track.onchange = () => {
        row = +track.value;
        draw();
      };
      for (const [el, k] of [
        [vol, "v"],
        [pan, "pan"],
        [id, "id"],
      ])
        el.onchange = () =>
          edit(
            () => (project.tracks[row][k] = el === id ? id.value : +el.value),
          );
      preview.onclick = () => tap(note);
      scale.onchange = () => {
        note = 0;
        keys.replaceChildren();
        for (const n of [
          [0, 2, 4, 5, 7, 9, 11, 12],
          Array.from({ length: 13 }, (_, i) => i),
          [0, 3, 7, 12],
        ][scale.selectedIndex]) {
          let b = document.createElement("button");
          b.value = n;
          b.textContent =
            scale.selectedIndex === 2
              ? "🥁" + n
              : "C C♯ D D♯ E F F♯ G G♯ A A♯ B C⁺".split(" ")[n];
          b.onclick = () => tap(n);
          keys.append(b);
        }
      };
      audio.onclick = async () => {
        const buf = await mix(),
          x = buf.getChannelData(0),
          y = buf.getChannelData(1),
          st = new Float32Array(x.length * 2);
        x.forEach((a, i) => {
          st[2 * i] = a;
          st[2 * i + 1] = y[i];
        });
        const bytes = await wav(st, 3).arrayBuffer(),
          v = new DataView(bytes);
        v.setUint16(22, 2, true);
        v.setUint32(28, 288000, true);
        v.setUint16(32, 6, true);
        save(new Blob([bytes], { type: "audio/wav" }), "sequence.wav");
      };
      midi.onclick = () => {
        const tempo = Math.round(60000000 / project.bpm),
          events = [0, 255, 81, 3, tempo >> 16, tempo >> 8, tempo];
        let delta = 0;
        const dt = () => {
          if (delta >= 128) events.push(128 | (delta >> 7));
          events.push(delta & 127);
          delta = 0;
        };
        for (let i = 0; i < project.n; i++) {
          const notes = project.tracks.map((r) => r.steps[i]);
          notes.forEach((n, j) => {
            if (n >= 0) {
              dt();
              events.push(
                144 + j,
                60 + n,
                Math.round(project.tracks[j].v * 1.27),
              );
            }
          });
          delta += 24;
          notes.forEach((n, j) => {
            if (n >= 0) {
              dt();
              events.push(128 + j, 60 + n, 0);
            }
          });
        }
        dt();
        events.push(255, 47, 0);
        save(
          new Blob(
            [
              new Uint8Array([
                77,
                84,
                104,
                100,
                0,
                0,
                0,
                6,
                0,
                0,
                0,
                1,
                0,
                96,
                77,
                84,
                114,
                107,
                0,
                0,
                events.length >> 8,
                events.length,
                ...events,
              ]),
            ],
            { type: "audio/midi" },
          ),
          "sequence.mid",
        );
      };
      json.onclick = () =>
        save(
          new Blob([JSON.stringify(project)], { type: "application/json" }),
          "sequence.json",
        );
      load.onclick = () => file.click();
      file.onchange = async () => {
        try {
          const f = file.files[0];
          if (f.size > 5000) throw Error();
          const p = JSON.parse(await f.text());
          if (!valid(p)) throw Error();
          edit(() => (project = p));
        } catch {
          out.textContent = tr("error");
        }
      };
      link.onclick = async () => {
        const url = location.href.split("#")[0] + "#score=" + packed(project);
        try {
          await navigator.clipboard.writeText(url);
          out.textContent = "✓ " + copy;
        } catch {
          out.textContent = url;
        }
      };
      keyboard.onclick = async () => {
        try {
          ready();
          access = await navigator.requestMIDIAccess();
          if (!d.open) return;
          out.textContent = "MIDI × " + access.inputs.size;
          for (const input of access.inputs.values())
            input.onmidimessage = (e) => {
              const [cmd, k, v] = e.data;
              if ((cmd & 240) === 144 && v)
                tap(Math.max(0, Math.min(24, k - 60)));
            };
        } catch {
          out.textContent = tr("error");
        }
      };
      function hidden() {
        if (document.hidden) haltLoop();
      }
      document.addEventListener("visibilitychange", hidden);
      d.onclose = () => {
        haltLoop();
        c?.close();
        document.removeEventListener("visibilitychange", hidden);
        if (access)
          for (const input of access.inputs.values())
            input.onmidimessage = null;
      };
      scale.onchange();
      draw();
    },
  );
  if (location.hash.startsWith("#score=")) $("#timelineOpen").click();
})();
