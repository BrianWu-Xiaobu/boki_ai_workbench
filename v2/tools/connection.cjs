// Local operator tool. Not included in the release or served by BOKI.
const { createHash } = require("node:crypto");
const http = require("node:http"),
  fs = require("node:fs"),
  path = require("node:path");
const { analyze, modelOptions, deepseek: cfg } = require("../cloud/ai.cjs");
const dir = path.resolve(__dirname, "../private");
const keyFile = path.join(dir, "deepseek.key");
fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
const url = cfg.base + "/chat/completions";
const port = 4186,
  host = "127.0.0.1:" + port,
  origin = "http://" + host;
const data = {
  name: "虚构企业",
  charts: [],
  metrics: [{ label: "开票环比", v: "-8", unit: "%" }],
};
let running = false,
  last = 0;
async function test(mode, candidate = "") {
  const model = cfg.model;
  const key =
    candidate ||
    (fs.existsSync(keyFile) && fs.readFileSync(keyFile, "utf8").trim());
  if (!key) return { ok: false, msg: "请先粘贴 DeepSeek 官方 API Key。" };
  if (!/^sk-[A-Za-z0-9_-]{16,200}$/.test(key))
    return { ok: false, msg: "密钥格式有误，请从 DeepSeek 开放平台重新复制。" };
  const oldKey = path.join(dir, "previous-aihubmix", "connection.key.sha256");
  if (
    candidate &&
    fs.existsSync(oldKey) &&
    createHash("sha256").update(candidate).digest("hex") === fs.readFileSync(oldKey, "utf8").trim()
  )
    return {
      ok: false,
      msg: "这是之前的 AIHubMix 密钥，请使用 DeepSeek 官方密钥。",
    };
  let status = null,
    providerCode = "";
  const call = async (u, opts = {}) => {
    const res = await fetch(u, {
      ...opts,
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      redirect: "error",
      signal: AbortSignal.timeout(40000),
    });
    status = res.status;
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const code = String(err?.code || err?.error?.code || "");
      if (/^[A-Z_]{2,40}$/.test(code)) providerCode = code;
      throw Error("http");
    }
    return res;
  };
  try {
    if (mode === "models") {
      const res = await call(cfg.base + "/models");
      const json = await res.json();
      const ids = (Array.isArray(json.data) ? json.data : [])
        .map((x) => x.id)
        .filter(
          (x) =>
            typeof x === "string" &&
            /^[a-zA-Z0-9._:/-]{1,100}$/.test(x) &&
            x !== key,
        );
      if (!ids.length)
        return {
          ok: false,
          status,
          msg: "服务可达，但没有返回可用模型列表。请核对模型名称并测试实际调用。",
        };
      return {
        ok: true,
        status,
        msg: "鉴权成功，可读取模型列表。共 " + ids.length + " 个模型。",
        ids: ids.slice(0, 200),
      };
    }
    if (mode === "chat") {
      const res = await call(url, {
        method: "POST",
        body: JSON.stringify({
          model,
          ...modelOptions(url, model),
          messages: [{ role: "user", content: "只回答 OK" }],
          max_tokens: 128,
          stream: false,
        }),
      });
      const j = await res.json();
      if (!j.choices?.[0]?.message?.content?.trim()) throw Error("empty");
      return { ok: true, status, msg: "连接成功，模型已返回有效文本。" };
    }
    await analyze(
      { url, key, model },
      data,
      "依据这项数据，面谈时应核对什么？",
      call,
    );
    return {
      ok: true,
      status,
      msg: "BOKI 分析通过，模型输出符合报告引用要求。",
    };
  } catch {
    const msg =
      {
        401: "密钥未通过认证，请确认来源与有效期。",
        402: "DeepSeek 账户余额不足，请在开放平台检查余额。",
        403: "权限不足，请核对环境和模型授权。",
        404: "接口或模型不存在。若模型列表不受支持，请测试实际调用。",
        429: "服务限流或额度不足，请检查已启用的模型和额度。",
        400: "服务拒绝请求，请检查模型名和接口参数。",
        200: "接口响应成功，但内容未通过 BOKI 校验。",
      }[status] || "未通过，请检查网络、模型地址及服务状态。";
    return {
      ok: false,
      status,
      msg: msg + (providerCode ? " " + providerCode : ""),
    };
  }
}
if (process.argv.includes("--list")) {
  test("models").then((x) =>
    console.log(JSON.stringify({ ...x, ids: x.ids?.slice(0, 12) })),
  );
} else {
  const page =
    () => `<!doctype html><html lang="zh"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BOKI · 连接测试</title>
<style>*{box-sizing:border-box}body{font:15px/1.65 -apple-system,"PingFang SC",sans-serif;background:linear-gradient(125deg,#eef5ff,#f6f3ff);color:#20203d;min-height:100vh;display:grid;place-items:center;margin:0;padding:18px}main{padding:clamp(20px,5vw,38px);width:min(100%,560px);background:white;border-radius:22px;box-shadow:0 20px 60px #30227410}b{color:#614add}h1{font-size:26px;margin:14px 0 4px}p{font-size:14px;color:#666981;overflow-wrap:anywhere;margin:4px 0 18px}label{display:block;margin-top:14px}input,button{font:inherit}input[type=password]{width:100%;border-radius:10px;padding:10px;border:1px solid #dad7eb;margin:5px 0 16px}button{background:#f2f0ff;color:#5037c3;padding:10px 13px;border:0;border-radius:10px;font-weight:600;cursor:pointer}button:first-of-type{background:#5e46df;color:white}button:disabled{opacity:.5;cursor:wait}section{display:flex;flex-wrap:wrap;gap:8px}output{display:block;padding:14px;border-radius:10px;background:#f5f6fa;margin:16px 0}output.good{background:#ebfaf3;color:#137457}output.bad{background:#fff2ef;color:#aa4628}small{color:#72758a}</style>
<main><b>BOKI AI　/　仅限本机</b><h1>DeepSeek 官方连接测试</h1><p>${cfg.base}　·　${cfg.model}</p>
<label>DeepSeek API Key<input type="password" id="key" autocomplete="off" spellcheck="false" maxlength="204" placeholder="${fs.existsSync(keyFile) ? "已配置，留空使用已保存的密钥" : "粘贴从 DeepSeek 开放平台复制的密钥"}"></label>
<section><button data-mode="report">保存并测试 BOKI 分析</button><button data-mode="models">仅验证密钥</button><button data-mode="chat">测试对话</button></section>
<output role="status">${fs.existsSync(keyFile) ? "已保存 DeepSeek 密钥，可直接测试。" : "请粘贴官方密钥，再点击「保存并测试 BOKI 分析」。"}</output><small>仅分析通过后保存到本机。对话和分析会使用少量额度，测试只用虚构数据。密钥仅用于请求 DeepSeek 官方接口。</small></main>
<script>const out=document.querySelector('output'),key=document.querySelector('#key'),buttons=document.querySelectorAll('button');
buttons.forEach(b=>b.onclick=async()=>{
 buttons.forEach(x=>x.disabled=true);key.disabled=true;out.className='';out.textContent='正在连接 DeepSeek…';
 try{
 const r=await fetch('/test',{method:'POST',headers:{'Content-Type':'application/json','X-Boki':'deepseek'},body:JSON.stringify({mode:b.dataset.mode,key:key.value.trim()})});
 const j=await r.json();out.textContent=(j.status?'HTTP '+j.status+' · ':'')+j.msg;out.className=j.ok?'good':'bad';
 if(j.saved){key.value='';key.placeholder='已配置，留空使用已保存的密钥'}
 }catch{out.textContent='本机服务不可用，请重新启动。'}finally{buttons.forEach(x=>x.disabled=false);key.disabled=false}
});</script></html>`;
  http
    .createServer(async (req, res) => {
      res.setHeader("Cache-Control", "no-store");
      res.setHeader(
        "Content-Security-Policy",
        "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'",
      );
      if (req.headers.host !== host) {
        res.writeHead(403);
        return res.end();
      }
      if (req.method === "GET" && req.url === "/") {
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        return res.end(page());
      }
      if (
        req.method !== "POST" ||
        req.url !== "/test" ||
        req.headers.origin !== origin ||
        req.headers["x-boki"] !== "deepseek"
      ) {
        res.writeHead(403);
        return res.end();
      }
      res.setHeader("Content-Type", "application/json");
      let payload = "";
      try {
        for await (const c of req) {
          payload += c;
          if (payload.length > 1024) throw Error();
        }
        const { mode, key = "" } = JSON.parse(payload);
        if (
          typeof key !== "string" ||
          !["models", "chat", "report"].includes(mode)
        )
          throw Error();
        if (running || Date.now() - last < 1000)
          return res.end(JSON.stringify({ msg: "请稍后重试" }));
        running = true;
        last = Date.now();
        try {
          const result = await test(mode, key.trim());
          if (result.ok && mode === "report" && key.trim()) {
            const temp = keyFile + "." + process.pid;
            fs.writeFileSync(temp, key.trim(), { flag: "wx", mode: 0o600 });
            fs.renameSync(temp, keyFile);
            result.saved = true;
            result.msg += " DeepSeek 官方密钥已保存在本机。";
          }
          res.end(JSON.stringify(result));
        } finally {
          running = false;
        }
      } catch {
        res.end(JSON.stringify({ msg: "请检查本机配置和密钥文件权限。" }));
      }
    })
    .listen(port, "127.0.0.1", () => console.log(origin));
}
