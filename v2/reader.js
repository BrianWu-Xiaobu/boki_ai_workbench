// Real documents never enter the company simulation, even on parse failure.
let reading = null,
  pendingKind = "report";
function syncAttachments() {
  const q = $("#query");
  if (!q) return;
  if (!attach?.file && !attach?.link) attach = null;
  const item = (k, label) =>
    `<div class="attached">${I(k === "file" ? "file-text" : "link-2", 16)}<span>${escapeHTML(label)}</span>${btn("drop:" + k, I("x", 15), "icon", k === "file" ? "移除 PDF" : "移除水母链接")}</div>`;
  $("#attachment").innerHTML =
    (attach?.file ? item("file", attach.file.name) : "") +
    (attach?.link ? item("link", "水母报告 · 已添加") : "");
  $(".samples").hidden = !!attach;
  q.oninput();
}
function addInput(k, v) {
  close();
  attach = { ...attach, [k]: v };
  syncAttachments();
  $("#query").focus();
}
function setLink(v) {
  if (
    !/^https:\/\/shuimui\.szsmjr\.com\/(?:index\.html)?#\/query\/result\?sn=[A-Za-z0-9_-]{5,160}$/.test(
      v,
    )
  ) {
    if (!dialog.open || !$("#linkInput")) act.link();
    $("#linkError").textContent = "请粘贴完整的水母分享链接，需含报告编号 sn。";
    return false;
  }
  addInput("link", v);
  return true;
}
async function takeFile(file) {
  if (!file) return;
  function warn(msg) {
    modal(
      "无法添加文件",
      "<p>" + msg + "</p>" + btn("pick", "重新选择 PDF", "primary"),
    );
  }
  if (!/\.pdf$/i.test(file.name) || !file.size || file.size > 20971520)
    return warn("请提交 20 MB 以内的企查查文字版 PDF。");
  try {
    if (!(await file.slice(0, 5).text()).startsWith("%PDF-"))
      return warn("文件头无法识别，请检查 PDF 是否损坏。");
  } catch {
    return warn("本机无法读取文件，请重新选择。");
  }
  if ($("#query")) addInput("file", file);
}
$("#pdf").onchange = (e) => {
  takeFile(e.target.files[0]);
  e.target.value = "";
};
function realSource(s) {
  if (security(s)) return;
  if (purpose(s) === "finance") {
    task = { s, withFile: true };
    return finance();
  }
  if (location.protocol === "file:")
    return modal(
      "请打开本地工作台",
      '<p>真实资料读取需要本机服务。请双击项目里的「启动 BOKI.command」，然后在本地工作台添加资料。</p><a href="http://127.0.0.1:4173/">打开本地工作台</a>',
    );
  if (!s && !(attach.file && attach.link))
    return modal(
      "你想查这家公司的信息吗？",
      "<p>已添加" +
        (attach.file ? "企查查 PDF" : "水母报告链接") +
        "。可单独分析，也可以先补齐另一份资料。</p>" +
        options([
          [
            "localScope",
            "file-text",
            "只用我提交的资料",
            "读取所选资料，不补查平台。",
          ],
          [
            attach.file ? "link" : "file",
            "plus",
            attach.file ? "再添加水母报告链接" : "再添加企查查 PDF",
            "核对两份资料的企业主体后合并。",
          ],
        ]) +
        '<p class="fine">当前未接入付费平台补查。</p>' +
        btn("close", "暂不查询", "muted cancel"),
    );
  authorizeLocal(
    /尽调|预调|生成.*报告/.test(s)
      ? "report"
      : purpose(s) || (pilot && pilotModel && s ? "custom" : "report"),
  );
}
function authorizeLocal(kind) {
  pendingKind = kind;
  const { file, link } = attach;
  const title =
    kind === "meet"
      ? "准备面谈"
      : kind === "report"
        ? "生成企业预调报告"
        : "核对提交的问题";
  modal(
    "确认资料与授权",
    `<div class="quote">${file ? `<div><span>企查查 PDF</span><b>${escapeHTML(file.name)}</b></div>` : ""}${link ? "<div><span>水母报告</span><b>已添加分享链接</b></div>" : ""}</div>
 <p>${file ? (pilot ? "PDF 在服务器解析。" : "PDF 仅在本机逐页解析。") : ""}${link ? (pilot ? "服务器" : "本机 Chrome") + "将访问你指定的水母分享页，读取四个栏目。" : ""}${file && link ? "信用代码不一致或主体无法核实时，将停止合并。" : ""}</p>
 <p class="fine">${pilot ? "原文件和链接仅用于排队与解析，处理结束后清除。提取内容和报告最多保留 24 小时。AI 分析需另行授权。" : "不调用付费查询或外部模型。结果仅保留在当前页面内存中，刷新会清除。"}</p>
 <label class="consent"><input type="checkbox" id="authorized"> 我已获得企业授权，可使用上述资料</label>
 ${btn("readDocs", title, "primary full")}${btn("close", "返回修改", "muted cancel")}`,
    "real-authorization",
  );
  const box = $("#authorized"),
    run = dialog.querySelector("[data-a=readDocs]");
  run.disabled = true;
  box.onchange = () => (run.disabled = !box.checked);
}
function cancelReading() {
  if (reading) {
    reading.abort();
    reading = null;
  }
}
async function readDocs(onlyPDF = false) {
  if (!attach || reading) return;
  if (pilot) return pilotRead(onlyPDF, pendingKind);
  const ctl = (reading = new AbortController()),
    form = new FormData();
  form.set("auth", "yes");
  if (attach.file) form.set("file", attach.file);
  if (attach.link && !onlyPDF) form.set("link", attach.link);
  modal(
    "正在读取提交资料",
    '<div class="progress"><div class="track"><div id="percent" style="width:4%"></div></div><p class="passed" id="readStep" role="status">校验资料格式</p></div>' +
      btn("close", "停止读取", "muted cancel"),
  );
  try {
    const res = await fetch("/api/read", {
      method: "POST",
      headers: { "X-Boki": "local" },
      body: form,
      signal: ctl.signal,
    });
    if (!res.ok) {
      const msg = await res.json();
      throw { error: msg.error };
    }
    let buf = "",
      data;
    const stream = res.body.pipeThrough(new TextDecoderStream()).getReader();
    while (true) {
      const { value, done } = await stream.read();
      if (done) break;
      buf += value;
      let lines = buf.split("\n");
      buf = lines.pop();
      for (const line of lines) {
        if (!line || ctl.signal.aborted) continue;
        const part = JSON.parse(line);
        if (part.error) throw part;
        if (part.data) data = part.data;
        if (part.message) {
          $("#readStep").textContent = part.message;
          $("#percent").style.width = part.percent + "%";
        }
      }
    }
    if (ctl.signal.aborted) return;
    if (!data?.name || data.sample) throw { error: "未取得可核对的企业资料。" };
    reading = null;
    const rec = {
      real: true,
      data,
      id: "local-" + crypto.randomUUID(),
      at: Date.now(),
      time: new Date().toLocaleTimeString("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      mode: data.pdf ? (data.tabs.length ? "dual" : "pdf") : "water",
    };
    const modelCheck = prepareLocal(data);
    localReports.set(rec.id, rec);
    if (pendingKind === "report" || pendingKind === "meet") {
      attach = null;
      openRecord(rec.id, pendingKind === "meet" ? "prep" : "summary");
      return;
    }
    localAnswer(rec, pendingKind, modelCheck);
  } catch (e) {
    if (ctl.signal.aborted) return;
    reading = null;
    modal(
      "未能完成读取",
      "<p>" +
        escapeHTML(
          e.error || "未能连接本地解析服务。请检查服务是否运行后再试。",
        ) +
        '</p><div class="notice">原资料仍保留在输入区，未生成替代报告。</div>' +
        btn("readDocs", "重试", "primary full") +
        (e.fallback
          ? btn("pdfOnly", "仅用已提交的 PDF 继续", "btn full")
          : "") +
        btn("close", "返回修改", "muted cancel"),
    );
  } finally {
    if (reading === ctl) reading = null;
  }
}
function prepareLocal(d) {
  const water = d.tabs.length > 0,
    pdf = !!d.pdf,
    dt = d.date || "报告日期未识别",
    pdt = d.pdf?.date || "PDF 日期未识别";
  const name = [pdf && "企查查 PDF", water && "水母报告"]
    .filter(Boolean)
    .join(" + ");
  const fields = d.tabs.flatMap((t) =>
    t.fields.map(([key, v]) => ({ tab: t.tab, key, v })),
  );
  const field = (re) =>
    fields.find(
      (f) =>
        re.test(f.key) &&
        !d.conflicts.some((x) => x.includes(f.key)) &&
        !/^(--|—|未知|暂无|未提供)$/.test(f.v),
    );
  const display = (f) => [f.key, f.v];
  const table = (tab, re) =>
    d.tabs
      .find((t) => t.tab === tab)
      ?.tables.find((t) => t[0].some((x) => re.test(x)));
  const c = {
    name: escapeHTML(d.name),
    short: escapeHTML(d.name),
    city: escapeHTML(
      field(/所属地区|所在城市/)?.v || (pilot ? "授权资料" : "本机资料"),
    ),
    industry: escapeHTML(field(/行业分类/)?.v || "行业未提供"),
    date: escapeHTML(dt),
  };
  const evidence = {},
    materials = [],
    questions = [],
    shares = [];
  let sum = null;
  function evidenceFor(
    id,
    title,
    path,
    rows,
    note,
    formula = "",
    isPDF = false,
  ) {
    evidence[id] = {
      id,
      title,
      path: escapeHTML(path),
      rows: rows.map((r) => r.map(escapeHTML)),
      note: escapeHTML(note),
      formula: escapeHTML(formula),
      src: isPDF ? "企查查 PDF" : "水母报告",
      dt: escapeHTML(isPDF ? pdt : dt),
    };
  }
  function add(id, role, title, ask, items, fact) {
    const n = questions.length + 1;
    const m = items.map(([person, label, period, why]) => {
      let material = materials.find(
        (x) => x.role === person && x.title === label && x.period === period,
      );
      if (!material) {
        material = {
          role: person,
          title: label,
          period,
          why,
          id: materials.length + 1,
          refs: [],
        };
        materials.push(material);
      }
      material.refs.push(n);
      return material.id;
    });
    questions.push({
      n,
      role,
      title,
      topic: title,
      ask,
      ev: id,
      m,
      fact: escapeHTML(fact),
    });
  }
  const top = d.charts.find((x) => x.title === "前三大客户");
  const clients = table("供应商信息", /客户名称/);
  if (top && clients) {
    const idx = (re) => clients[0].findIndex((x) => re.test(x));
    const rows = clients.slice(1, 4).map((row, i) => {
      const v = top.bars[i].v;
      shares.push(v);
      return [
        i + 1,
        row[idx(/客户名称/)],
        row[idx(/销售额[（(]元[）)]/)] || "未标明",
        v + "%",
      ];
    });
    sum = Number(
      d.metrics.find((x) => x.label === "前三大客户占比").v.replace(/,/g, ""),
    );
    evidenceFor(
      "C01",
      "前三大客户销售占比",
      "供应商信息 / 销售客户表 / 排名 1–3",
      rows,
      "销售占比不能证明实际回款情况。",
      shares.map((n) => n + "%").join(" + ") + " = " + sum + "%",
    );
    add(
      "C01",
      0,
      "客户回款",
      "这三家分别约定多久付款？最近一笔实际到账用了多久？如有逾期，金额和预计收款日分别是什么？",
      [
        [0, "前三大客户合同结算条款", "销售统计期内有效", "核对约定账期"],
        [1, "应收账龄表和最近一笔回款日期", "最近一期", "核对实际到账"],
      ],
      "前三大客户合计占销售额的 " + sum + "%。",
    );
  } else if (clients) {
    evidenceFor(
      "PARTY",
      "客户明细待核实",
      "供应商信息 / 销售客户表",
      clients
        .slice(1, 4)
        .map((row, i) => ["第 " + (i + 1) + " 行", row.join(" · ")]),
      "名称、排名或占比尚未通过核验，不计算合计。",
    );
    add(
      "PARTY",
      1,
      "客户主体",
      "表内这些名称分别对应哪些结算主体？",
      [[1, "按客户编码汇总的销售明细", "报告统计期", "去除重复客户"]],
      "当前明细不足以计算集中度。",
    );
  }
  const debt = field(/负债率/),
    asset = field(/资产金额|资产总额/);
  if (debt) {
    evidenceFor(
      "C02",
      "年报负债",
      "纳税信息 / 年报",
      [asset, debt].filter(Boolean).map(display),
      "负债合计不能替代当前借款余额。",
      d.charts.find((x) => x.title === "年报资产构成")?.bars[0]?.ref ||
        "缺少同口径金额或单位，未推算负债。",
    );
    add(
      "C02",
      1,
      "到期安排",
      "有息借款还有多少？未来三个月哪几笔本金和利息需要偿还？",
      [[1, "借款余额与逐笔还款计划", "当前及未来三个月", "核实到期压力"]],
      debt.key + "为 " + debt.v + "。",
    );
  }
  for (const [id, re, title, ask, mat, period] of [
    [
      "F04",
      /红冲金额占比/,
      "红冲原因",
      "有无需要说明的红冲或冲销？如有，分别对应哪些订单？",
      "有关订单原票和红字发票明细",
      "报告统计期",
    ],
    [
      "F05",
      /近12个?月开票金额/,
      "开票与收款",
      "哪些已开票款项还未到账？能否核对收款流水？",
      "银行流水与开票对照表",
      "最近三个月",
    ],
    [
      "F07",
      /营业净利率|营业利润额/,
      "盈利情况",
      "近期利润变化主要来自哪些订单或费用？",
      "利润表和成本明细",
      "上年及本年最近一期",
    ],
    [
      "F08",
      /纳税信用等级/,
      "纳税信用",
      "评级对应哪个年度？是否有最新的评级记录？",
      "纳税信用评价记录",
      "最近年度",
    ],
  ]) {
    const f = field(re);
    if (!f) continue;
    evidenceFor(
      id,
      title,
      f.tab + " / " + f.key,
      [display(f)],
      "原值以报告所列期间与单位为准。",
    );
    if (id !== "F04" || parseFloat(f.v) > 0)
      add(
        id,
        1,
        title,
        ask,
        [[1, mat, period, "核对" + title]],
        f.key + "为 " + f.v + "。",
      );
  }
  const supply = d.findings.find((x) => x.theme === "供应商");
  if (supply) {
    evidenceFor(
      "F06",
      "供应商占比",
      "供应商信息 / 采购表",
      [["采购集中度", supply.title]],
      "需核对结算周期。",
      supply.basis,
    );
    add(
      "F06",
      0,
      "采购付款",
      "主要供应商如何约定付款日？需要预付多少？",
      [[0, "供应商合同与结算条款", "报告统计期", "核实付款安排"]],
      supply.title + "。",
    );
  }
  const owners = table("基本信息", /股东名称/);
  const gov = field(/法人占股比例|最终实际控制人/);
  if (water) {
    const rows =
      owners
        ?.slice(1)
        .map((row) => [
          row[owners[0].findIndex((x) => x.includes("股东名称"))],
          row[owners[0].findIndex((x) => /比例|占比/.test(x))] ||
            "持股比例未提供",
        ]) || [];
    evidenceFor(
      "G01",
      "股东与控制",
      "基本信息 / 股东及控制关系",
      rows.length
        ? rows
        : gov
          ? [display(gov)]
          : [["股权信息", "未提取到明细"]],
      "持股比例无法单独证明实际控制关系。",
    );
    add(
      "G01",
      0,
      "控制关系",
      "企业重大事项由谁决定？持股和表决权是否一致？",
      [[0, "最新股权结构与表决权安排", "现行有效", "核实控制关系"]],
      "实际控制及表决安排需面谈确认。",
    );
  }
  if (pdf) {
    const { extracts, namePage, codePage } = d.pdf;
    for (const [id, topic, title, ask, mat] of [
      [
        "J01",
        "司法与执行",
        "司法与执行",
        "报告所列栏目是否有需要说明的事项？如有，最新进展如何？",
        "相关案件材料与最新进展（如有）",
      ],
      [
        "P02",
        "信用与合规",
        "信用与合规",
        "经营异常或处罚栏目有无需补充的说明？",
        "相关公示记录或整改凭证（如有）",
      ],
      [
        water ? "P03" : "G01",
        "股权与治理",
        "股权与治理",
        "最近一年股东、实控人或表决安排有没有变化？",
        "现行股权结构及相关变更文件",
      ],
      [
        "P04",
        "资产与担保",
        "资产与担保",
        "目前是否有需要核实的抵押或担保？",
        "抵押担保明细（如有）",
      ],
    ]) {
      const hits = extracts.filter((x) => x.topic === topic);
      if (!hits.length && (id !== "G01" || water)) continue;
      const path = hits.length
        ? "第 " + hits[0].page + " 页起 / " + topic
        : "第 " + (namePage || codePage) + " 页 / 企业主体";
      evidenceFor(
        id,
        title,
        path,
        hits.length
          ? hits.map((x) => ["第 " + x.page + " 页", x.text])
          : [["报告主体", d.name]],
        "摘录仅定位栏目，不能据此确认事件或最新状态。",
        "",
        true,
      );
      if (questions.length < 10)
        add(
          id,
          0,
          title,
          ask,
          [[0, mat, "截至面谈日", "核对" + title]],
          hits.length
            ? "企查查第 " + hits[0].page + " 页定位到相关栏目，明细待核实。"
            : "PDF 未提供可直接确认的控制关系。",
        );
    }
  }
  const ranges = [
    ...(pdf
      ? ["企查查 PDF · " + pdt + " · 已提取 " + d.pdf.count + " 页文字。"]
      : ["未包含企查查 PDF。"]),
    ...(water
      ? ["水母报告 · " + dt + " · 已读取 " + d.tabs.length + " 个栏目。"]
      : ["未包含水母报告。"]),
    d.match,
  ]
    .filter(Boolean)
    .map(escapeHTML);
  d.questions = questions.map((q) => ({
    theme: q.title,
    target: roles[q.role],
    q: q.ask,
    basis: q.fact + " · " + q.ev,
  }));
  return {
    original: d,
    rawName: d.name,
    c,
    name,
    water,
    pdf,
    live: false,
    evidence,
    questions,
    materials,
    shares,
    sum,
    ranges,
    issues: d.conflicts.map(escapeHTML),
    gaps: d.gaps.map(escapeHTML),
    summary: escapeHTML(d.summary),
    headline: "面谈前优先核实",
  };
}
function localAnswer(r, k, m = prepareLocal(r.data)) {
  const targets = {
    exec: ["J01"],
    stock: ["G01", "P03"],
    trade: ["F05", "F04"],
    both: ["G01", "P03", "J01"],
    clients: ["C01", "PARTY"],
    debt: ["C02"],
    penalty: ["P02"],
    risk: ["J01", "P02", "P04", "C02"],
    all: ["J01", "P02", "P04", "C02"],
    profit: ["F07"],
    tax: ["F08"],
    red: ["F04"],
    supplier: ["F06"],
  };
  const items = (targets[k] || []).map((id) => m.evidence[id]).filter(Boolean);
  const details = items
    .map((e) => `<h3>${e.title}</h3>${evidenceBody(e)}`)
    .join("");
  modal(
    "依据已提交的资料",
    `<p>${m.c.name} · ${m.name}</p>${details || "<p>现有资料中没有可直接核实该问题的字段，未追加查询。可展开原始依据核对。</p>"}<div class="actions end">${btn("prep:" + r.id, "面谈准备")}${btn("record:" + r.id, "查看预调报告", "primary")}</div>`,
    "drawer",
  );
}
Object.assign(act, {
  file: () => $("#pdf").click(),
  pick: () => $("#pdf").click(),
  link: () => {
    modal(
      "添加水母报告链接",
      `<p>授权后，${pilot ? "服务器" : "本机 Chrome "}会打开指定的水母分享页。可与企查查 PDF 同时提交。</p><input type="url" class="field" id="linkInput" placeholder="粘贴完整的水母分享链接" autocomplete="off"><div id="linkError" class="error" role="alert"></div>` +
        btn("addLink", "添加链接", "primary"),
    );
    fieldEnter("#linkInput", "addLink");
    $("#linkInput").focus();
  },
  addLink: () => setLink($("#linkInput").value.trim()),
  drop: (k) => {
    delete attach[k];
    syncAttachments();
  },
  localScope: () =>
    modal(
      "你想用这份资料做什么？",
      options([
        ["use:report", "file-text", "生成企业预调报告"],
        ["use:meet", "clipboard-list", "准备面谈提纲与补件"],
        ["use:stock", "users-round", "核实股东和控制关系"],
        ["use:exec", "scale", "查看被执行记录依据"],
      ]) + btn("close", "返回输入问题", "muted cancel"),
    ),
  use: authorizeLocal,
  readDocs: () => readDocs(),
  pdfOnly: () => readDocs(true),
  clearLocal: (id) =>
    modal(
      "清除本机报告？",
      "<p>本页内的报告和面谈单将同时清除。已下载的副本由你保管。</p>" +
        btn("eraseLocal:" + id, "确认清除", "primary"),
    ),
  eraseLocal: (id) => {
    localReports.delete(id);
    close();
    if (screen === "home") home();
    else listRows();
  },
});
