const fs = require("fs"),
  icons = {};
for (const name of "layout-grid history circle-help circle-question-mark chevron-down chevron-right chevron-left arrow-up arrow-down arrow-right arrow-up-right arrow-left paperclip link-2 file-text files sparkles send scan-search building-2 clock-3 circle-check check check-check list-checks clipboard-list clipboard-check message-circle-question-mark message-square-text messages-square shield-check lock-keyhole lock key-round ellipsis ellipsis-vertical search filter sliders-horizontal upload download printer x plus refresh-cw rotate-ccw trash-2 copy external-link calendar-days map-pin users-round user-round user-round-check wallet banknote landmark calculator chart-pie chart-no-axes-combined chart-column-increasing receipt-text trending-up file-search file-check-2 file-clock file-warning book-open database alert-circle circle-alert triangle-alert info target crosshair layers-3 box panel-right-open shield-alert briefcase-business badge-check eye eye-off menu flask-conical beaker list-filter move-right list chevrons-right factory ship wind scroll-text contact round-dollar-sign badge-dollar-sign folder-open pencil-line mail corner-down-left scale circle-dot play lightbulb package-check hand-coins circle-dashed loader-circle sticky-note message-circle-more wand-sparkles chart-line notebook-pen microphone activity stamp network store logistics truck".split(
  " ",
)) {
  const p = "node_modules/lucide-static/icons/" + name + ".svg";
  if (fs.existsSync(p))
    icons[name] =
      fs.readFileSync(p, "utf8").split(">\n").slice(2, -2).join(">").trim() +
      ">";
}
fs.writeFileSync("assets/icons.js", "const icons=" + JSON.stringify(icons));
fs.copyFileSync(
  "node_modules/lucide-static/LICENSE",
  "assets/LICENSE-lucide.txt",
);
