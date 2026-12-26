// Cloud reports are scoped to the signed-in member. The demo store never holds them.
const pilot = document.documentElement.hasAttribute("data-pilot");
let pilotUser = "", pilotModel = "";
const localReports = new Map();
const companies = [
  {
    name: "星汀精密制造有限公司",
    short: "星汀精密",
    city: "苏州",
    industry: "通用设备制造业",
    tail: "0218",
    date: "2026-12-10",
    time: "今天 16:08",
  },
  {
    name: "澜川国际物流有限公司",
    short: "澜川物流",
    city: "宁波",
    industry: "多式联运和运输代理业",
    tail: "3751",
    date: "2026-12-18",
    time: "今天 10:24",
  },
  {
    name: "曜森新能源科技有限公司",
    short: "曜森新能源",
    city: "合肥",
    industry: "新能源技术服务业",
    tail: "1183",
    date: "2026-12-20",
    time: "昨天 17:36",
  },
];
const demoLink = "https://shuimui.szsmjr.com/#/query/result?sn=BOKI_demo";
const getStore = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem("boki.v2." + key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key, obj) => {
  try {
    localStorage.setItem("boki.v2." + key, JSON.stringify(obj));
  } catch {}
};
const seed = () =>
  companies.map((c, i) => ({
    id: String(i),
    co: i,
    mode: ["full", "water", "fail"][i],
    time: c.time,
  }));
let records = getStore("tasks", seed()).filter(
  (r) => !r.at || Date.now() - r.at < 86400000,
);
function pruneExpired() {
  let expired = false;
  for (const [id, r] of localReports) {
    if (Date.now() - r.at >= 86400000) {
      localReports.delete(id);
      expired = true;
    }
  }
  if (expired) {
    if (active?.real && !localReports.has(active.id)) {
      home();
      toast("报告已过期。");
    } else if (!active && screen !== "home") listRows();
    else if (!active && screen === "home" && $("#localRows"))
      $("#localRows").innerHTML = localRows();
  }

  const valid = records.filter((r) => !r.at || Date.now() - r.at < 86400000);
  if (valid.length !== records.length) {
    records = valid;
    save("tasks", records);
    if (active && !active.real && !records.includes(active)) {
      home();
      toast("这份本地记录已满 24 小时，请重新预调。");
    } else if (
      screen === "home" &&
      !dialog.open &&
      !$("#query")?.value &&
      !attach
    )
      home();
    else if (screen === "history" || (screen === "interviews" && !active))
      listRows();
  }
}
setInterval(pruneExpired, 60000);
if (getStore("tasks", []).length > records.length) save("tasks", records);
const sourceName = (r) =>
  ({
    full: "水母报告 + 企查查核查",
    water: "仅水母报告",
    dual: "水母报告 + 企查查 PDF",
    pdf: "仅企查查 PDF",
    merge: "企查查 PDF + 平台核查",
    platform: "仅企查查核查",
    fail: "水母读取中断",
  })[r.mode];
