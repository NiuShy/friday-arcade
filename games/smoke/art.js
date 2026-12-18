const night = (() => {
  const types = [
    ["中华", "CHUNGHWA", "#ffcb80", "#aa1926", "#fff7e5"],
    ["玉溪", "YUXI", "#ffdf99", "#9c1c25", "#fff6e4"],
    ["黄鹤楼", "HUANGHELOU", "#9edbff", "#204572", "#f4f2ed"],
    ["利群", "LIQUN", "#ffe5c6", "#a62a24", "#fff9ef"],
  ];
  function disc(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  function glow(c, x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    disc(c, x, y, r, g);
  }
  function gradient(c, x, y, X, Y, ...colors) {
    const g = c.createLinearGradient(x, y, X, Y);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function rng(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function pack(i) {
    const [name, en] = types[i],
      canvas = document.createElement("canvas"),
      c = canvas.getContext("2d");
    canvas.width = 600;
    canvas.height = 924;
    c.scale(2, 2);
    c.translate(12, 14);
    const red = "#b31323",
      gold = "#ffe09b",
      ink = "#19375e",
      ivory = "#fff7d9";
    function box(x, y, w, h, col) {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    }
    function label(str, y, size, color, face = "serif") {
      c.fillStyle = color;
      c.font = "900 " + size + "px " + face;
      c.textAlign = "center";
      c.fillText(str, 134, y, 240);
    }
    function roof(y, r, fill) {
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(134 - r, y);
      c.quadraticCurveTo(134 - r * 0.75, y + 9, 134 - r * 0.58, y - 13);
      c.lineTo(134 + r * 0.58, y - 13);
      c.quadraticCurveTo(134 + r * 0.75, y + 9, 134 + r, y);
      c.lineTo(134 + r * 0.88, y + 5);
      c.lineTo(134 - r * 0.88, y + 5);
      c.fill();
    }
    const bg = ["#c31021", "#ede0bb", "#234c81", "#fbf1de"][i];
    box(0, 0, 276, 438, "#130f1f");
    box(0, 0, 275, 435, bg);
    if (i === 0) {
      for (let j = 0; j < 24; j++) box(4, 9 + j * 18, 262, 1, "#ffcf611b");
      label("CHUNGHWA", 48, 25, gold);
      box(20, 59, 228, 2, gold);
      box(31, 189, 206, 29, "#dda34d");
      for (let n = -2; n <= 2; n++) {
        disc(c, 134 + n * 33, 209, 6, red);
        box(128 + n * 33, 209, 12, 9, red);
      }
      for (let j = 0; j < 2; j++) {
        const y = 155 + j * 20;
        box(65, y, 138, 16, gold);
        for (let k = 0; k < 15; k++) box(68 + k * 9, y + 3, 5, 11, red);
        roof(y, 82 + j * 12, "#ffc85a");
      }
      for (let x of [25, 237]) {
        box(x, 135, 6, 83, gold);
        box(x - 6, 148, 18, 4, gold);
        disc(c, x + 3, 134, 5, gold);
      }
      label("中 华", 302, 69, gold);
    } else if (i === 1) {
      box(0, 0, 267, 95, red);
      label("Y U X I", 54, 28, gold);
      for (let x of [9, 251]) {
        box(x, 96, 6, 233, "#c28c38");
        box(x + 3, 96, 1, 233, gold);
      }
      for (let n = 0; n < 32; n++) {
        c.save();
        c.translate(134, 167);
        c.rotate((n * Math.PI) / 16);
        box(-2, 36, 4, 24, "#c08836");
        c.restore();
      }
      disc(c, 134, 167, 46, "#bd8a39");
      disc(c, 134, 167, 40, red);
      label("YX", 179, 33, ivory);
      label("玉 溪", 300, 62, red);
    } else if (i === 2) {
      box(0, 0, 267, 95, "#f4e6c3");
      label("HUANGHELOU", 51, 25, ink);
      disc(c, 134, 172, 62, "#efce85");
      disc(c, 134, 172, 57, ink);
      for (let j = 0; j < 5; j++) {
        const y = 139 + j * 17;
        box(112, y, 44, 17, "#c58744");
        roof(y, 34 + 3 * j, gold);
      }
      box(91, 219, 86, 5, gold);
      box(133, 112, 2, 14, gold);
      label("黄鹤楼", 298, 56, gold);
    } else {
      box(0, 0, 267, 94, "#981928");
      label("L I Q U N", 51, 24, gold);
      for (let j = 0; j < 4; j++) box(0, 100 + j * 4, 267, 2, "#b8934c");
      for (let j = 0; j < 12; j++) {
        c.strokeStyle = "#d6b075";
        c.beginPath();
        c.moveTo(10, 165 + j * 4);
        c.bezierCurveTo(100, 95 + j * 7, 177, 224 - j * 5, 257, 156 + j * 4);
        c.stroke();
      }
      disc(c, 134, 172, 47, "#be9453");
      disc(c, 134, 172, 42, red);
      label("LQ", 187, 42, gold);
      label("利 群", 296, 64, red);
    }
    const text = i % 2 ? "#362a29" : ivory;
    box(0, 324, 267, 2, text);
    label("吸烟有害健康", 372, 30, text, "system-ui");
    label("请勿在禁烟场所吸烟", 409, 21, text, "system-ui");
    box(
      0,
      0,
      267,
      435,
      gradient(c, 0, 0, 267, 16, "#fff5", "#fff0", "#0001", "#fff2", "#0002"),
    );
    box(267, 0, 8, 435, "#09061166");
    box(3, 0, 2, 434, "#fff7");
    box(0, 77, 275, 4, "#210d1955");
    box(0, 81, 275, 2, "#fff6");
    return canvas;
  }
  function city(w, h) {
    const canvas = document.createElement("canvas"),
      d = Math.min(2, devicePixelRatio);
    canvas.width = w * d;
    canvas.height = h * d;
    const c = canvas.getContext("2d"),
      rand = rng(8102);
    c.scale(d, d);
    const colors = ["#fc4c99", "#5ceffa", "#ffcc82", "#8682ff"];
    c.fillStyle = gradient(
      c,
      0,
      0,
      0,
      h * 0.7,
      "#0d1229",
      "#44285b",
      "#d3548d",
      "#494589",
    );
    c.fillRect(0, 0, w, h);
    glow(c, w * 0.77, h * 0.23, h * 0.3, "#ff9ca666");
    disc(c, w * 0.77, h * 0.23, h * 0.079, "#ffcfb6");
    for (let j = 0; j < 120; j++)
      disc(c, w * rand(), h * 0.45 * rand(), rand(), "#fffff990");
    for (let k = 0; k < 3; k++) {
      let x = -35;
      while (x < w) {
        const width = (25 + rand() * 50) * (k + 1) * 0.68,
          y = h * (0.16 + rand() * 0.31 + k * 0.075);
        const tint = colors[Math.floor(rand() * 4)];
        c.fillStyle = ["#49305c", "#232047", "#0e142c"][k];
        c.fillRect(x, y, width, h);
        c.fillRect(x + width * 0.28, y - 10, width * 0.4, 13);
        c.fillRect(x + width * 0.49, y - 38, 2, 40);
        disc(c, x + width * 0.49, y - 38, 1.5, "#ff6787");
        c.fillStyle = tint + "88";
        c.fillRect(x + 1, y, 1, h);
        for (let a = x + 4; a < x + width - 4; a += 8)
          for (let b = y + 6; b < h * 0.64; b += 10) {
            c.fillStyle = rand() < 0.43 ? tint + "80" : "#c2b8ed19";
            c.fillRect(a, b, 4, 4);
          }
        if (k === 2 && rand() > 0.28) {
          const str = ["霓虹", "深夜食堂", "電玩", "旅店"][
            Math.floor(rand() * 4)
          ];
          c.fillStyle = "#121326";
          c.fillRect(x + 7, y + 8, 25, str.length * 22 + 10);
          c.strokeStyle = tint;
          c.shadowBlur = 12;
          c.shadowColor = tint;
          c.lineWidth = 2;
          c.strokeRect(x + 7, y + 8, 25, str.length * 22 + 10);
          c.font = "bold 17px system-ui";
          c.fillStyle = tint;
          [...str].forEach((s, i) => c.fillText(s, x + 11, y + 30 + i * 22));
          c.shadowBlur = 0;
        }
        x += width + rand() * 5;
      }
    }
    c.fillStyle = gradient(
      c,
      0,
      0.56 * h,
      0,
      h,
      "#0a1429",
      "#1c2442",
      "#0a0b19",
    );
    c.fillRect(0, 0.6 * h, w, h * 0.4);
    for (let j = 0; j < 24; j++) {
      const x = rand() * w,
        col = colors[j % 4];
      glow(c, x, 0.6 * h, h * 0.12, col + "40");
      for (let y = 0.61 * h; y < h * 0.9; y += rand() * 5 + 1) {
        c.fillStyle = col + "39";
        c.fillRect(x + (rand() - 0.5) * 40, y, rand() * 55, rand() * 2);
      }
    }
    c.fillStyle = gradient(
      c,
      0,
      h * 0.62,
      0,
      h,
      "#070b1a22",
      "#070816ee",
      "#070913",
    );
    c.fillRect(0, h * 0.6, w, h * 0.4);
    c.fillStyle = "#090a18";
    c.fillRect(0, h * 0.72, w, h * 0.28);
    c.fillStyle = gradient(c, 0, 0, w, 0, "#195565", "#252236", "#623251");
    c.fillRect(0, h * 0.72, w, 4);
    for (let j = 0; j < 450; j++) {
      c.fillStyle = rand() < 0.5 ? "#56e0ff0e" : "#ff82d60e";
      c.fillRect(w * rand(), h * (0.72 + rand() * 0.28), rand() * 120, 1);
    }
    return canvas;
  }
  return { city, types, pack, gradient, glow, disc };
})();
