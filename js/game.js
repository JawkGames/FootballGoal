"use strict";
const $ = (id) => document.getElementById(id),
  keyBtn = (k) => document.querySelector("[data-key=" + k + "]");
const W = Math.round(
  clamp((720 * Math.max(innerWidth, innerHeight)) / Math.min(innerWidth, innerHeight), 1280, 1660),
);
let rotated, zoom;
function layout() {
  rotated = innerHeight > innerWidth;
  zoom = Math.min(Math.max(innerWidth, innerHeight) / W, Math.min(innerWidth, innerHeight) / 720);
  $("stage").style.width = W + "px";
  $("stage").style.transform =
    "translate(-50%,-50%) rotate(" + (rotated ? 90 : 0) + "deg) scale(" + zoom + ")";
}
layout();
addEventListener("resize", layout);
const icons = {
  kit: "M9 3 3 5 0 10l5 3 1-2v11h12V11l1 2 5-3-3-5-6-2a3 3 0 0 1-6 0",
  full: "M3 3h7v3H6v4H3zm11 0h7v7h-3V6h-4zM3 14h3v4h4v3H3zm15 0h3v7h-7v-3h4z",
  play: "M5 2v20L22 12Z",
  pause: "M5 3h5v18H5zm9 0h5v18h-5z",
  back: "M12 2 2 12l10 10 3-3-5-5h12v-4H10l5-5z",
  sound: "M2 9h4l6-5v16l-6-5H2zm13-2a6 6 0 010 10l-1-2a4 4 0 000-6zm3-4a11 11 0 010 18l-1-2a9 9 0 000-14z",
  mute: "M2 9h4l6-5v16l-6-5H2zm13 0 1-2 3 3 3-3 1 2-3 3 3 3-1 2-3-3-3 3-1-2 3-3z",
  pad: "M7 5h10q4 0 5 6l1 6q-1 6-7 0H8q-6 6-7 0l1-6q1-6 5-6M6 9v2H4v2h2v2h2v-2h2v-2H8V9zm10 2a1.5 1.5 0 100 3 1.5 1.5 0 000-3m3-3a1.5 1.5 0 100 3 1.5 1.5 0 000-3",
  jump: "M2 12 12 2l10 10h-6v7H8v-7zm4 9h12v2H6z",
  pass: "M2 6h9v-4l11 10-11 10v-5H4l3-4H1l3-3H0z",
  shot: "M12 1a11 11 0 100 22 11 11 0 000-22m0 6-5 4 2 6h6l2-6zm-2-4L5 7l-1 4-1-2 2-4zm4 0 5 2 2 4-1 2-1-4zm-10 11 3 4 3 2-4-1zm16 0-2 5-4 1 3-2z",
  bolt: "M14 0 2 14h8L8 24l14-15h-9l4-9z",
};
const ico = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="' + icons[k] + '"/></svg>';
for (let el of document.querySelectorAll("[data-icon]")) el.innerHTML = ico(el.dataset.icon);
let selected = 0,
  muted = false,
  match = null,
  paused = false,
  stadium,
  mode = "home",
  ac,
  toastUntil = 0;
