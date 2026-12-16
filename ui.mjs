import { icon } from "./icons.mjs";
import { resources } from "./realm.mjs";
export const button = (
  action,
  caption,
  classes = "",
  symbol = "",
  extra = "",
) =>
  `<button type="button" class="${classes}" data-do="${action}" ${extra}>${symbol ? icon(symbol) : ""}${caption}</button>`;
export const glyph = (action, title, symbol, extra = "") =>
  button(
    action,
    "",
    "square " + extra,
    symbol,
    `title="${title}" aria-label="${title}"`,
  );
export const primary = (action, text, symbol = "battle") =>
  button(action, text, "gold-btn big wide cut", symbol);
export const row = (left, right, cl = "") =>
  `<div class="row spread ${cl}">${left}${right}</div>`;
export const rule = `<div class="rule"><i></i>${icon("renown", 15)}<i></i></div>`;
export const kicker = (s) => `<div class="eyebrow">${s}</div>`;
export const num = (x) => (x > 0 ? "+" + x : String(x));
export const price = (values, stock = null, signed = false) =>
  `<span class="cost">${[...resources, "renown"]
    .filter((k) => values[k])
    .map(
      (k) =>
        `<span title="${k}" class="${(stock && stock[k] < values[k]) || values[k] < 0 ? "bad" : ""}">${icon(k, 15)} ${signed ? num(values[k]) : values[k]}</span>`,
    )
    .join("")}</span>`;
export const choose = (name, value, options) =>
  `<select aria-label="${name}" data-setting="${name}">${Object.entries(options)
    .map(
      ([k, label]) =>
        `<option value="${k}" ${String(value) === k ? "selected" : ""}>${label}</option>`,
    )
    .join("")}</select>`;
export const binds = `<div class="bindings">
<kbd>W A S D</kbd> Move <kbd>Shift</kbd> Sprint
<kbd>Hold LMB</kbd> Draw & release <kbd>RMB</kbd> Focus
<kbd>F</kbd> Melee <kbd>Space</kbd> Jump
<kbd>E</kbd> Climb • hold to douse <kbd>Esc</kbd> Pause
</div>`;
export const guide = [
  [
    "The warden",
    `<p>Keep yourself and the great hall standing. Win by defeating every wave. A defeat restores the last pre-siege save.</p>${binds}
 <p>Move the mouse to look. If mouse capture is unavailable, drag to look or use the arrow keys. Tap to shoot quickly or hold for power. Press P to pause.</p>
 <p>Enemy marks show where to look. A red glow is a warning that you’ve been struck. When the town burns, get close to a burning building and hold E.</p>`,
  ],
  [
    "Company",
    `<p>Hire defenders from the Company tab after the first victory. Click a soldier’s post button, then a vacant plot or battlement. Posts carry over into later sieges.</p>
 <p>Rangers have longer reach, men-at-arms excel in close quarters, and fire wardens douse flames quickly. All three can fight and tackle fires.</p>
 <div class="bindings"><kbd>1</kbd> Use judgment <kbd>2</kbd> Defend posts <kbd>3</kbd> Fight fires <kbd>Q</kbd> Rally or release</div>
 <p>Orders override individual assignments until the battle ends. A rally draws the company to you for twelve seconds. Nearby danger can take priority.</p>
 <p>Every eight sieges brings a promotion. A fallen defender can die or serve wounded for two sieges. Wounded veterans are especially vulnerable. After sixty sieges they retire.</p>`,
  ],
  [
    "Building",
    `<p>Choose a structure, then click a plot. Drag a straight line to build a wall. Press R to rotate and right-click to clear the tool. Scroll to zoom, drag with the right mouse button to pan.</p>
 <p>Select a building to upgrade, move, rotate, salvage or repair it. Expand the great hall to grow your borders. You can repair a damaged district in one click.</p>
 <p>Flames jump between neighboring plots, including diagonal neighbors. Plan gaps, wells and defensive lines. A well reduces the risk of nearby fire spreading.</p>
 <p>On the field, press E next to a wall, gate or tower to ascend or descend. Defenders can also take posts on top of these structures.</p>`,
  ],
  [
    "Ledger",
    `<p>Each victory brings spoils and a season of production. Assign workers under Ledger or by selecting a workplace. Every villager eats one food and each soldier eats two.</p>
 <p>Farms benefit from staffed mills within two plots. Woodcutters can share labor with nearby camps. Put cottages near staffed markets for extra rent.</p>
 <p>Staffed markets support one trade route per worker. Exports happen at harvest, in your chosen order, when there are enough goods after upkeep. Trade once for immediate supplies.</p>
 <p>Higher taxes can cost morale. Hunger also causes people to leave. Morale affects production, guard damage and population growth. Surviving buildings, upgrades and your treasury pass to the next warden.</p>`,
  ],
];
