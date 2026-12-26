const { storage, hash, token } = require("./store.cjs");
const [op, arg] = process.argv.slice(2);
const { db, get, run, all } = storage();
const n = Number(arg);
if (op === "issue" && Number.isInteger(n) && n > 0 && n <= 100) {
  db.exec("BEGIN IMMEDIATE");
  if (get("SELECT count(*) AS n FROM members WHERE enabled=1").n + n > 100)
    throw Error("本期最多 100 个有效账号，请先停用旧码。");
  const lines = ["id,code"];
  for (let i = 0; i < n; i++) {
    const code = "BKI-" + token();
    const id = run(
      "INSERT INTO members(code) VALUES(?)",
      hash(code),
    ).lastInsertRowid;
    lines.push(id + "," + code);
  }
  db.exec("COMMIT");
  console.log(lines.join("\n"));
} else if (op === "disable" && Number.isSafeInteger(n) && n > 0) {
  db.exec("BEGIN IMMEDIATE");
  run("UPDATE members SET enabled=0 WHERE id=?", n);
  run("DELETE FROM sessions WHERE owner=?", n);
  run("DELETE FROM jobs WHERE owner=?", n);
  db.exec("COMMIT");
  console.log("已停用编号 " + n + "，并清除其会话与资料");
} else if (op === "status") {
  console.log(
    "有效账号",
    get("SELECT count(*) AS n FROM members WHERE enabled=1").n,
  );
  console.table(all("SELECT state,count(*) AS jobs FROM jobs GROUP BY state"));
  console.table(
    all("SELECT day,kind,sum(count) AS requests FROM usage GROUP BY day,kind"),
  );
} else {
  console.error("issue 100 > invites.csv | disable ID | status");
  process.exitCode = 1;
}
db.close();
