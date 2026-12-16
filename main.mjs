import { councilFor } from "./counsel.mjs";
import { parseSave } from "./saves.mjs";
import { garrison } from "./skirmish.mjs";
import * as R from "./realm.mjs";
import { siegeFor, SIEGES } from "./campaign.mjs";
import { createBattle } from "./battle.mjs";
import { drawHud } from "./hud.mjs";
import { View, buildingHeight } from "./view.mjs";
import { Planning } from "./planning.mjs";
import { configure, unlock, sound } from "./audio.mjs";
import { icon, crest } from "./icons.mjs";
import {
  button as btn,
  primary,
  glyph,
  row,
  price,
  kicker,
  rule,
  guide,
  choose,
  binds,
} from "./ui.mjs";

const $ = (id) => document.getElementById(id);
const canvas = $("world"),
  overlay = $("overlay"),
  ctx = overlay.getContext("2d"),
  ui = $("ui"),
  modal = $("modal");
const SAVE = "greyhaven.campaign.v1",
  PREF = "greyhaven.settings.v1";
let practice = false;
const memory = new Map();
function safeRead(k) {
  if (memory.has(k)) return memory.get(k);
  try {
    const raw = localStorage.getItem(k);
    if (!raw) return null;
    return k === SAVE ? parseSave(raw) : JSON.parse(raw);
  } catch {
    return null;
  }
}
let town = safeRead(SAVE),
  m,
  sim,
  view,
  plan,
  mode = "menu",
  dialogBack,
  toastTimer,
  stage,
  last;
let options = {
  muted: false,
  music: 0.35,
  volume: 0.6,
  sensitivity: 1,
  quality: 1,
  difficulty: 1,
  help: true,
  gore: true,
  ...safeRead(PREF),
};
const keys = new Set();
let yaw = 0,
  pitch = 0,
  drawing = false,
  zoomed = false,
  tapped = false,
  order = null,
  feedback = {};
