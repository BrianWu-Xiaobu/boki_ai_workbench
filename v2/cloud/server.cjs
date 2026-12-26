const fs = require("node:fs"),
  path = require("node:path"),
  http = require("node:http");
const { storage, DAY, hash, token } = require("./store.cjs");
const { queue } = require("./queue.cjs");
const { settings, analyze } = require("./ai.cjs");
const { validateLink } = require("../lib/sources.cjs");
const { randomUUID } = require("node:crypto");
const ROOT = path.join(__dirname, "..");
const types = {
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".html": "text/html",
};
function reject(code, message) {
  throw Object.assign(Error(message), { status: code });
}
async function body(req, max = 4096) {
  let size = 0;
  const chunks = [];
  if (Number(req.headers["content-length"]) > max) reject(413, "文件过大。");
  for await (const part of req) {
    size += part.length;
    if (size > max) reject(413, "请求超过大小限制。");
    chunks.push(part);
  }
  return Buffer.concat(chunks);
}
async function json(req) {
  const input = await body(req);
  try {
    const data = JSON.parse(input);
    if (data && typeof data === "object") return data;
  } catch {}
  reject(400, "请求格式不正确。");
}
function createPilot({
  origin = process.env.PUBLIC_ORIGIN,
  dir,
  ai = settings(),
  transport,
  concurrency = 2,
} = {}) {
  const address = new URL(origin);
  const local =
    address.protocol === "http:" && address.hostname === "127.0.0.1";
  if ((!local && address.protocol !== "https:") || origin !== address.origin)
    throw Error("PUBLIC_ORIGIN 需要使用 HTTPS 站点地址，不带路径或结尾斜杠");
  const cookieName = local ? "boki" : "__Host-boki";
  const cookie = (v, age) =>
    cookieName +
    "=" +
    v +
    "; HttpOnly; SameSite=Lax; Path=/; Max-Age=" +
    age +
    (local ? "" : "; Secure");
  const store = storage(dir),
    { run, get, all, clean, count } = store;
  clean();
  const workers = queue(store, concurrency);
  const recent = new Map(),
    asking = new Set(),
    uploading = new Set();
  const sweep = setInterval(() => {
    clean();
    for (const [k, x] of recent) if (x.until <= Date.now()) recent.delete(k);
  }, 30000);
  const select =
    "SELECT id,at,state,mode,title,percent,message,fallback FROM jobs WHERE owner=? AND at>?";
  const existing = (owner, id) =>
    get(select + " AND id=?", owner, Date.now() - DAY, id);
  function member(req) {
    const raw = (req.headers.cookie || "")
      .split(/; */)
      .find((s) => s.startsWith(cookieName + "="))
      ?.slice(cookieName.length + 1);
    if (!raw) return null;
    return get(
      "SELECT owner,digest FROM sessions JOIN members ON members.id=owner WHERE digest=? AND enabled=1 AND expires>?",
      hash(raw),
      Date.now(),
    );
  }
  async function route(req, res) {
    const { method, url } = req;
    const send = (v, code = 200) => {
      res.writeHead(code, {
        "Content-Type": "application/json; charset=utf-8",
      });
      res.end(JSON.stringify(v));
    };
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'none'",
    );
    if (url === "/healthz" && method === "GET") {
      get("SELECT 1");
      return send({ ok: true });
    }
    if (req.headers.host !== address.host) reject(403, "站点不匹配。");
    if (
      !["GET", "HEAD"].includes(method) &&
      (req.headers.origin !== origin || req.headers["x-boki"] !== "pilot")
    )
      reject(403, "请从内测站点操作。");
    const auth = member(req);
    if (!url.startsWith("/api/")) {
      let file =
        url === "/" || url === "/index.html"
          ? auth
            ? "index.html"
            : "login.html"
          : url.slice(1);
      if (
        !["GET", "HEAD"].includes(method) ||
        !/^(?:assets\/[\w.-]+\.(?:svg|woff2|js|png)|(?:index|login)\.html|(?:style|pilot)\.css|(?:login|pilot|app|flow|viewer|data|report|reader|original-report)\.js)$/.test(
          file,
        ) ||
        (file === "index.html" && !auth)
      )
        reject(404, "找不到页面。");
      let buf;
      try {
        buf = await fs.promises.readFile(path.join(ROOT, file));
      } catch {
        reject(404, "找不到资源。");
      }
      if (file === "index.html")
        buf = buf
          .toString()
          .replace("<html ", "<html data-pilot ")
          .replace(
            "</head>",
            '<link rel="stylesheet" href="/pilot.css"><script src="/pilot.js" defer></script></head>',
          );
      res.writeHead(200, { "Content-Type": types[path.extname(file)] });
      res.end(buf);
      return;
    }
    if (method === "POST" && url === "/api/login") {
      const ip = hash(
        local
          ? req.socket.remoteAddress
          : String(req.headers["x-real-ip"] || req.socket.remoteAddress),
      );
      let slot = recent.get(ip);
      if (!slot || slot.until <= Date.now()) {
        slot = { n: 0, until: Date.now() + 600000 };
        recent.set(ip, slot);
      }
      if (slot.n >= 10) reject(429, "尝试过多，请十分钟后重试。");
      const { code } = await json(req);
      const user =
        typeof code === "string" &&
        get(
          "SELECT id FROM members WHERE enabled=1 AND code=?",
          hash(code.trim()),
        );
      if (!user) {
        slot.n++;
        reject(401, "邀请码无效或已停用。");
      }
      recent.delete(ip);
      const s = token();
      if (auth) run("DELETE FROM sessions WHERE digest=?", auth.digest);
      run(
        "INSERT INTO sessions VALUES(?,?,?)",
        hash(s),
        user.id,
        Date.now() + 7 * DAY,
      );
      res.setHeader("Set-Cookie", cookie(s, 604800));
      return send({ ok: true });
    }
    if (!auth) reject(401, "登录已过期。");
    const { owner } = auth;
    if (method === "POST" && url === "/api/logout") {
      run("DELETE FROM sessions WHERE digest=?", auth.digest);
      res.setHeader("Set-Cookie", cookie("", 0));
      return send({ ok: true });
    }
    if (method === "GET" && url === "/api/jobs")
      return send({
        owner,
        ai: ai?.model || null,
        jobs: all(select + " ORDER BY at DESC", owner, Date.now() - DAY),
      });
    if (method === "POST" && url === "/api/jobs") {
      const request = req.headers["idempotency-key"];
      if (!/^[a-f0-9-]{36}$/.test(request || "")) reject(400, "缺少提交标识。");
      const prev = get(
        select + " AND request=?",
        owner,
        Date.now() - DAY,
        request,
      );
      if (prev) return send(prev);
      if (
        uploading.has(owner) ||
        uploading.size >= 4 ||
        get(
          "SELECT 1 FROM jobs WHERE owner=? AND state IN ('running','queued')",
          owner,
        )
      )
        reject(429, "任务处理中，请稍后再试。");
      if (!/^multipart\/form-data;/.test(req.headers["content-type"] || ""))
        reject(400, "需要文件表单。");
      uploading.add(owner);
      try {
        const buf = await body(req, 21 * 1024 * 1024);
        let form;
        try {
          form = await new Response(buf, {
            headers: { "content-type": req.headers["content-type"] },
          }).formData();
        } catch {
          reject(400, "表单内容无效。");
        }
        if (form.get("auth") !== "yes") reject(400, "请先确认企业授权。");
        const file = form.get("file"),
          link = String(form.get("link") || "").trim();
        if (!file && !link) reject(400, "请上传企查查 PDF 或添加水母链接。");
        if (link)
          try {
            validateLink(link);
          } catch {
            reject(400, "请核对水母分享链接。");
          }
        let bytes = null;
        if (file) {
          if (
            !file.size ||
            file.size > 20971520 ||
            !file.name?.toLowerCase().endsWith(".pdf")
          )
            reject(400, "仅接受 20 MB 以内的文字版 PDF。");
          bytes = Buffer.from(await file.arrayBuffer());
          if (bytes.subarray(0, 5).toString() !== "%PDF-")
            reject(400, "PDF 格式不正确。");
        }
        if (!member(req)) reject(401, "登录过期。");
        if (
          get("SELECT count(*) n FROM jobs WHERE state='queued'").n >= 100 ||
          !count(owner, "read", 15, 1000)
        )
          reject(429, "分析额度已用尽或队列已满，请稍后再试。");
        const id = randomUUID();
        run(
          "INSERT INTO jobs(id,owner,at,state,mode,pdf,link,request) VALUES(?,?,?,'queued',?,?,?,?)",
          id,
          owner,
          Date.now(),
          file ? (link ? "dual" : "pdf") : "water",
          bytes,
          link || null,
          request,
        );
        workers.pump();
        return send(existing(owner, id), 202);
      } finally {
        uploading.delete(owner);
      }
    }
    const m = /^\/api\/jobs\/([a-f0-9-]{36})(\/ai)?$/.exec(url);
    if (!m) reject(404, "接口不存在。");
    const id = m[1],
      job = existing(owner, id);
    if (!job) reject(404, "任务已清除、过期或无权访问。");
    if (method === "DELETE" && !m[2]) {
      run("DELETE FROM jobs WHERE owner=? AND id=?", owner, id);
      workers.cancel(id);
      return send({ ok: true });
    }
    const result = () =>
      JSON.parse(
        get(
          "SELECT result FROM jobs WHERE owner=? AND id=? AND at>?",
          owner,
          id,
          Date.now() - DAY,
        )?.result || "null",
      );
    if (method === "GET" && !m[2])
      return send({ ...job, data: job.state === "done" ? result() : null });
    if (method === "POST" && m[2]) {
      if (!ai) reject(503, "尚未启用模型。");
      const { question, consent } = await json(req);
      if (
        consent !== true ||
        typeof question !== "string" ||
        !question.trim() ||
        question.length > 600
      )
        reject(400, "请确认 AI 授权并输入问题。");
      const data = result();
      if (!data) reject(409, "请等待报告生成。");
      if (asking.has(owner) || asking.size >= 6 || !count(owner, "ai", 10, 500))
        reject(429, "正在分析或已达到内测限额。请稍后再试。");
      asking.add(owner);
      try {
        let answer;
        try {
          answer = await analyze(ai, data, question, transport);
        } catch {
          reject(502, "模型暂不可用或引用校验失败。原报告仍可查看。");
        }
        if (!member(req) || !existing(owner, id)) reject(404, "任务已失效。");
        return send(answer);
      } finally {
        asking.delete(owner);
      }
    }
    reject(405, "不支持此操作。");
  }
  const server = http.createServer(
    { requestTimeout: 90000, headersTimeout: 15000 },
    (req, res) =>
      route(req, res).catch((e) => {
        const expected =
          Number.isInteger(e.status) && e.status >= 400 && e.status <= 599;
        if (!expected) console.error("request failed", e.name);
        if (!res.headersSent)
          res.writeHead(expected ? e.status : 500, {
            "Content-Type": "application/json; charset=utf-8",
          });
        res.end(
          JSON.stringify({
            error: expected ? e.message : "服务异常，请稍后重试。",
          }),
        );
      }),
  );
  server.once("close", () => {
    clearInterval(sweep);
    workers.close();
    store.db.close();
  });
  return server;
}
module.exports = { createPilot };
if (require.main === module) {
  const srv = createPilot();
  srv.listen(
    Number(process.env.PORT || 8080),
    process.env.BOKI_BIND || "127.0.0.1",
    () => console.log("BOKI pilot ready"),
  );
  process.on("SIGTERM", () => {
    srv.close();
    srv.closeAllConnections();
  });
}