const amount = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
const roles = ["实控人", "财务负责人"];
function build(r) {
  const c = companies[r.co],
    water = ["full", "water", "dual"].includes(r.mode),
    pdf = ["merge", "pdf", "dual"].includes(r.mode),
    live = ["full", "merge", "platform"].includes(r.mode);
  const alt = r.co === 1,
    solar = r.co === 2;
  const values = alt
    ? [[24.6, 14.3, 9.2], 3860, 44.6, 5880, 2.18, 3.8, 12.3, 56]
    : solar
      ? [[36.5, 20.2, 15.6], 6210, 57.3, 7600, 1.48, 6.7, 19.6, 72]
      : [[31.4, 18.5, 12.7], 3250, 52.4, 4760, 3.2, 5.1, 14.8, 65];
  const [shares, assets, ratio, inv, refund, profit, purchase, stake] = values;
  const clients = shares.map((v, i) => [
    i + 1,
    "示例客户 " + String.fromCharCode(65 + i),
    amount(Math.round(inv * 100 * v)),
    v + "%",
  ]);
  const sum =
    water &&
    new Set(clients.map((row) => row[1].trim())).size === 3 &&
    new Set(clients.map((row) => row[0])).size === 3
      ? Number(
          (shares.reduce((s, v) => s + Math.round(v * 10), 0) / 10).toFixed(1),
        )
      : null;
  const debt = +((assets * ratio) / 100).toFixed(2),
    net = +(assets - debt).toFixed(2);
  const name = sourceName(r),
    gov = live ? "企查查核查" : pdf ? "企查查 PDF" : "水母报告",
    date = live ? "2026-12-23 16:00" : pdf ? "2026-11-20" : c.date;
  const ranges = [
    ...(water
      ? [
          "水母 · " +
            c.date +
            " · 基本、纳税、发票、供应商四栏。销售、采购各见 10 行，总量待核实。",
        ]
      : ["未包含水母，开票、纳税和年报指标缺失。"]),
    ...(pdf ? ["企查查 PDF · 2026-11-20 · 示例第 6、12 页。"] : []),
    ...(live
      ? ["企查查 · 2026-12-23 16:00 · 股东、登记与被执行人核查。"]
      : ["未核查最新工商变更与司法记录。"]),
  ];
  const conflict = alt && water;
  const issues = [
    ...(conflict
      ? [
          "2025 年报营业净利率在纳税信息中为 3.8%，同一报告的财务摘要为 4.2%。暂停使用该指标。",
        ]
      : []),
    ...(pdf && live
      ? [
          "旧 PDF 列有一条被执行记录，本次查询未见该条。两个时点分列，尚不能确认结案。",
        ]
      : []),
  ];
  const gaps = [
    ...(!water ? ["缺少水母报告，销售、采购与财税指标暂未核实。"] : []),
    "实际回款日期及逾期金额缺少银行流水和账龄表。",
    "尚未取得当前借款余额和未来三个月还款计划。",
    ...(water ? ["销售与采购表总行数未知，需确认统计范围。"] : []),
    ...(!live ? ["未覆盖最新司法记录与工商变更。"] : []),
    "持股比例不能单独证明实际控制关系。",
  ].slice(0, 5);
  const evidence = {};
  function ev(
    id,
    title,
    path,
    rows,
    note,
    formula = "",
    src = "水母报告",
    dt = c.date,
  ) {
    evidence[id] = { id, title, path, rows, note, formula, src, dt };
  }
  if (water) {
    ev(
      "C01",
      "前三大客户销售占比",
      "供应商信息 / 销售客户表 / 排名 1–3",
      clients,
      sum !== null
        ? "三行客户名称与排名互异。销售额占比只反映交易集中度，无法从中得知实际到账时间。"
        : "客户名称或排名重复，合计已停用。请核对结算主体。",
      sum !== null
        ? shares.map((v) => v + "%").join(" + ") + " = " + sum + "%"
        : "",
    );
    ev(
      "C02",
      "年末负债与权益",
      "纳税信息 / 去年年报 / 2025 年末",
      [
        ["资产金额", amount(assets * 10000) + " 元"],
        ["资产负债率", ratio.toFixed(2) + "%"],
      ],
      "按报表比例推算，负债合计包含经营性负债，无法据此推断当前借款余额。",
      amount(assets * 10000) +
        " 元 ÷ 10,000 × " +
        ratio.toFixed(2) +
        "% = " +
        amount(debt) +
        " 万元（负债）\n" +
        amount(assets) +
        " − " +
        amount(debt) +
        " = " +
        amount(net) +
        " 万元（权益）",
    );
    ev(
      "F04",
      "红冲金额占比",
      "发票信息 / 近 12 个月",
      [["红冲金额占比", refund.toFixed(2) + "%"]],
      "订单取消、退换货和开票更正都可能造成红冲，具体原因需核对原票。",
    );
    ev(
      "F05",
      "近 12 个月开票",
      "发票信息 / 开票金额",
      [
        ["开票金额", amount(inv * 10000) + " 元"],
        ["环比增长率", alt ? "5.32%" : solar ? "9.57%" : "7.91%"],
      ],
      "增长率为报告列示值。开票和回款的时间可能不同。",
    );
    ev(
      "F06",
      "第一大供应商采购占比",
      "供应商信息 / 采购供应商表 / 排名 1",
      [["示例供应商 A", purchase + "%"]],
      "采购统计期以报告原表为准，具体起止日未披露。",
    );
    ev(
      "F07",
      "营业净利率",
      "纳税信息 / 去年年报 / 2025 年度",
      [
        ["营业净利率", profit + "%"],
        ...(conflict ? [["财务摘要 / 同期", "4.2%"]] : []),
      ],
      conflict ? issues[0] : "上年利润率无法反映今年实际盈利能力。",
    );
    ev(
      "F08",
      "纳税信用",
      "纳税信息 / 纳税信用等级",
      [
        ["报告列示等级", "A"],
        ["近 12 月欠税记录次数", "0 次"],
      ],
      "仅限报告覆盖期间，不能据此排除其他合规事项。",
    );
  }
  ev(
    "G01",
    "股东持股结构",
    live
      ? "工商登记 / 股东信息"
      : pdf
        ? "第 6 页 / 股东信息"
        : "基本信息 / 股东表",
    [
      ["示例股东甲", stake + "%"],
      ["示例股东乙", 100 - stake + "%"],
    ],
    "股权变更明细未提供。请核实表决安排、一致行动与代持情况。",
    "",
    gov,
    date,
  );
  if (live || pdf)
    ev(
      "J01",
      "被执行记录",
      live ? "司法 / 被执行人核查" : "第 12 页 / 被执行人信息",
      [
        ...(live ? [["本次查询范围", "未查到记录"]] : []),
        ...(pdf ? [["2026-11-20 PDF 第 12 页", "列有 1 条记录"]] : []),
      ],
      live
        ? "本次模拟查询已覆盖该项全部分页，不能推及失信或其他司法事项。" +
            (pdf ? "旧记录是否结案尚待核实。" : "")
        : "旧报告未覆盖当前状态，无法确认案件进展。",
      "",
      gov,
      date,
    );
  const miss = "缺少水母报告，暂未核实";
  const findings = [
    [
      "经营趋势",
      "chart-line",
      water ? amount(inv) + " 万元" : "—",
      water
        ? "近 12 个月开票，环比增长 " + evidence.F05.rows[1][1]
        : "缺少开票数据",
      "F05",
    ],
    [
      "客户",
      "users-round",
      sum !== null ? sum + "%" : "—",
      sum !== null
        ? "前三大客户销售占比，回款节奏待核实"
        : water
          ? "同名或重复排名，停用合计"
          : "缺少销售客户表",
      "C01",
    ],
    [
      "供应商",
      "truck",
      water ? purchase + "%" : "—",
      water ? "第一大供应商采购占比" : "缺少采购明细",
      "F06",
    ],
    [
      "负债",
      "landmark",
      water ? ratio + "%" : "—",
      water ? "上年末资产负债率，推算负债 " + amount(debt) + " 万元" : miss,
      "C02",
    ],
    [
      "盈利",
      "trending-up",
      water && !conflict ? profit + "%" : "—",
      conflict
        ? "两处净利率冲突，暂停引用"
        : water
          ? "上年营业净利率，需核对近期利润"
          : miss,
      "F07",
    ],
    [
      "信用与合规",
      "shield-check",
      live ? "未查到" : pdf ? "1 条" : "A",
      live
        ? "仅限本次被执行人核查"
        : pdf
          ? "旧报告被执行记录，现状未知"
          : "纳税信用等级，未覆盖司法记录",
      live || pdf ? "J01" : "F08",
    ],
    [
      "税务与发票",
      "receipt-text",
      water ? refund.toFixed(2) + "%" : "—",
      water ? "近 12 个月红冲金额占比" : "缺少税票明细",
      "F04",
    ],
  ];
  const mats = [
    [0, "前三大客户合同结算条款", "销售统计期内有效", "核对约定账期"],
    [1, "前三大客户应收账龄表及最近一笔回款日期", "最近一期", "核对到账与逾期"],
    [1, "借款余额及逐笔还款计划", "面谈日及未来三个月", "核对偿付压力"],
    [1, "主要红冲订单的原发票与红字发票对应明细", "近 12 个月", "核实红冲原因"],
    [0, "在手订单及交付计划", "未来三个月", "核实持续经营情况"],
    [0, "主要供应商合同和付款条款", "采购统计期内有效", "核实预付与结算条件"],
    [1, "利润表与成本明细", "上年及本年最近一期", "核实利润变化"],
    [0, "股东协议及表决安排", "现行有效", "核实控制关系"],
    [1, "银行收款流水与开票对照表", "最近三个月", "核对开票与到账"],
    [0, "股权变更登记资料", "近一年", "核对股权变动"],
    [1, "执行案件进展材料", "截至面谈日", "核对案件状态"],
  ];
  const questions = [];
  function q(role, title, ask, ev, m, topic, fact) {
    questions.push({
      n: questions.length + 1,
      role,
      title,
      ask,
      ev,
      m,
      topic,
      fact,
    });
  }
  if (sum !== null)
    q(
      0,
      "客户回款",
      "这三家分别约定多久付款？最近一笔实际到账用了多久？如果有逾期，能否逐家说说金额和预计收款时间？",
      "C01",
      [1, 2],
      "经营与回款",
      "前三大客户合计占销售额的 " + sum + "%。",
    );
  if (water) {
    q(
      1,
      "到期安排",
      "目前还有多少有息借款？未来三个月分别在哪天需要偿还多少本金和利息？",
      "C02",
      [3],
      "负债与利润",
      "上年末推算负债合计 " + amount(debt) + " 万元，当前借款余额未知。",
    );
    q(
      1,
      "红冲原因",
      "主要涉及哪些订单？能否选几笔金额大的，说明红冲原因和对应发票？",
      "F04",
      [4],
      "税务与发票",
      "近 12 个月红冲金额占比为 " + refund.toFixed(2) + "%。",
    );
    q(
      0,
      "订单延续",
      "这部分增长主要来自哪些订单？接下来三个月，哪些已签约订单能按期交付？",
      "F05",
      [5],
      "经营与回款",
      "近 12 个月开票 " + amount(inv) + " 万元，报告列示环比增长。",
    );
    q(
      0,
      "采购结算",
      "向第一大供应商采购时，需要预付多少？付款通常比客户回款早几天？",
      "F06",
      [6],
      "经营与回款",
      "第一大供应商占采购额的 " + purchase + "%。",
    );
    q(
      1,
      "回款核对",
      "最近三个月，哪些已开票的款项还没到账？能否按客户和到期日核对？",
      "F05",
      [2, 9],
      "经营与回款",
      "近 12 个月开票金额不能直接视为到账金额。",
    );
    q(
      1,
      "利润变化",
      conflict
        ? "两处数字的计算口径有什么差异？可以按报表逐项核对吗？"
        : "今年的毛利和费用变化主要来自哪些项目？",
      "F07",
      [7],
      "负债与利润",
      conflict
        ? "同一年度净利率出现两个值，暂不采用。"
        : "上年营业净利率为 " + profit + "%。",
    );
    if (!pdf)
      q(
        1,
        "资金安排",
        "临近到期的借款，准备优先使用哪几笔回款来偿还？",
        "C02",
        [2, 3],
        "负债与利润",
        "近期偿债与回款的时间是否匹配尚不清楚。",
      );
  }
  q(
    0,
    "控制关系",
    "重大采购和对外担保由谁拍板？股东之间有没有特殊的表决安排？",
    "G01",
    [8],
    "股权与治理",
    "示例股东甲持股 " + stake + "%，实际控制安排待核实。",
  );
  q(
    0,
    "股权变化",
    "过去一年股东或出资安排有没有调整？如果有，原因是什么？",
    "G01",
    [10],
    "股权与治理",
    "现有材料未列出股权变动明细。",
  );
  if (pdf)
    q(
      1,
      "执行进展",
      "这条记录目前进展如何？能提供执行或结案材料吗？",
      "J01",
      [11],
      "股权与治理",
      "上月 PDF 列有一条执行记录，最新进展待确认。",
    );
  const materials = mats
    .map(([role, title, period, why], i) => ({
      role,
      title,
      period,
      why,
      id: i + 1,
      refs: questions.filter((q) => q.m.includes(i + 1)).map((q) => q.n),
    }))
    .filter((m) => m.refs.length);
  const headline =
    sum !== null
      ? "先问前三大客户的回款，再核对近期偿债安排。"
      : pdf
        ? "先核实执行进展，再确认控制关系。"
        : "先确认实际控制关系，再补齐经营资料。";
  const summary =
    sum !== null
      ? "前三大客户贡献 " +
        sum +
        "% 的销售额。实际到账时间尚不明确，建议对照未来三个月的还款计划核实资金缺口。"
      : water
        ? "客户销售明细存在重复疑点，需确认结算主体。"
        : "缺少开票、回款和财务报表数据，暂时无法判断经营趋势和短期偿债压力。";
  return {
    c,
    water,
    pdf,
    live,
    name,
    ranges,
    issues,
    gaps,
    findings,
    questions,
    materials,
    evidence,
    sum,
    shares,
    stake,
    summary,
    headline,
  };
}
