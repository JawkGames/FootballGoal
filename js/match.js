"use strict";
// World coordinates are in pitch units. Height z is independent of the screen projection.
const squads = [
  ["arda", "Arda", 10, "Forvet", "Bitirici", 85, 98, 84, 72],
  ["efe", "Efe", 7, "Kanat", "Süratli", 99, 78, 79, 62],
  ["can", "Can", 8, "Orta saha", "Oyun kurucu", 87, 83, 99, 78],
  ["bora", "Bora", 4, "Defans", "Duvar", 73, 89, 72, 99],
  ["mert", "Mert", 1, "Kaleci", "Refleks", 84, 70, 85, 97],
  ["ren", "Ren", 10, "Forvet", "Keskin nişancı", 86, 97, 85, 72],
  ["hiro", "Hiro", 11, "Kanat", "Sprinter", 98, 80, 80, 62],
  ["sora", "Sora", 8, "Orta saha", "Maestro", 88, 81, 98, 80],
  ["kai", "Kai", 5, "Defans", "Kaya", 74, 87, 75, 98],
  ["daiki", "Daiki", 1, "Kaleci", "Panter", 85, 71, 84, 96],
].map(([id, name, no, role, perk, speed, shot, pass, def], i) => ({
  id,
  name,
  no,
  role,
  perk,
  speed,
  shot,
  pass,
  def,
  i,
  slot: i % 5,
  team: i < 5 ? 0 : 1,
  dir: i < 5 ? 1 : -1,
}));
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const END = 960,
  SIDE = 356,
  MOUTH = 126,
  BAR = 105;
