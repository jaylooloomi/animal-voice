(() => {
  const { desk, t, read, write, save } = VoiceDesk;
  const idKey = "vt63.active",
    bookKey = "vt63.book",
    history = "voice.journal.1";
  window.addEventListener("storage", (e) => {
    if (e.key === idKey && e.newValue !== e.oldValue) location.reload();
  });
  const today = (date = new Date()) =>
    [date.getFullYear(), date.getMonth() + 1, date.getDate()].join("-");
  const validCall = (x) =>
    typeof x === "string" &&
    (petIndex.has(x) ||
      (voiceWild.keys.includes(x.slice(0, -2)) &&
        /^(0[1-9]|[1-4]\d|50)$/.test(x.slice(-2))));
  function record(id, score) {
    const log = read(history, {}),
      key = today(),
      entry = (log[key] ??= { ids: [], scores: [] });
    if (validCall(id) && !entry.ids.includes(id)) entry.ids.push(id);
    if (Number.isFinite(score))
      entry.scores = [...entry.scores, score].slice(-30);
    write(history, log);
  }
  for (const type of ["voiceplayed", "wildplayed"])
    document.addEventListener(type, (e) => record(e.detail));
  document.addEventListener("arcadecomplete", (e) =>
    record("", e.detail.score),
  );
  const allowed = (k) =>
    /^(voice\.(favorites|recent|boards\.v1|stamps\.1|songs\.v1|band\.v1|sequence\.1|journal\.1|rhythm\.v1\.\d+|arcade\.[\w.]+|stars\.[a-z]+\d\d|avatar)|voices-awards-1|voices\.(daily\.v1|tones\.1|draft\.1\.(last|\d+))|studio\.[\w.-]+)$/.test(
      k,
    );
  const snapshot = () =>
    Object.fromEntries(
      Object.keys(localStorage)
        .filter(allowed)
        .map((k) => [k, localStorage.getItem(k)]),
    );
  function switchTo(slot) {
    const active = read(idKey, 1),
      book = read(bookKey, {}),
      before = snapshot(),
      next = book[slot] || {};
    if (active === slot) return;
    book[active] = before;
    delete book[slot];
    const old = localStorage.getItem(bookKey);
    try {
      for (const k of Object.keys(before)) localStorage.removeItem(k);
      localStorage.setItem(bookKey, JSON.stringify(book));
      for (const [k, v] of Object.entries(next))
        if (allowed(k)) localStorage.setItem(k, v);
      localStorage.setItem(idKey, String(slot));
    } catch (e) {
      for (const k of Object.keys(snapshot())) localStorage.removeItem(k);
      if (old === null) localStorage.removeItem(bookKey);
      else localStorage.setItem(bookKey, old);
      for (const [k, v] of Object.entries(before)) localStorage.setItem(k, v);
      throw e;
    }
    location.replace(location.pathname + location.search + "#journal");
    location.reload();
  }
  desk(
    "journal",
    "mine",
    "📔",
    "探索日誌|My journal|探検日記|탐험 일지|探索日记|Mi diario|Mon journal|Tagebuch|Diário|Jurnal|Nhật ký|บันทึก",
    (box, d) => {
      const log = read(history, {}),
        all = new Set(
          [
            ...read("voice.stamps.1", []),
            ...Object.values(log).flatMap((x) => x.ids),
          ].filter(validCall),
        );
      const week = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - 6 + i);
        return today(date);
      });
      const active = read(idKey, 1);
      const days = t(
        "近七天|Last 7 days|過去7日|최근 7일|近七天|Últimos 7 días|7 derniers jours|Letzte 7 Tage|Últimos 7 dias|7 hari terakhir|7 ngày qua|7 วันล่าสุด",
      );
      const listen = t(
        "聽不同叫聲|Hear different calls|違う声を聴く|다른 소리 듣기|听不同叫声|Escucha sonidos distintos|Écouter des cris différents|Verschiedene Rufe hören|Ouvir sons diferentes|Dengar suara berbeda|Nghe âm khác nhau|ฟังเสียงต่างกัน",
      );
      const who = t(
        "本機使用者|Local profile|ローカル利用者|로컬 사용자|本机用户|Perfil local|Profil local|Lokales Profil|Perfil local|Profil lokal|Hồ sơ cục bộ|โปรไฟล์ในเครื่อง",
      );
      const avatarLabel = t("頭像|Avatar|アバター|아바타|头像|Avatar|Avatar|Avatar|Avatar|Avatar|Ảnh đại diện|รูปประจำตัว");
      const avatars = ["cat","dog","owl","hamster","pig","frog","fox","lion"];
      const picture = key => Object.hasOwn(categories,key) ? animalArt(Object.keys(categories).indexOf(key)) : wildPortrait(key);
      const avatar = picture(avatars[read("voice.avatar", 0)] || avatars[0]);
      const total = week.map((k) => log[k] || { ids: [], scores: [] });
      const count = new Set(total.flatMap((x) => x.ids)).size;
      box.innerHTML =
        '<div class="bar63 journalProfile"><label><span>' +
        who +
        '</span><select></select></label><label><span>' +
        avatarLabel +
        '</span><select></select></label></div><div class="sheet63"><h2>' +
        avatar +
        " " +
        all.size +
        ' / 1200</h2><progress max="1200" value="' +
        all.size +
        '"></progress><div>' +
        [12, 60, 120, 300, 600, 900, 1200]
          .map(
            (n, i) =>
              (all.size >= n
                ? ["🌱", "🌿", "🌻", "🌳", "🌈", "🌟", "🏆"][i]
                : "🔒") + n,
          )
          .join(" · ") +
        "</div><h3>" +
        listen +
        "</h3><p>☀️ " +
        total[6].ids.length +
        " / 5 · " +
        days +
        " " +
        count +
        " / 30</p>" +
        week
          .map(
            (k, i) =>
              '<div class="journalDay"><span>' +
              k +
              "</span><span>🎧 " +
              total[i].ids.length +
              "</span><span>🕹️ " +
              (total[i].scores.length ? Math.max(...total[i].scores) : "—") +
              "</span></div>",
          )
          .join("") +
        '</div><div class="sheet63"><b>' +
        $("#bandOpen").textContent +
        '</b><ul></ul></div><div class="bar63"><button>↓ JSON</button><button>↑ JSON</button><input type="file" accept=".json" hidden></div><output></output>';
      const [user, face] = box.querySelectorAll("select"),
        [down, up] = box.querySelectorAll("button"),
        file = box.querySelector("input"),
        out = box.querySelector("output");
      for (let i = 1; i <= 4; i++) user.add(new Option("👤 " + i, i));
      avatars.forEach((a, i) => face.add(new Option(voiceWild.keys.includes(a)?voiceWild.name(a):animalName(a), i)));
      user.value = active;
      face.value = read("voice.avatar", 0);
      user.onchange = () => {
        try {
          switchTo(+user.value);
        } catch {
          user.value = active;
          out.textContent = tr("error");
        }
      };
      face.onchange = () => {
        write("voice.avatar", +face.value);
        box.querySelector("h2").innerHTML =
          picture(avatars[+face.value]) + " " + all.size + " / 1200";
      };
      for (const song of read("voice.songs.v1", [])) {
        const li = document.createElement("li");
        li.textContent = song.name;
        box.querySelector("ul").append(li);
      }
      if (!box.querySelector("li")) box.querySelector("ul").textContent = "—";
      down.onclick = () =>
        save(
          new Blob([JSON.stringify({ version: 1, profile: snapshot() })], {
            type: "application/json",
          }),
          "voices-" + active + ".json",
        );
      up.onclick = () => file.click();
      file.onchange = async () => {
        try {
          const f = file.files[0];
          if (f.size > 2e6) throw Error();
          const data = JSON.parse(await f.text());
          if (
            data.version !== 1 ||
            !data.profile ||
            Array.isArray(data.profile) ||
            typeof data.profile !== "object"
          )
            throw Error();
          for (const [k, v] of Object.entries(data.profile)) {
            if (!allowed(k) || typeof v !== "string" || /[<>]/.test(v))
              throw Error();
            if (k.startsWith("studio.")) continue;
            const x = JSON.parse(v);
            if (
              k === history &&
              (!x ||
                typeof x !== "object" ||
                Object.values(x).some(
                  (e) =>
                    !Array.isArray(e.ids) ||
                    !e.ids.every(validCall) ||
                    !Array.isArray(e.scores) ||
                    !e.scores.every(Number.isFinite),
                ))
            )
              throw Error();
            if (
              [
                "voice.stamps.1",
                "voice.songs.v1",
                "voice.favorites",
                "voice.recent",
                "voices.tones.1",
                "voices-awards-1",
              ].includes(k) &&
              !Array.isArray(x)
            )
              throw Error();
            if (
              k === "voice.songs.v1" &&
              x.some((s) => typeof s?.name !== "string")
            )
              throw Error();
          }
          const book = read(bookKey, {}),
            slot = [1, 2, 3, 4].find(
              (n) => n !== active && !Object.keys(book[n] || {}).length,
            );
          if (!slot) {
            out.textContent = who + " 4/4";
            return;
          }
          book[slot] = data.profile;
          if (!write(bookKey, book)) throw Error();
          out.textContent = "✓ " + who + " " + slot;
        } catch {
          out.textContent = tr("error");
        }
      };
    },
  );
})();