try {
  selected = clamp(parseInt(localStorage.fgPick) || 0, 0, 3);
  muted = localStorage.fgMuted === "yes";
} catch {}
function soundIcon() {
  $("sound").innerHTML = ico(muted ? "mute" : "sound");
}
soundIcon();
function tone(freq, to, duration, level = 0.055, type = "sine", delay = 0) {
  if (muted || !ac) return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    at = ac.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  o.frequency.exponentialRampToValueAtTime(to, at + duration);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(level, at + 0.009);
  g.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  o.connect(g);
  g.connect(ac.destination);
  o.start(at);
  o.stop(at + duration + 0.02);
}
function audio() {
  try {
    if (!ac) ac = new AudioContext();
    if (ac.state === "suspended") ac.resume();
  } catch {}
}
function cheer() {
  if (!ac || muted) return;
  let buffer = ac.createBuffer(1, ac.sampleRate * 1.7, ac.sampleRate),
    a = buffer.getChannelData(0);
  for (let i = 0; i < a.length; i++)
    a[i] = (Math.random() - 0.5) * Math.min(1, i / 2400) * (1 - i / a.length) ** 1.3;
  let s = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = ac.createGain();
  f.type = "bandpass";
  f.frequency.value = 810;
  g.gain.value = 0.42;
  s.buffer = buffer;
  s.connect(f);
  f.connect(g);
  g.connect(ac.destination);
  s.start();
}
function ready() {
  if (!$("loadError").hidden) return;
  for (const player of squads) {
    let img = new Image();
    img.src = "assets/" + player.id + ".webp";
  }
  $("start").disabled = false;
  $("start").innerHTML = ico("play") + "MAÇA BAŞLA";
}
function page(name) {
  mode = name;
  clearInput();
  for (let id of ["home", "matchUI", "lineup", "modal"]) $(id).hidden = id !== name;
  $("tools").hidden = name !== "home";
  if (name === "modal") $("matchUI").hidden = false;
}
function roster(team) {
  page("lineup");
  $("teams").children[team].classList.add("active");
  $("teams").children[1 - team].classList.remove("active");
  $("cards").className = team ? "away" : "";
  $("cards").innerHTML = squads
    .filter((s) => s.team === team)
    .map((s) => {
      let stats = ["Hız", "Şut", "Pas", "Savunma"]
        .map((k, i) => {
          let v = [s.speed, s.shot, s.pass, s.def][i];
          return "<label>" + k + '<i><u style="width:' + v + '%"></u></i>' + v + "</label>";
        })
        .join("");
      return (
        '<button data-player="' +
        s.i +
        '" ' +
        (team || s.slot === 4 ? "disabled " : "") +
        'class="' +
        (selected === s.i ? "active" : "") +
        '"><b>' +
        s.no +
        '</b><div class="pic" style="background-image:url(assets/' +
        s.id +
        '.webp)"></div><strong>' +
        s.name.toLocaleUpperCase(team ? "en" : "tr") +
        "</strong><small>" +
        s.role +
        " · " +
        s.perk +
        "</small>" +
        stats +
        "</button>"
      );
    })
    .join("");
  $("selection").innerHTML = team
    ? "Japonya • Rakip takım"
    : "<span>" +
      squads[selected].name +
      ' ile oynayacaksın. Kaleciyi bilgisayar yönetir.</span><button class="primary" data-go="start">MAÇA BAŞLA</button>';
}
function modal(html) {
  page("modal");
  $("modal").innerHTML = html;
}
function help() {
  let back = match ? "pause" : "home";
  modal(
    '<h1>KONTROLLER</h1><div class="rules">' +
      [
        ["pad", "Hareket", "Soldaki çubuğu sürükle veya yön tuşlarını kullan. Tam itince oyuncun koşar."],
        ["pass", "Pas · X", "Yön verip pas at. Top arkadaşındaysa tekrar basarak pas iste."],
        [
          "shot",
          "Şut · Z",
          "Yukarı veya aşağı yönle köşeyi seç. Top rakipteyken bu tuşla kayarak müdahale et.",
        ],
        ["jump", "Zıpla · Boşluk", "Topla koşarken zıpla. Topu havaya kaldırıp savunmanın üzerinden geç."],
        [
          "full",
          "Maç · 90 saniye",
          "Türkiye sağ kaleye hücum eder. Duraklatmak için Esc, tam ekran için O tuşuna bas.",
        ],
        [
          "bolt",
          "Yıldırım şutu",
          "Sarı gösterge doluyken topla zıpla ve havada şut çek. İki takımın da gücü 9 saniyede yenilenir.",
        ],
      ]
        .map(([icon, h, p]) => "<div><h2>" + ico(icon) + h + "</h2><p>" + p + "</p></div>")
        .join("") +
      '</div><button data-go="' +
      back +
      '">GERİ</button>',
  );
  if (!match) $("matchUI").hidden = true;
}
function pause() {
  if (!match || match.phase === "over") return;
  paused = true;
  modal(
    '<h1>MOLA</h1><div class="row result">' +
      match.score.join(" – ") +
      '</div><button data-go="resume" class="primary">' +
      ico("play") +
      'DEVAM ET</button><div class="row"><button data-go="help">KONTROLLER</button><button class="square" data-go="sound" aria-label="Ses">' +
      ico(muted ? "mute" : "sound") +
      '</button><button data-go="home">ANA MENÜ</button></div>',
  );
}
function end() {
  paused = true;
  let [a, b] = match.score;
  modal(
    "<h1>" +
      (a > b ? "KAZANDIN!" : a === b ? "BERABERE" : "MAÇ BİTTİ") +
      '</h1><div class="row result"><i class="flag tr"></i>' +
      a +
      " – " +
      b +
      '<i class="flag jp"></i></div><p>Şutlar &nbsp; ' +
      match.shots.join(" – ") +
      " &nbsp; • &nbsp; Kurtarışlar &nbsp; " +
      match.saves.join(" – ") +
      '</p><div class="row"><button data-go="home">ANA MENÜ</button><button data-go="start" class="primary">RÖVANŞ</button></div>',
  );
}
function toast(s, t, big = false) {
  $("toast").textContent = s;
  $("toast").className = big ? "big" : "";
  toastUntil = performance.now() + t;
}
function report(type, p) {
  stadium.event(type, p);
  switch (type) {
    case "goal":
      toast(p ? "JAPONYA GOL!" : "GOOOL!", 1760, true);
      cheer();
      tone(1130, 900, 0.6, 0.07);
      break;
    case "start":
      tone(1600, 2000, 0.34);
      toast(p ? "JAPONYA BAŞLIYOR" : "", p ? 900 : 0);
      break;
    case "call":
      toast("PAS İSTEĞİ", 390);
      tone(1050, 1210, 0.13);
      break;
    case "save":
      tone(154, 53, 0.24, 0.11);
      toast(p.name.toLocaleUpperCase("tr") + " KURTARDI!", 640);
      break;
    case "special":
      tone(170, 46, 0.51, 0.16, "triangle");
      tone(1460, 90, 0.55, 0.08, "sawtooth");
      toast("YILDIRIM ŞUTU!", 620);
      break;
    case "jump":
      tone(200, 515, 0.18, 0.035);
      break;
    case "pass":
    case "tackle":
    case "slide":
    case "shot":
    case "post":
      tone(type === "shot" ? 207 : 132, 40, 0.17, 0.14, "triangle");
      break;
    case "end":
      tone(1800, 1690, 0.38);
      tone(1650, 1750, 0.6, 0.06, "sine", 0.4);
      end();
      break;
  }
}
function set(el, s) {
  if (el.textContent !== s) el.textContent = s;
}
function hud() {
  let m = match,
    p = m.me,
    b = m.ball,
    t = Math.ceil(m.time);
  set($("timer"), "0" + Math.floor(t / 60) + ":" + ("0" + (t % 60)).slice(-2));
  set($("score"), m.score.join(" – "));
  if (m.waiting) set($("toast"), "BAŞLAMAK İÇİN HAREKET ET  ››");
  else if (performance.now() > toastUntil) set($("toast"), "");
  $("charge").style.width = 100 * m.power[0] + "%";
  let special = m.power[0] === 1 && p.z > 0 && p === b.owner;
  let attack = b.owner === p || (!b.owner && dist(p, b) < 68);
  keyBtn("shot").classList.toggle("ready", special);
  set(keyBtn("shot").lastElementChild, special ? "YILDIRIM" : attack ? "ŞUT" : "KAY");
  set(keyBtn("pass").lastElementChild, b.owner !== p && b.owner?.team === 0 ? "İSTE" : "PAS");
}
let input = { x: 0, y: 0 },
  keys = new Set(),
  stick = null;