class Match {
  constructor(selected = 0, report = () => {}, duration = 90) {
    this.report = report;
    this.time = duration;
    this.score = [0, 0];
    this.shots = [0, 0];
    this.saves = [0, 0];
    this.power = [1, 1];
    this.players = squads.map((s) => ({ ...s }));
    this.me = this.players[selected];
    this.clock = 0;
    this.restart(0);
  }
  restart(team) {
    this.phase = "play";
    this.waiting = team === 0 && this.clock === 0;
    this.call = 0;
    this.lock = 0;
    for (const p of this.players) {
      let [x, y] = [
        [-245, 0],
        [-345, -212],
        [-410, 193],
        [-660, 0],
        [-900, 0],
      ][p.slot];
      Object.assign(p, {
        x: x * p.dir,
        y,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        face: p.dir,
        step: 0,
        stun: 0,
        kick: 0,
        dive: 0,
        slide: 0,
        wait: 0,
        cool: 0,
        held: 0,
        air: false,
      });
    }
    const p = team ? this.players[5] : this.me;
    if (p.slot !== 0) Object.assign(this.players[0], { x: p.x, y: p.y });
    p.x = -34 * p.dir;
    p.y = 0;
    this.ball = {
      x: 0,
      y: 0,
      z: 14,
      vx: 0,
      vy: 0,
      vz: 0,
      owner: p,
      last: p,
      spin: 0,
      special: false,
      shot: false,
      target: null,
    };
    this.grace = team === 0 ? 1.08 : 0.75;
    this.report("start", team);
  }
  possess(p) {
    let b = this.ball;
    Object.assign(b, { owner: p, last: p, target: null, shot: false, special: false, vx: 0, vy: 0, vz: 0 });
    p.held = 0;
    p.slide = 0;
    this.grace = 0.34;
    if (p === this.me) this.report("gain", p);
  }
  jump(p) {
    if (p.z || p.stun > 0 || p.slide > 0 || p.kick > 0 || p.wait > 0) return;
    p.vz = 442;
    p.z = 0.1;
    p.wait = 0.91;
    this.report("jump", p);
  }
  aimPass(p, input) {
    let best,
      score = -Infinity;
    for (let t of this.players) {
      if (t.team !== p.team || t === p || t.slot === 4 || t.stun > 0) continue;
      let d = dist(p, t) || 1,
        dx = (t.x - p.x) / d,
        dy = (t.y - p.y) / d;
      let n = input.x || input.y ? (dx * input.x + dy * input.y) * 3 : dx * p.dir;
      n -= Math.abs(d - 350) / 800;
      if (n > score) {
        score = n;
        best = t;
      }
    }
    return best;
  }
  strike(p, target = null, aim = 0) {
    const b = this.ball,
      dir = p.dir,
      team = p.team;
    let air = p.z > 4 || p.vz > 0,
      special = !target && air && this.power[team] >= 1;
    let speed = p.slot === 4 ? 940 : target ? 450 + p.pass * 3 : special ? 1400 : 620 + p.shot * 3.4;
    let gx = dir * (END + 10),
      gy = aim
        ? clamp(aim, -1, 1) * 96
        : (this.players[(1 - team) * 5 + 4].y >= 0 ? -1 : 1) * (62 + (p.shot - 70) * 0.84);
    if (target) {
      let lead = (clamp(dist(p, target) / speed, 0, 0.45) * p.pass) / 115;
      gx = clamp(target.x + target.vx * lead, -END + 25, END - 25);
      gy = clamp(target.y + target.vy * lead, -SIDE + 10, SIDE - 10);
    } else this.shots[team]++;
    let dx = gx - p.x,
      dy = gy - p.y,
      d = Math.hypot(dx, dy) || 1;
    p.face = Math.sign(dx) || dir;
    p.kick = 0.29;
    p.air = air;
    p.cool = 0.26;
    let z = air ? Math.min(126, 34 + p.z) : 16;
    Object.assign(b, {
      x: clamp(p.x + (dx / d) * 28, -END + 1, END - 1),
      y: p.y + (dy / d) * 28,
      z,
      vx: (dx / d) * speed,
      vy: (dy / d) * speed,
      vz: p.slot === 4 ? clamp(d * 0.45, 235, 380) : target ? 85 : air ? -75 : 165,
      owner: null,
      target,
      special,
      last: p,
      shot: !target,
    });
    this.lock = 0.13;
    this.call = 0;
    if (special) this.power[team] = 0;
    this.report(special ? "special" : target ? "pass" : "shot", p);
  }
  action(key, input = { x: 0, y: 0 }) {
    if (this.phase !== "play") return;
    let p = this.me,
      b = this.ball;
    this.waiting = false;
    if (p.stun > 0 || p.slide > 0) return;
    if (key === "jump") {
      this.jump(p);
      return;
    }
    if (p.cool > 0 && !(key === "pass" && b.owner?.team === 0 && b.owner !== p)) return;
    if (b.owner === p || (!b.owner && dist(p, b) < 68 && Math.abs(b.z - p.z - 30) < 60 && b.last !== p)) {
      if (key === "pass") {
        let t = this.aimPass(p, input);
        if (t) this.strike(p, t);
      } else this.strike(p, null, input.y);
    } else if (key === "pass") {
      this.call = 1.6;
      this.report("call", p);
    } else if (p.z === 0) {
      let d = dist(p, b) || 1;
      let dx = d < 190 ? (b.x - p.x) / d : input.x || p.face,
        dy = d < 190 ? (b.y - p.y) / d : input.y;
      p.slide = 0.23;
      p.cool = 0.68;
      p.face = Math.sign(dx) || p.dir;
      p.vx = dx * 540;
      p.vy = dy * 540;
      this.report("slide", p);
    }
  }
  drive(p, x, y, pace, dt) {
    if (p.slide > 0) return;
    if (p.stun > 0 || p.dive > 0) {
      p.vx = p.vy = 0;
      return;
    }
    const speed = pace * (132 + p.speed * 1.95),
      blend = Math.min(1, dt * (p.z ? 6 : 14));
    p.vx += (x * speed - p.vx) * blend;
    p.vy += (y * speed - p.vy) * blend;
    if (Math.abs(p.vx) > 23 && p.kick <= 0) p.face = Math.sign(p.vx);
  }
  ai(p, hunter, dt) {
    let b = this.ball,
      d = p.dir,
      own = b.owner === p,
      allied = b.owner?.team === p.team;
    let x = p.x,
      y = p.y,
      pace = 0.76,
      range = END - p.x * d;
    if (own) {
      if (p.team === 0 && p.slot !== 4 && this.call > 0 && p.held > 0.16 && p.z === 0) {
        this.strike(p, this.me);
        return;
      }
      if (p.slot === 4) {
        if (p.held > 0.66) {
          const rank = (t) =>
            Math.min(...this.players.filter((q) => q.team !== t.team).map((q) => dist(q, t))) -
            Math.abs(dist(t, p) - 570) * 0.45;
          let target = this.players
            .filter((t) => t.team === p.team && t.slot !== 4 && t.stun <= 0)
            .sort((a, b) => rank(b) - rank(a))[0];
          if (target) this.strike(p, target);
        }
        return this.drive(p, 0, 0, 0, dt);
      }
      let near = this.players
        .filter((t) => t.team !== p.team && t.slot !== 4 && t.stun <= 0)
        .sort((a, c) => dist(p, a) - dist(p, c))[0];
      if (p.held > 0.28 && range < 475 && this.power[p.team] >= 1 && p.z === 0) this.jump(p);
      if (
        (p.z > 53 && range < 580) ||
        (range < 365 && p.held > 0.25 && p.z === 0) ||
        (range < 125 && p.held > 0.11)
      ) {
        this.strike(p);
        return;
      }
      if (near && dist(p, near) < 116 && range > 480 && p.held > 0.54) {
        let t = this.aimPass(p, { x: d, y: 0 });
        if (t && t.x * d > p.x * d - 70) {
          this.strike(p, t);
          return;
        }
      }
      x = d * END;
      y = Math.sin(this.clock * 2.3 + p.i) * 78;
      pace = 0.88;
    } else if (p.slot === 4) {
      x = -d * 901;
      y = clamp(b.y * 0.58, -99, 99);
      if (b.shot && b.vx * d < 0 && Math.abs(b.vx) > 40) {
        const eta = (x - b.x) / b.vx;
        if (eta > 0 && eta < (b.special ? 0.34 : 0.29)) y = clamp(b.y + b.vy * eta, -105, 105);
      }
      if (!b.owner && !b.shot && Math.abs(b.x - x) < 140 && Math.abs(b.y) < 170) {
        x = b.x;
        y = b.y;
      }
      pace = b.special ? 0.34 : 0.67;
      p.face = d;
    } else if (b.target === p) {
      x = b.x + b.vx * 0.085;
      y = b.y + b.vy * 0.085;
      pace = 0.92;
    } else if (hunter && !allied) {
      x = b.x + (b.owner ? b.owner.vx : b.vx) * 0.086;
      y = b.y + (b.owner ? b.owner.vy : b.vy) * 0.086;
      pace = 0.91;
    } else {
      let lane = [0, -225, 210, 0][p.slot];
      x = clamp(
        b.x * [0.62, 0.68, 0.65, 0.48][p.slot] +
          d * (allied ? [304, 196, 6, -335] : [82, -54, -186, -418])[p.slot],
        -798,
        798,
      );
      y = clamp(lane + b.y * (p.slot === 3 ? 0.68 : 0.31), -300, 300);
      if (p.slot === 0) y += Math.sin(this.clock * 1.4) * 88;
    }
    let dx = x - p.x,
      dy = y - p.y,
      len = Math.max(40, Math.hypot(dx, dy));
    this.drive(p, dx / len, dy / len, pace, dt);
    if (p.slot === 4) p.face = d;
  }
  tick(dt, input) {
    if (this.phase === "over") return;
    if (this.phase === "goal") {
      if ((this.breakTime -= dt) <= 0) {
        if (this.time <= 0) this.finish();
        else this.restart(1 - this.scored);
      }
      return;
    }
    if (this.waiting) {
      if (input.x || input.y) this.waiting = false;
      else return;
    }
    this.time = Math.max(0, this.time - dt);
    this.clock += dt;
    this.call -= dt;
    this.grace -= dt;
    this.lock -= dt;
    const b = this.ball,
      ps = this.players;
    for (let t = 0; t < 2; t++) {
      this.power[t] = Math.min(1, this.power[t] + dt / 9);
      let hunter = ps
        .filter((p) => p !== this.me && p.team === t && p.slot !== 4 && p.stun <= 0)
        .sort((a, c) => dist(a, b) - dist(c, b))[0];
      for (let p of ps.filter((p) => p.team === t)) {
        for (let k of ["stun", "kick", "dive", "wait", "cool", "slide"]) p[k] = Math.max(0, p[k] - dt);
        if (p === b.owner) p.held += dt;
        if (p === this.me) this.drive(p, input.x, input.y, 1, dt);
        else this.ai(p, p === hunter, dt);
        p.x = clamp(p.x + p.vx * dt, -END + 16, END - 16);
        p.y = clamp(p.y + p.vy * dt, -SIDE + 5, SIDE - 5);
        p.vz -= 1130 * dt;
        p.z = Math.max(0, p.z + p.vz * dt);
        if (!p.z) p.vz = 0;
        p.step += (Math.hypot(p.vx, p.vy) * dt) / 25;
      }
    }
    for (let i = 0; i < ps.length; i++)
      for (let j = i + 1; j < ps.length; j++) {
        let p = ps[i],
          q = ps[j],
          d = dist(p, q);
        if (d >= 43 || d < 0.01 || Math.abs(p.z - q.z) > 26) continue;
        let dx = ((p.x - q.x) / d) * (43 - d) * 0.5,
          dy = ((p.y - q.y) / d) * (43 - d) * 0.5;
        for (let [r, s] of [
          [p, 1],
          [q, -1],
        ]) {
          r.x = clamp(r.x + dx * s, -END + 16, END - 16);
          r.y = clamp(r.y + dy * s, -SIDE + 5, SIDE - 5);
        }
      }
    if (b.owner) {
      let p = b.owner;
      b.x = clamp(p.x + p.face * 33, -END + 4, END - 4);
      b.y = p.y + 4;
      b.z = p.z
        ? 16 + p.z + Math.sin(((p.z / 110) * Math.PI) / 2) * 22
        : 14 + Math.abs(Math.sin(p.step * 1.55)) * 6;
      b.spin += (p.vx * dt) / 15;
      if (this.grace <= 0 && p.z < 18 && p.slot !== 4) {
        for (let q of ps) {
          if (q.team === p.team || q.stun || q.z > 15 || (q.cool > 0 && !q.slide)) continue;
          if (
            dist(p, q) < (q.slide ? 89 : 38 + q.def * 0.16) &&
            (q !== this.me || q.slide || dist(q, b) < 38)
          ) {
            p.stun = q.slide ? 0.56 : 0.36;
            p.vx = p.vy = 0;
            this.possess(q);
            this.report("tackle", q);
            break;
          }
        }
      }
    } else this.freeBall(dt);
    if (!this.time && this.phase === "play") this.finish();
  }
  freeBall(dt) {
    const b = this.ball;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.spin += (b.vx * dt) / 15;
    b.vz -= (b.special ? 170 : 735) * dt;
    b.z += b.vz * dt;
    if (b.z < 14) {
      b.z = 14;
      b.vz = Math.abs(b.vz) > 0.1 && b.vz < -60 ? -b.vz * 0.42 : 0;
    }
    const drag = Math.exp(-dt * (b.special ? 0.095 : b.shot ? 0.355 : b.z > 14 ? 0.6 : 1.58));
    b.vx *= drag;
    b.vy *= drag;
    if (Math.abs(b.y) > SIDE) {
      b.y = clamp(b.y, -SIDE, SIDE);
      b.vy *= -0.7;
      b.target = null;
    }
    if (Math.abs(b.x) >= END) {
      if (Math.abs(b.y) < MOUTH && b.z < BAR) {
        this.scored = b.x > 0 ? 0 : 1;
        this.score[this.scored]++;
        this.phase = "goal";
        this.breakTime = 2;
        b.x = Math.sign(b.x) * (END + 34);
        this.report("goal", this.scored);
        return;
      }
      b.x = clamp(b.x, -END, END);
      b.vx *= -0.61;
      b.special = b.shot = false;
      b.target = null;
      this.report("post");
    }
    for (let p of this.players) {
      if (p.stun > 0 || p.dive > 0 || (b.last === p && (this.lock > 0 || p.cool > 0))) continue;
      let keeper = p.slot === 4;
      if (b.last.slot === 4 && b.target && dist(p, b.last) < 195) continue;
      if (b.shot && b.last.team === p.team && Math.abs(b.vx) > 160) continue;
      let radius = keeper ? (b.special ? 35 : 47) : b.shot ? 23 : b.target === p ? 62 : 40;
      if (dist(p, b) > radius || b.z > p.z + (keeper ? 106 : 58) || b.z < p.z - 4) continue;
      if (b.special && !keeper) {
        p.stun = 0.45;
        continue;
      }
      if (keeper && b.shot) {
        p.dive = 0.4;
        this.saves[p.team]++;
        this.report("save", p);
      }
      this.possess(p);
      return;
    }
  }
  finish() {
    this.phase = "over";
    this.report("end");
  }
}
if (typeof module !== "undefined") module.exports = { Match, squads };
