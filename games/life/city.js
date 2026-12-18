const city = (() => {
  const canvas = document.querySelector("canvas"),
    g = canvas.getContext("2d"),
    dark = "#293951",
    cream = "#fff1c5";
  let day = 1,
    weather = 0,
    job = 0,
    evening = false;
  function r(x, y, w, h, c = dark) {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function box(x, y, w, h, c, t = 1) {
    r(x, y, w, h);
    r(x + t, y + t, w - 2 * t, h - 2 * t, c);
  }
  function disk(x, y, d, c) {
    for (let i = -d; i <= d; i++) {
      const len = Math.floor(Math.sqrt(d * d - i * i));
      r(x - len, y + i, len * 2 + 1, 1, c);
    }
  }
  function tree(x, y, s) {
    r(x - 2, y - s, 5, s, "#694850");
    r(x, y - s, 2, s, "#b17a58");
    for (let [dx, dy, k] of [
      [0, 0, 10],
      [-6, 4, 7],
      [6, 4, 7],
      [0, -6, 8],
    ]) {
      disk(x + dx, y - s + dy, k, "#20615b");
      disk(x + dx - 1, y - s + dy - 2, k - 1, "#40905d");
      disk(x + dx - 2, y - s + dy - 4, k - 3, "#87be55");
    }
  }
  function person(x, y, c, step) {
    r(x + 2, y + 13, 3, 4 + step);
    r(x + 7, y + 13, 3, 4 - step);
    r(x + 1, y + 7, 10, 7);
    r(x + 2, y + 7, 8, 6, c);
    r(x + 2, y + 1, 8, 6, "#ffbd86");
    r(x + 1, y, 10, 3);
    r(x + 1, y + 2, 3, 4);
    r(x + 8, y + 3, 1, 2);
    r(x + 9, y + 8, 2, 4, "#ffbd86");
  }
  function building(i) {
    const x = 80 * i,
      y = [105, 67, 89, 99, 73, 53][i],
      col = ["#ff9557", "#7ab9bc", "#ecbb5d", "#eb7562", "#a09eda", "#5796b1"][
        i
      ];
    box(x + 4, y, 72, 151 - y, col, 2);
    r(x + 65, y + 2, 9, 147 - y, "#24335044");
    box(x + 2, y - 4, 76, 7, cream, 2);
    if (i === 5 || i === 1 || i === 4) {
      box(x + 15, y - 12, 28, 9, "#8691a3");
      r(x + 35, y - 24, 2, 13);
      r(x + 34, y - 25, 4, 3, "#e85549");
    }
    for (let yy = y + 7; yy < 113; yy += 16)
      for (let j = 0; j < 5; j++) {
        let xx = x + 10 + j * 13;
        box(xx, yy, 9, 12, evening || j === 2 ? "#ffde91" : "#518195");
        r(xx + 1, yy + 1, 6, 2, "#ffe8a677");
      }
    box(x + 7, 119, 66, 31, "#46708a", 2);
    for (let j = 0; j < 4; j++) {
      r(x + 10 + j * 16, 121, 2, 27);
      r(x + 13 + j * 16, 124, 5, 14, evening ? "#ffdf94" : "#93ced5");
    }
    box(x + 32, 123, 16, 28, evening ? "#ffcf79" : "#275067");
    r(x + 43, 136, 2, 2, cream);
    if (i % 3 === 0) {
      for (let j = 0; j < 10; j++) {
        let c = j % 2 ? cream : col;
        r(x + j * 8, 111, 8, 12, c);
        r(x + 1 + j * 8, 122, 6, 3, c);
      }
    } else {
      box(x + 1, 112, 78, 9, dark);
      r(x + 4, 114, 72, 3, col);
    }
    if (i === 2) {
      r(x + 27, 99, 28, 12);
      r(x + 32, 103, 5, 4, "#63ffb1");
      r(x + 45, 103, 5, 4, "#63ffb1");
    }
  }
  function car(x, y, c) {
    r(x, y + 5, 40, 10);
    r(x + 6, y, 24, 6);
    r(x + 7, y + 1, 10, 6, "#90c8d1");
    r(x + 19, y + 1, 10, 6, "#90c8d1");
    r(x + 1, y + 7, 38, 6, c);
    r(x + 35, y + 8, 4, 3, cream);
    for (let j of [8, 31]) {
      disk(x + j, y + 14, 4, dark);
      disk(x + j, y + 14, 2, "#93a7b3");
    }
  }
  function draw(t) {
    const sky = evening
      ? ["#493980", "#aa639e", "#ffac77"]
      : weather === 2
        ? ["#7896ac", "#99bccc", "#d4ddd9"]
        : ["#57b7e6", "#8ed7ee", "#ffedbb"];
    const grad = g.createLinearGradient(0, 0, 0, 104);
    sky.forEach((c, i) => grad.addColorStop(i / 2, c));
    r(0, 0, 480, 214, grad);
    disk(evening ? 302 : 350, evening ? 52 : 29, 17, "#ffe59b");
    disk(evening ? 302 : 350, evening ? 52 : 29, 14, "#fff4bd");
    for (let i = 0; i < 9; i++) {
      const x = ((i * 139 + t * 3) % 590) - 80,
        y = 10 + ((i * 31) % 46),
        c = evening ? "#ffc6b1" : "#fff8e3";
      r(x, y, 57, 4, c);
      r(x + 9, y - 4, 34, 5, c);
      r(x + 16, y - 8, 19, 4, c);
      r(x + 26, y - 11, 7, 4, c);
    }
    for (let i = 0; i < 480; i++) {
      let y = Math.round(63 + Math.sin(i * 0.04) * 10 + Math.cos(i * 0.1) * 4);
      r(i, y, 1, 60, "#77b1ba");
    }
    for (let i = 0; i < 26; i++) {
      let x = i * 19,
        y = 45 + ((i * 41) % 42);
      r(x, y, 17, 70, "#6497ad");
      r(x + 4, y - 5, 9, 5, "#6497ad");
      for (let j = 0; j < 18; j++)
        r(
          x + 2 + (j % 3) * 5,
          y + 3 + Math.floor(j / 3) * 6,
          3,
          4,
          evening ? "#ffce88" : "#a1d2cf",
        );
    }
    for (let i = 0; i < 6; i++) {
      let x = 126 + i * 10 + Math.sin(t) * 6;
      let y = 20 + Math.abs(i - 3) * 3;
      r(x, y, 2, 1);
      r(x + 2, y + 1, 2, 1);
      r(x + 4, y, 2, 1);
    }
    r(0, 134, 480, 80, "#dfb789");
    r(0, 156, 480, 8, "#f5d5a5");
    for (let i = 0; i < 6; i++) building(i);
    for (let i = 0; i < 7; i++) tree(i * 80, 154, 22 + (i % 2) * 6);
    for (let i = 0; i < 4; i++) {
      const x = 58 + 120 * i;
      r(x, 111, 2, 42);
      box(x - 3, 110, 9, 8, "#ffda7d");
      r(x - 4, 109, 11, 2);
    }
    r(0, 164, 480, 52, "#516178");
    r(0, 164, 480, 2);
    r(0, 166, 480, 3, "#9e9d9c");
    for (let i = 0; i < 25; i++) r(i * 20, 187, 11, 2, "#ffe7ac");
    for (let j = 0; j < 7; j++) r(225, 169 + j * 6, 28, 3, "#d7d6be");
    for (let i = 0; i < 4; i++)
      person(
        ((i * 123 + t * 9) % 510) - 15,
        139 + (i % 2) * 4,
        ["#f46960", "#8b70bb", "#ffb442", "#40889c"][i],
        Math.floor(t * 4) % 2,
      );
    car(((t * 47 + 70) % 560) - 50, 168, "#f4b93b");
    car(((t * 55 + 300) % 560) - 50, 168, "#ecf1d8");
    g.save();
    g.translate(480, 0);
    g.scale(-1, 1);
    car(((t * 66 + 80) % 560) - 50, 190, "#ef6c5d");
    g.restore();
    const x = job * 80 + 35;
    person(x, 143, "#37cdc2", 0);
    r(x - 1, 151, 5, 6, "#a74943");
    for (let k = 0; k < 5; k++)
      r(
        x + 1 + k,
        134 + k + Math.round(Math.sin(t * 4)),
        10 - k * 2,
        1,
        "#ffeb4a",
      );
    if (evening) r(0, 0, 480, 214, "#652b6f22");
    if (weather === 2) {
      r(0, 0, 480, 214, "#31436930");
      for (let i = 0; i < 105; i++)
        r(
          (i * 79 - ((t * 20) % 480) + 480) % 480,
          (i * i * 7 + t * 132) % 215,
          1,
          5,
          "#edfaff88",
        );
    }
  }
  let last = -100;
  function frame(ms) {
    if (ms - last > 85 && !document.hidden) {
      draw(ms / 1000);
      last = ms;
    }
    requestAnimationFrame(frame);
  }
  if (self === top) requestAnimationFrame(frame);
  return (d, w, j, e) => {
    day = d;
    weather = w;
    job = j;
    evening = e;
    draw(performance.now() / 1000);
  };
})();
