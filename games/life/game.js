(() => {
  const $ = (id) => document.getElementById(id),
    modal = document.querySelector("dialog"),
    key = "friday.life.1",
    live = self === top;
  const jobs = [
      "送外卖",
      "自由接单",
      "独立开发",
      "开小店",
      "做自媒体",
      "重返职场",
    ],
    places = ["外卖站", "共享办公", "实验室", "咖啡店", "直播间", "科技园"];
  const news = [
    "AI 接管初级开发岗，失业互助群一夜满员。",
    "AI 建站普及，外包基础报价下跌 25%。",
    "短视频生成工具开放，自媒体流量竞争加剧。",
    "无人配送车试运营，骑手基础收入下降。",
    "AI 接管企业招聘，求职需要更强的技术和人脉。",
  ];
  const money = (n) =>
    (n < 0 ? "−" : "") + "¥" + Math.abs(n).toLocaleString("en-US");
  const weather = ["☀ 晴朗", "☁ 多云", "☂ 阵雨"];
  const shuffle = (items) => {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  };
  function fresh() {
    return {
      day: 1,
      cash: 68000,
      hp: 85,
      mood: 60,
      skill: 75,
      net: 30,
      job: 0,
      xp: Array(6).fill(0),
      fans: 0,
      order: shuffle(incidents.map((_, i) => i)),
      weather: 0,
      logs: ["HR 发来离职证明。背包里还有半盒没吃完的薄荷糖。"],
      stage: "intro",
      employed: false,
      fired: false,
      shifts: 0,
      gear: [],
      hard: false,
    };
  }
  let s = fresh(),
    saved = true;
  if (live)
    try {
      const old = JSON.parse(localStorage.getItem(key));
      if (old) s = old;
    } catch {
      saved = false;
    }
  function persist() {
    if (live && s.stage !== "intro")
      try {
        localStorage.setItem(key, JSON.stringify(s));
        saved = true;
      } catch {
        saved = false;
      }
    $("save").textContent = !saved
      ? "存档不可用"
      : s.stage === "intro"
        ? "本机自动存档"
        : "已存至本机";
  }
  function btn(text, fn, primary = false) {
    const b = document.createElement("button");
    b.textContent = text;
    b.onclick = fn;
    if (primary) b.className = "primary";
    return b;
  }
  function popup(tag, title, text, ...buttons) {
    $("tag").textContent = tag;
    $("title").textContent = title;
    $("body").textContent = text;
    $("options").replaceChildren(...buttons);
    if (!modal.open) modal.showModal();
  }
  modal.oncancel = (e) => e.preventDefault();
  const back = () => modal.close();
  function log(text) {
    s.logs.unshift("D" + s.day + "　" + text);
    s.logs.length = Math.min(s.logs.length, 3);
  }
  function effect([cash = 0, hp = 0, mood = 0, skill = 0, net = 0]) {
    s.cash += cash;
    for (const [k, v] of Object.entries({ hp, mood, skill, net }))
      s[k] = Math.max(0, Math.min(100, s[k] + v));
  }
  const cycle = () => Math.floor((s.day - 1) / 20);
  const passive = () =>
    Math.max(0, s.xp[2] - 4) * (owns(2) ? 26 : 18) +
    Math.floor(s.fans / 5000) * 6;
  const target = () => (cycle() === 4 ? 155 : 125) - (owns(5) ? 15 : 0);
  const pending = () => s.day % 30 === 0;
  const rent = () => (s.xp[3] > 0 ? 80 : 0);
  const equipment = [
    ["长续航电动车", 2800, "每次配送少消耗 2 健康"],
    ["AI 编程助手", 3200, "外包交付收入增加 ¥250"],
    ["云端集群", 5000, "每个付费版本的日收入提高 ¥8"],
    ["自动咖啡机", 3900, "每次营业少消耗 2 健康"],
    ["剪辑工作站", 2600, "每次发视频新增粉丝翻倍"],
    ["面试训练营", 1800, "录用门槛降低 15 点"],
  ];
  const owns = (i) => s.gear.includes(i);
  function buy(i) {
    const [name, cost, tip] = equipment[i];
    const confirm = btn(
      "购买 · " + money(cost),
      () => {
        s.cash -= cost;
        s.gear.push(i);
        back();
        log("购入" + name + "，" + tip);
        render();
      },
      true,
    );
    confirm.disabled = s.cash < cost;
    popup(
      "职业升级 · 不占行动次数",
      name,
      tip + "。本局永久生效。" + (confirm.disabled ? "余额不足。" : ""),
      confirm,
      btn("再考虑一下", back),
    );
  }
  function action(i) {
    const x = s.xp[i],
      level = Math.floor(x / 5),
      rain = s.weather === 2,
      ai = cycle(),
      skill = s.skill,
      net = s.net;
    switch (i) {
      case 0:
        return [
          "配送 3 单",
          (ai >= 3 ? 170 : 260) + level * 35 + (rain ? 130 : 0),
          (rain ? -7 : -4) + (owns(0) ? 2 : 0),
          1,
          "挑战路线额外赚 ¥180，或自动跑单。",
        ];
      case 1:
        return [
          "交付外包",
          Math.round((skill * 8 + net * 4 + level * 120) * (ai ? 0.75 : 1)) +
            (owns(1) ? 250 : 0),
          -2,
          -5,
          "通过代码验收再赚 ¥450，可直接交付。",
        ];
      case 2:
        return [
          "发布新版本",
          -450 + level * 90,
          -1,
          -3,
          "开发第 5 次起，每版增加 ¥" + (owns(2) ? 26 : 18) + " 日订阅收入。",
        ];
      case 3:
        return x === 0
          ? [
              "租下咖啡店",
              -12000,
              -3,
              8,
              "一次性投入，开业后日租 ¥80，每次营业有收入。",
            ]
          : [
              "开店营业",
              Math.round((640 + net * 6 + level * 180) * (rain ? 0.65 : 1)),
              owns(3) ? -2 : -4,
              2,
              "人脉带来回头客，雨天客流减少 35%。",
            ];
      case 4:
        return [
          "发布视频",
          Math.floor(s.fans / 65) + 80,
          -1,
          -3,
          "粉丝 " + s.fans + " · 每 5000 粉增加 ¥6 日收入。",
        ];
      case 5:
        return s.employed
          ? [
              "打卡上班",
              1250,
              -2,
              -4,
              "目前在职。每满 10 个工作日可能再次裁员。",
            ]
          : [
              "投简历面试",
              -60,
              -1,
              -2,
              "技术 + 人脉 ≥ " +
                target() +
                " 可入职，当前 " +
                (net + skill) +
                "。面试提升人脉。",
            ];
    }
  }
  function desc(a) {
    return a
      .slice(0, 5)
      .map((n, i) =>
        n
          ? ["", "健康", "心情", "技术", "人脉"][i] +
            (n > 0 ? "+" : "") +
            (i ? n : money(n))
          : "",
      )
      .filter(Boolean)
      .join("　");
  }
  function select(i) {
    if (s.stage === "intro") {
      start(i);
      return;
    }
    if (s.stage !== "play") return;
    s.job = i;
    render();
  }
  places.forEach((name, i) => {
    $("labels").append(btn(name, () => select(i)));
    $("jobs").append(btn(jobs[i], () => select(i)));
  });
  function render() {
    persist();
    const d = s.day,
      j = s.job;
    $("story").hidden = s.stage !== "intro";
    $("play").hidden = !$("story").hidden;
    $("date").innerHTML =
      "<b>Day " +
      String(d).padStart(3, "0") +
      "</b> / 100<br>" +
      (pending() ? "今天还贷" : 30 - (d % 30) + " 天后还贷") +
      " ¥8,500";
    $("stats").innerHTML = [
      ["可用存款", money(s.cash)],
      ["健康", s.hp],
      ["心情", s.mood],
      ["技术", s.skill],
      ["人脉", s.net],
      ["日被动收入", money(passive())],
    ]
      .map(
        ([k, v]) =>
          "<div>" +
          k +
          "<b>" +
          v +
          "</b>" +
          (typeof v === "number"
            ? '<meter max="100" value="' + v + '"></meter>'
            : "") +
          "</div>",
      )
      .join("");
    $("news").textContent = news[cycle()];
    $("weather").textContent =
      weather[s.weather] +
      " · " +
      (s.stage === "event" || s.stage === "end" ? "傍晚" : "上午");
    city(d, s.weather, j, s.stage === "event" || s.stage === "end");
    $("logs").replaceChildren(
      ...s.logs.map((l) => {
        let el = document.createElement("div");
        el.textContent = l;
        return el;
      }),
    );
    Array.from($("labels").children).forEach((b, i) =>
      b.classList.toggle("active", i === j),
    );
    Array.from($("jobs").children).forEach((b, i) => {
      b.classList.toggle("selected", i === j);
      b.textContent = jobs[i] + " " + s.xp[i];
    });
    const [name, cash, h, m, tip] = action(j);
    $("detail").textContent =
      places[j] +
      " · 已行动 " +
      s.xp[j] +
      " 次\n" +
      desc([cash, h, m]) +
      "\n" +
      tip;
    const work = btn(
      name + "　" + money(cash),
      () => {
        if (j < 2) challenge(j);
        else workDay(0);
      },
      true,
    );
    $("actions").replaceChildren(
      work,
      btn("学习 −¥180", () => spend("学习新工具", [-180, -1, -1, 4, 1])),
      btn("休息 +健康", () => spend("好好休息", [0, 16, 14])),
    );
    const gear = btn(
      (owns(j) ? "✓ 已购 " : "升级 · ") +
        equipment[j][0] +
        (owns(j) ? "" : " " + money(equipment[j][1])),
      () => buy(j),
    );
    gear.disabled = owns(j);
    $("actions").append(gear);
    if (s.stage === "end")
      $("actions").replaceChildren(btn("查看结局", ending, true));
    if (s.hard) $("save").textContent = "挑战 · " + $("save").textContent;
    if (s.stage === "end")
      for (const b of $("jobs").children) b.disabled = true;
    else for (const b of $("jobs").children) b.disabled = false;
  }
  function start(i = 0) {
    s.job = i;
    s.stage = "play";
    log("每天生活费 ¥100。先找份工作试试。");
    render();
  }
  $("start").onclick = () => start();
  $("hard").onclick = () => {
    s.hard = true;
    s.cash = 8000;
    start();
  };
  function workDay(bonus) {
    if (s.stage !== "play") return;
    const i = s.job,
      [name, cash, h, m] = action(i);
    let extra = "",
      gain = cash + bonus;
    s.xp[i]++;
    if (i === 4) {
      const n = Math.round(
        (owns(4) ? 2 : 1) *
          (300 + s.net * 10 + s.xp[i] * 75) *
          (cycle() >= 2 ? 0.65 : 1),
      );
      s.fans += n;
      extra = "，新增 " + n + " 粉丝";
    }
    if (i === 5) {
      if (!s.employed) {
        s.employed = s.skill + s.net >= target();
        extra = s.employed ? "，拿到录用通知！" : "，积累面试经验";
      } else if (++s.shifts % 10 === 0 && Math.random() < 0.4) {
        s.employed = false;
        s.fired = true;
        gain += 3000;
        extra = "，再次被优化，含赔偿 ¥3,000";
      }
    }
    spend(name + extra, [
      gain,
      h,
      m,
      i === 2 ? 1 : 0,
      i === 5 && cash < 0 ? 4 : i === 3 ? 1 : 0,
    ]);
  }
  function spend(text, values) {
    if (s.stage !== "play") return;
    back();
    effect(values);
    const bills = 100 + rent() + (pending() ? 8500 : 0),
      income = passive();
    s.cash += income - bills;
    log(text + " " + desc(values) + "。结算 " + money(income - bills) + "。");
    if (s.day % 2 === 0) {
      s.stage = "event";
      render();
      eventDialog();
    } else advance();
  }
  function eventDialog() {
    const event = incidents[s.order[s.day / 2 - 1]];
    const options = event.slice(1).reduce((a, v) => {
      if (typeof v === "string") a.push([v, []]);
      else a[a.length - 1][1].push(v);
      return a;
    }, []);
    popup(
      "第 " + s.day + " 天 · 晚间消息",
      "生活插曲",
      event[0],
      ...options.map(([name, vals]) =>
        btn(name + "\n" + desc(vals), () => {
          effect(vals);
          log(name + " " + desc(vals));
          advance();
        }),
      ),
    );
  }
  function advance() {
    back();
    if (s.cash < 0 || !s.hp || !s.mood || s.day === 100) {
      s.stage = "end";
      render();
      ending();
      return;
    }
    s.stage = "play";
    s.day++;
    s.weather = Math.floor(Math.random() * 3);
    if (s.day % 20 === 1) log(news[cycle()]);
    render();
  }
  function ending() {
    if (s.hp && s.mood && s.cash >= 0 && s.xp[2] >= 40 && !s.policy) {
      function choose(policy) {
        s.policy = policy;
        persist();
        ending();
      }
      return popup(
        "隐藏剧情 · 五年后",
        "熟悉的会议室",
        "你的产品做大了，研发部有了 30 个人。AI 建议只留下你和它。今天，坐在老板位置上的是你。",
        btn("让团队转岗，一起做新产品", () => choose("keep"), true),
        btn("执行裁员计划", () => choose("cut")),
      );
    }
    const main = s.xp.indexOf(Math.max(...s.xp));
    const paths = [
      [
        "骑手传说",
        "你熟悉每条小巷。你和骑手朋友做了一份真正留足休息时间的配送地图。",
      ],
      [
        "自由开发者",
        "客户开始介绍新客户。你把周三留给自己，再也没人问你是否在线。",
      ],
      ["一人公司", "订阅收入慢慢稳定。你把第一位用户的感谢信贴在显示器旁边。"],
      [
        "街角店长",
        "常客知道你的名字，也知道你为什么把特调咖啡叫作「重新启动」。",
      ],
      [
        "人生记录者",
        "你把求职、奔波与失败剪进第 100 天的视频。评论区里有人说，明天我也试试。",
      ],
      s.fired && !s.employed
        ? ["再次被优化", "新工牌又成了纪念品。这次你知道，还有其他路可走。"]
        : [
            "重返职场",
            s.employed
              ? "你重新坐进会议室。这次你在工位上放了一张准时下班的提醒。"
              : "你还在面试。下一次，你决定先问清楚团队的工作方式。",
          ],
    ];
    const [title, text] =
      s.policy === "cut"
        ? [
            "历史总是惊人地相似",
            "你打开聊天框，敲下了那句熟悉的开场白。「方便来趟会议室吗？」",
          ]
        : s.policy === "keep"
          ? ["另一种未来", "你把会议室改成实验室。第一项任务是让 AI 接手加班。"]
          : s.cash < 0 || !s.hp || !s.mood
            ? [
                "从头再来",
                (s.cash < 0 ? "存款" : !s.hp ? "健康" : "心情") +
                  "耗尽了。停下来，照顾好自己，再出发。",
              ]
            : passive() >= 384 + rent()
              ? ["财务自由", "每天醒来，订阅和内容收入已经能覆盖房贷与生活费。"]
              : Math.max(...s.xp) < 15 || (s.hp >= 85 && s.mood >= 90)
                ? ["平凡的幸福", "你找到了工作和生活的节奏。今天的晚霞很美。"]
                : paths[main];
    popup(
      (s.hard ? "挑战" : "人生") + "结局 · DAY " + s.day,
      title,
      text +
        "\n\n存款 " +
        money(s.cash) +
        "　粉丝 " +
        s.fans +
        "\n健康 " +
        s.hp +
        "　心情 " +
        s.mood +
        "　技术 " +
        s.skill +
        "\n" +
        jobs.map((j, i) => j + " " + s.xp[i] + " 次").join("　"),
      btn("重新开始", reset, true),
      btn("回看城市", back),
    );
  }
  function challenge(i) {
    const skip = btn("自动完成 · 领取基础收入", () => workDay(0));
    if (i === 0) {
      let pos = 4,
        n = 0;
      const paths = [
        [1, 0, 3],
        [5, 8, 7],
        [3, 6, 7],
        [7, 8, 5],
        [1, 2, 5],
        [5, 2, 1],
      ];
      const path = paths[Math.floor(Math.random() * paths.length)];
      popup(
        "外卖站 · 额外 ¥180",
        "三步送达",
        "从骑手出发，按 1 → 2 → 3 点击相邻地点。走错只能拿基础收入。",
        skip,
      );
      const grid = document.createElement("div");
      grid.className = "route";
      $("body").append(grid);
      function draw() {
        grid.replaceChildren(
          ...Array.from({ length: 9 }, (_, k) => {
            const b = btn(
              k === pos
                ? "🛵"
                : path.indexOf(k) >= n
                  ? String(path.indexOf(k) + 1)
                  : "·",
              () => {
                if (k !== path[n]) return workDay(0);
                pos = k;
                if (++n === 3) return workDay(180);
                draw();
              },
            );
            b.disabled =
              Math.abs((pos % 3) - (k % 3)) +
                Math.abs(Math.floor(pos / 3) - Math.floor(k / 3)) !==
              1;
            return b;
          }),
        );
      }
      draw();
    } else {
      const a = Math.floor(Math.random() * 8) + 2,
        b = Math.floor(Math.random() * 9) + 1;
      const [task, formula, result] = shuffle([
        ["求和", "a + b", a + b],
        ["乘积", "a × b", a * b],
        ["余数", "a % b", a % b],
        ["差值", "a − b", a - b],
      ])[0];
      popup(
        "客户验收 · 额外 ¥450",
        "预测输出 · " + task,
        "a = " +
          a +
          "，b = " +
          b +
          "\nreturn " +
          formula +
          "\n答对领取奖金，答错只有基础收入。",
        ...shuffle([result, result + 1, result - 2]).map((v) =>
          btn(String(v), () => workDay(v === result ? 450 : 0)),
        ),
        skip,
      );
    }
  }
  function reset() {
    back();
    s = fresh();
    try {
      localStorage.removeItem(key);
    } catch {}
    render();
  }
  $("reset").onclick = () =>
    popup(
      "存档管理",
      "重新开始？",
      "会清除本机当前的 100 天进度。",
      btn("保留进度", back, true),
      btn("清除进度并重开", reset),
    );
  $("guide").onclick = () =>
    popup(
      "SECOND LIFE",
      "生存手册",
      "每天选一项工作、学习或休息。工作可随时切换，数字代表累计次数。每两天会收到一条消息。\n\n每天生活费 ¥100，每 30 天还贷 ¥8,500。日结包括被动收入、生活费、店租和房贷。存款为负、健康或心情归零将提前结束。\n\n休息恢复 16 健康和 14 心情。学习增加 4 技术和 1 人脉。每 20 天行业变化一次。\n\n第 100 天按主业、被动收入、健康与心情判定结局。进度只保存在当前浏览器。",
      btn("知道了", back, true),
    );
  render();
  if (s.stage === "event") eventDialog();
  if (s.stage === "end") ending();
})();
