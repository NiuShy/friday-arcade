(() => {
  const el = (id) => document.getElementById(id);
  const questions = [
    ["price = 100", "pay = price * 0.8", "顾客最后付多少？", "80 元", "20 元"],
    ["stock = 2", "canBuy = stock > 2", "现在能下单吗？", "不能", "能"],
    [
      'users = ["小王", "老板"]',
      "first = users[0]",
      "排第一的是谁？",
      "小王",
      "老板",
    ],
    ["bugs = 9", "bugs += 3", "修完还有几个 Bug？", "12 个", "6 个"],
    ["vip = false", "free = vip || true", "普通用户免单吗？", "免单", "不免单"],
    [
      "count = 12",
      "pages = Math.ceil(count / 5)",
      "每页五条，需要几页？",
      "3 页",
      "2 页",
    ],
    ["hour = 18", "goHome = hour >= 18", "现在能下班吗？", "能", "还得加班"],
    ["tries = 3", "locked = tries < 3", "账户锁了吗？", "没锁", "锁了"],
    ['name = "AI"', "size = name.length", "名字有几个字符？", "2 个", "3 个"],
  ];
  let phase = "ready",
    ide = false,
    left = 45,
    progress = 0,
    hearts = 3,
    paused = false,
    muted = false,
    audio,
    delay,
    visits,
    question,
    correct,
    deck,
    message,
    previous = 0,
    frame = 0;
  function beep(hz, len = 0.12) {
    if (!audio || muted) return;
    const osc = audio.createOscillator(),
      gain = audio.createGain();
    osc.frequency.value = hz;
    osc.type = "triangle";
    gain.gain.value = 0.18;
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + len);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + len);
  }
  function next() {
    phase = "work";
    delay = 3.3 + Math.random() * 2;
    if (!deck.length) deck = questions.slice();
    question = deck.splice(Math.floor(Math.random() * deck.length), 1)[0];
  }
  function finish(win) {
    phase = "end";
    message = win
      ? "交付成功！老板说「明天再做一个」"
      : hearts
        ? "到点了，需求只做了 " + Math.floor(progress) + "%"
        : "信任耗尽！老板让你现场手写一遍";
    beep(win ? 990 : 95, 0.6);
  }
  function result(ok, reason) {
    if (ok) progress = Math.min(100, progress + 5);
    else hearts--;
    if (!hearts || progress >= 100) return finish(!!hearts);
    phase = "feedback";
    delay = 1.6;
    message = reason;
    beep(ok ? 880 : 135, 0.35);
  }
  function answer(n) {
    if (phase !== "quiz" || paused) return;
    const ok = n === correct;
    result(
      ok,
      ok
        ? "答对了！老板满意离开，进度 +5%"
        : "露馅了！正确答案是「" + question[3] + "」，信任 −1",
    );
    render();
  }
  function active() {
    return !["ready", "end"].includes(phase);
  }
  function toggle() {
    if (!active()) return;
    paused = !paused;
    previous = performance.now();
    render();
  }
  function action() {
    if (paused) return toggle();
    if (!active()) {
      if (!audio && window.AudioContext) audio = new AudioContext();
      audio?.resume();
      ide = false;
      left = 45;
      progress = 0;
      hearts = 3;
      visits = 0;
      deck = [];
      next();
      previous = performance.now();
    } else if (phase === "work" || phase === "warning") {
      ide = !ide;
    } else return;
    beep(ide ? 440 : 660);
    render();
  }
  function tick(dt) {
    if (phase === "work" || phase === "warning") {
      left = Math.max(0, left - dt);
      if (!ide) progress = Math.min(100, progress + dt * 4);
      if (progress >= 100 || !left) return finish(progress >= 100);
    }
    const before = delay;
    delay -= dt;
    if (phase === "warning" && Math.floor(before * 4) !== Math.floor(delay * 4))
      beep(220);
    if (delay > 0) return;
    if (phase === "work") {
      phase = "warning";
      delay = Math.max(0.82, 1.85 - visits * 0.19);
      visits++;
      beep(330);
    } else if (phase === "warning") {
      if (!ide) {
        ide = true;
        result(false, "被抓现行！「原来是 AI 在上班？」信任 −1");
      } else {
        phase = "quiz";
        delay = 6;
        correct = Math.floor(Math.random() * 2);
        Array.from(el("choices").children).forEach(
          (btn, i) =>
            (btn.textContent = i + 1 + "　" + question[i === correct ? 3 : 4]),
        );
        beep(530);
      }
    } else if (phase === "quiz")
      result(false, "回答超时！答案是「" + question[3] + "」，信任 −1");
    else next();
  }
  function set(id, value) {
    if (el(id).textContent !== value) el(id).textContent = value;
  }
  let lastScene;
  function render() {
    const warning = phase === "warning",
      quiz = phase === "quiz",
      feedback = phase === "feedback";
    document.body.classList.toggle("warn", warning && !paused);
    el("pause").disabled = !active();
    set("pause", paused ? "继续" : "暂停");
    set("life", "♥".repeat(hearts) + "♡".repeat(3 - hearts));
    set("time", Math.ceil(left) + "s");
    set("progress", Math.floor(progress) + "%");
    el("bar").style.width = progress + "%";
    set("door", warning ? "脚步声！" : quiz ? "老板突袭" : "老板办公室");
    el("screen").className = ide ? "code" : "";
    set(
      "screen",
      ide
        ? "// main.js\n" + question.slice(0, 2).join("\n") + "\n> ▋"
        : phase === "ready"
          ? "✦ VIBE CODING ✦"
          : "AI 写码中" + ".".repeat(frame + 1),
    );
    const scene = [ide, warning, quiz || feedback, frame].join();
    if (lastScene !== scene) {
      paintOffice(ide, warning, quiz || feedback, frame);
      lastScene = scene;
    }
    el("snippet").hidden = !quiz || paused;
    if (quiz) set("snippet", question.slice(0, 2).join("\n"));
    let status = ide
        ? "老板走了，切回 AI 继续赶工！"
        : "AI 正在写代码，每秒进度 +4%",
      button = ide ? "切回 AI" : "切到 IDE",
      hint = "按空格或点按钮切屏，IDE 模式下进度暂停";
    if (phase === "ready") {
      status = "下班前 45 秒，偷偷用 AI 把需求做完！";
      button = "▶　开始赶工";
      hint = "按空格或点按钮开始，老板到工位前切回代码";
    }
    if (warning) {
      status = ide ? "保持 IDE，准备回答问题！" : "哒、哒、哒……老板来了！";
      status += "　" + delay.toFixed(1) + "s";
    }
    if (quiz) {
      status = "老板问「" + question[2] + "」　" + Math.ceil(delay) + "s";
      hint = "看屏幕上的代码，按 1 / 2 或点选答案";
    }
    if (feedback) {
      status = message;
      hint = "检查结束后，记得切回 AI";
    }
    if (phase === "end") {
      status = message;
      button = "↻　再来一局";
      hint =
        "躲过 " +
        (visits - 3 + hearts - Number(warning)) +
        " 次检查　·　开发进度 " +
        Math.floor(progress) +
        "%";
    }
    if (paused) {
      status = "已暂停";
      button = "继续赶工";
      hint = "按空格或点击继续";
    }
    el("choices").hidden = !quiz || paused;
    el("action").hidden = (quiz || feedback) && !paused;
    set("status", status);
    set("action", button);
    set("hint", hint);
  }
  el("action").onclick = action;
  el("pause").onclick = toggle;
  el("sound").onclick = () => {
    muted = !muted;
    set("sound", muted ? "音效 关" : "音效 开");
    beep(600);
  };
  for (let i = 0; i < 2; i++) {
    const btn = document.createElement("button");
    btn.onclick = () => answer(i);
    el("choices").append(btn);
  }
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      if (!e.repeat) action();
    }
    if (e.repeat) return;
    if (e.key === "Escape") toggle();
    if (e.key === "1" || e.key === "2") answer(+e.key - 1);
  });
  window.addEventListener("blur", () => {
    if (!paused) toggle();
  });
  function loop(now) {
    if (!paused && active()) {
      const dt = Math.min(0.1, Math.max(0, (now - previous) / 1000));
      frame = Math.floor(now / 330) % 2;
      tick(dt);
      render();
    }
    previous = now;
    requestAnimationFrame(loop);
  }
  render();
  if (self === top) requestAnimationFrame(loop);
})();
