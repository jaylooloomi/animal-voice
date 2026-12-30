// Each face uses its own local paint server, including when a species repeats in a scene.
(() => {
  let uid = 0;
  window.wildPortrait = (key, mood = 0) => {
    const i = voiceWild.keys.indexOf(key),
      fur = [
        "#b3744f",
        "#fffdf5",
        "#ffca61",
        "#7bc744",
        "#fff6dd",
        "#fff8e6",
        "#ba693d",
        "#ffa7b2",
        "#f47830",
        "#8d513b",
        "#94afcf",
        "#ffbf48",
      ][i];
    const dark = "#392637",
      milk = "#fff0cf",
      u = "p63" + ++uid,
      coat = "url(#" + u + ")";
    const oval = (x, y, a, b, c) =>
      '<ellipse cx="' +
      x +
      '" cy="' +
      y +
      '" rx="' +
      a +
      '" ry="' +
      b +
      '" fill="' +
      c +
      '"/>';
    const path = (d, c) => '<path d="' + d + '" fill="' + c + '"/>';
    const pair = (s) =>
      s + '<g transform="translate(120 0) scale(-1 1)">' + s + "</g>";
    const eye =
      mood === 1 || mood === 5
        ? '<path d="M27 54 Q36 ' +
          (mood === 5 ? 64 : 40) +
          ' 45 54" stroke="' +
          dark +
          '" fill="none" stroke-width="5" stroke-linecap="round"/>'
        : oval(36, 51, mood === 6 ? 8 : 6, mood === 6 ? 10 : 7, dark) +
          oval(34, 48, 2.4, 2.4, "white");
    let back = "",
      front = "",
      mouth = oval(60, 72, 21, 14, milk) + oval(60, 67, 8, 5, dark);
    if (i === 0) {
      back = pair(path("M13 40L11 6L48 22Z", fur));
      front = pair(oval(37, 49, 25, 29, milk));
      mouth = path("M51 60Q60 54 69 60L60 75Z", "#ed9132");
    }
    if (i === 1 || i === 2)
      mouth =
        path("M38 70Q60 46 82 70Q60 91 38 70", "#ff9730") +
        path("M38 70Q60 74 82 70Q60 80 38 70", dark);
    if (i === 2)
      back =
        oval(60, 16, 11, 16, "#ef4945") + pair(oval(44, 20, 10, 14, "#ef4945"));
    if (i === 3) {
      back = pair(oval(34, 34, 24, 24, coat));
      front = pair(oval(36, 48, 16, 17, milk));
      mouth = path("M37 67 Q60 83 83 67 Q60 90 37 67", dark);
    }
    if (i === 4) {
      back = pair(oval(17, 43, 16, 12, "#a77458"));
      front =
        oval(60, 59, 37, 35, "#b67d5d") +
        pair(oval(43, 24, 17, 15, milk)) +
        oval(60, 20, 17, 16, "#fff9e9");
    }
    if (i === 5) {
      back = pair(
        oval(16, 37, 16, 10, dark) + path("M25 29Q16 15 27 4L40 27", "#f1c878"),
      );
      front = oval(35, 47, 18, 23, "#986047");
    }
    if (i === 6 || i === 7 || i === 8) {
      back = pair(
        path("M16 44Q6 -3 20 3L51 29Z", fur) +
          path("M22 33L19 12L37 28", "#fdad99"),
      );
    }
    if (i === 6)
      front =
        path("M49 14L58 70L73 13Z", milk) +
        path("M29 25Q56 -5 92 14L76 15L85 29Q50 17 29 25", dark);
    if (i === 5 || i === 6 || i === 7)
      mouth =
        oval(60, 71, 24, 15, i === 6 ? "#e3ac80" : "#ff91a3") +
        pair(oval(50, 71, 3, 5, dark));
    if (i === 8)
      front = pair(path("M11 56Q35 50 60 72L60 94Q21 91 11 56", milk));
    if (i === 9) {
      back = pair(oval(18, 51, 17, 19, fur) + oval(17, 51, 10, 12, "#ffb790"));
      front = pair(oval(43, 55, 24, 29, "#ffc087"));
    }
    if (i === 10) {
      back = pair(oval(23, 55, 22, 36, coat) + oval(19, 54, 14, 26, "#e6acc3"));
      mouth = path("M49 64Q51 113 88 86L83 78Q70 91 70 64Z", coat);
    }
    if (i === 11) {
      back = Array.from({ length: 12 }, (_, j) =>
        oval(
          60 + 39 * Math.sin((j * Math.PI) / 6),
          52 + 34 * Math.cos((j * Math.PI) / 6),
          20,
          18,
          "#b04b28",
        ),
      ).join("");
      front = pair(oval(32, 31, 10, 9, "#e37539"));
    }
    return (
      '<svg class="portrait63" aria-hidden="true" viewBox="0 0 120 108"><defs><radialGradient id="' +
      u +
      '" cx=".42" cy=".24" r=".8"><stop stop-color="#fff" stop-opacity=".5"/><stop offset=".48" stop-color="' +
      fur +
      '"/><stop offset=".85" stop-color="' +
      fur +
      '"/><stop offset="1" stop-color="#543024"/></radialGradient></defs><g transform="rotate(' +
      [0, -6, 5, -10, 10, 0, -3, 7, -8, 4][mood] +
      ' 60 55)">' +
      back +
      oval(60, 54, 46, 40, fur) +
      oval(60, 54, 46, 40, coat) +
      front +
      pair(eye + oval(29, 64, 7, 3, "#fa797680")) +
      mouth +
      (mood === 2 || mood === 3 || mood === 6 || mood === 9
        ? oval(60, 81, 6, mood === 3 ? 7 : 4, dark)
        : "") +
      "</g></svg>"
    );
  };
})();
