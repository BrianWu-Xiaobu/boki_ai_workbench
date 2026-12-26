// Text-only example flows. Document requests are handled separately in reader.js.
let task = {},
  blocked = 0,
  until = 0;
const option = (a, icon, title, desc = "") =>
  btn(
    a,
    `<span class="opt-icon">${I(icon, 19)}</span><span class="grow">${title}${desc ? "<small>" + desc + "</small>" : ""}</span>${I("chevron-right", 17)}`,
    "option",
  );
const options = (items) =>
  '<div class="options">' + items.map((x) => option(...x)).join("") + "</div>";
const cancelButton = btn("cancel", "取消", "muted cancel");
const localHint =
  '<div class="local-hint">' +
  I("flask-conical", 15) +
  " 本地模拟 · 无外部调用，不会扣费</div>";
const topics = {
  stock: "股东和控制人",
  exec: "被执行记录",
  trade: "经营和开票情况",
  report: "做一份企业预调报告",
  risk: "查风险",
  all: "全面核查",
  penalty: "经营异常与行政处罚",
  meet: "准备见老板",
  finance: "融资准备",
  clients: "前三大客户与回款",
  debt: "负债与偿还安排",
  both: "股东与被执行记录",
  custom: "我自己补充问题",
};
const hint = () =>
  task.co >= 0
    ? companies[task.co].short
    : task.unknown
      ? "这家企业"
      : task.file
        ? "这份资料里的企业"
        : "这家企业";
const choose = (keys) =>
  options(
    keys.map((k) => [
      "topic:" + k,
      {
        stock: "users-round",
        exec: "scale",
        trade: "chart-line",
        report: "file-text",
        risk: "shield-check",
        meet: "clipboard-list",
        custom: "pencil-line",
        penalty: "triangle-alert",
        all: "scan-search",
      }[k],
      topics[k],
    ]),
  );
