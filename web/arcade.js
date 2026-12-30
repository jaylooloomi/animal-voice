// Each session holds only the current puzzle. No answer keys or scores leave the device.
(() => {
  const labels = {
    arcade:
      "遊戲中心|Arcade|ゲーム広場|게임 센터|游戏中心|Sala de juegos|Salle de jeux|Spielewelt|Jogos|Pusat gim|Khu trò chơi|ศูนย์เกม",
    find: "尋找動物|Find the animal|動物を探す|동물 찾기|寻找动物|Busca el animal|Où est l’animal ?|Tiersuche|Ache o animal|Cari hewan|Tìm con vật|ตามหาสัตว์",
    echo: "聲音接龍|Echo chain|音のしりとり|소리 잇기|声音接龙|Cadena de sonidos|Écho en chaîne|Klangkette|Eco em cadeia|Rantai suara|Chuỗi âm|ต่อเสียง",
    mix: "聲音狙擊手|Sound hunter|音探し|소리 사냥|声音狙击手|Caza de sonidos|Chasse aux sons|Klangjagd|Caça aos sons|Berburu suara|Săn âm thanh|ล่าเสียง",
    sort: "動物排排站|Animal parade|動物の行列|동물 행진|动物排排站|Desfile animal|Défilé animal|Tierparade|Desfile animal|Parade hewan|Diễu hành thú|ขบวนสัตว์",
    odd: "誰不一樣|Odd one out|仲間外れ|다른 소리|谁不一样|El intruso|L’intrus|Ausreißer|O intruso|Yang berbeda|Âm khác biệt|เสียงแตกต่าง",
    puzzle:
      "動物拼圖|Animal puzzle|動物パズル|동물 퍼즐|动物拼图|Puzle animal|Puzzle animal|Tierpuzzle|Quebra-cabeça|Puzzle hewan|Ghép hình thú|ต่อภาพสัตว์",
    duel: "雙人搶答|Two-player race|早押し対戦|둘이 대결|双人抢答|Duelo|Duel|Duell|Duelo|Duel|Đấu đôi|แข่งสองคน",
    findTip:
      "戴耳機，選聲音的方向|Use headphones. Choose the direction.|ヘッドホンで音の方向を選ぶ|헤드폰으로 소리 방향 찾기|戴耳机，选声音的方向|Con auriculares, elige la dirección|Au casque, trouvez la direction|Mit Kopfhörern Richtung wählen|Com fones, escolha a direção|Pakai headphone, pilih arah|Đeo tai nghe, chọn hướng âm|สวมหูฟังแล้วเลือกทิศทาง",
    echoTip:
      "跟著聲音點選，每輪多一聲|Repeat the growing sequence|毎回増える音を順番に選ぶ|늘어나는 소리를 순서대로 선택|跟着声音点选，每轮多一声|Repite la secuencia creciente|Répétez la suite qui s’allonge|Die wachsende Folge wiederholen|Repita a sequência crescente|Ulangi urutan yang bertambah|Lặp lại chuỗi dài dần|ทำซ้ำตามลำดับที่ยาวขึ้น",
    mixTip:
      "混音裡還有誰？|Who else is in the mix?|ほかに誰がいる？|또 어떤 동물이 있나요?|混音里还有谁？|¿Quién más se oye?|Qui d’autre entendez-vous ?|Wer ist noch zu hören?|Quem mais está na mistura?|Hewan lain apa yang terdengar?|Còn con gì trong bản trộn?|ได้ยินสัตว์อะไรอีก",
    sortTip:
      "依聽到的順序點選動物|Tap the animals in sound order|鳴いた順にタップ|소리 순서대로 누르세요|依听到的顺序点选动物|Toca los animales en orden|Touchez les animaux dans l’ordre|Tiere der Reihe nach antippen|Toque nos animais na ordem|Ketuk hewan sesuai urutan|Chạm theo thứ tự âm|แตะสัตว์ตามลำดับเสียง",
    oddTip:
      "哪一聲不一樣？選編號|Which call differs? Pick its number.|違う音の番号を選ぶ|다른 소리의 번호 선택|哪一声不一样？选编号|Elige el número diferente|Quel numéro est différent ?|Welche Nummer klingt anders?|Qual número soa diferente?|Pilih nomor suara berbeda|Chọn số có âm khác|เลือกหมายเลขเสียงที่ต่าง",
    puzzleTip:
      "點兩片交換，拼好聽叫聲|Swap two tiles to reveal the call|２枚を入れ替えて声を聞こう|두 조각을 바꿔서 소리 듣기|点两片交换，拼好听叫声|Intercambia piezas para oír el sonido|Échangez deux pièces pour écouter|Zwei Teile tauschen, Ruf freischalten|Troque peças para ouvir o som|Tukar dua bagian untuk mendengar|Đổi hai mảnh để nghe tiếng|สลับสองชิ้นเพื่อฟังเสียง",
    duelTip:
      "兩人各選一排，搶先答對得分|One row each. First correct tap wins.|一人一段、正解を先にタップ|한 줄씩 맡아 먼저 맞히세요|两人各选一排，抢先答对得分|Una fila por jugador. Gana el más rápido|Une rangée par joueur. Soyez le plus rapide|Je eine Reihe. Wer zuerst richtig tippt, gewinnt|Uma linha por pessoa. Acerte primeiro|Satu baris per orang, tercepat menang|Mỗi người một hàng, chọn đúng trước|คนละแถว ใครตอบถูกก่อนชนะ",
  };
  const t = (k) => labels[k].split("|")[languages.indexOf(locale)];
  const types = ["find", "echo", "mix", "sort", "odd", "puzzle", "duel"];
  const names = Object.keys(categories),
    icons = ["🎧", "🎵", "🎯", "🐾", "🔎", "🧩", "⚡"];
  const btn = document.createElement("button");
  btn.id = "arcadeOpen";
  btn.setAttribute("aria-haspopup", "dialog");
  $("#hub-games").append(btn);
  activityLinks["#arcade"] = btn.id;
  const d = document.createElement("dialog");
  d.id = "arcade";
  d.className = "wild";
  d.setAttribute("aria-labelledby", "arcadeTitle");
  d.innerHTML =
    '<div class="quizHead"><h2 id="arcadeTitle"></h2><button id="arcadeClose">×</button></div>' +
    '<div class="arcModes"><select id="arcType"></select><select id="arcDiff"></select><button id="arcDaily"></button></div>' +
    '<output id="arcScore"></output><p id="arcTip"></p><div class="wildBar"><button id="arcPlay"></button><button id="arcNext"></button></div>' +
    '<div id="arcBoard"></div><output id="arcResult"></output>';
  document.body.append(d);
  const type = $("#arcType"),
    diff = $("#arcDiff"),
    daily = $("#arcDaily"),
    board = $("#arcBoard"),
    playBtn = $("#arcPlay"),
    next = $("#arcNext"),
    result = $("#arcResult");
  types.forEach((k, i) => type.add(new Option("", k)));
  modes.forEach((k, i) => diff.add(new Option("", i)));
  function language() {
    btn.textContent = "🎮 " + t("arcade");
    $("#arcadeTitle").textContent = t("arcade");
    $("#arcadeClose").setAttribute("aria-label", gameText("close"));
    type.setAttribute("aria-label", hubName("games"));
    diff.setAttribute("aria-label", modes.map(gameText).join(", "));
    types.forEach((k, i) => (type.options[i].text = icons[i] + " " + t(k)));
    modes.forEach((k, i) => (diff.options[i].text = gameText(k)));
    daily.textContent = "📆 " + activityLabel("daily");
    if (d.open) start();
  }
  language();
  new MutationObserver(language).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  let id = 0,
    day = "",
    rand,
    round,
    score,
    streak,
    team,
    chain,
    pool,
    answer,
    sounds,
    done,
    accessible,
    locked,
    kind,
    depth,
    step,
    tiles,
    selected,
    attempts,
    dayKey,
    best,
    duelMiss,
    pan;
  function abort() {
    id++;
    silence();
    locked = false;
    board.querySelectorAll(".up").forEach((b) => b.classList.remove("up"));
  }
  function start() {
    day = day ? calendarDay() : "";
    kind = type.value;
    depth = Number(diff.value);
    dayKey = "voice.arcade." + kind + "." + depth + (day ? ".daily" : "");
    rand = day ? dailyRandom(day + type.selectedIndex + depth) : Math.random;
    best = 0;
    try {
      const last = JSON.parse(localStorage.getItem(dayKey));
      if (last.day === day && Number.isInteger(last.score)) best = last.score;
    } catch {}
    daily.setAttribute("aria-pressed", !!day);
    round = score = streak = 0;
    chain = [];
    team = [0, 0];
    question();
  }
  function report() {
    $("#arcScore").textContent =
      (day ? day + " · " : "") +
      round +
      "/5 · " +
      (kind === "duel"
        ? "🔵 " + team[0] + " : " + team[1] + " 🔴"
        : "★ " + score + " · 🔥 " + streak) +
      " · " +
      activityLabel("best") +
      " " +
      best +
      "/5";
  }
  function question() {
    abort();
    round++;
    done = accessible = false;
    attempts = step = 0;
    selected = null;
    pan = 0;
    duelMiss = new Set();
    result.textContent = "";
    board.replaceChildren();
    board.className = kind;
    next.disabled = true;
    next.textContent = gameText(round === 5 ? "again" : "next");
    playBtn.disabled = false;
    playBtn.hidden = kind === "puzzle";
    playBtn.textContent = "▶ " + gameText("hear");
    $("#arcTip").textContent = t(kind + "Tip");
    const list = shuffle(names, rand),
      n = depth + 3;
    if (kind !== "echo" || round === 1) pool = list.slice(0, n);
    const pick = () => pool[Math.floor(rand() * pool.length)];
    sounds = answer = [pick()];
    if (kind === "find") {
      pool = [
        ["←", "→"],
        ["←", "•", "→"],
        ["⇐", "←", "•", "→", "⇒"],
      ][depth];
      answer = [pick()];
      pan = (2 * pool.indexOf(answer[0])) / (pool.length - 1) - 1;
    }
    if (kind === "echo") {
      if (!chain.length) chain.push(pick());
      chain.push(pick());
      sounds = answer = chain.slice();
    }
    if (kind === "sort") sounds = answer = shuffle(pool, rand);
    if (kind === "mix") {
      sounds = [...answer, ...list.slice(n, n + 1 + depth)];
      $("#arcTip").textContent +=
        "  " +
        sounds
          .slice(1)
          .map((k) => animalName(k))
          .join(" + ") +
        " + ?";
    }
    if (kind === "odd") {
      sounds = Array(n).fill(list[0]);
      pool = pool.map((_, i) => String(i + 1));
      answer = [pick()];
      sounds[Number(answer[0]) - 1] = list[1];
    }
    if (kind === "puzzle") {
      const width = 2 + depth;
      tiles = shuffle(
        Array.from({ length: width * width }, (_, i) => i),
        rand,
      );
      if (tiles.every((v, i) => v === i)) tiles.reverse();
      board.style.setProperty("--cols", width);
      puzzle();
    } else {
      for (let side = 0; side < (kind === "duel" ? 2 : 1); side++) {
        const row = document.createElement("div");
        row.style.setProperty("--cols", pool.length);
        if (kind === "duel") row.dataset.team = side;
        for (const item of pool) {
          const b = document.createElement("button");
          if (names.includes(item)) {
            b.innerHTML =
              "<i>" + animalArt(names.indexOf(item)) + "</i><small></small>";
            b.lastChild.textContent = animalName(item);
          } else b.textContent = item;
          b.onclick = () => choose(b, item, side);
          b.disabled = true;
          row.append(b);
        }
        board.append(row);
      }
    }
    report();
  }
  function puzzle() {
    const width = depth + 2;
    tiles.forEach((v, i) => {
      const b = board.children[i] || document.createElement("button");
      if (!b.parentNode) {
        b.innerHTML = animalArt(names.indexOf(answer[0]));
        board.append(b);
      }
      b.dataset.piece = String(v + 1);
      b.setAttribute("aria-label", i + 1 + " → " + (v + 1));
      b.setAttribute("aria-pressed", i === selected);
      b.firstChild.style.cssText =
        "width:" +
        100 * width +
        "%;left:" +
        -100 * (v % width) +
        "%;top:" +
        -100 * Math.floor(v / width) +
        "%";
      b.onclick = () => {
        if (done) return;
        if (selected === null) selected = i;
        else {
          if (i !== selected) {
            [tiles[i], tiles[selected]] = [tiles[selected], tiles[i]];
            attempts++;
          }
          selected = null;
        }
        puzzle();
        board.children[i].focus({ preventScroll: true });
        result.textContent = "↔ " + attempts;
        if (tiles.every((v, j) => j === v)) {
          finish(true);
          playBtn.hidden = false;
          listen();
        }
      };
    });
  }
  function finish(win) {
    done = true;
    streak = win ? streak + 1 : 0;
    score = kind === "duel" ? Math.max(...team) : score + Number(win);
    if (score > best) {
      best = score;
      try {
        localStorage.setItem(dayKey, JSON.stringify({ day, score }));
      } catch {}
    }
    report();
    next.disabled = false;
    result.textContent =
      (win ? "✓ " : "✗ ") +
      answer.map((k) => (names.includes(k) ? animalName(k) : k)).join(" → ");
    if (round === 5) {
      result.textContent +=
        " · " +
        "★".repeat(Math.ceil((score * 3) / 5)) +
        "☆".repeat(3 - Math.ceil((score * 3) / 5));
      document.dispatchEvent(
        new CustomEvent("arcadecomplete", {
          detail: { kind, score, depth, day },
        }),
      );
    }
  }
  function choose(b, item, side) {
    if (done || locked || !accessible || duelMiss.has(side)) return;
    const win = item === answer[step];
    b.classList.add(win ? "arcYes" : "arcNo");
    if (kind === "duel") {
      if (win) team[side]++;
      else if (duelMiss.add(side).size < 2) {
        for (const sibling of b.parentElement.children) sibling.disabled = true;
        return;
      }
    }
    if (win && ++step < answer.length) {
      result.textContent = answer
        .slice(0, step)
        .map((k) => animalName(k))
        .join(" → ");
      return;
    }
    finish(win);
  }
  async function listen() {
    if (locked) {
      abort();
      playBtn.textContent = "▶ " + gameText("hear");
      return;
    }
    if (!deviceVolume && !level.valueAsNumber) {
      result.textContent = tr("請調高音量");
      return;
    }
    abort();
    const ticket = id;
    locked = true;
    playBtn.textContent = tr("stop");
    try {
      if (!context || context.state === "closed") {
        context = new (window.AudioContext || window.webkitAudioContext)();
        buffers.clear();
      }
      if (context.state !== "running") await context.resume();
      if (!d.open || id !== ticket || document.hidden) return;
      const call = (k) => {
        const node = context.createStereoPanner();
        node.pan.value = pan;
        node.connect(context.destination);
        const source = trigger(
          k + String(curated[k][0]).padStart(2, "0"),
          1,
          node,
          (0.65 * (deviceVolume ? 0.5 : level.valueAsNumber / 100)) /
            (kind === "mix" ? sounds.length : 1),
        );
        return new Promise((resolve) =>
          source.addEventListener("ended", () => {
            node.disconnect();
            resolve();
          }),
        );
      };
      if (kind === "mix") await Promise.all(sounds.map(call));
      else
        for (let i = 0; i < sounds.length; i++) {
          if (id !== ticket) return;
          if (kind === "odd") board.firstChild.children[i].classList.add("up");
          await call(sounds[i]);
          if (id !== ticket) return;
          if (kind === "odd")
            board.firstChild.children[i].classList.remove("up");
        }
      if (id !== ticket) return;
      accessible = true;
      for (const b of board.querySelectorAll("button"))
        if (!duelMiss.has(Number(b.parentElement.dataset.team)))
          b.disabled = false;
    } catch {
      if (id === ticket) result.textContent = tr("無法播放");
    } finally {
      if (id === ticket) {
        locked = false;
        playBtn.textContent = "▶ " + gameText("hear");
      }
    }
  }
  type.onchange = diff.onchange = start;
  daily.onclick = () => {
    day = day ? "" : calendarDay();
    start();
  };
  playBtn.onclick = listen;
  next.onclick = () => (round === 5 ? start() : question());
  btn.onclick = () => {
    halt();
    d.showModal();
    d.scrollTop = 0;
    start();
  };
  $("#arcadeClose").onclick = () => d.close();
  d.onclose = abort;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && d.open) {
      abort();
      playBtn.textContent = "▶ " + gameText("hear");
    }
  });
})();
