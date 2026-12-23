// Three original miniature industrial landscapes, rendered in an oblique projection.
const fs = require("fs");
const pal = [
  [
    "#f9fbff",
    "#ebebff",
    "#d6d7ff",
    "#c5c6ff",
    "#aaa9fa",
    "#9293ed",
    "#7779dc",
    "#676ac8",
    "#5555b7",
  ],
  [
    "#fcffff",
    "#e2faf9",
    "#c6f1ed",
    "#aaebe6",
    "#8ddbd8",
    "#6cc8c7",
    "#43aeaf",
    "#34949e",
    "#267b88",
  ],
  [
    "#fffdfb",
    "#fff3de",
    "#ffe5c2",
    "#ffd5a1",
    "#ffc388",
    "#f9a66d",
    "#ed885c",
    "#dc7151",
    "#c75e48",
  ],
];
for (let k = 0; k < 3; k++) {
  let s =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 145"><defs>';
  pal[k].forEach(
    (c, i) =>
      (s +=
        '<linearGradient id="g' +
        i +
        '" x1=".1" y1=".1" x2=".5" y2="1"><stop stop-color="' +
        c +
        '"/><stop offset="1" stop-color="' +
        pal[k][Math.min(i + 1, 8)] +
        '"/></linearGradient>'),
  );
  s += "</defs>";
  const col = (c) => (typeof c == "number" ? "url(#g" + c + ")" : c);
  const add = (tag, attrs, c, o = 1) =>
    (s +=
      "<" + tag + " " + attrs + ' fill="' + col(c) + '" opacity="' + o + '"/>');
  const rect = (x, y, w, h, c, o = 1) =>
    add("rect", `x="${x}" y="${y}" width="${w}" height="${h}"`, c, o);
  const ellipse = (x, y, w, h, c, o = 1) =>
    add("ellipse", `cx="${x}" cy="${y}" rx="${w}" ry="${h}"`, c, o);
  const path = (d, c, o = 1) => add("path", 'd="' + d + '"', c, o);
  const poly = (p, c, o = 1) =>
    add("polygon", 'points="' + p.join(" ") + '"', c, o);
  const line = (a, b, w, c, o = 1) =>
    (s +=
      '<path d="M' +
      a +
      "L" +
      b +
      '" stroke="' +
      col(c) +
      '" opacity="' +
      o +
      '" stroke-width="' +
      w +
      '"/>');
  const box = (x, y, w, d, h, c = 2, r = 4, t = 0) => {
    const a = [x + w, y + w * 0.34],
      b = [x - d, y + d * 0.35],
      e = [a[0] - d, a[1] + d * 0.35],
      down = (p) => [p[0], p[1] + h];
    poly([b, e, down(e), down(b)], c);
    poly([a, e, down(e), down(a)], r);
    poly([[x, y], a, e, b], t);
  };
  const pine = (x, y, h) => {
    ellipse(x + 3, y, 7, 1.6, 5, 0.22);
    ellipse(x, y - h * 0.49, h * 0.21, h * 0.5, 4);
    ellipse(x - h * 0.05, y - h * 0.56, h * 0.14, h * 0.37, 2);
  };
  const tank = (x, y, r, h) => {
    rect(x - r, y, r * 2, h, 2);
    ellipse(x, y + h, r, r * 0.34, 3);
    rect(x + r * 0.34, y, r * 0.66, h, 4);
    rect(x - r * 0.62, y, 1.5, h, 0);
    ellipse(x, y, r, r * 0.34, 0);
    ellipse(x, y, r * 0.72, r * 0.23, 2);
  };
  const cloud = (x, y, l) => {
    ellipse(x, y, l, 2, "white", 0.68);
    ellipse(x - l * 0.27, y - 2, l * 0.37, 4, "white", 0.68);
    ellipse(x + l * 0.06, y - 3, l * 0.27, 6, "white", 0.65);
  };
  cloud(82, 36, 24);
  cloud(204, 16, 15);
  cloud(36, 59, 15);
  ellipse(165, 103, 125, 16, 2, 0.38);
  if (k < 2) {
    for (let i = 0; i < 27; i++) {
      let x = 23 + i * 8,
        h = 6 + ((i * i * 11 + 3 * i) % 28);
      rect(x, 92 - h, 7, h, 2, 0.56);
      rect(x + 5, 92 - h, 2, h, 3, 0.44);
    }
  }
  if (!k) {
    poly(
      [
        [34, 92],
        [144, 58],
        [246, 87],
        [204, 137],
        [124, 136],
      ],
      2,
    );
    box(161, 51, 46, 29, 36, 2, 4);
    for (let i = 0; i < 2; i++) {
      let x = 149 + 19 * i,
        y = 24 - 9 * i;
      poly(
        [
          [x - 4, y],
          [x + 4, y],
          [x + 6, 70],
          [x - 6, 70],
        ],
        3,
      );
      poly(
        [
          [x + 1, y],
          [x + 4, y],
          [x + 6, 70],
          [x + 1, 70],
        ],
        5,
      );
      for (let j = 0; j < 2; j++) rect(x - 4, y + 3 + j * 7, 8, 3, 0);
      ellipse(x, y, 4.2, 1.7, 0);
      ellipse(x, y, 3, 1, 5);
    }
    tank(206, 62, 10, 29);
    tank(219, 70, 9, 23);
    box(116, 53, 63, 49, 27, 2, 5);
    for (let i = 0; i < 3; i++) {
      let x = 116 + i * 21,
        y = 53 + i * 7.14;
      poly(
        [
          [x - 49, y + 17.15],
          [x - 49, y + 2],
          [x - 28, y + 24.3],
        ],
        2,
      );
      poly(
        [
          [x, y - 15],
          [x + 21, y + 7.14],
          [x - 28, y + 24.3],
          [x - 49, y + 2],
        ],
        0,
      );
      poly(
        [
          [x, y - 15],
          [x, y],
          [x - 49, y + 17.15],
          [x - 49, y + 2],
        ],
        5,
      );
      for (let j = 0; j < 7; j++)
        poly(
          [
            [x - j * 7 - 1, y - 12 + j * 2.45],
            [x - j * 7 - 1, y - 3 + j * 2.45],
            [x - j * 7 - 6, y - 1.25 + j * 2.45],
            [x - j * 7 - 6, y - 10.25 + j * 2.45],
          ],
          3,
        );
    }
    for (let i = 0; i < 10; i++)
      poly(
        [
          [68 + i * 6, 76 + i * 2.04],
          [73 + i * 6, 77.7 + i * 2.04],
          [73 + i * 6, 84.7 + i * 2.04],
          [68 + i * 6, 83 + i * 2.04],
        ],
        5,
      );
    box(178, 80, 27, 58, 22, 2, 4);
    box(181, 82, 16, 52, 2, 2, 4, 1);
    for (let i = 0; i < 3; i++) box(177 - i * 15, 78 + i * 5.25, 9, 8, 3, 3, 5);
    for (let i = 0; i < 4; i++) {
      let x = 200 - 13 * i,
        y = 95 + i * 4.55;
      poly(
        [
          [x, y],
          [x - 9, y + 3.15],
          [x - 9, y + 16],
          [x, y + 13],
        ],
        6,
      );
      line([x, y + 2], [x - 9, y + 5], 1, 2);
    }
    box(77, 89, 32, 19, 14, 1, 4);
    box(77, 88, 32, 19, 2, 3, 5);
    for (let i = 0; i < 6; i++) rect(60 + i * 5, 99 + 1.7 * i, 3, 5, 5);
    for (let x of [50, 58, 110, 119, 129, 195, 206, 218, 228])
      pine(x, 106 + (x % 4) * 4, 11 + (x % 7));
  } else if (k == 1) {
    for (let i of [0, 1]) {
      s +=
        '<g transform="translate(' +
        (i ? 149 : 87) +
        " " +
        (i ? 15 : 7) +
        ") scale(" +
        (i ? 0.84 : 0.69) +
        ')">';
      poly(
        [
          [12, 106],
          [26, 14],
          [30, 13],
          [21, 107],
        ],
        4,
      );
      poly(
        [
          [52, 106],
          [30, 14],
          [35, 13],
          [61, 106],
        ],
        5,
      );
      line([6, 40], [82, 40], 5, 5);
      line([9, 38], [30, 13], 1.6, 5);
      line([31, 14], [78, 39], 1.5, 5);
      line([31, 14], [55, 39], 1.4, 5);
      line([70, 42], [70, 58], 1, 5);
      rect(65, 57, 11, 5, 3);
      rect(17, 54, 28, 5, 4);
      s += "</g>";
    }
    for (let i = 0; i < 20; i++)
      ellipse(45 + i * 10, 104 + ((i * 17) % 27), 24, 1, 3, 0.52);
    poly(
      [
        [43, 97],
        [157, 66],
        [232, 83],
        [211, 105],
        [116, 132],
        [62, 115],
      ],
      5,
    );
    poly(
      [
        [43, 97],
        [116, 115],
        [232, 83],
        [216, 104],
        [116, 132],
        [61, 116],
      ],
      6,
    );
    poly(
      [
        [116, 115],
        [232, 83],
        [216, 104],
        [116, 132],
      ],
      4,
    );
    poly(
      [
        [43, 97],
        [151, 69],
        [232, 83],
        [116, 115],
      ],
      2,
    );
    box(106, 64, 19, 31, 31, 1, 4);
    box(106, 60, 19, 31, 4, 3, 4);
    box(104, 54, 12, 26, 6, 2, 5);
    for (let i = 0; i < 6; i++) rect(95 + 5 * i, 79 - i * 1.7, 3, 3, 6);
    line([100, 49], [100, 36], 1.4, 6);
    line([94, 41], [106, 41], 1, 5);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 4; i++) {
        let x = 165 + i * 12 - j * 23,
          y = 66 + i * 4.08 + j * 8.05,
          h = 14 + 7 * ((i + j * 2) % 3);
        box(
          x,
          y - h + 14,
          11,
          22,
          h,
          2 + ((i + j) % 4),
          4 + ((i + j) % 3),
          1 + ((i + j) % 3),
        );
        for (let u = 0; u < 6; u++)
          line(
            [x + 9 - u * 3.5, y - h + 20 + u * 1.23],
            [x + 9 - u * 3.5, y + 16 + u * 1.23],
            0.8,
            0,
            0.6,
          );
      }
    for (let i = 0; i < 10; i++)
      ellipse(39 + i * 21, 114 + ((i * 9) % 19), 18, 1.2, 0, 0.9);
  } else {
    ellipse(145, 54, 31, 31, 1);
    path("M21 103Q71 59 117 79 T251 51V112Z", 2);
    path("M33 112Q93 52 168 94T250 61V122Z", 3);
    path("M62 118Q133 57 251 110V145H62Z", 2);
    for (let [x, y, l, a] of [
      [93, 65, 0.57, 11],
      [201, 58, 0.71, 40],
      [148, 40, 1, -10],
    ]) {
      poly(
        [
          [x - 1.2 * l, y],
          [x + 1.2 * l, y],
          [x + 3 * l, y + 65 * l],
          [x - 3 * l, y + 65 * l],
        ],
        1,
      );
      line([x + 1, y], [x + 3 * l, y + 65 * l], 1.4, 4);
      for (let i = 0; i < 3; i++)
        s +=
          '<g transform="translate(' +
          x +
          " " +
          y +
          ") scale(" +
          l +
          ") rotate(" +
          (a + i * 120) +
          ')"><path fill="url(#g0)" stroke="url(#g3)" stroke-width=".6" d="M0 0L-2 -11 Q-2 -15 2 -37 Q3 -34 3 -13L1 0Z"/></g>';
      ellipse(x, y, l * 3.4, l * 3.4, 4);
      ellipse(x - 1, y - 1, l * 2.5, l * 2.5, 0);
    }
    for (let x of [58, 64, 82, 96, 110, 221, 232])
      pine(x, 106 + (x % 4) * 4, 10 + (x % 7));
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 5; i++) {
        let x = 123 + i * 19 - j * 7,
          y = 94 + i * 4 + j * 11;
        poly(
          [
            [x, y],
            [x + 18, y + 4],
            [x + 11, y + 13],
            [x - 7, y + 9],
          ],
          5,
        );
        line([x + 9, y + 2], [x + 2, y + 11], 0.8, 1);
        line([x - 3, y + 4.5], [x + 15, y + 8.5], 0.8, 1);
      }
  }
  fs.writeFileSync("assets/scene" + k + ".svg", s + "</svg>");
}
