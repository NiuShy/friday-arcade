const night = (() => {
  const types = [
    ["薄荷湾", "MINT BAY", "#65f8e3", "#153d51", "#eafaf4"],
    ["赤日", "RED SUN", "#ff776b", "#531730", "#fff0d4"],
    ["月蚀", "ECLIPSE", "#cda0ff", "#30234b", "#302a46"],
    ["落金", "AFTERGLOW", "#ffce71", "#533525", "#fff0cd"],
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
    const [name, en, accent, bg] = types[i],
      canvas = document.createElement("canvas"),
      c = canvas.getContext("2d");
    canvas.width = 300;
    canvas.height = 462;
    const rand = rng(245 + i);
    c.translate(12, 14);
    c.fillStyle = "#080b19";
    c.fillRect(0, 0, 276, 438);
    c.fillStyle = gradient(c, 0, 0, 276, 0, accent, bg, "#12111f");
    c.fillRect(0, 0, 276, 435);
    c.fillStyle = gradient(c, 0, 0, 0, 435, bg, "#111126", bg);
    c.fillRect(4, 3, 263, 430);
    c.fillStyle = "#ffffff24";
    c.fillRect(6, 3, 3, 427);
    c.strokeStyle = accent;
    c.lineWidth = 1;
    c.strokeRect(16, 15, 237, 403);
    c.save();
    c.beginPath();
    c.rect(17, 24, 235, 390);
    c.clip();
    for (let j = 0; j < 70; j++)
      disc(c, rand() * 266, rand() * 260, rand() * 1.8, accent + "90");
    glow(c, 135, 164, 124, accent + "55");
    disc(c, 135, 167, 76, accent);
    if (i === 0 || i === 1)
      for (let y = 178; y < 246; y += 8)
        ((c.fillStyle = bg), c.fillRect(55, y, 160, 2 + (y - 178) / 16));
    if (i === 2) {
      disc(c, 121, 157, 72, "#16152b");
      c.beginPath();
      c.ellipse(134, 175, 134, 19, -0.36, 0, Math.PI * 2);
      c.lineWidth = 5;
      c.stroke();
    }
    if (i === 3)
      for (let j = 0; j < 24; j++) {
        c.save();
        c.translate(135, 167);
        c.rotate((j * Math.PI) / 12);
        c.fillStyle = accent;
        c.fillRect(-1, 83, 2, 22);
        c.restore();
      }
    for (let k = 0; k < 5; k++) {
      c.fillStyle = ["#30243f", bg, "#17172c", "#121224", "#0b0e1c"][k];
      c.beginPath();
      c.moveTo(0, 315);
      for (let x = 0; x <= 270; x += 3) {
        const y =
          213 +
          k * 19 +
          (i === 0
            ? Math.sin(x / 28 + k * 2) * 14
            : Math.abs(((x + k * 41) % 144) - 72) * 0.66 - 25 + rand() * 7);
        c.lineTo(x, y);
      }
      c.lineTo(270, 340);
      c.closePath();
      c.fill();
      c.strokeStyle = accent + "99";
      c.lineWidth = 1.8;
      c.stroke();
    }
    c.fillStyle = "#0b0e1c";
    c.fillRect(16, 300, 240, 120);
    c.restore();
    c.textAlign = "center";
    c.fillStyle = accent;
    c.font = "bold 18px monospace";
    c.fillText("N° 0" + (i + 1) + "  /  " + en, 135, 54);
    c.font = "900 46px system-ui";
    c.fillStyle = "#fff3e4";
    c.fillText(name, 135, 353);
    c.font = "bold 15px monospace";
    c.fillStyle = accent;
    c.fillText("C Y B E R   •   2 0 7 7", 135, 393);
    c.fillStyle = "#0009";
    c.fillRect(0, 76, 268, 5);
    c.fillStyle = "#fff5";
    c.fillRect(0, 81, 268, 1);
    c.fillStyle = gradient(c, 0, 0, 260, 35, "#ffffff2d", "#ffffff03", "#0001");
    c.fillRect(4, 3, 263, 430);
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
