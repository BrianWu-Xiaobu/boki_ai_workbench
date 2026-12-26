const { fail } = require("./sources.cjs");
const num = (v) => {
  const s = String(v ?? "")
    .replace(/[,，\s]/g, "")
    .replace(/%$/, "");
  return /^[-+]?\d+(\.\d+)?$/.test(s) && Number.isFinite(+s) ? +s : null;
};
const fmt = (v) => v.toLocaleString("zh-CN", { maximumFractionDigits: 4 });
const total = (arr) => Math.round(arr.reduce((s, x) => s + x, 0) * 1e6) / 1e6;
const valid = (v) =>
  v != null && v !== "" && !/^(--|—|暂无|未提供|未知)/.test(v);
const std = (s) => s.replace(/（/g, "(").replace(/）/g, ")").replace(/\s/g, "");
function build({ tabs = [], pdf = null, sample = false, only = false }) {
  const findings = [],
    questions = [],
    gaps = [],
    conflicts = [],
    metrics = [],
    charts = [],
    advantages = [],
    attention = [];
  const facts = tabs.flatMap((t) =>
    t.fields.map(([key, val]) => ({
      key,
      val,
      tab: t.tab,
      ref: t.tab + " › " + key + " · " + val,
    })),
  );
  const get = (pattern) =>
    facts.find((f) => pattern.test(f.key) && valid(f.val));
  const value = (pattern) => get(pattern)?.val || "";
  const name = value(/^企业名称$/),
    code = value(/统一.*信用代码/)
      .replace(/\s/g, "")
      .toUpperCase(),
    date = value(/报告创建时间/);
  if (tabs.length && !name) fail("水母报告中没有可核实的企业全称。");
  if (
    new Set(
      facts
        .filter((f) => valid(f.val) && /^企业名称$/.test(f.key))
        .map((f) => std(f.val)),
    ).size > 1 ||
    new Set(
      facts
        .filter((f) => /统一.*信用代码/.test(f.key) && valid(f.val))
        .map((f) => std(f.val)),
    ).size > 1
  )
    fail("资料包含多个主体标识，请核对后再试。");
  let match = "";
  if (pdf && tabs.length) {
    if (/^[A-Z0-9]{18}$/.test(code) && pdf.code) {
      if (code !== pdf.code)
        fail(
          "两份报告的统一社会信用代码不同，已停止合并。请更换同一家企业的资料。",
        );
      match = "统一社会信用代码一致";
      if (name && pdf.name && std(name) !== std(pdf.name))
        conflicts.push(
          "两份资料名称不同。水母 › " +
            name +
            "，企查查第 " +
            pdf.namePage +
            " 页 › " +
            pdf.name +
            "。请核对更名时间。",
        );
    } else if (name && pdf.name && std(name) === std(pdf.name))
      match = "企业名称一致，代码未能双向核验";
    else
      fail(
        "无法核对两份报告的企业主体，请确认企业名称和信用代码。未进行合并。",
      );
  }
  for (const f of facts) {
    const other = facts.find(
      (g) => g.key === f.key && valid(f.val) && valid(g.val) && g.val !== f.val,
    );
    if (other && !conflicts.some((s) => s.includes(f.key))) {
      conflicts.push(
        f.ref + " 与 " + other.ref + "。同名字段存在差异，暂不参与计算。",
      );
    }
  }
  const original = facts.filter((f) =>
    conflicts.some((s) => s.includes("同名字段") && s.includes(f.key)),
  );
  for (const f of original) f.val = null;
  const add = (
    theme,
    title,
    basis,
    tone = "neutral",
    q = "",
    target = "财务负责人",
  ) => {
    findings.push({ theme, title, basis, tone });
    if (q) questions.push({ theme, target, q, basis });
    if (tone === "good") advantages.push(title);
    if (["warn", "bad"].includes(tone)) attention.push(title);
  };
  const metric = (label, v, unit, ref) => metrics.push({ label, v, unit, ref });
  const money = (f) => {
    if (f == null || num(f.val) == null) return null;
    if (/万元/.test(f.key)) return num(f.val);
    if (/[（(]元[)）]/.test(f.key)) return num(f.val) / 10000;
    return null;
  };
  const invoice = (n) => get(new RegExp("近" + n + "个?月开票金额"));
  const inv = invoice(12),
    annual = money(inv),
    growth = get(/近12个?月开票环比增长率/),
    rate = get(/负债率/);
  const gp = num(growth?.val),
    ratio = num(rate?.val);
  if (annual != null) {
    const basis =
      inv.ref +
      "。不含本月。月均开票＝" +
      fmt(annual) +
      " 万元 ÷ 12＝" +
      fmt(annual / 12) +
      " 万元。";
    metric("近 12 个月开票", fmt(annual), "万元", basis);
    add(
      "经营",
      "近 12 个月月均开票 " + fmt(annual / 12) + " 万元",
      basis,
      "neutral",
      "开票到实际收款通常间隔多久？哪些订单仍未回款？",
    );
  } else gaps.push("缺少可核实的近 12 个月开票金额，无法核算月均规模。");
  if (gp != null) {
    metric("开票环比", fmt(gp), "%", growth.ref);
    add(
      "经营",
      "近 12 个月开票" +
        (gp === 0
          ? "环比持平"
          : (gp > 0 ? "环比增长 " : "环比下降 ") + fmt(Math.abs(gp)) + "%"),
      growth.ref + "。采用来源标注的环比口径，不含本月。",
      gp > 0 ? "good" : gp < 0 ? "bad" : "neutral",
      "哪些客户或订单对开票变化影响最大？能否提供对应合同？",
      "实控人",
    );
  }
  const bars = [12, 3, 1]
    .map((n) => [n, invoice(n)])
    .filter(([, f]) => money(f) != null)
    .map(([n, f]) => ({
      label: "近 " + n + " 个月",
      v: money(f) / n,
      ref: f.ref + " → " + fmt(money(f)) + " 万元 ÷ " + n,
    }));
  if (bars.length) charts.push({ title: "月均开票", unit: "万元/月", bars });
  const cust = get(/近12个?月下游客户数量/);
  if (cust && num(cust.val) != null)
    add(
      "客户",
      "近 12 个月有 " + num(cust.val) + " 家下游客户",
      cust.ref,
      "neutral",
      "其中有多少家持续采购？主要客户的结算周期有何变化？",
      "实控人",
    );
  const list = tabs.find((t) => t.tab === "供应商信息")?.tables || [];
  for (const isClient of [true, false]) {
    const topic = isClient ? "客户" : "供应商",
      n = isClient ? 3 : 10;
    const table = list.find((t) =>
        t[0].some((s) => s.includes(topic + "名称")),
      ),
      rows = table?.slice(1) || [];
    const pct = table?.[0].findIndex((k) => k.includes("金额占比")),
      rank = table?.[0].findIndex((k) => k.includes("排名"));
    const top = rows.slice(0, n),
      values = top.map((r) => num(r[pct]));
    const nameIndex = table?.[0].findIndex((x) => x.includes(topic + "名称"));
    const names = top.map((r) => std(r[nameIndex] || ""));
    const allNames = rows.map((r) => std(r[nameIndex] || "")).filter(valid);
    if (new Set(allNames).size !== allNames.length) {
      gaps.push(topic + "明细存在同名记录，请核对结算主体。");
      continue;
    }
    if (
      names.some((x) => !valid(x)) ||
      top.length !== n ||
      values.some(
        (v, i) => v == null || v < 0 || v > 100 || num(top[i][rank]) !== i + 1,
      ) ||
      total(values) > 100
    ) {
      gaps.push(
        topic + "排名、行数或占比不完整，无法计算前 " + n + " 大占比。",
      );
      continue;
    }
    const sum = total(values),
      basis =
        "供应商信息 › 近一年" +
        topic +
        "表 › 金额占比，第 1–" +
        n +
        " 行。" +
        values.join("% + ") +
        "% ≈ " +
        fmt(sum) +
        "%（按展示精度求和）。";
    if (isClient) {
      metric("前三大客户占比", fmt(sum), "%", basis);
      charts.push({
        title: "前三大客户",
        unit: "%",
        bars: values.map((v, i) => ({
          label: "第 " + (i + 1) + " 名",
          v,
          ref: top[i][1] + " · 金额占比 " + v + "%",
        })),
      });
    }
    add(
      topic,
      "前 " +
        n +
        " 大" +
        topic +
        (isClient ? "销售" : "采购") +
        "占比 " +
        fmt(sum) +
        "%",
      basis,
      sum >= 50 ? "warn" : "neutral",
      isClient
        ? "第一大客户的合作期限、在手订单和应收账款分别是多少？"
        : "主要供应商的付款条件是什么？有哪些替代采购渠道？",
      "实控人",
    );
    if (isClient && values[0] > 0)
      add(
        "客户",
        "第一大客户销售占比 " + fmt(values[0]) + "%",
        "供应商信息 › 销售客户第 1 行 · " +
          top[0][1] +
          "，占比 " +
          values[0] +
          "%。",
        "neutral",
      );
  }
  if (ratio != null) {
    metric("资产负债率", fmt(ratio), "%", rate.ref);
    add(
      "财务",
      "年报资产负债率为 " +
        fmt(ratio) +
        "%" +
        (ratio > 100 || ratio < 0 ? "，需核对原表" : ""),
      rate.ref,
      ratio > 100 || ratio < 0 ? "warn" : "neutral",
      "请提供对应年报的资产负债表，核对资产、负债及所有者权益。",
    );
  }
  const asset = get(/资产金额|资产总额/),
    profit = get(/营业利润额/),
    A = money(asset);
  if (asset && A == null)
    gaps.push(
      "资产金额的单位或数值待确认，暂停计算负债总额、所有者权益和营收负债比。",
    );
  if (profit && money(profit) == null)
    gaps.push("营业利润额的金额单位或数值待确认，暂不计算负债与利润倍数。");
  if (
    A != null &&
    A > 0 &&
    ratio != null &&
    ratio >= 0 &&
    ratio <= 100 &&
    asset.key.includes("去年年报") &&
    rate.key.includes("去年年报")
  ) {
    const debt = (A * ratio) / 100,
      eq = A - debt,
      ref =
        asset.ref +
        "；" +
        rate.ref +
        "。负债总额＝" +
        fmt(A) +
        " × " +
        ratio +
        "%＝" +
        fmt(debt) +
        " 万元。所有者权益＝" +
        fmt(A) +
        " − " +
        fmt(debt) +
        "＝" +
        fmt(eq) +
        " 万元。";
    charts.push({
      title: "年报资产构成",
      unit: "万元",
      bars: [
        { label: "负债", v: debt, ref },
        { label: "权益", v: eq, ref },
      ],
    });
    add(
      "财务",
      "按年报比率推算负债约 " + fmt(debt) + " 万元",
      ref +
        (annual > 0
          ? " 按本产品口径，营收负债比＝年报时点负债 ÷ 近 12 个月开票额＝" +
            fmt(debt) +
            " ÷ " +
            fmt(annual) +
            " ≈ " +
            fmt((100 * debt) / annual) +
            "%。时点和期间不同。"
          : ""),
      "neutral",
      "当前有息负债有多少？未来三个月有哪些贷款到期？",
    );
  }
  const tax = get(/纳税信用等级/),
    late = get(/近12个?月滞纳金金额/),
    owed = get(/欠税记录次数/),
    red = get(/近12个?月红冲金额占比/);
  if (tax)
    add(
      "信用",
      "纳税信用等级为 " + tax.val,
      tax.ref,
      tax.val === "A" ? "good" : "neutral",
      "该等级对应哪个年度？近期是否有更新的评级记录？",
    );
  if (owed && num(owed.val) != null)
    add(
      "信用",
      "近 12 个月欠税记录 " + owed.val + " 次",
      owed.ref,
      num(owed.val) > 0 ? "warn" : "good",
      "请核对当前欠税余额，历史欠税如已结清，能否提供凭证？",
    );
  if (late && num(late.val) > 0)
    add(
      "税务",
      "近 12 个月有滞纳金记录",
      late.ref + "。汇总不含本月，明细须按相同期间核对。",
      "warn",
      "滞纳金对应的税种、发生日期和缴清日期分别是什么？",
    );
  if (red && num(red.val) != null)
    add(
      "税务",
      "近 12 个月红冲金额占比 " + red.val,
      red.ref,
      "neutral",
      "红冲主要涉及哪些订单？能否与原发票逐笔对应？",
    );
  const stake = get(/法人占股比例/);
  if (stake)
    add(
      "治理",
      "报告列示法人占股 " + stake.val,
      stake.ref + "。该字段无法单独确认实际控制人。",
      "neutral",
      "表决权与持股比例是否一致？是否存在代持或一致行动安排？",
      "实控人",
    );
  if (pdf) {
    if (!tabs.length)
      add(
        "治理",
        "已定位企查查报告主体",
        pdf.name
          ? "企查查第 " + pdf.namePage + " 页 · " + pdf.name
          : "企查查第 " + pdf.codePage + " 页 · " + pdf.code,
        "neutral",
        "企业名称或实际控制人近期是否发生变更？",
        "实控人",
      );
    for (const topic of [...new Set(pdf.extracts.map((e) => e.topic))]) {
      const e = pdf.extracts.find((x) => x.topic === topic);
      const basis = "企查查第 " + e.page + " 页 · " + e.text;
      if (findings.length < 14)
        add(
          topic === "股权与治理" ? "治理" : "信用",
          topic + "栏目已定位，具体记录待人工确认",
          basis,
          "neutral",
        );
      questions.push({
        target: "实控人",
        theme: topic,
        q: "请核实“" + topic + "”栏目是否有需要更新或补充说明的记录。",
        basis,
      });
    }
  } else gaps.push("未提供企查查 PDF，司法、执行与股权变更情况待核实。");
  gaps.push(
    "缺少最新贷款余额与还款计划。",
    "实际回款、应收账龄及还款来源尚未核实。",
  );
  if (!asset && tabs.length)
    gaps.push("未找到资产金额，无法计算负债总额与权益。");
  if (ratio != null && (ratio > 100 || ratio < 0) && A != null)
    gaps.push("负债率超出常规资产构成图的显示区间，先核对原文。");
  const placeholders = facts
    .filter((f) => /^--|^—/.test(f.val || ""))
    .map((f) => f.tab + " · " + f.key);
  for (const t of tabs)
    for (const matrix of t.tables) {
      matrix.slice(1).forEach((r, i) =>
        r.forEach((v, j) => {
          if (/^--|^—/.test(v))
            placeholders.push(
              t.tab +
                " · " +
                (matrix[0][j] || "未命名列") +
                " · " +
                (r[0] || "数据行 " + (i + 1)),
            );
        }),
      );
    }
  const count = tabs.reduce(
    (s, t) =>
      s +
      t.fields.length +
      t.tables.reduce(
        (a, m) => a + m.slice(1).reduce((z, row) => z + row.length, 0),
        0,
      ),
    0,
  );
  const summary = [
    annual != null ? "近 12 个月开票 " + fmt(annual) + " 万元" : "",
    gp != null
      ? "环比" +
        (gp > 0 ? "增长 " : gp < 0 ? "下降 " : "持平") +
        (gp ? fmt(Math.abs(gp)) + "%" : "")
      : "",
    findings.find((f) => f.title.includes("大客户销售占比"))?.title,
  ]
    .filter(Boolean)
    .join("，");
  return {
    name: name || pdf?.name || pdf?.code || "企业预调",
    date,
    match,
    summary: summary
      ? summary + "。"
      : "已定位企业主体，可用经营数据不足，需结合原始资料核实。",
    tabs,
    pdf,
    sample,
    only,
    metrics,
    charts,
    findings,
    questions: questions.slice(0, 10),
    gaps: gaps.slice(0, 5),
    conflicts,
    advantages,
    attention,
    placeholders,
    count,
    created: new Date().toLocaleString("zh-CN", { hour12: false }),
  };
}
module.exports = { build };
