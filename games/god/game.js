(() => {
  const $ = (id) => document.getElementById(id),
    dialog = document.querySelector("dialog");
  const agents = [
    ["架构师", "稳健开发 +9%", 5, 9],
    ["闪电侠", "激进生成 +7%", 3, 7],
    ["测试官", "预警风险 +2%", 2, 2],
  ];
  const projects = [
    [
      "猫咖预约系统",
      "只接受有余位的预约",
      "book.ts",
      "seat > 0",
      "seat >= 1",
      "seat >= 0",
    ],
    [
      "奶茶外卖平台",
      "订单满 50 元免配送费",
      "order.ts",
      "total >= 50",
      "50 <= total",
      "total > 50",
    ],
    [
      "演唱会抢票",
      "每人最多购买两张",
      "ticket.ts",
      "count <= 2",
      "count < 3",
      "count < 2",
    ],
  ];
  // Each pair of alternatives preserves or breaks the stated requirement.
  const library = [
    ["仅管理员可删除", "auth.ts", "isAdmin === true", "isAdmin", "!isAdmin"],
    ["密码至少 8 个字符", "auth.ts", "len >= 8", "len > 7", "len > 8"],
    [
      "已登录且未封禁才能进入",
      "auth.ts",
      "loggedIn && !banned",
      "!banned && loggedIn",
      "loggedIn || !banned",
    ],
    ["验证码必须匹配", "auth.ts", "input === code", "code === input", "true"],
    [
      "禁止在日志中打印密钥",
      "auth.ts",
      'log("hidden")',
      'log("***")',
      "log(apiKey)",
    ],
    [
      "每 60 秒刷新一次",
      "app.ts",
      "refreshMs = 60000",
      "refreshMs = 60 * 1000",
      "refreshMs = 60",
    ],
    [
      "失败时必须提示错误",
      "app.ts",
      "onFail = showError",
      "onFail = () => showError()",
      "onFail = () => {}",
    ],
    [
      "库存不能减到负数",
      "app.ts",
      "max(0, stock - 1)",
      "max(stock - 1, 0)",
      "stock - 1",
    ],
    [
      "空列表显示 0 条",
      "app.ts",
      "count = list?.length ?? 0",
      "count = list?.length || 0",
      "count = list?.length || 1",
    ],
    [
      "不允许提交空名字",
      "app.ts",
      'name.trim() !== ""',
      "name.trim().length > 0",
      "name.length >= 0",
    ],
    [
      "测试必须验证返回码为 200",
      "test.ts",
      "assert(status === 200)",
      "assert(200 === status)",
      "assert(true)",
    ],
    [
      "上线前运行所有测试",
      "test.ts",
      "runAllTests()",
      "await runAllTests()",
      "skipAllTests()",
    ],
    [
      "失败时阻止发布",
      "test.ts",
      "deploy = !failed",
      "deploy = failed === false",
      "deploy = true",
    ],
    [
      "必须检查支付结果",
      "test.ts",
      "assert(paid === true)",
      "assert(true === paid)",
      "// TODO: check later",
    ],
    [
      "只接收正整数数量",
      "app.ts",
      "isInt(n) && n > 0",
      "n >= 1 && isInt(n)",
      "n >= 0",
    ],
    [
      "管理员或作者允许编辑",
      "auth.ts",
      "admin || author",
      "author || admin",
      "admin && author",
    ],
  ];
  let team = [0, 1],
    project,
    deck,
    phase = "ready",
    round = 0,
    tokens = 100,
    bugs = 0,
    progress = 0,
    job,
    unsafe,
    remaining,
    limit,
    prev,
    logs = [],
    stops = 0,
    perks = [],
    stages = [],
    paused = false;
  const has = (i) => team.includes(i);
  const challenges = [
    "遗留代码 · 无架构师进度减 5%",
    "需求暴增 · 闪电侠额外推进 6%",
    "测试宕机 · 预警失效，架构师降低 18% 风险",
  ];
  function stage() {
    return round % 5 >= 3 ? stages[Math.floor(round / 5)] : -1;
  }
  function build() {
    const conflict = has(0) && has(1);
    const cost =
      team.reduce((a, i) => a + agents[i][2], 0) -
      (perks.includes("cache") ? 1 : 0);
    const gain = Math.max(
      1,
      (stage() === 0 && !has(0) ? -5 : stage() === 1 && has(1) ? 6 : 0) +
        team.reduce((a, i) => a + agents[i][3], 0) +
        (perks.includes("boost") ? 3 : 0),
    );
    const risk = Math.max(
      5,
      (has(1) ? 39 : 22) +
        (conflict ? 16 : 0) -
        (stage() === 2 ? (has(0) ? 18 : 0) : has(2) ? 15 : 0) -
        (perks.includes("guard") ? 12 : 0),
    );
    return { cost, gain, risk };
  }
  function log(s) {
    logs.unshift(s);
    logs.length = Math.min(logs.length, 3);
    $("log").replaceChildren(
      ...logs.map((t) => {
        let d = document.createElement("div");
        d.textContent = "› " + t;
        return d;
      }),
    );
  }
  function button(label, fn, style = "") {
    const b = document.createElement("button");
    b.textContent = label;
    b.className = style;
    b.onclick = fn;
    return b;
  }
  function choose(i) {
    if (phase === "review") return;
    if (has(i)) {
      if (team.length > 1) team = team.filter((x) => x !== i);
    } else {
      if (team.length === 2) team.shift();
      team.push(i);
    }
    render();
  }
  agents.forEach(([name, skill, cost], i) => {
    let b = button("", () => choose(i), "agent");
    b.style.setProperty("--accent", studio.colors[i]);
    b.innerHTML =
      "<span>" +
      name +
      "<small>" +
      skill +
      "</small></span><b>" +
      cost +
      " K</b>";
    b.prepend(studio.faces[i]);
    $("agents").append(b);
  });
  function showDiff() {
    const [goal, file, old, good, bad] = job;
    $("files").replaceChildren(
      ...[project[2], "auth.ts", "app.ts", "test.ts"].map((name) => {
        let s = document.createElement("span");
        s.textContent = name;
        if (name === file) s.className = "active";
        return s;
      }),
    );
    $("request").textContent = "需求　" + goal;
    $("minus").textContent = "−  " + old;
    $("plus").textContent = "+  " + (unsafe ? bad : good);
  }
  function render() {
    const { gain, risk, cost } = build(),
      review = phase === "review",
      ready = phase === "ready";
    $("hour").textContent = (16 - round) / 2 + " h";
    $("tokens").textContent = tokens + " K";
    $("bugs").textContent = bugs + " / 4";
    $("progress").textContent = progress + "%";
    $("fill").style.width = progress + "%";
    $("pause").disabled = !review;
    $("count").textContent = review
      ? "执行中"
      : "点击换人 · " + team.length + "/2";
    Array.from($("agents").children).forEach((b, i) => {
      b.setAttribute("aria-pressed", has(i));
      b.disabled = review;
    });
    studio.show(team);
    const title =
      team.length === 1
        ? "单独开发"
        : has(2)
          ? "结对测试 · 预判本轮改动"
          : "双核并发 · 合并冲突风险上升";
    $("combo").textContent =
      (stage() >= 0 ? "⚔ " + challenges[stage()] : title) +
      "\n预计进度 +" +
      gain +
      "%　风险 " +
      risk +
      "%";
    $("summary").textContent =
      "第 " +
      Math.min(16, round + 1) +
      " / 16 轮　·　每轮 0.5 h　·　" +
      cost +
      " K";
    const c = $("controls");
    c.replaceChildren();
    if (review) {
      $("verdict").textContent =
        stage() === 2
          ? "测试宕机，请手动审查本次改动。"
          : has(2)
            ? unsafe
              ? "测试官：用例失败，建议叫停！"
              : "测试官：用例全部通过。"
            : "AI：已优化代码，建议直接合并。";
      $("verdict").classList.toggle("bad", stage() !== 2 && has(2) && unsafe);
      c.append(
        button("■ 叫停改动 [空格]", () => decide(false), "stop"),
        button("✓ 合并 [Enter]", () => decide(true), "go"),
      );
    } else {
      $("timer").style.width = "0";
      $("message").textContent = ready
        ? "组建 AI 小队，在 8 小时内交付项目。危险改动要及时叫停！"
        : "选择队员继续开发，或花半小时修复 2 个 Bug。";
      const run = button(
        ready ? "▶　开始项目" : "▶　生成代码 −" + cost + " K",
        generate,
        "go",
      );
      run.disabled = cost > tokens;
      c.append(run);
      if (!ready && bugs > 0) {
        const fix = button("修复 −2 K", repair);
        fix.disabled = tokens < 2;
        c.append(fix);
      }
      if (!ready) c.append(button("重开", restart));
      if (cost > tokens)
        $("message").textContent = "余额不足，取消一名队员或换用更便宜的组合。";
    }
  }
  function preview() {
    const candidates = projects.filter((p) => p !== project);
    project = candidates[Math.floor(Math.random() * candidates.length)];
    const pool = [0, 1, 2];
    stages = Array.from(
      { length: 3 },
      () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
    );
    deck = [project.slice(1), ...library];
    job = deck[0];
    unsafe = true;
    $("project").textContent = "项目 / " + project[0];
    showDiff();
    $("verdict").className = "";
    $("verdict").textContent = "示例：边界条件被改错了，这次应该叫停。";
    log("已加载 " + project[0] + " · 本地模拟，无真实消耗");
    log("选中 1–2 名 AI，点击开始后进入限时审查。");
    render();
  }
  function generate() {
    if (!["ready", "plan"].includes(phase) || paused) return;
    const { risk, cost } = build();
    if (tokens < cost) return;
    tokens -= cost;
    job = deck.splice(
      round ? Math.floor(Math.random() * deck.length) : 0,
      1,
    )[0];
    unsafe = Math.random() * 100 < risk;
    phase = "review";
    limit = remaining = round < 4 ? 12 : round < 10 ? 10 : 8;
    prev = performance.now();
    log(
      team.map((i) => agents[i][0]).join(" + ") +
        " 提交了 " +
        job[1] +
        "　−" +
        cost +
        " K",
    );
    showDiff();
    render();
    timer();
  }
  function decide(accept) {
    if (phase !== "review" || paused) return;
    let msg;
    if (accept && unsafe) {
      const added = has(0) && has(1) ? 2 : 1;
      bugs += added;
      msg = "错误合并！Bug +" + added + "，本轮没有进度。";
    } else if (accept) {
      const gain = build().gain;
      progress = Math.min(100, progress + gain);
      msg = "合并成功！交付进度 +" + gain + "%。";
    } else if (unsafe) {
      stops++;
      msg = "成功拦截危险改动，未引入 Bug。";
    } else msg = "误停了正确改动，本轮没有进度。";
    $("verdict").textContent = msg;
    $("verdict").classList.toggle("bad", accept === unsafe);
    if (unsafe) msg += " 正确写法：" + job[3];
    log(msg);
    next();
  }
  function repair() {
    if (phase !== "plan" || tokens < 2 || !bugs) return;
    tokens -= 2;
    bugs = Math.max(0, bugs - 2);
    log("修复完成，剩余 " + bugs + " 个 Bug。");
    next();
  }
  function next() {
    round++;
    phase = "plan";
    render();
    if (bugs >= 4) return finish("线上崩溃了");
    if (progress >= 100) return finish("上线成功！");
    if (round >= 16) return finish("工期已耗尽");
    if (tokens < (perks.includes("cache") ? 1 : 2))
      return finish("Token 已耗尽");
    if (round === 5 || round === 10) {
      const choices = [
        ["cache", "上下文缓存 · 每轮少用 1 K"],
        ["boost", "加速构建 · 每轮进度额外 +3%"],
        ["guard", "代码扫描 · 风险降低 12%"],
        ["grant", "追加预算 · 立即获得 15 K"],
      ].filter(([key]) => !perks.includes(key));
      popup(
        "解锁团队升级",
        "选一项，持续到本局结束。",
        choices.map(([key, label]) =>
          button(label, () => {
            if (key === "grant") tokens += 15;
            else perks.push(key);
            log(label);
            closePopup();
            render();
          }),
        ),
      );
    }
  }
  function finish(title) {
    phase = "end";
    popup(
      title,
      project[0] +
        "　·　交付 " +
        progress +
        "%\n用时 " +
        round / 2 +
        " h　·　余额 " +
        tokens +
        " K\n拦截 " +
        stops +
        " 次　·　遗留 " +
        bugs +
        " 个 Bug",
      [button("换个项目再来", reset, "go")],
    );
  }
  function reset() {
    closePopup();
    phase = "ready";
    team = [0, 1];
    tokens = 100;
    progress = bugs = round = stops = 0;
    logs = [];
    perks = [];
    preview();
  }
  function popup(title, body, buttons) {
    paused = true;
    $("topic").textContent = title;
    $("info").textContent = body;
    $("answers").replaceChildren(...buttons);
    dialog.showModal();
  }
  function closePopup() {
    dialog.close();
    paused = false;
    prev = performance.now();
  }
  function restart() {
    popup("重新开始？", "本局的进度会清零。", [
      button("继续当前项目", closePopup, "go"),
      button("重新开始", reset),
    ]);
  }
  function pause() {
    if (phase === "review" && !paused)
      popup("审查已暂停", "回来后继续倒计时。", [
        button("继续审查", closePopup, "go"),
      ]);
  }
  $("help").onclick = () =>
    popup(
      "如何成为 Vibe Coding 之神",
      "每轮消耗半小时和队员标注的 Token。点击切换队员，最多两名。\n\n对照需求审查绿色新代码。正确就合并，危险就叫停。超时自动合并，叫停也会消耗时间和 Token。\n\n双开发出错会增加 2 个 Bug，测试官可预警。4 个 Bug 会让系统崩溃。\n\n每 5 轮的最后两轮会遇到项目挑战，留意小队下方的提示。第 5、10 轮后可升级。16 轮内做到 100% 即可上线。",
      [button("明白了", closePopup, "go")],
    );
  $("pause").onclick = pause;
  window.addEventListener("blur", pause);
  dialog.oncancel = (e) => e.preventDefault();
  window.onkeydown = (e) => {
    if (paused || e.repeat) return;
    if (phase === "review") {
      if (e.code === "Space" || e.key === "Enter") {
        e.preventDefault();
        decide(e.key === "Enter");
      }
      if (e.key === "Escape") pause();
    }
  };
  function timer() {
    $("timer").style.width = (100 * remaining) / limit + "%";
    $("timer").style.background = remaining < 3 ? "var(--red)" : "var(--mint)";
    $("message").textContent =
      "检查绿色新代码，" + remaining.toFixed(1) + " 秒后自动合并";
  }
  function frame(now) {
    if (!paused && phase === "review") {
      remaining -= Math.max(0, now - prev) / 1000;
      if (remaining <= 0) decide(true);
      else timer();
    }
    prev = now;
    requestAnimationFrame(frame);
  }
  preview();
  if (self === top) requestAnimationFrame(frame);
})();
