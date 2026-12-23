// Bundle the reference stylesheet and rule engine for the static sample and local export.
const fs = require("node:fs");
const rules = fs
  .readFileSync("lib/report.cjs", "utf8")
  .replace(
    /^const .*?require\(.*?sources.cjs.*?\);/m,
    "const fail=message=>{throw new Error(message)};",
  )
  .replace(/module.exports\s*=.*?;/, "return build;");
fs.writeFileSync(
  "assets/reference.js",
  "const originalCSS=" +
    JSON.stringify(fs.readFileSync("original.css", "utf8")) +
    ";\nconst sampleInput=" +
    JSON.stringify(require("../lib/sample.cjs")()) +
    ";\nconst originalBuild=(()=>{" +
    rules +
    "})();",
);