const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
const gameOver = () => town?.n > SIEGES;
const settings = () => configure(options, mode);
function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("on"), 2350);
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    memory.delete(key);
  } catch {
    memory.set(key, structuredClone(value));
    toast(
      "Browser storage unavailable. Export your save before closing the tab.",
    );
  }
}
function save() {
  if (!practice) write(SAVE, town);
}
function resize() {
  const d = Math.min(2, devicePixelRatio);
  overlay.width = innerWidth * d;
  overlay.height = innerHeight * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  view?.resize(options);
  if (mode === "plan") plan.redraw();
  else if (mode === "pause") renderBattle();
}
function changeMode(next) {
  mode = next;
  settings();
  canvas.className =
    mode === "battle" || mode === "aftermath" ? "playing" : mode === "plan" ? "map" : "";
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  keys.clear();
  zoomed = drawing = tapped = false;
  order = null;
  if (mode !== "battle" && document.pointerLockElement)
    document.exitPointerLock();
}
function close() {
  modal.close();
  dialogBack = null;
}
function show(content, back = close) {
  dialogBack = back;
  modal.innerHTML =
    (back ? glyph("back", "Close", "close", "x") : "") +
    '<div class="col">' +
    content +
    "</div>";
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
modal.addEventListener("cancel", (e) => {
  e.preventDefault();
  dialogBack?.();
});
const ornaments = Array.from(
  { length: 38 },
  (_, i) =>
    `<i class="cinder" style="left:${(i * 17) % 97}%;width:${(i % 3) + 1}px;height:${(i % 3) + 2}px;--life:${6 + (i % 9)}s;animation-delay:-${i * 0.93}s"></i>`,
).join("");
function menu() {
  practice = false;
  town = safeRead(SAVE);
  close();
  changeMode("menu");
  sim = plan = null;
  ui.innerHTML = `<div class="menu">
  ${ornaments}
  <div class="menu-center">
   ${crest}
   <h1 class="brand">Greyhaven</h1>
   <div class="tagline"><i></i>The Long Siege<i></i></div>
   <nav aria-label="Main menu">
    ${primary(town ? "continue" : "start", gameOver() ? "View legacy" : town ? "Continue" : "Begin Campaign")}
    ${btn("skirmish", "Skirmish", "cut", "tower")}
    ${btn("guide", "Field Manual", "cut", "book")}
    ${btn("settings", "Settings", "cut", "settings")}
   </nav>
   ${town ? `<div class="save-line">${gameOver() ? "Campaign complete" : "Siege " + town.n + " of " + SIEGES} <span>◆</span> ${btn("restart", "New campaign", "plain")}</div>` : ""}
  </div>
  <div class="row quick">${glyph("mute", options.muted ? "Enable sound" : "Mute sound", options.muted ? "mute" : "volume")}${glyph("full", "Toggle fullscreen", "expand")}</div>
 </div>`;
}
function optionsDialog(back) {
  const slider = (key, label, max = 1) =>
    row(
      `<label for="${key}">${label}</label>`,
      `<input type="range" id="${key}" min="${key === "sensitivity" ? 0.15 : 0}" max="${max}" step="0.05" value="${options[key]}" data-setting="${key}">`,
    );
  const check = (key, label) =>
    row(
      `<label for="${key}">${label}</label>`,
      `<input type="checkbox" id="${key}" data-setting="${key}" ${options[key] ? "checked" : ""}>`,
    );
  show(
    `${kicker("Greyhaven")}<h2>Settings</h2>${rule}
  ${row("Difficulty", choose("difficulty", options.difficulty, { 0.55: "Story", 1: "Warden", 1.5: "Veteran" }))}
  <small>Incoming damage changes at the start of the next siege.</small>
  ${row("Graphics", choose("quality", options.quality, ["Low • no shadows", "Balanced", "High"]))}
  ${slider("sensitivity", "Mouse sensitivity", 2.5)}
  ${check("help", "Show controls in battle")}
  ${check("gore", "Blood and gore")}
  ${check("muted", "Mute all audio")}
  ${slider("music", "Music") + slider("volume", "Sound effects")}
  <div class="row">${btn("full", "Fullscreen", "fill", "expand")}
  ${mode === "menu" ? btn("saves", "Campaign saves", "fill", "book") : ""}</div>
  ${primary("back", "Done", "arrow")}`,
    back,
  );
}
function manual(page = 0) {
  show(
    `${kicker("Greyhaven")}<h2>Field Manual</h2>
  <div class="tabs">${guide.map(([name], i) => btn("guide " + i, name, page === i ? "active" : "")).join("")}</div>
  ${guide[page][1]}${btn("back", "Back", "", "back")}`,
    mode === "menu" ? close : pauseMenu,
  );
}
function journal() {
  const end = Math.min(town.n, SIEGES);
  const log = [];
  for (let i = end; i > 0; i--) {
    const entry = siegeFor(i);
    if (i === end || i % 40 === 0)
      log.push(
        kicker(
          "Book " + entry.book + " · " + entry.chapter + " · " + entry.warden,
        ),
      );
    const picked = town.choices.find((c) => c.n === i);
    if (picked) {
      const hearing = councilFor(i),
        choice = hearing.options[picked.index];
      log.push(
        `<article><h4>${hearing.title} • ${choice.label}</h4><p>${choice.outcome}</p></article>`,
      );
    }
    log.push(
      `<article><h4>${i}. ${entry.title} · ${entry.year}</h4><p>${entry.story}</p></article>`,
    );
  }
  show(
    `${kicker("The house of Holt")}<h2>Chronicle</h2>${rule}
 <div class="journal col">${log.join("")}</div>
 ${btn("back", "Back", "", "back")}`,
    gameOver() ? legacy : mode === "pause" ? pauseMenu : close,
  );
}
function pauseMenu() {
  const fighting = mode === "pause";
  show(
    `${kicker("Siege " + m.n + " · " + m.year)}<h2>${fighting ? "Siege paused" : "War council"}</h2>
  ${rule}${primary("resume", fighting ? "Resume siege" : "Return to town", "arrow")}
  ${fighting ? btn("plan", "Restart from planning", "", "hall") : ""}
  ${btn("guide", "Field manual", "", "book") + btn("settings", "Settings", "", "settings")}
  ${btn("home", "Main menu", "", "back")}
  <small>${practice ? "This skirmish is separate from your campaign." : fighting ? "Leaving the siege restores the last planning phase." : "All town changes save automatically in this browser."}</small>`,
    fighting ? resume : close,
  );
}
function briefing() {
  m = siegeFor(town?.n || 1);
  const first = m.n === 1;
  const sides = [...new Set(m.spawns.map((s) => s.side))];
  show(
    `<div class="center">
  ${kicker("Book " + m.book + " • " + m.chapter)}
  <h2>${m.title}</h2>
  <small>Warden ${m.warden} · ${m.year}</small>
  ${rule}
  <p class="prose">${m.story}</p>
 </div>
 <div class="note col">
  ${row(kicker("Siege " + m.n + " / " + SIEGES), `<b class="accent">${m.spawns.length} men of ${m.rival}</b>`)}
  ${row(`<span>${icon("compass", 16)} ${sides.join(" / ")}</span>`, `${m.stages.length} stages · ${m.weather}`)}
  ${m.boss ? "<strong>Commander · " + m.boss + "</strong>" : ""}
 </div>
 ${
   first
     ? `<p>Protect the great hall and stay alive. Aim with the mouse and release the left button to shoot. Your first battle is yours alone.</p>${binds}`
     : `${row("Victory spoils", price(m.reward))}
 <small>Press 1 to let your company decide, 2 to defend posts or 3 to fight fires. Press Q to rally.</small>`
 }
 ${primary("fight", "Start siege")}`,
    mode === "menu" && !practice
      ? close
      : () => {
          if (mode === "plan") close();
          else menu();
        },
  );
}
function ready() {
  if (!view) {
    try {
      view = new View(canvas, options, () => {
        if (mode === "plan") plan.redraw();
      });
      resize();
    } catch (err) {
      console.error(err);
      show(
        `<h2>Unable to open the valley</h2><p>Greyhaven needs a desktop browser with WebGL. Enable graphics acceleration and open the game again.</p>${btn("home", "Main menu")}`,
        menu,
      );
      return false;
    }
  }
  return true;
}
function startPlan() {
  if (gameOver()) return legacy();
  if (town.n === 1) {
    const solo = practice;
    menu();
    if (solo) {
      practice = true;
      town = garrison(1);
    }
    return briefing();
  }
  if (!ready()) return;
  close();
  changeMode("plan");
  sim = null;
  m = siegeFor(town.n);
  plan = new Planning(
    town,
    m,
    view,
    ui,
    () => {
      save();
      sound("build");
    },
    toast,
  );
  plan.refresh();
  if (practice) toast("Skirmish • Changes won’t affect your campaign.");
}
function lock() {
  try {
    canvas.requestPointerLock?.()?.catch(() => {});
  } catch {}
}
function fight() {
  if (!ready()) return;
  if (!town) town = R.founding();
  save();
  close();
  ui.innerHTML = "";
  changeMode("battle");
  lock();
  sim = createBattle(
    {
      ...town,
      buildings: town.buildings.map((b) => ({
        ...b,
        height: buildingHeight(b.type, b.level),
      })),
    },
    m,
    R.stats(town, options.difficulty),
  );
  view.sync(sim, false);
  yaw = sim.player.yaw;
  pitch = sim.player.pitch;
  feedback = { hit: 0, hurt: 0 };
  stage = -1;
  sound("begin");
  renderBattle();
  last = performance.now();
}
function pause() {
  if (mode !== "battle") return;
  changeMode("pause");
  renderBattle();
  pauseMenu();
}
function resume() {
  if (mode !== "pause") return close();
  close();
  changeMode("battle");
  lock();
  last = performance.now();
}
function legacy() {
  changeMode("result");
  ui.innerHTML = "";
  const end = siegeFor(SIEGES);
  show(
    `${kicker("The house of Holt • 1110 – 1369")}<h2>The Long Siege ends</h2>
 ${rule}<p class="prose">${end.epilogue || end.story}</p><p>Thirteen wardens held Greyhaven through ${SIEGES} sieges. ${town.people} villagers remain, and ${town.guards.length} veterans stand watch.</p>
 ${btn("journal", "Read the chronicle", "", "book") + primary("home", "Main menu", "back")}`,
    null,
  );
}
function result() {
  const won = sim.status === "won";
  changeMode("result");
  ui.innerHTML = "";
  if (!won) {
    show(
      `${kicker("Siege " + m.n + " • Defeat")}<h2>${sim.player.hp <= 0 ? "The warden falls" : "The hall has fallen"}</h2>
   ${rule}<p class="prose">${sim.kills} of ${m.spawns.length} attackers fell. Your town and defenders have been restored to their pre-siege state.</p>
   ${primary("fight", "Retry siege")}${town.n > 1 ? btn("plan", "Revise the plan", "", "hall") : ""}
   ${btn("home", "Main menu", "", "back")}`,
      null,
    );
    return;
  }
  if (practice) {
    show(
      `${kicker("Skirmish • Victory")}<h2>Greyhaven stands</h2><p>You turned back ${sim.kills} invaders. Your campaign is unchanged.</p>
  ${primary("fight", "Fight again")}${btn("plan", "Revise the plan", "", "hall")}${btn("home", "Main menu", "", "back")}`,
      null,
    );
    return;
  }
  const report = R.settle(town, sim, m);
  save();
  const conditions = [
    ["Fallen", report.losses],
    ["Wounded", report.hurt],
    ["Retired", report.retired],
  ].filter((r) => r[1].length);
  const next = gameOver() ? null : siegeFor(town.n);
  show(
    `${kicker("Siege " + m.n + " • Victory")}<h2>Greyhaven stands</h2>
  <p>${sim.kills} enemies defeated · ${town.buildings.filter((b) => !b.hp).length} buildings lost</p>
  ${conditions.map(([label, arr]) => `<p>${label} · ${arr.join(", ")}</p>`).join("")}
  <div class="outcome col">${row("Spoils", price({ ...m.reward, renown: report.earned }))}${row("Harvest", price(report.delta.net, null, true))}</div>
  ${
    next
      ? `${kicker(next.book !== m.book ? "A new warden • " + next.warden : "Next • " + next.title)}
   <p class="prose">${next.story}</p>`
      : ""
  }
  ${m.n === 1 ? "<p>Open Company to hire your first defender, then choose a guard post on the map.</p>" : ""}
  ${primary("council", next ? "Return to town" : "Read the epilogue", "hall")}${btn("home", "Main menu", "", "back")}`,
    null,
  );
}
function renderBattle() {
  const moving = ["KeyW", "KeyS", "KeyA", "KeyD"].some((k) => keys.has(k));
  view.render(sim.time, sim, m.weather, moving, zoomed);
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  feedback.help = options.help;
  feedback.locked = document.pointerLockElement === canvas;
  drawHud(ctx, innerWidth, innerHeight, sim, m, view, feedback);
  if (mode === "battle" && canAdvance()) {
    const next = m.spawns[m.spawns.length - sim.remaining];
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#07121ddb";
    ctx.fillRect(innerWidth / 2 - 128, innerHeight - 93, 256, 32);
    ctx.fillStyle = "#f6d79b";
    ctx.font = "600 15px Source";
    ctx.fillText(
      "Next attack in " +
        Math.ceil(next.at - sim.time) +
        " s    ·    Enter to advance",
      innerWidth / 2,
      innerHeight - 72,
    );
    ctx.restore();
  }
}
function canAdvance() {
  if (
    sim.enemies.length ||
    !sim.remaining ||
    sim.buildings.some((b) => b.fire) ||
    sim.arrows.some((a) => a.enemy)
  )
    return false;
  return m.spawns[m.spawns.length - sim.remaining].at > sim.time + 2;
}
function frame(now) {
  requestAnimationFrame(frame);
  if (mode === "aftermath") {
    const dt = clamp((now - last) / 1000, 0, 0.1);
    last = now;
    sim.time += dt;
    view.render(sim.time, sim, m.weather);
    if (sim.time >= feedback.finish) result();
    return;
  }
  if (mode !== "battle") return;
  let dt = Math.min(0.15, Math.max(0.001, (now - last) / 1000));
  last = now;
  const key = (k) => Number(keys.has(k));
  yaw += (key("ArrowRight") - key("ArrowLeft")) * dt * 1.75;
  pitch = clamp(
    pitch + (key("ArrowUp") - key("ArrowDown")) * dt * 1.42,
    -1.42,
    1.42,
  );
  const input = {
    yaw,
    pitch,
    sprint: key("ShiftLeft") || key("ShiftRight"),
    forward: key("KeyW") - key("KeyS"),
    right: key("KeyD") - key("KeyA"),
    draw: drawing || tapped,
    melee: key("KeyF"),
    interact: key("KeyE"),
    rally: key("KeyQ"),
    jump: key("Space"),
    command: order,
  };
  tapped = false;
  order = null;
  feedback.hit = Math.max(0, feedback.hit - dt * 4);
  feedback.hurt = Math.max(0, feedback.hurt - dt * 2.4);
  const parts = Math.ceil(dt / 0.025);
  for (let i = 0; i < parts; i++) sim.step(dt / parts, input);
  for (const e of sim.events.splice(0)) {
    view.effects.event(e, sim, options.gore);
    if (e.text) toast(e.text);
    if (e.type === "hit" || e.type === "headshot") feedback.hit = 1;
    if (e.type === "hurt") feedback.hurt = 1;
    sound(e.type);
  }
  const index = m.stages.findLastIndex((a) => a.at <= sim.time);
  if (stage !== index) {
    stage = index;
    const beat = m.stages[index];
    ui.innerHTML = `<div class="dispatch">${kicker("Stage " + (index + 1) + " of " + m.stages.length)}<h3>${beat.title}</h3><p>${beat.story}</p></div>`;
    if (stage) sound("order");
  }
  renderBattle();
  if (sim.status === "won") {
    changeMode("aftermath");
    feedback.finish = sim.time + 2;
    ui.innerHTML = "";
  } else if (sim.status === "lost") result();
}

document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-do]");
  if (!el || el.disabled) return;
  const [action, a, b] = el.dataset.do.split(" ");
  unlock();
  if (action !== "fight" && action !== "mute") sound("click");
  switch (action) {
    case "skirmish":
      preview();
      break;
    case "trial":
      practice = true;
      town = garrison(+a);
      startPlan();
      break;
    case "choose":
      decide(+a);
      break;
    case "start":
    case "brief":
      briefing();
      break;
    case "continue":
    case "plan":
    case "council":
      planning();
      break;
    case "restart":
      show(
        `<h2>Start another campaign?</h2><p>Your current campaign will be replaced. This cannot be undone.</p>${btn("replace", "Replace current campaign") + btn("back", "Keep current campaign")}`,
      );
      break;
    case "replace":
      town = R.founding();
      save();
      menu();
      briefing();
      break;
    case "fight":
      fight();
      break;
    case "guide":
      manual(Number(a) || 0);
      break;
    case "settings":
      optionsDialog(mode === "menu" ? menu : pauseMenu);
      break;
    case "saves":
      saveDialog();
      break;
    case "export":
      exportSave();
      break;
    case "import":
      $("save-file").click();
      break;
    case "restore":
      if (pending) {
        town = pending;
        pending = null;
        save();
        menu();
        toast("Campaign restored.");
      }
      break;
    case "mute":
      options.muted = !options.muted;
      write(PREF, options);
      menu();
      break;
    case "full": {
      const p = document.fullscreenElement
        ? document.exitFullscreen?.()
        : document.documentElement.requestFullscreen?.();
      p?.catch(() => toast("Fullscreen unavailable in this browser."));
      break;
    }
    case "menu":
      pauseMenu();
      break;
    case "back":
      dialogBack?.();
      break;
    case "resume":
      resume();
      break;
    case "home":
      menu();
      break;
    case "journal":
      journal();
      break;
    default:
      if (mode === "plan") plan.click(action, a, b);
  }
});
document.addEventListener("input", (e) => {
  const key = e.target.dataset.setting;
  if (!key) return;
  if (["tax", "role", "orders"].includes(key)) {
    plan.click(key, e.target.value);
    return;
  }
  options[key] =
    e.target.type === "checkbox" ? e.target.checked : Number(e.target.value);
  write(PREF, options);
  settings();
  if (key === "quality") resize();
});
document.addEventListener("keydown", (e) => {
  if (modal.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (mode === "battle") {
    if (["Escape", "KeyP"].includes(e.code)) {
      e.preventDefault();
      pause();
      return;
    }
    if (e.code === "Enter" && canAdvance()) {
      const target = m.spawns[m.spawns.length - sim.remaining].at;
      while (sim.time < target && sim.status === "running")
        sim.step(0.05, { yaw, pitch });
    }
    if (["Digit1", "Digit2", "Digit3"].includes(e.code))
      order = ["watch", "hold", "fire"][e.code.slice(-1) - 1];
    keys.add(e.code);
    if (e.code === "Space" || e.code.startsWith("Arrow")) e.preventDefault();
  } else if (mode === "plan") {
    if (e.code === "KeyR") plan.click("turn");
    if (e.code === "Escape")
      plan.tool || plan.chosen ? plan.click("clear") : pauseMenu();
  }
});
document.addEventListener("keyup", (e) => keys.delete(e.code));
document.addEventListener("pointerlockchange", () => {
  if (!document.pointerLockElement && mode === "battle") pause();
});
window.addEventListener("blur", () => {
  keys.clear();
  pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
document.addEventListener("mousemove", (e) => {
  if (mode !== "battle" || (!document.pointerLockElement && !e.buttons)) return;
  const factor = options.sensitivity * (zoomed ? 0.00124 : 0.00236);
  yaw += clamp(e.movementX, -350, 350) * factor;
  pitch = clamp(pitch - clamp(e.movementY, -350, 350) * factor, -1.42, 1.42);
});
canvas.addEventListener("contextmenu", (e) => e.preventDefault());
canvas.addEventListener(
  "wheel",
  (e) => {
    if (mode === "plan") {
      e.preventDefault();
      plan.point(e);
    }
  },
  { passive: false },
);
for (const type of ["pointerdown", "pointermove", "pointerup"]) {
  canvas.addEventListener(type, (e) => {
    if (mode === "plan") {
      if (e.type === "pointerdown") canvas.setPointerCapture(e.pointerId);
      plan.point(e);
    } else if (mode === "battle" && type === "pointerdown") {
      if (!document.pointerLockElement) canvas.setPointerCapture(e.pointerId);
    }
  });
}
canvas.addEventListener("mousedown", (e) => {
  if (mode !== "battle") return;
  if (e.button === 0) drawing = tapped = true;
  if (e.button === 2) zoomed = true;
});
document.addEventListener("mouseup", (e) => {
  if (e.button === 0) drawing = false;
  if (e.button === 2) zoomed = false;
});
window.addEventListener("resize", resize);
resize();
menu();
requestAnimationFrame(frame);
if (location.hash === "#skirmish") preview();

// A hearing happens before planning, so an undo cannot duplicate its rewards.
function planning() {
  const event = !practice && councilFor(town.n);
  if (!event || town.choices.some((c) => c.n === town.n)) return startPlan();
  show(
    `${kicker("Petition • " + siegeFor(town.n).year)}<h2>${event.title}</h2>${rule}
 <p class="prose">${event.story}</p>
 ${event.options
   .map(({ label, effect }, i) => {
     const can = R.resources.every(
       (k) => town.stock[k] + (effect[k] || 0) >= 0,
     );
     return btn(
       "choose " + i,
       `<span class="col">${label}<span class="row">${price(effect, null, true)}${effect.morale ? `<small>${effect.morale > 0 ? "+" : ""}${effect.morale} morale</small>` : ""}</span></span>`,
       "hearing",
       "",
       can ? "" : "disabled",
     );
   })
   .join("")}
 <small>Decisions are recorded in the chronicle.</small>`,
    menu,
  );
}
function decide(index) {
  const { effect, outcome } = councilFor(town.n).options[index];
  town.choices.push({ n: town.n, index });
  R.add(town, effect);
  town.morale = clamp(town.morale + (effect.morale || 0), 10, 100);
  town.renown += effect.renown || 0;
  save();
  sound("order");
  show(
    `${kicker("The council adjourns")}${rule}<p class="prose">${outcome}</p>
 ${primary("plan", "Return to town", "hall")}`,
    startPlan,
  );
}
function preview() {
  show(`${kicker("Single battle")}<h2>Skirmish</h2>${rule}
 <p>Command a prepared garrison or take the first watch alone. This battle leaves your campaign untouched.</p>
 ${[
   [440, "The royal citadel", "Eight tiers • 181 attackers"],
   [260, "The winter fortress", "Stone walls • 107 attackers"],
   [1, "The first watch", "Solo • 5 attackers"],
 ]
   .map(([n, label, desc]) =>
     btn(
       "trial " + n,
       `<span>${label}<small>${desc}</small></span>`,
       "unit",
       n === 1 ? "ranger" : "tower",
     ),
   )
   .join("")}
 ${btn("back", "Main menu", "", "back")}`);
}

let pending;
function saveDialog(problem = "") {
  pending = null;
  show(
    `${kicker("House of Holt")}<h2>Campaign saves</h2>${rule}
 <p>${town ? `Your autosave is at siege ${Math.min(town.n, SIEGES)} of ${SIEGES}.` : "No local campaign yet."} A save file carries your town, soldiers and story between browsers and the offline edition.</p>
 ${problem ? `<p class="bad">${problem}</p>` : ""}
 <input hidden id="save-file" type="file" accept=".json,application/json">
 ${town ? btn("export", "Export current save", "", "book") : ""}
 ${btn("import", "Import a save", "", "back")}
 ${btn("back", "Back to settings")}`,
    () => optionsDialog(menu),
  );
  $("save-file").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      if (file.size > 4 * 1024 * 1024) throw Error();
      pending = parseSave(await file.text());
      show(
        `${kicker("Import save")}<h2>Siege ${Math.min(pending.n, SIEGES)}</h2>
    <p>${pending.people} residents and ${pending.guards.length} soldiers. ${town ? "This will replace the current campaign." : ""}</p>
    ${primary("restore", "Restore campaign", "book")}${btn("back", "Cancel")}`,
        saveDialog,
      );
    } catch {
      saveDialog(
        "This file is not a valid Greyhaven save. Your campaign is unchanged.",
      );
    }
  };
}
function exportSave() {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(town)], { type: "application/json" }),
  );
  link.download = "Greyhaven-" + Math.min(town.n, SIEGES) + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
