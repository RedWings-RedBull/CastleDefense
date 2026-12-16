import * as R from "./realm.mjs";
import { icon } from "./icons.mjs";
import {
  button as btn,
  glyph,
  row,
  price,
  kicker,
  num,
  choose,
} from "./ui.mjs";
const join = (arr) => arr.join("");
const list = Object.entries;
const nav = {
  build: ["hall", "Build"],
  guard: ["guard", "Company"],
  skills: ["renown", "Upgrades"],
  trade: ["gold", "Ledger"],
};
const orders = {
  watch: "Use judgment",
  hold: "Defend post",
  fire: "Fight fires",
};
const traits = {
  swift: "Swift · Fast on foot and at range",
  strong: "Strong · Tougher and hits harder",
  wise: "Wise · Quicker to douse flames",
};
const trades = { wood: 9, stone: 15, food: 8 };
const directions = {
  north: [0, -1],
  east: [1, 0],
  west: [-1, 0],
  south: [0, 1],
};
const info = (heading, body) =>
  `<div class="info"><h4>${heading}</h4><p>${body}</p></div>`;
const squeeze = (n, a, b) => Math.max(a, Math.min(n, b));
const stat = (label, v) =>
  `<div><small>${label}</small><strong>${v}</strong></div>`;
export class Planning {
  constructor(t, m, view, ui, save, toast) {
    Object.assign(this, {
      t,
      m,
      view,
      ui,
      save,
      toast,
      tab: "build",
      track: "Warden",
      tool: "",
      rot: 0,
      selection: null,
      hover: null,
      drag: null,
      role: "ranger",
      focus: { zoom: 1, x: 0, z: 0 },
      history: [],
    });
  }
  get chosen() {
    return this.t.buildings.find((b) => b.id === this.selection);
  }
  get roster() {
    return this.t.guards.find((g) => g.id === this.selectedGuard);
  }
  cost(p) {
    return price(p, { ...this.t.stock, renown: this.t.renown });
  }
  infrastructure() {
    const t = this.t,
      b = this.chosen,
      r = R.repairAll(t);
    if (b) {
      const spec = R.buildings[b.type],
        p = R.repairPrice(t, b);
      const max = b.type === "hall" ? 8 : 5;
      return `${btn("clear", "All buildings", "plain", "back")}
    <h3>${spec.name}</h3>${row("Tier " + b.level + " / " + max, Math.ceil(b.hp) + " / " + b.maxHp + " HP")}<p class="muted">${spec.info}</p>
    ${b.hp ? "" : '<b class="bad">Ruined</b>'}
    ${spec.staff ? this.staffRow(b) : ""}
    ${b.hp < b.maxHp ? btn("repair", row("Repair", this.cost(p), "wide"), "wide") : ""}
    ${b.level < max ? btn("improve", row("Upgrade", this.cost(R.improvePrice(b)), "wide"), "wide") : info("Highest tier", "All improvements complete.")}
    ${
      b.type === "hall"
        ? info(
            R.tiers[R.level(t)],
            b.level === 8
              ? "Greyhaven is the capital."
              : `The ${R.tiers[b.level + 1].toLowerCase()} upgrade is available from siege ${R.sizeCost[b.level + 1]}.`,
          )
        : `<div class="row">${btn("move", "Move", this.tool === "move" ? "active fill" : "fill")}${btn("rotate", "Rotate", "fill")}</div>
    ${btn("salvage", "Salvage for " + Math.floor(spec.price.wood * 0.6) + " wood", "wide")}`
    }
    ${this.tool === "move" ? info("Choose a plot", "Click a free tile to move here.") : ""}`;
    }
    const desc = R.buildings[this.tool];
    const cards = join(
      list(R.buildings)
        .slice(1)
        .map(([type, spec]) =>
          btn(
            "select " + type,
            `<span>${spec.name}${this.cost(spec.price)}</span>`,
            "build-card " + (this.tool === type ? "active" : ""),
            type,
            `title="${spec.info}"`,
          ),
        ),
    );
    return `${row(`<h3>${R.tiers[R.level(t)]}</h3>`, btn("inspect 1", "Great hall", "", "hall"))}
   ${desc ? info(desc.name, desc.info) : '<p class="muted">Pick a building to place or select a plot to manage it.</p>'}
   <div class="build-cards">${cards}</div>
   ${btn("repairAll", row("Repair all", this.cost(r), "wide"), "wide", "forge", r.wood ? "" : "disabled")}
   ${btn("blueprint", row("Enclose town", this.cost(this.ringCost()), "wide"), "wide", "wall")}
   <small>Enclose town adds a perimeter wall with a south gate, skipping occupied plots.</small>`;
  }
  ringCost() {
    const a = this.ring(),
      gate = a.some((b) => b.type === "gate");
    return R.costs(
      gate ? 9 : 0,
      a.reduce((v, b) => v + R.buildings[b.type].price.wood, 0),
      gate ? 3 : 0,
    );
  }
  ring() {
    const d = this.t.radius,
      cells = [];
    for (let x = -d; x <= d; x += 4)
      for (let z = -d; z <= d; z += 4) {
        if (Math.max(Math.abs(x), Math.abs(z)) < d || R.at(this.t, x, z))
          continue;
        cells.push({
          x,
          z,
          type: z === d && !x ? "gate" : "wall",
          rot: Math.abs(z) === d ? 0 : 1,
        });
      }
    return cells;
  }
  staffRow(b) {
    return `<div class="staff row spread"><span>${R.buildings[b.type].name} <small>· ${b.level}</small><br>${price(R.production(this.t, b), null, true)}</span>
   <div class="row">${glyph("staff " + b.id + " -1", "Reassign a worker", "minus")}${b.staff}/${R.maxStaff(b)}${glyph("staff " + b.id + " 1", "Assign a worker", "plus")}</div></div>`;
  }
  ledger() {
    const t = this.t,
      { net, spirit, growth, hungry, active } = R.income(t);
    return `<h3>The ledger</h3><small>Seasonal income after upkeep and trade</small>${price(net, null, true)}
   <div class="stats">${stat("People", t.people + "/" + R.capacity(t))}${stat("Idle", R.idle(t))}${stat("Morale", t.morale + "%")}</div>
   ${row("Tax policy", choose("tax", t.tax, R.taxRates))}
   <small class="${hungry ? "bad" : ""}">${hungry ? "Food shortage. " : ""}Population ${num(growth)} · Morale ${num(spirit)} this season</small>
   ${kicker("Workers")}
   ${join(t.buildings.filter((b) => b.hp && R.maxStaff(b)).map((b) => this.staffRow(b)))}
   ${kicker("Trade once")}
   ${join(list(trades).map(([k, p]) => row(`<span>${icon(k, 18)} 10 ${k}</span>`, `<div class="row">${btn("buy " + k, "Buy " + price({ gold: p }))}${btn("sell " + k, "Sell " + price({ gold: Math.floor(p * 0.65) }))}</div>`)))}
   ${kicker("Trade routes · " + active.length + "/" + R.routeCap(t))}
   <small>Each market worker supports one route. A shortage pauses that shipment.</small>
   ${join(R.routes.map(([name, cost, reward, desc], i) => btn("route " + i, `<span>${row(name, active.includes(i) ? "Open" : t.routes.includes(i) ? "Paused" : "Closed")}<small>${desc}</small>${row(price(cost), icon("arrow", 14) + price(Object.fromEntries(list(reward).map(([k, v]) => [k, Math.round(v * (1 + 0.12 * R.rank(t, "trade")))]))))}</span>`, "route " + (t.routes.includes(i) ? "active" : ""))))}`;
  }
  company() {
    const t = this.t,
      g = this.roster;
    return `${row("<h3>Company</h3>", t.guards.length + " / " + R.guardCap(t))}
   ${choose("role", this.role, R.roles)}
   <small>${{ guard: "Excels in close combat.", ranger: "Reaches distant targets.", fire: "Prioritizes fires and douses faster." }[this.role]} All soldiers can shoot, fight and douse fires.</small>
   ${btn("hire", row("Recruit", this.cost(R.hiring(t)), "wide"), "wide", this.role)}
   ${
     g
       ? `<section class="note col">
    ${row(`<h4>${g.name}</h4>`, icon(g.role))}<small>${R.roles[g.role]} · Rank ${g.rank}<br>${traits[g.trait]}<br>${g.served} sieges served ${g.injured ? ` · <b class="bad">Wounded for ${g.injured}</b>` : ""}</small>
    ${row("Orders", choose("orders", g.order, orders))}
    ${btn("post", this.tool === "post" ? "Choose a plot on the map" : "Assign guard post", this.tool === "post" ? "active" : "", "compass")}
    ${g.injured ? btn("heal", "Treat wounds " + this.cost({ food: 18 })) : ""}
    ${g.rank < 10 ? btn("train", row("Promote", this.cost(R.training(t, g)), "wide")) : ""}
    </section>`
       : ""
   }
   ${t.guards.length ? kicker("Muster roll") : info("Raise a company", "Build barracks to expand your guard. Recruits can take posts on open ground, gates, towers and walls.")}
   ${join(t.guards.map((a) => btn("guard " + a.id, `<span>${a.name} <small class="${a.injured ? "bad" : ""}">${R.roles[a.role]} · ${a.injured ? "Wounded" : "Rank " + a.rank}</small></span>`, "unit " + (g === a ? "active" : ""), a.role)))}
   ${
     t.roll.length
       ? kicker("In remembrance") +
         join(
           t.roll
             .slice(-20)
             .reverse()
             .map((a) => `<small>${a.name} · ${a.fate} · Siege ${a.n}</small>`),
         )
       : ""
   }`;
  }
  talents() {
    const t = this.t,
      s = R.stats(t);
    return `${row("<h3>Upgrades</h3>", price({ renown: t.renown }) || "0 renown")}
   <div class="tabs">${join(Object.keys(R.tracks).map((k) => btn("track " + k, k, this.track === k ? "active" : "")))}</div>
   <div class="stats">${stat("Health", s.hp)}${stat("Bow", s.damage)}${stat("Guard", s.guardDamage)}</div>
   <small>Spend gold and renown from victories. Your heirs will inherit all upgrades.</small>
   ${join(
     R.tracks[this.track].map(([k, name, cap, p, desc]) => {
       const n = R.rank(t, k);
       return btn(
         "skill " + k,
         `<span>${row("<b>" + name + "</b>", n + " / " + cap)}<small>${desc}</small>${n < cap ? this.cost(R.skillPrice(t, k)) : "Mastered"}</span>`,
         "route",
         "",
         n === cap ? "disabled" : "",
       );
     }),
   )}`;
  }
  refresh(reset = false) {
    const { ui, t, m } = this;
    const scroll = reset ? 0 : ui.querySelector(".drawer")?.scrollTop || 0;
    ui.innerHTML = `<header class="topbar">
   <div>${kicker("Year " + m.year)}<h3>Greyhaven</h3></div>
   <div class="resources">${join(R.resources.map((k) => `<div title="${k}">${icon(k, 23)}<span><b>${t.stock[k]}</b><small>${k}</small></span></div>`))}<div title="Villagers">${icon("people", 23)}<span><b>${t.people}</b><small>People</small></span></div><div title="Morale">${icon("heart", 23)}<span><b>${t.morale}%</b><small>Morale</small></span></div></div>
   <div class="row">${glyph("journal", "Chronicle", "book")}${glyph("menu", "Game menu", "menu")}</div></header>
   <aside class="paper planner"><nav class="tabs">${join(list(nav).map(([key, [symbol, label]]) => btn("tab " + key, label, this.tab === key ? "active" : "", symbol)))}</nav>
   <div class="drawer col">${this.tab === "build" ? this.infrastructure() : this.tab === "skills" ? this.talents() : this.tab === "guard" ? this.company() : this.ledger()}</div>
   <div class="plan-foot row spread">${btn("undo", "Undo", "", "back", this.history.length ? "" : "disabled")}<small>${this.tool === "wall" || this.tool === "gate" ? "<kbd>R</kbd> Rotate" : t.skirmish ? "Skirmish • Unsaved" : "Changes saved locally"}</small></div></aside>
   <div class="mapbar row">${glyph("zoom -1", "Zoom out", "minus")}${glyph("zoom 1", "Zoom in", "plus")}${glyph("center", "Recenter", "compass")}${glyph("safety", "Toggle fire risk", "fire", this.risk ? "active" : "")}</div>
   <div class="attack-card paper">${row(`<div>${kicker("Siege " + m.n + " • " + m.rival)}<h3>${m.title}</h3><small>${m.spawns.length} attackers · ${m.direction} · ${m.weather}</small></div>`, btn("brief", "To battle", "big gold-btn cut", "battle"))}</div>`;
    ui.querySelector(".drawer").scrollTop = scroll;
    this.view.sync(this.t, true);
    this.redraw();
  }
  redraw() {
    const left = this.ui
      .querySelector(".planner")
      .getBoundingClientRect().right;
    Object.assign(this.focus, {
      left: left + 10,
      right: 10,
      top: 82,
      bottom: 120,
    });
    this.view.frameMap(this.t, this.focus);
    const tiles = this.tiles();
    this.view.highlight(
      tiles,
      tiles.some((p) => R.at(this.t, p.x, p.z) && this.tool !== "post")
        ? 0xf89565
        : 0xffda8b,
    );
    this.view.render(0, null, "clear");
    const canvas = document.querySelector("#overlay"),
      ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const label = (pos, text, color = "#ffeac4") => {
      ctx.font = "600 14px Source";
      ctx.textAlign = "center";
      const w = ctx.measureText(text).width + 14;
      ctx.fillStyle = "#07131fe6";
      ctx.fillRect(pos.x - w / 2, pos.y - 14, w, 22);
      ctx.fillStyle = color;
      ctx.fillText(text, pos.x, pos.y + 2);
    };
    for (const b of this.t.buildings) {
      const pt = this.view.project(b.x, 1, b.z);
      if (this.risk) {
        const near = this.t.buildings.filter(
          (c) =>
            c !== b &&
            c.hp &&
            c.type !== "well" &&
            Math.hypot(c.x - b.x, c.z - b.z) <= 5.7,
        );
        const well = this.t.buildings.some(
          (c) =>
            c.type === "well" && c.hp && Math.hypot(c.x - b.x, c.z - b.z) < 13,
        );
        label(
          pt,
          well ? "Well" : near.length + " linked",
          well ? "#a3dbbc" : near.length ? "#ff9879" : "#faf0cf",
        );
      } else if (!b.hp) label(pt, "Ruins", "#ff9576");
      else if (b.hp < b.maxHp)
        label(pt, Math.ceil((b.hp / b.maxHp) * 100) + "%", "#ffb479");
      else if (this.tab === "trade" && R.maxStaff(b))
        label(pt, b.staff + "/" + R.maxStaff(b));
      else if (this.chosen === b) label(pt, R.buildings[b.type].name);
    }
    if (this.tab === "guard")
      for (const g of this.t.guards)
        label(
          this.view.project(g.x, 1.6, g.z),
          g.name.split(" ")[0],
          g === this.roster ? "#ffdf81" : "#a2dcff",
        );
    const [x, z] = directions[this.m.direction],
      d = this.t.radius + 3;
    label(
      this.view.project(x * d, 0, z * d),
      "◆  " + this.m.direction.toUpperCase() + "  •  " + this.m.rival,
      "#ffb692",
    );
  }
  clear() {
    this.tool = "";
    this.selection = null;
    this.hover = null;
    this.drag = null;
  }
  tiles() {
    if (!this.hover) return [];
    const { x, z } = this.hover,
      d = this.drag;
    if (!d || this.tool !== "wall") return [this.hover];
    const alongX = Math.abs(d.x - x) >= Math.abs(d.z - z);
    if (d.x !== x || d.z !== z) this.rot = alongX ? 0 : 1;
    const diff = alongX ? x - d.x : z - d.z;
    return Array.from({ length: Math.abs(diff) / 4 + 1 }, (_, i) => ({
      x: d.x + (alongX ? 4 * i * Math.sign(diff) : 0),
      z: d.z + (alongX ? 0 : 4 * i * Math.sign(diff)),
    }));
  }
  point(e) {
    if (e.type === "wheel") {
      this.zoom(-Math.sign(e.deltaY));
      return;
    }
    if (e.type === "pointerdown" && e.button === 2) {
      this.pan = { x: e.clientX, y: e.clientY };
      return;
    }
    if (this.pan) {
      if (e.type === "pointerup") {
        if (!this.pan.moved) {
          this.clear();
          this.refresh();
        }
        this.pan = null;
      } else {
        const ratio = (this.view.map.right - this.view.map.left) / innerWidth;
        this.focus.x = squeeze(
          this.focus.x + (this.pan.x - e.clientX) * ratio,
          -this.t.radius,
          this.t.radius,
        );
        this.focus.z = squeeze(
          this.focus.z + (this.pan.y - e.clientY) * ratio * 1.23,
          -this.t.radius,
          this.t.radius,
        );
        this.pan = { x: e.clientX, y: e.clientY, moved: true };
        this.redraw();
      }
      return;
    }
    const p = this.view.pick(e.clientX, e.clientY),
      old = this.hover;
    this.hover =
      p && Math.max(Math.abs(p.x), Math.abs(p.z)) <= this.t.radius ? p : null;
    if (e.type === "pointerdown" && e.button === 0) this.drag = this.hover;
    if (e.type === "pointerup" && this.drag) {
      const tiles = this.tiles();
      this.drag = null;
      if (!tiles.length) return this.redraw();
      const { x, z } = tiles[0],
        b = R.at(this.t, x, z);
      if (this.tool === "post") {
        if (b && (!R.fortified(b.type) || !b.hp))
          return this.toast("Choose clear ground or an intact battlement.");
        this.commit(() => {
          Object.assign(this.roster, { x, z });
          this.clear();
        });
      } else if (this.tool === "move") {
        if (b) return this.toast("Choose an empty plot.");
        this.commit(() => {
          Object.assign(this.chosen, { x, z });
          this.tool = "";
        });
      } else if (this.tool) {
        this.commit(() => {
          for (const tile of tiles)
            R.build(this.t, this.tool, tile.x, tile.z, this.rot);
        });
      } else if (b) this.click("inspect", b.id);
      else {
        this.clear();
        this.refresh();
      }
    } else if (this.hover?.x !== old?.x || this.hover?.z !== old?.z)
      this.redraw();
  }
  zoom(dir) {
    this.focus.zoom = squeeze(this.focus.zoom + dir * 0.2, 0.7, 2.6);
    this.redraw();
  }
  commit(fn) {
    const before = structuredClone(this.t);
    try {
      fn();
    } catch (e) {
      Object.assign(this.t, before);
      this.toast(e.message);
      this.refresh();
      return;
    }
    this.history.push(before);
    if (this.history.length > 40) this.history.shift();
    this.save();
    this.refresh();
  }
  click(action, arg, value) {
    const t = this.t,
      b = this.chosen,
      g = this.roster;
    const mutations = {
      hire: () => {
        this.selectedGuard = R.enlist(t, this.role).id;
        this.tool = "post";
      },
      train: () => {
        if (g.rank >= 10) return;
        R.pay(t, R.training(t, g));
        g.rank++;
      },
      heal: () => {
        R.pay(t, { food: 18 });
        g.injured = 0;
      },
      skill: () => R.learn(t, arg),
      orders: () => (g.order = arg),
      tax: () => (t.tax = +arg),
      staff: () =>
        R.allocate(
          t,
          t.buildings.find((a) => a.id === +arg),
          +value,
        ),
      salvage: () => {
        R.add(t, { wood: Math.floor(R.buildings[b.type].price.wood * 0.6) });
        t.buildings = t.buildings.filter((a) => a !== b);
        this.clear();
      },
      rotate: () => (b.rot = 1 - b.rot),
      improve: () => R.improve(t, b),
      repair: () => {
        R.pay(t, R.repairPrice(t, b));
        b.hp = b.maxHp;
      },
      repairAll: () => R.repairAll(t, true),
      blueprint: () => {
        for (const p of this.ring()) R.build(t, p.type, p.x, p.z, p.rot);
      },
      buy: () => {
        R.pay(t, { gold: trades[arg] });
        t.stock[arg] += 10;
      },
      sell: () => {
        R.pay(t, { [arg]: 10 });
        t.stock.gold += Math.floor(trades[arg] * 0.65);
      },
      route: () => {
        if (t.routes.includes(+arg))
          t.routes = t.routes.filter((x) => x !== +arg);
        else if (t.routes.length >= R.routeCap(t))
          throw Error("Assign a market worker or close another route.");
        else t.routes.push(+arg);
      },
    };
    if (Object.hasOwn(mutations, action)) return this.commit(mutations[action]);
    switch (action) {
      case "undo":
        if (this.history.length) {
          Object.assign(t, this.history.pop());
          this.clear();
          this.selectedGuard = null;
          this.save();
        }
        break;
      case "tab":
        this.clear();
        this.tab = arg;
        break;
      case "track":
        this.track = arg;
        break;
      case "clear":
        this.clear();
        break;
      case "select":
        this.tool = this.tool === arg ? "" : arg;
        this.rot = 0;
        break;
      case "inspect":
        this.clear();
        this.tab = "build";
        this.selection = +arg;
        break;
      case "post":
        this.tool = "post";
        break;
      case "role":
        this.role = arg;
        break;
      case "guard":
        this.clear();
        this.selectedGuard = +arg;
        break;
      case "move":
        this.tool = "move";
        break;
      case "turn":
        this.rot = 1 - this.rot;
        this.toast(this.rot ? "Facing east" : "Facing south");
        break;
      case "zoom":
        this.zoom(+arg);
        return;
      case "center":
        Object.assign(this.focus, { zoom: 1, x: 0, z: 0 });
        break;
      case "safety":
        this.risk = !this.risk;
        break;
      default:
        return;
    }
    this.refresh(
      ["guard", "inspect", "tab", "track", "clear"].includes(action),
    );
  }
}