function clearInput() {
  keys.clear();
  stick = null;
  input.x = input.y = 0;
  $("nub").style.transform = "";
  $("stick").removeAttribute("style");
  document.querySelectorAll(".pressed").forEach((e) => e.classList.remove("pressed"));
}
function coords(e) {
  let x = (e.clientX - innerWidth / 2) / zoom,
    y = (e.clientY - innerHeight / 2) / zoom;
  return { x: W / 2 + (rotated ? y : x), y: 360 + (rotated ? -x : y) };
}
$("stickzone").onpointerdown = (e) => {
  if (stick || paused) return;
  const p = coords(e),
    regular = Math.hypot(p.x - 149, p.y - 579) < 115;
  stick = {
    id: e.pointerId,
    x: regular ? 149 : clamp(p.x, 90, W * 0.4),
    y: regular ? 579 : clamp(p.y, 360, 630),
  };
  $("stick").style.left = stick.x - 97 + "px";
  $("stick").style.bottom = 720 - stick.y - 97 + "px";
  e.currentTarget.setPointerCapture(e.pointerId);
  moveStick(e);
};
function moveStick(e) {
  if (stick?.id !== e.pointerId) return;
  const p = coords(e),
    x = p.x - stick.x,
    y = p.y - stick.y,
    l = Math.hypot(x, y),
    d = Math.max(l, 53);
  input.x = l < 8 ? 0 : x / d;
  input.y = l < 8 ? 0 : y / d;
  $("nub").style.transform = "translate(" + input.x * 57 + "px," + input.y * 57 + "px)";
}
$("stickzone").onpointermove = moveStick;
$("stickzone").onlostpointercapture = (e) => {
  if (stick?.id === e.pointerId) clearInput();
};
for (let el of document.querySelectorAll("[data-key]")) {
  el.onpointerdown = (e) => {
    e.preventDefault();
    if (!match || paused) return;
    el.setPointerCapture(e.pointerId);
    el.classList.add("pressed");
    match.action(el.dataset.key, input);
  };
  el.onlostpointercapture = () => el.classList.remove("pressed");
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    else if (document.documentElement.webkitRequestFullscreen)
      document.documentElement.webkitRequestFullscreen();
  } catch {}
}
function go(cmd) {
  audio();
  if (cmd !== "sound") tone(450, 720, 0.08, 0.035);
  switch (cmd) {
    case "start":
      if (!stadium) return;
      page("matchUI");
      paused = false;
      match = new Match(selected, report);
      $("who").textContent = match.me.no + "  " + match.me.name.toLocaleUpperCase("tr");
      stadium.draw(0);
      hud();
      break;
    case "sound":
      muted = !muted;
      soundIcon();
      tone(560, 810, 0.13);
      try {
        localStorage.fgMuted = muted ? "yes" : "no";
      } catch {}
      if (paused && match) pause();
      break;
    case "full":
      fullscreen();
      break;
    case "pause":
      pause();
      break;
    case "resume":
      paused = false;
      page("matchUI");
      break;
    case "home":
      match = null;
      paused = false;
      page("home");
      break;
    case "team":
    case "tr":
      roster(0);
      break;
    case "jp":
      roster(1);
      break;
    case "help":
      help();
      break;
  }
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("button");
  if (!b || b.disabled) return;
  if (b.dataset.go) go(b.dataset.go);
  if (b.dataset.player != null) {
    selected = Number(b.dataset.player);
    try {
      localStorage.fgPick = selected;
    } catch {}
    roster(0);
    tone(550, 750, 0.1);
  }
});
function keysMove() {
  if (stick) return;
  const held = (a, b) => keys.has(a) || keys.has(b);
  let x = held("KeyD", "ArrowRight") - held("KeyA", "ArrowLeft"),
    y = held("KeyS", "ArrowDown") - held("KeyW", "ArrowUp"),
    d = Math.hypot(x, y) || 1;
  input.x = x / d;
  input.y = y / d;
}
addEventListener("keydown", (e) => {
  if (e.repeat) return;
  if (e.code === "KeyO") go("full");
  if (e.code === "Escape" || e.code === "KeyP") {
    if (match && match.phase !== "over") go(paused ? "resume" : "pause");
    else go("home");
    return;
  }
  if (!match || paused || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  keys.add(e.code);
  keysMove();
  const k = { KeyZ: "shot", KeyX: "pass", Space: "jump" }[e.code];
  if (k) match.action(k, input);
});
addEventListener("keyup", (e) => {
  keys.delete(e.code);
  keysMove();
});
addEventListener("blur", () => {
  if (match && !paused) pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && match && !paused) pause();
});
document.addEventListener("contextmenu", (e) => e.preventDefault());
const game = new Phaser.Game({
  type: Phaser.CANVAS,
  width: W,
  height: 720,
  parent: "pitch",
  loader: { imageLoadType: "HTMLImageElement" },
  backgroundColor: "#081231",
  scene: Stadium,
  banner: false,
  audio: { noAudio: true },
  input: { keyboard: false, mouse: false, touch: false, gamepad: false },
  render: { antialias: true },
  fps: { target: 60 },
});