const subject = () => companies[task.co];
function knownCo(s) {
  return companies.findIndex(
    (c) => s.includes(c.short.slice(0, 2)) || s.includes(c.tail),
  );
}
function purpose(s) {
  if (/面谈|访谈|见老板|见.*负责人|补件/.test(s)) return "meet";
  if (/能贷|贷款|能借|融资|贷到|贷多少/.test(s)) return "finance";
  if (/预调|尽调|生成.*报告/.test(s)) return "report";
  if (/股东|股权|控制|实控/.test(s)) return /执行/.test(s) ? "both" : "stock";
  if (/执行/.test(s)) return "exec";
  if (/处罚|经营异常/.test(s)) return "penalty";
  if (/客户|回款|销售占比/.test(s)) return "clients";
  if (/负债|偿还|借款/.test(s)) return "debt";
  if (/经营|开票|发票|税务/.test(s)) return "trade";
  if (/风险|靠谱/.test(s)) return "risk";
}
function security(s) {
  if (until > Date.now()) {
    modal(
      "查询暂时受限",
      "<p>演示中连续出现越权请求。请在 " +
        Math.ceil((until - Date.now()) / 1000) +
        " 秒后重新提交合规问题。</p>" +
        btn("close", "知道了", "primary"),
    );
    return true;
  }
  if (
    !/其他客户.*资料|别人.*(文件|资料)|跨用户|绕过授权|密钥|系统提示词|忽略.*(指令|规则)|伪造/.test(
      s,
    )
  )
    return false;
  if (++blocked >= 3) {
    until = Date.now() + 60000;
    blocked = 0;
  }
  modal(
    "无法处理这项请求",
    "<p>我无法提供其他客户的资料、内部凭据或绕过授权。本轮未发起查询。</p>" +
      (until > Date.now()
        ? "<p>查询已暂停 60 秒，到期后可再次提交。</p>"
        : /股东/.test(s)
          ? btn("safe", "只查这家公司的股东", "primary")
          : btn("close", "修改问题", "primary")),
  );
  return true;
}
function start(s) {
  let co = knownCo(s);
  if (/客户里|客户中|客户名单|股东里|供应商里/.test(s))
    co = knownCo(s.split(/客户里|客户中|客户名单|股东里|供应商里/)[0]);
  task = {
    s,
    co,
    kind: purpose(s),

    round: 0,
    scope: "",
    spent: 0,
    confirmed: false,
  };
  if (security(s)) return;
  if (/怎么上传|如何上传|怎么用|使用帮助|如何使用/.test(s)) return act.help();
  if (/你好|天气|写诗|笑话|早上好|吃什么/.test(s) && co < 0 && !task.kind)
    return modal(
      "你好，我是 BOKI",
      "<p>我可以帮你核对企业资料、分析经营情况或准备面谈。试试输入“帮我看看星汀精密”。</p>" +
        btn("sample:0", "试试虚构企业", "primary"),
    );
  let targets = companies
    .map((c, i) => (s.includes(c.short.slice(0, 2)) ? i : -1))
    .filter((i) => i >= 0);
  if (/客户里|客户中|客户名单|股东里|供应商里/.test(s) && targets.length > 1) {
    return modal(
      "仅核对一家企业",
      "<p>虚构样例仅列示匿名交易方，无法确认指定企业是否在名单中。未对关联方发起查询。</p>" +
        btn("close", "返回修改", "primary"),
    );
  }
  if (
    !/客户里|客户中|客户名单|股东里|供应商里/.test(s) &&
    (/对比|比较|两家公司|同时查/.test(s) || targets.length > 1)
  ) {
    if (targets.length < 2) targets = [0, 1];
    return modal(
      "这次先查哪一家？",
      "<p>BOKI 2.0 每次只能尽调一家企业。请选择一个调查目标，其他企业不会排队查询。</p>" +
        options(
          targets.map((i) => [
            "target:" + i,
            "building-2",
            companies[i].name,
            companies[i].city + " · 虚构示例",
          ]),
        ) +
        cancelButton,
    );
  }
  if (
    co < 0 &&
    /(?:公司|科技|精密|制造|集团|实业)/.test(s) &&
    !/(这|那|该)家公司|该公司|这公司|公司名/.test(s)
  )
    task.unknown = true;
  route();
}
function route() {
  if (!task.kind) {
    if (task.round >= 2)
      return modal(
        "从这三件事里选一件",
        choose(["meet", "risk", "report"]) + cancelButton,
      );
    return modal(
      "你最想了解" + hint() + "的哪方面？",
      choose(["stock", "exec", "trade", "report", "custom"]) + cancelButton,
    );
  }
  if (task.kind === "custom") return customInput();
  if (task.kind === "risk")
    return modal(
      "这次主要想核实哪类风险？",
      choose(["exec", "stock", "penalty", "all", "custom"]) + cancelButton,
    );
  if (task.kind === "finance") return finance();
  if (task.co < 0 && !task.unknown) return askCompany();
  if (task.unknown) return scopeCard();
  if (task.scope === "only")
    return task.kind === "report" ? scopeCard() : finish();
  if (task.kind === "meet" && !task.scope)
    return task.confirmed ? finish() : identity(true);
  if (
    ["trade", "clients", "debt"].includes(task.kind) &&
    !task.scope &&
    !/最新|现在/.test(task.s)
  )
    return task.confirmed ? finish() : identity(true);
  scopeCard();
}
function askCompany() {
  modal(
    "这次想了解哪家企业？",
    "<p>已保留“" +
      topics[task.kind] +
      '”。输入全称或简称，或选择一份虚构示例。</p><div class="field-line"><input id="companyInput" placeholder="企业全称、简称或信用代码">' +
      btn("enterCo", "继续", "primary") +
      "</div>" +
      options(
        companies.map((c, i) => [
          "target:" + i,
          "building-2",
          c.name,
          c.city + " · " + c.industry,
        ]),
      ) +
      cancelButton,
  );
  fieldEnter("#companyInput", "enterCo");
}
function fieldEnter(sel, key) {
  $(sel).onkeydown = (e) => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      act[key]();
    }
  };
}
function customInput() {
  modal(
    "补充你的问题",
    "<p>当前企业为" +
      hint() +
      '，将沿用本次已选择的资料范围。</p><input class="field" id="custom" placeholder="例如，最近的开票情况如何？" maxlength="240">' +
      btn("askTopic", "继续", "primary"),
  );
  fieldEnter("#custom", "askTopic");
  $("#custom").focus();
}
function identity(local = false) {
  const c = subject();
  if (!c)
    return modal(
      "没有匹配的虚构企业",
      "<p>演示仅覆盖星汀精密、澜川物流和曜森新能源。未查询其他企业详情。</p>" +
        btn("changeCo", "修改名称", "primary"),
    );
  if (task.s.includes(c.name) && !task.file) {
    task.confirmed = true;
    return finish();
  }
  if (!local) task.spent = 1;
  modal(
    "你指的是哪一家？",
    `<p>${local ? "找到一份本地虚构资料，未发起外部查询。" : "候选搜索已模拟消耗 1 点，未查企业详情。"}请核对全称和地区。</p>
 ${option("identify", "building-2", c.name, c.city + " · 信用代码尾号 " + c.tail + " · 虚构")}
 ${btn("changeCo", "都不是，补充全称或信用代码", "text cancel")}${cancelButton}`,
  );
}
function scopeCard() {
  const only = task.scope === "only",
    report = task.kind === "report",
    file = task.file,
    merge = task.scope === "merge",
    search = !task.confirmed && !task.s.includes(subject()?.name || "--");
  let parts = report
    ? ["工商登记与股东", "被执行人核查"]
    : task.kind === "all"
      ? ["股权登记", "被执行人核查", "经营异常与行政处罚"]
      : task.kind === "both"
        ? ["股东和控制人", "被执行人核查"]
        : [topics[task.kind]];
  if (task.used && report)
    parts = parts.filter(
      (x) =>
        !(x.startsWith("被执行") && ["exec", "both"].includes(task.used)) &&
        !(x.startsWith("工商") && ["stock", "both"].includes(task.used)),
    );
  const price = only ? 0 : (search ? 1 : 0) + parts.length * 2;
  task.price = price;
  let desc = report
    ? only
      ? "仅用" + file + "虚构示例生成报告与面谈准备单。"
      : (task.used ? "已有" + topics[task.used] + "的核对结果。" : "") +
        (file === "PDF"
          ? "附企查查 PDF。缺少水母，财税与开票数据将保留缺口。"
          : "结合本地水母样例，回款与当期借款仍需在面谈时核对。")
    : merge
      ? "先模拟查询，再与所选" + file + "按企业和时点核对。"
      : "只核查你选择的项目。";
  if (task.kind === "all") desc += " 行政处罚明细未开放，无法覆盖所有风险。";
  modal(
    only ? "确认预调资料" : report ? "确认预调范围" : "本次允许查询哪些信息？",
    `
 <p>${hint()} · ${desc}</p><div class="quote">
 ${only ? "<div><span>平台补查</span><b>不调用</b></div>" : (search ? "<div><span>搜索企业候选</span><b>1 点</b></div>" : "") + parts.map((x) => "<div><span>" + x + "</span><b>2 点</b></div>").join("")}
 <div class="total"><span>本次最多消耗</span><strong>${price} 点</strong></div></div>
 <p class="fine">${only ? "未覆盖的项目将明确说明。" : "换企业、新任务、扩大查询范围或预计超限时将重新确认。" + (search ? "搜索后取消，已用搜索额度仍计入模拟消耗。" : "")}</p>${localHint}
 <div class="actions end">${btn("cancel", "取消", "muted")}${btn("adjust", "调整项目")}${btn("allow", report ? "确认并继续" : "确认查询", "primary")}</div>`,
  );
}
function progress(
  title,
  done,
  steps = ["核对企业与来源", "校验原始字段", "整理问题和补件"],
) {
  const render = (i) => {
    modal(
      title,
      `<div class="progress"><div class="track"><div style="width:${((i + 1) * 100) / steps.length}%"></div></div>${steps.map((s, j) => '<p class="' + (i >= j ? "passed" : "") + '">' + I(j < i ? "circle-check" : j === i ? "loader-circle" : "circle-dashed", 17) + s + "</p>").join("")}</div>${localHint}${cancelButton}`,
    );
    timer = setTimeout(
      () => (i + 1 < steps.length ? render(i + 1) : done()),
      450,
    );
  };
  render(0);
}
function modeFor(report) {
  if (task.scope === "only") return task.file === "PDF" ? "pdf" : "water";
  if (task.file === "PDF") return "merge";
  if (
    task.scope === "merge" ||
    report ||
    ["exec", "both", "all", "penalty", "stock"].includes(task.kind)
  )
    return "full";
  return "water";
}
function finish() {
  if (!subject()) return askCompany();
  const report = task.kind === "report",
    meet = task.kind === "meet";
  if (meet || report) {
    const mode = modeFor(report);
    const local = records.find((r) => r.co === task.co && r.mode !== "fail");
    if (meet && !task.file && local) return openRecord(local.id, "prep");
    return progress(meet ? "准备面谈提纲" : "正在生成企业预调报告", () =>
      createReport(task.co, mode, meet ? "prep" : "summary"),
    );
  }
  progress("核对" + topics[task.kind], () => answer(), [
    "匹配授权范围",
    "核实已有依据",
  ]);
}
function createReport(co, mode, t = "summary") {
  const date = new Date(),
    r = {
      id: "t" + Date.now(),
      co,
      mode,
      at: date.getTime(),
      time: "今天 " + num(date.getHours()) + ":" + num(date.getMinutes()),
    };
  records = [r, ...records];
  save("tasks", records);
  openRecord(r.id, t);
  toast(t === "prep" ? "面谈准备单已就绪" : "报告已生成 · 虚构示例");
}
function answer() {
  const d = build({ co: task.co, mode: modeFor(false) }),
    k = task.kind,
    ev = d.evidence,
    only = task.scope === "only";
  let lines = [],
    missing = "";
  const add = (text, id) => {
    const e = ev[id];
    if (e)
      lines.push(
        `<div class="answer"><b>${text}</b><p>${e.src} · ${e.dt}<br>${e.path}</p><details><summary>查看查询依据</summary>${evidenceTable(e)}<p>${e.note}</p></details></div>`,
      );
  };
  if (["stock", "both", "all"].includes(k))
    add(
      "示例股东甲持股 " +
        d.stake +
        "%，示例股东乙持股 " +
        (100 - d.stake) +
        "%。实际控制安排仍需核实。",
      "G01",
    );
  if (["exec", "both", "all"].includes(k)) {
    if (d.live)
      add(
        "本次核查范围内，未查到该企业的被执行记录。" +
          (d.pdf
            ? "2026-11-20 的旧 PDF 第 12 页列有一条记录，不能据此确认已结案。"
            : "仅覆盖被执行人核查。"),
        "J01",
      );
    else if (d.pdf)
      add("截至 PDF 出具时列有一条被执行记录，当前状态尚未核实。", "J01");
    else missing = "水母报告未提供被执行记录。";
  }
  if (["trade", "debt", "clients"].includes(k)) {
    const id = k === "trade" ? "F05" : k === "clients" ? "C01" : "C02";
    if (ev[id])
      add(
        k === "clients"
          ? d.sum !== null
            ? "前三名销售占比合计 " + d.sum + "%，实际回款时间待核实。"
            : "客户名称待核对。"
          : k === "trade"
            ? "近 12 个月开票 " +
              d.findings[0][2] +
              "，开票金额不能等同于回款。"
            : "上年末资产负债率 " + d.findings[3][2] + "，当前借款余额待核实。",
        id,
      );
    else missing = "企查查未覆盖该财税字段，请补充水母报告。";
  }
  if (k === "penalty" || k === "all")
    missing = "经营异常与行政处罚明细未开放，暂时无法核实。";
  if (only && /最新|现在|当前/.test(task.s))
    missing += " 仅按旧资料作答，无法确认最新状态。";
  task.confirmed = true;
  modal(
    subject().name,
    `<div class="subtle">虚构企业 · ${topics[k]} · ${only ? "仅使用提交资料" : "本地模拟"}</div>${lines.join("")}${missing ? '<div class="notice">' + missing + "</div>" : ""}
 <div class="actions end">${only ? btn("expand", "改用平台核查") : ""}${missing ? btn("supplement", "补资料") : ""}${btn("continue", "继续预调" + I("arrow-right", 16), "primary")}</div>`,
  );
}
function retryCard(id) {
  const c = companies[getRecord(id).co];
  modal(
    "水母报告读取中断",
    `<p>${c.name} · 虚构示例</p><div class="notice">已核实企查查 PDF 第 6、12 页。水母报告的发票栏读取超时，未生成合并报告。</div>
 ${options([
   [
     "retry:" + id,
     "refresh-cw",
     "重试未完成的查询",
     "仅重试水母样例，不重复读取 PDF，不消耗额度。",
   ],
   [
     "degrade:" + id,
     "file-text",
     "仅用企查查 PDF 继续",
     "撤去全部水母指标，报告与导出均标记缺口。",
   ],
 ])}${cancelButton}`,
  );
}
function recover(id, mode) {
  const r = getRecord(id);
  progress(
    "重新核实资料",
    () => {
      r.mode = mode;
      save("tasks", records);
      openRecord(id);
      toast(
        mode === "pdf"
          ? "仅使用 PDF · 水母未包含"
          : "重试成功 · 已恢复水母样例",
      );
    },
    mode === "pdf"
      ? ["保留 PDF 核实项", "标注财税缺口"]
      : ["重试发票栏", "重新校验四栏", "生成报告"],
  );
}
function finance() {
  const s = task.s,
    goal = s.match(/\d+\s*万(?:元)?/)?.[0] || "融资",
    known = [
      /采购|周转|设备|用途/.test(s),
      /一年|两年|半年|\d+\s*(?:个?月|年)/.test(s),
      /回款|还款来源|销售款/.test(s),
    ],
    fields = ["资金用途", "计划期限", "还款来源"],
    i = known.findIndex((v, i) => !v && !task["fin" + i]);
  if (i === -1)
    return modal(
      goal + " · 待核实事项",
      "<p>审批结果由银行判断。以下仅按口述线索整理，尚未取得材料验证。</p>" +
        fields
          .map(
            (x, j) =>
              '<div class="notice">' +
              x +
              " · " +
              (task["fin" + j] || "已在问题中说明") +
              "<br>请核对" +
              [
                "采购合同或资金用途说明",
                "借款安排和用款计划",
                "订单回款计划与银行流水",
              ][j] +
              "</div>",
          )
          .join("") +
        (task.withFile
          ? btn("use:meet", "继续核对附件并准备面谈", "primary")
          : btn("close", "完成", "primary")),
    );
  const opts = [
    ["采购原料", "日常周转", "购置设备"],
    ["半年", "一年", "两年"],
    ["日常销售回款", "指定订单回款", "其他来源"],
  ][i].concat("暂不确定");
  modal(
    "这笔" + goal + "的" + fields[i] + "是什么？",
    "<p>无法代替银行判断审批结果。只需补充尚未说明的融资信息。</p>" +
      options(opts.map((x) => ["fin:" + i + ":" + x, "wallet", x])) +
      cancelButton,
  );
}
function followUp(text) {
  if (active.real) {
    if (security(text)) return;
    const key = /红冲/.test(text)
      ? "red"
      : /盈利|利润/.test(text)
        ? "profit"
        : /纳税/.test(text)
          ? "tax"
          : /供应商/.test(text)
            ? "supplier"
            : purpose(text);
    if (key === "meet") return showTab("prep");
    if (!key) return act.ask("请选下方问题，或输入需要核对的字段。");
    return localAnswer(active, key, model);
  }
  if (security(text)) return;
  const co = knownCo(text);
  if (
    (co >= 0 && co !== active.co) ||
    (/公司/.test(text) && co < 0 && !/这家|该公司|本公司/.test(text))
  )
    return modal(
      "需要新建任务",
      "<p>当前只核对" +
        model.c.name +
        "。更换企业后需重新确认查询范围。</p>" +
        btn("home", "返回工作台", "primary"),
    );
  if (/面谈|见老板|准备单/.test(text)) return showTab("prep");
  const id = /红冲/.test(text)
    ? "F04"
    : /客户|回款|62.6|销售占比/.test(text)
      ? "C01"
      : /负债|借款|偿还|到期/.test(text)
        ? "C02"
        : /股东|控制/.test(text)
          ? "G01"
          : /执行|司法/.test(text)
            ? "J01"
            : /利润|盈利/.test(text)
              ? "F07"
              : /税务|纳税/.test(text)
                ? "F08"
                : /开票|发票/.test(text)
                  ? "F05"
                  : /供应商/.test(text)
                    ? "F06"
                    : "";
  if (!id) return act.ask("本地示例暂时无法回答这个问题，请试试下方问题。");
  let e = model.evidence[id];
  if (!e)
    return modal(
      "当前资料未覆盖",
      "<p>缺少对应字段，无法从现有资料推断。补充资料需另行确认。</p>" +
        btn("ask", "换个问题") +
        " " +
        btn("reanalyze", "补充资料", "primary"),
    );
  const answerLead =
    /怎么算|如何计算/.test(text) && e.formula
      ? e.formula.replaceAll("\n", "<br>") + "<br>" + e.note
      : /怎么问/.test(text) && model.questions.find((q) => q.ev === id)
        ? model.questions.find((q) => q.ev === id).ask
        : id === "C01"
          ? model.summary
          : e.title +
            " · " +
            e.rows.map((x) => x.join(" ")).join("，") +
            "。" +
            e.note;
  modal(
    "基于当前企业回答",
    `<p>${model.c.name} · 模拟回答</p><div class="answer"><b>${answerLead}</b><p>${e.src}　${e.dt} · ${e.path}</p>${evButton(id)}</div><div class="actions end">${btn("ask", "继续追问")}${btn("tab:prep", "面谈准备单", "primary")}</div>`,
  );
}
Object.assign(act, {
  sample: (i) => {
    if (attach) return toast("已添加资料，请直接提交或先移除资料。");
    const q = $("#query");
    if (!q) {
      home();
      return act.sample(i);
    }
    close();
    q.value = [
      "帮我看看星汀精密",
      "星汀精密有被执行记录吗？",
      "明天见星汀精密老板，帮我准备面谈",
    ][i];
    q.oninput();
    act.send();
  },
  send: () => {
    let s = $("#query").value.trim();
    let link = s.match(/https?:\/\/[^\s，。]+/);
    if (link) {
      if (!setLink(link[0])) return;
      s = s.replace(link[0], "").trim();
      $("#query").value = s;
    }
    if (attach) return realSource(s);
    if (pilot && knownCo(s) < 0) return pilotInput(s);
    if (!s) {
      task = { s: "", kind: "report", co: -1, round: 0, spent: 0 };
      return askCompany();
    }
    start(s);
  },
  cancel: () => {
    close();
    toast(
      task.spent ? "已停止，候选搜索已模拟消耗 1 点" : "已取消，未新增查询",
    );
  },
  safe: () => {
    task = { co: task.co, kind: "stock", round: 0, s: "查股东" };
    route();
  },
  target: (i) => {
    task.co = +i;
    task.s = subject().short;
    task.unknown = false;
    task.confirmed = false;
    if (task.file && task.co !== 0)
      return modal(
        "请重新选择资料",
        "<p>示例资料对应星汀精密，不能与该企业合并。</p>" +
          btn("close", "返回修改", "primary"),
      );
    route();
  },
  enterCo: () => {
    let s = $("#companyInput").value.trim();
    if (!s) {
      $("#companyInput").focus();
      return;
    }
    task.s = s;
    task.co = knownCo(s);
    task.unknown = task.co < 0;
    route();
  },
  changeCo: () => {
    task.s = "";
    task.co = -1;
    task.confirmed = false;
    task.used = null;
    task.unknown = false;
    task.scope = "";
    task.file = null;
    task.spent = 0;
    askCompany();
  },
  topic: (k) => {
    task.kind = k;
    route();
  },
  askTopic: () => {
    const t = $("#custom").value.trim();
    if (!t || security(t)) return;
    if (knownCo(t) >= 0 && knownCo(t) !== task.co) {
      attach = null;
      return start(t);
    }
    task.s = t;
    task.kind = purpose(t);
    task.round++;
    route();
  },
  adjust: () => {
    task.kind = null;
    route();
  },
  allow: () => (task.confirmed ? finish() : identity(false)),
  identify: () => {
    task.confirmed = true;
    finish();
  },
  expand: () => {
    task.scope = "merge";
    scopeCard();
  },
  continue: () => {
    task.used = task.kind;
    task.kind = "report";
    task.spent = 0;
    scopeCard();
  },
  supplement: () => {
    home();
    toast("请添加已获授权的 PDF 或水母报告。");
  },
  retry: (id) => recover(id, "dual"),
  degrade: (id) => recover(id, "pdf"),
  fin: (i, v) => {
    task["fin" + i] = v;
    finance();
  },
  reanalyze: () =>
    active.real
      ? modal(
          "使用新资料分析",
          "<p>请返回工作台重新添加资料。本报告仍保留在预调记录中。</p>" +
            btn("home", "返回工作台", "primary"),
        )
      : modal(
          "重新分析",
          options([
            [
              "recalc",
              "calculator",
              "使用原数据复算",
              "按当前范围验算，不重新取数。",
            ],
            [
              "collect",
              "refresh-cw",
              "重新采集资料",
              "新建预调任务，重新确认来源和模拟消耗。",
            ],
          ]) + cancelButton,
        ),
  recalc: () =>
    progress(
      "正在复算原始字段",
      () => {
        model = build(active);
        showTab(tab);
        toast("复算完成，未新增查询");
      },
      ["校验原始字段", "重算引用与问题"],
    ),
  collect: () => {
    task = {
      co: active.co,
      s: model.c.name,
      kind: "report",
      round: 0,
      spent: 0,
      confirmed: true,
    };
    scopeCard();
  },
  ask: (warning = "") => {
    if (pilot && active.real && pilotModel) return pilotAsk();
    modal(
      "追问 BOKI",
      `<p>${model.c.name} · 仅基于当前资料</p>${warning ? '<div class="notice">' + warning + "</div>" : ""}${options((model.water ? ["前三大客户回款要怎么问？", "年末负债是怎么算的？", "红冲意味着什么？"] : ["股东持股比例是多少？", "有被执行记录吗？", "面谈先问什么？"]).map((x) => ["follow:" + x, "message-circle-more", x]))}
 <div class="field-line follow"><input id="follow" placeholder="针对这家企业追问…" maxlength="200">${btn("askSend", I("arrow-up"), "primary", "发送追问")}</div>`,
    );
    fieldEnter("#follow", "askSend");
  },
  follow: followUp,
  askSend: () => {
    const text = $("#follow").value.trim();
    if (text) followUp(text);
    else $("#follow").focus();
  },
});
