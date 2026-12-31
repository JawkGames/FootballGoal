"use strict";
const px = (x, y) => x * (1 + y * 0.000245),
  py = (y) => 420 + y * 0.56;
function oval(c, x, y, w, h, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fill();
}
function path(c, pts, color, width, fill) {
  c.beginPath();
  for (let [x, y] of pts) c.lineTo(x, y);
  if (fill) {
    c.fillStyle = color;
    c.fill();
  } else {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
}
function grass(c) {
  c.save();
  c.translate(1300, 0);
  let turf = c.createLinearGradient(0, 182, 0, 720);
  ["#458434", "#83c538", "#50b93d", "#2aa649", "#197e49"].forEach((s, i) => turf.addColorStop(i / 4, s));
  c.fillStyle = turf;
  c.fillRect(-1300, 182, 2600, 538);
  function mark(a, col = "#fbffecd9", size = 4, fill = false) {
    path(
      c,
      a.map(([x, y]) => [px(x, y), py(y)]),
      col,
      size,
      fill,
    );
  }
  function arc(x, y, r, start = 0, end = 2 * Math.PI) {
    mark(
      Array.from({ length: 81 }, (_, i) => {
        let t = start + ((end - start) * i) / 80;
        return [x + r * Math.cos(t), y + r * Math.sin(t)];
      }),
    );
  }
  for (let x = -1600; x < 1500; x += 240)
    mark(
      [
        [x, -430],
        [x + 120, -430],
        [x + 120, 540],
        [x, 540],
      ],
      "#005e3c24",
      0,
      true,
    );
  let seed = 403;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < 175000; i++) {
    c.fillStyle = i % 2 ? "#fff69616" : "#00371014";
    c.fillRect(rand() * 2600 - 1300, 183 + rand() * 538, 1 + rand() * 3, 1 + rand() * 1.6);
  }
  c.lineJoin = "round";
  mark([
    [-END, -SIDE],
    [END, -SIDE],
    [END, SIDE],
    [-END, SIDE],
    [-END, -SIDE],
  ]);
  mark([
    [0, -SIDE],
    [0, SIDE],
  ]);
  arc(0, 0, 147);
  oval(c, 0, py(0), 7, 4, "white");
  for (let d of [-1, 1]) {
    for (let [x, y] of [
      [668, 236],
      [842, 152],
    ])
      mark([
        [d * END, -y],
        [d * x, -y],
        [d * x, y],
        [d * END, y],
      ]);
    oval(c, d * 760, 420, 6, 4, "#fff");
    arc(d * 760, 0, 139, (d === 1 ? Math.PI : 0) - 0.86, (d === 1 ? Math.PI : 0) + 0.86);
    for (let v of [-1, 1]) {
      let x = px(END * d, SIDE * v),
        y = py(SIDE * v);
      path(
        c,
        [
          [x, y],
          [x, y - 58],
        ],
        "#22263a",
        4,
      );
      path(
        c,
        [
          [x, y - 62],
          [x - 32 * d, y - 54],
          [x, y - 42],
        ],
        "#ffdf23",
        0,
        true,
      );
    }
    let a = (y, z = 0, t = 0) => [px(d * (END + t), y), py(y) - z];
    let m = MOUTH,
      h = BAR;
    let back = [a(-m, 0, 99), a(m, 0, 99), a(m, h, 71), a(-m, h, 71)];
    path(c, [a(-m), a(-m, 0, 138), a(m, 0, 138), a(m)], "#05364158", 0, true);
    path(c, back, "#0e435970", 0, true);
    path(c, [a(-m, h), a(m, h), back[2], back[3]], "#d8faff66", 0, true);
    for (let i = 0; i <= 21; i++) {
      let y = -m + (i * m * 2) / 21;
      path(c, [a(y, 0, 99), a(y, h, 71), a(y, h)], "#e2ffffa6", 1.55);
    }
    for (let i = 0; i <= 13; i++) {
      let z = (h * i) / 13,
        k = 99 - (28 * i) / 13;
      path(c, [a(-m, z), a(-m, z, k), a(m, z, k), a(m, z)], "#ecffffb5", 1.45);
    }
    for (let i = 0; i <= 10; i++)
      for (let y of [-m, m]) path(c, [a(y, 0, (99 * i) / 10), a(y, h, (71 * i) / 10)], "#ddffffaa", 1.4);
    for (let color of ["#32586b", "#faffff"]) {
      path(c, [a(-m), a(-m, h), a(m, h), a(m)], color, color === "#32586b" ? 11 : 7);
      path(c, [a(-m, h), back[3], back[2], a(m, h)], color, color === "#32586b" ? 7 : 4);
    }
  }
  c.restore();
}
function football(c) {
  c.translate(64, 64);
  let g = c.createRadialGradient(-21, -31, 2, 4, 6, 62);
  g.addColorStop(0, "white");
  g.addColorStop(0.55, "#f9ffff");
  g.addColorStop(1, "#97a1bd");
  oval(c, 0, 0, 62, 62, "#0a1533");
  oval(c, 0, 0, 58, 58, g);
  c.clip();
  const pt = (i, r, a = 0) => [r * Math.cos(i * Math.PI * 0.4 + a), r * Math.sin(i * Math.PI * 0.4 + a)];
  for (let i = 0; i < 5; i++) {
    let [x, y] = pt(i, 57);
    path(c, [pt(i, 23), [x, y]], "#364156", 3);
    path(
      c,
      Array.from({ length: 5 }, (_, j) => {
        let [u, v] = pt(j, 18, (i * 0.4 + 1) * Math.PI);
        return [x + u, y + v];
      }),
      "#0e1630",
      0,
      true,
    );
  }
  path(
    c,
    Array.from({ length: 5 }, (_, i) => pt(i, 24)),
    "#0d1530",
    0,
    true,
  );
  oval(c, -22, -31, 14, 8, "#ffffff70");
}
class Stadium extends Phaser.Scene {
  constructor() {
    super("stadium");
  }
  preload() {
    this.load.on("loaderror", () => {
      document.getElementById("loadError").hidden = false;
    });
    this.load.image("sky", "assets/stad.webp");
    for (let s of squads)
      this.load.spritesheet(s.id, "assets/" + s.id + ".webp", { frameWidth: 256, frameHeight: 256 });
  }
  tex(id, w, h, draw) {
    let t = this.textures.createCanvas(id, w, h);
    draw(t.context);
    t.refresh();
    return t;
  }
  create() {
    this.tex("turf", 2600, 720, grass);
    this.tex("ball", 128, 128, football);
    this.tex("shade", 160, 56, (c) => {
      c.scale(1, 0.35);
      let g = c.createRadialGradient(80, 80, 0, 80, 80, 80);
      g.addColorStop(0.05, "#041827a8");
      g.addColorStop(0.7, "#06233059");
      g.addColorStop(1, "#05222c00");
      oval(c, 80, 80, 80, 80, g);
    });
    this.sky = this.add
      .image(W / 2, 0, "sky")
      .setOrigin(0.5, 0)
      .setDisplaySize(W + 320, 245)
      .setDepth(-4);
    this.turf = this.add
      .image(W / 2, 0, "turf")
      .setOrigin(0.5, 0)
      .setDepth(-3);
    this.views = squads.map((s) => ({
      pic: this.add.sprite(0, 0, s.id, 0).setOrigin(0.5, 0.96875),
      shade: this.add.image(0, 0, "shade").setDepth(-1),
    }));
    this.orb = this.add.image(0, 0, "ball");
    this.dark = this.add.image(0, 0, "shade").setDepth(-1);
    this.layer = this.tex("vfx", W, 720, () => {});
    this.add.image(0, 0, "vfx").setOrigin(0).setDepth(2000);
    this.trail = [];
    this.bits = [];
    this.pan = 0;
    this.acc = 0;
    stadium = this;
    ready();
  }
  burst(x, y, color, n = 14) {
    for (let i = 0; i < n; i++) {
      let a = Math.random() * 6.28,
        k = Math.random() * 290 + 90;
      this.bits.push({
        x,
        y,
        u: k * Math.cos(a),
        v: k * Math.sin(a) - 75,
        color,
        life: 0.28 + Math.random() * 0.34,
      });
    }
  }
  event(type, p) {
    if (type === "goal") {
      for (let i = 0; i < 85; i++)
        this.bits.push({
          x: this.pan + Math.random() * W - W / 2,
          y: -20 - Math.random() * 130,
          u: (Math.random() - 0.5) * 200,
          v: Math.random() * 300 + 120,
          color: ["#ffe434", "#ed2743", "#fff", "#198bff"][i % 4],
          life: 2,
        });
      this.cameras.main.shake(240, 0.006);
    }
    if (type === "start") {
      this.trail = [];
      this.bits = [];
      this.pan = 0;
    }
    if (["shot", "special", "tackle", "save", "pass"].includes(type)) {
      this.burst(
        px(p.x, p.y) + p.face * 30,
        py(p.y) - p.z - 17,
        type === "special" ? "#ffed53" : "#fff",
        type === "special" ? 36 : 10,
      );
      if (type === "special") this.cameras.main.shake(170, 0.004);
    }
  }
  update(_, delta) {
    if (!match || paused || match.phase === "over") return;
    let dt = Math.min(0.067, delta * 0.001);
    this.acc += dt;
    while (this.acc >= 1 / 120) {
      match.tick(1 / 120, input);
      this.acc -= 1 / 120;
    }
    this.draw(dt);
    hud();
  }
  draw(dt) {
    let m = match,
      b = m.ball,
      p = m.me,
      c = this.layer.context,
      bx = px(b.x, b.y),
      by = py(b.y),
      mx = px(p.x, p.y);
    let limit = 1260 - W / 2;
    let target = clamp(bx * 0.69 + mx * 0.31 + b.vx * 0.15, bx - W / 2 + 140, bx + W / 2 - 140);
    this.pan = clamp(this.pan + (target - this.pan) * (1 - Math.exp(-8 * dt)), -limit, limit);
    let offset = Math.round(W / 2 - this.pan);
    let ax = mx + offset,
      ay = py(p.y) - p.z - 42,
      dx = bx + offset,
      dy = by - b.z;
    for (let [el, x, y, r] of [
      [keyBtn("jump"), W - 156, 490, 91],
      [keyBtn("pass"), W - 253, 628, 87],
      [keyBtn("shot"), W - 105, 618, 100],
      [$("stick"), stick?.x ?? 149, stick?.y ?? 579, 130],
    ]) {
      el.classList.toggle("dim", Math.hypot(dx - x, dy - y) < r || Math.hypot(ax - x, ay - y) < r + 20);
    }
    $("matchUI").classList.toggle("celebrate", m.phase === "goal");
    this.sky.x = W / 2 - this.pan * 0.23;
    this.turf.x = offset;
    c.clearRect(0, 0, W, 720);
    c.save();
    c.translate(offset, 0);
    for (let q of m.players) {
      let { pic, shade } = this.views[q.i],
        x = px(q.x, q.y),
        y = py(q.y),
        v = Math.hypot(q.vx, q.vy),
        moving = v > 27;
      let size = (115 + q.y * 0.045) * (q.slot >= 3 ? 1.07 : q.slot === 1 ? 0.96 : 1);
      let frame = q.dive
        ? 7
        : q.stun || q.slide
          ? 4
          : q.kick
            ? q.air
              ? 7
              : q.kick > 0.22
                ? 5
                : 6
            : q.z
              ? 2
              : moving
                ? [1, 2, 3, 2][Math.floor(q.step) % 4]
                : 0;
      let lift = q.z + (q.dive ? 23 : 0) + (moving && [1, 3].includes(frame) ? 4 : 0);
      shade
        .setPosition(x + offset, y + 2)
        .setDisplaySize(size * 0.86, size * 0.27)
        .setAlpha(1 - 0.004 * q.z);
      pic
        .setPosition(Math.round(x + offset), Math.round(y - lift))
        .setDisplaySize(size, size + (frame === 0 ? Math.sin(m.clock * 4 + q.i) * 1.5 : 0))
        .setFrame(frame)
        .setFlipX(q.face < 0)
        .setDepth(y)
        .setRotation(q.stun ? -q.face * 0.52 : q.slide ? q.face * 0.22 : 0);
      if (q === p) {
        let h = y - lift - size * 0.94 - 9;
        let u = clamp(x, 29 - offset, W - 29 - offset);
        if (u === x) {
          c.lineWidth = 4;
          c.strokeStyle = "#ffff62";
          c.beginPath();
          c.ellipse(x, y + 1, 39, 13, 0, 0, Math.PI);
          c.stroke();
          h += Math.sin(m.clock * 6) * 3;
          path(
            c,
            [
              [x - 14, h - 15],
              [x + 14, h - 15],
              [x, h + 3],
              [x - 14, h - 15],
            ],
            "#142236",
            5,
          );
          path(
            c,
            [
              [x - 14, h - 15],
              [x + 14, h - 15],
              [x, h + 3],
            ],
            "#ffec32",
            0,
            true,
          );
        } else {
          let d = Math.sign(x - u);
          path(
            c,
            [
              [u - 12 * d, y - 37],
              [u + 11 * d, y - 19],
              [u - 12 * d, y],
            ],
            "#ffe346",
            0,
            true,
          );
        }
      }
    }
    this.dark
      .setPosition(offset + bx, by + 3)
      .setDisplaySize(51, 18)
      .setAlpha(1 - b.z * 0.003);
    let size = 36 + b.y * 0.009 + b.z * 0.043;
    this.orb
      .setDisplaySize(size, size)
      .setPosition(bx + offset, by - b.z)
      .setRotation(b.spin)
      .setDepth(2400);
    if (b.shot || b.special) {
      this.trail.unshift([bx, by - b.z]);
      this.trail.length = Math.min(this.trail.length, 14);
      for (let i = this.trail.length - 1; i > 0; i--) {
        let f = 1 - i / 15;
        c.globalAlpha = f * 0.74;
        c.lineCap = "round";
        let dots = [this.trail[i], this.trail[i - 1]];
        if (b.special) path(c, dots, b.last.team ? "#0cf" : "#ff450b", f * 43);
        path(c, dots, b.special ? "#fff455" : "#fff", f * (b.special ? 23 : 10));
        if (b.special) {
          path(c, dots, "#fff", f * 10);
          for (let side of [-1, 1]) {
            const zig = dots.map(([x, y], j) => [
              x,
              y + side * (18 + 10 * Math.sin((i - j) * 7.8 + m.clock * 60)),
            ]);
            path(c, zig, "#fffdd3", 2.7);
          }
        }
      }
      c.globalAlpha = 1;
      if (b.special) {
        let g = c.createRadialGradient(bx, by - b.z, 15, bx, by - b.z, 50);
        g.addColorStop(0, "#ffffbafb");
        g.addColorStop(1, "#ffe80000");
        oval(c, bx, by - b.z, 50, 50, g);
      }
    } else this.trail.length = 0;
    for (let a of this.bits) {
      a.life -= dt;
      a.x += a.u * dt;
      a.y += a.v * dt;
      a.v += dt * 530;
      c.globalAlpha = clamp(a.life * 5, 0, 1);
      path(
        c,
        [
          [a.x, a.y],
          [a.x - a.u * 0.04, a.y - a.v * 0.025],
        ],
        a.color,
        5,
      );
    }
    this.bits = this.bits.filter((a) => a.life > 0);
    c.restore();
    this.layer.refresh();
  }
}
