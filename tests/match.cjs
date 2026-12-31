"use strict";
const { Match, squads } = require("../js/match.js");
const assert = require("node:assert/strict");
const idle = { x: 0, y: 0 };
function advance(m, n, input = idle) {
  for (let i = 0; i < n; i++) m.tick(1 / 120, input);
}
assert.equal(new Set(squads.map((p) => p.id)).size, 10);
for (const t of [0, 1]) {
  const m = new Match();
  m.restart(t);
  const p = m.ball.owner;
  m.waiting = false;
  m.jump(p);
  advance(m, 28);
  assert.ok(p.z > 50 && m.ball.z > p.z);
  m.strike(p);
  assert.ok(m.ball.special);
  assert.equal(m.power[t], 0);
  assert.equal(Math.sign(m.ball.vx), p.dir);
  assert.equal(m.shots[t], 1);
  advance(m, 1);
  assert.ok(m.power[t] > 0 && m.power[t] < 1);
}
for (const i of [0, 1, 2, 3]) {
  const m = new Match(i);
  assert.equal(m.me, m.ball.owner);
  advance(m, 120);
  assert.equal(m.time, 90);
  advance(m, 38, { x: 1, y: 0 });
  assert.ok(m.me.x > 30);
  m.action("pass", { x: 0, y: 1 });
  assert.equal(m.ball.target.team, 0);
  assert.notEqual(m.ball.target, m.me);
  const t = m.ball.target;
  m.possess(t);
  m.action("pass");
  advance(m, 23);
  assert.equal(m.ball.target, m.me);
}
for (let [y, z, goal] of [
  [20, 30, true],
  [185, 39, false],
  [30, 132, false],
]) {
  let m = new Match();
  m.waiting = false;
  Object.assign(m.ball, { x: 959, y, z, vx: 700, owner: null });
  advance(m, 1);
  assert.equal(m.phase === "goal", goal);
  if (goal) {
    assert.equal(m.score[0], 1);
    advance(m, 242);
    assert.equal(m.ball.owner.team, 1);
  } else assert.ok(m.ball.vx < 0);
}
let a = new Match();
a.possess(a.players[5]);
a.waiting = false;
Object.assign(a.players[5], { x: a.me.x + 58, y: a.me.y });
a.grace = 0;
a.action("shot");
advance(a, 1);
assert.equal(a.me, a.ball.owner);
let saved = new Match();
saved.waiting = false;
Object.assign(saved.ball, { x: 870, y: 0, z: 25, vx: 850, shot: true, owner: null });
advance(saved, 1);
assert.equal(saved.saves[1], 1);
assert.equal(saved.ball.owner.slot, 4);
advance(saved, 86);
assert.ok(saved.ball.target);
assert.equal(saved.ball.target.team, 1);
for (let i = 0; i < 4; i++) {
  const m = new Match(i);
  let events = new Set();
  m.report = (k) => events.add(k);
  for (let frame = 0; frame < 18000 && m.phase !== "over"; frame++) {
    let p = m.me,
      b = m.ball,
      own = b.owner === p,
      dx = own ? 100 : b.x - p.x,
      dy = own ? 0 : b.y - p.y,
      l = Math.hypot(dx, dy) || 1;
    if (own && p.held > 0.27 && p.z === 0 && m.power[0] === 1) m.action("jump");
    if (own && (p.z > 65 || (p.x > 510 && p.held > 0.18))) m.action("shot");
    if (!own && l < 75 && b.owner?.team === 1) m.action("shot");
    m.tick(1 / 120, { x: dx / l, y: dy / l });
    for (const q of [...m.players, m.ball]) assert.ok(Number.isFinite(q.x + q.y + q.z) && q.z >= 0);
  }
  assert.equal(m.phase, "over");
  assert.ok(events.has("special") && events.has("goal") && events.has("end"));
  assert.ok(m.shots.every((s) => s > 0));
}
console.log("OK: 10 players, shooting, jumping, passes, tackles, saves, scoring, 4 full matches");
