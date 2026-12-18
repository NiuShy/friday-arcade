const paintOffice = (() => {
  const c = document.querySelector("canvas").getContext("2d"),
    ink = "#221936",
    light = "#ffe1a1",
    mint = "#68ffce";
  function r(x, y, w, h, color = ink) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function box(x, y, w, h, color, t = 2) {
    r(x, y, w, h);
    r(x + t, y + t, w - 2 * t, h - 2 * t, color);
  }
  const colors = {
    x: ink,
    h: "#4c3045",
    f: "#ffbb89",
    s: "#df805e",
    w: "#fff1d5",
    b: "#584e81",
    t: "#ec4966",
    g: "#24b391",
    l: "#88efac",
    a: mint,
  };
  function sprite(x, y, size, rows) {
    rows.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (colors[ch]) r(x + i * size, y + j * size, size, size, colors[ch]);
      }),
    );
  }
  const boss = [
    "   xxxxxxxxx  ",
    "  xhhhhhhhhhx ",
    " xhhxxxxxxxxxx",
    " xhxfffsfffffx",
    " xxxxfffxxxxxx",
    " xwwwxxwxxwwwx",
    " xwwxwxxxwxwwx",
    " xxxxxsfsxxxxx",
    " xfsffxxxxffx ",
    "  xffxxxxxxfx ",
    "   xssffffsx  ",
    "  xbxxssssxx  ",
    " xbbxwxttxwbx ",
    " xbbbxwttwxbx ",
    " xbxbbxttxbbxx",
    " xfxbbxttxbxfx",
    " xxxbbbbbbbxxx",
    "   xxxx xxxx  ",
    "   xbbx xbbx  ",
    "  xxxxx xxxxx ",
  ];
  const plant = [
    "    xx   x  ",
    "   xlgx xgx ",
    "xx  xgxxglx ",
    "xlgx xgggx  ",
    " xggxxggxxxx",
    "  xxgggxglgx",
    "    xggggxx ",
    "     xgxx   ",
  ];
  return (ide, alert, visit, frame) => {
    for (let i = 0; i < 12; i++)
      r(
        0,
        i * 10,
        420,
        10,
        [
          "#856ed1",
          "#9678db",
          "#aa83de",
          "#c58dde",
          "#e798ca",
          "#fdaab7",
          "#ffb9a0",
          "#ffca99",
          "#ffda94",
          "#ffdd97",
          "#ffdc99",
          "#ffe1aa",
        ][i],
      );
    for (let y = -17; y <= 17; y++) {
      let d = Math.round(Math.sqrt(300 - y * y));
      r(35 - d, 38 + y, d * 2, 1, "#fff0b4");
    }
    for (let x of [6, 59, 230, 143]) {
      r(x, 27, 38, 3, "#ffd3c2");
      r(x + 13, 24, 13, 3, "#ffd3c2");
    }
    for (let i = 0; i < 21; i++) {
      let x = i * 15,
        y = 54 + ((i * 37) % 41);
      r(x, y, 16, 75, "#865795");
      r(x + 4, y - 5, 7, 6, "#865795");
      for (let j = 0; j < 15; j++)
        r(
          x + 2 + (j % 3) * 5,
          y + 4 + Math.floor(j / 3) * 7,
          3,
          4,
          j % 4 ? "#ab78ad" : light,
        );
    }
    for (let x of [0, 56, 241, 293]) {
      r(x, 0, 6, 137);
      r(x + 1, 0, 2, 137, "#614574");
    }
    r(0, 109, 304, 6);
    r(0, 115, 304, 25, "#684579");
    r(297, 0, 123, 145, "#a77696");
    r(302, 0, 114, 145, "#cd91a4");
    box(309, 4, 99, 142, "#654065", 3);
    box(316, 9, 85, 132, "#3c3056");
    r(318, 30, 81, 95, "#79609c");
    r(321, 33, 75, 88, "#a28ac1");
    for (let i = 0; i < 48; i++) {
      r(322 + i, 80 - i, 6, 2, "#ba9bcc");
      r(333 + i, 80 - i, 2, 2, "#ba9bcc");
    }
    r(320, 99, 77, 23, "#695786");
    if (visit || alert) {
      r(319, 30, 79, 109, visit ? "#ff9969" : "#ffcd80");
      sprite(visit ? 331 : 354, visit ? 37 : 54, 4, boss);
      if (alert) r(385, 30, 14, 110, "#654065");
    } else sprite(349, 68, 2, boss);
    box(311, 89, 10, 16, light);
    r(315, 92, 14, 4, light);
    r(0, 135, 420, 45);
    r(0, 138, 420, 42, "#bf7064");
    r(0, 140, 420, 10, "#ee9c74");
    r(0, 166, 420, 2, "#995064");
    for (let i = 0; i < 19; i++)
      r((i * 59) % 411, 151 + ((i * 17) % 28), 9, 1, "#a65a61");
    r(124, 140, 90, 12, "#764060");
    box(144, 126, 49, 21, "#635882");
    box(127, 145, 84, 6, "#aea1c3");
    box(62, 16, 212, 119, "#54486d", 3);
    r(65, 19, 206, 2, "#a494b4");
    box(69, 24, 198, 102, "#14162f");
    r(72, 27, 192, 9, "#352f53");
    ["#ff7982", light, mint].forEach((col, i) => r(76 + i * 6, 30, 3, 3, col));
    r(253, 129, 8, 2, mint);
    for (let y = 39; y < 123; y += 4) r(72, y, 192, 1, "#1a1e39");
    if (!ide) {
      const y = 49 + frame * 2;
      r(167, y - 6, 3, 7, mint);
      r(165, y - 8, 7, 5, light);
      r(140, y + 10, 56, 13, "#2ebda4");
      r(145, y, 46, 31, "#2ebda4");
      r(146, y, 44, 28, mint);
      r(149, y - 2, 38, 5, mint);
      r(150, y + 5, 36, 18, ink);
      for (let x of [157, 176]) r(x, y + 9, 4, 8, mint);
      r(165, y + 17, 7, 2, mint);
      for (let x of [116, 217]) {
        let a = x === 116 ? 0 : 6;
        r(x, y + a, 3, 13, light);
        r(x - 5, y + a + 5, 13, 3, light);
        r(x + 10, y + 24, 3, 3, mint);
      }
    } else {
      for (let j = 0; j < 8; j++) r(76, 43 + j * 10, 4, 3, "#686187");
    }
    sprite(5, 77, 4, plant);
    box(12, 108, 36, 34, "#e57662");
    box(8, 107, 44, 10, "#ffb074");
    r(16, 118, 5, 20, "#ff9f76");
    box(298, 130, 19, 17, "#fff3bd");
    r(302, 135, 10, 8, "#bd7365");
    box(272, 125, 33, 29, "#fff3bd");
    r(275, 128, 27, 3, "#82454e");
    sprite(281, 134, 2, [
      " tt tt ",
      "ttttttt",
      "ttttttt",
      " ttttt ",
      "  ttt  ",
      "   t   ",
    ]);
    for (let i = 0; i < 10; i++)
      r(285 + Math.round(Math.sin(i + frame)), 121 - i * 2, 3, 2, "#ffe7da");
    box(92, 155, 154, 23, "#74678f");
    for (let i = 0; i < 17; i++)
      for (let j = 0; j < 3; j++)
        r(
          96 + 8 * i,
          158 + 6 * j,
          7,
          5,
          i === frame + 4 && j === 1 ? mint : "#d6c6e6",
        );
    r(135, 170, 52, 5, light);
    box(257, 159, 20, 17, "#ddcee6");
    r(266, 161, 2, 6);
  };
})();
