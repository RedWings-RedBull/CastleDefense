// Hand-drawn 24-unit marks used by the menus, map and battle overlay.
const paths = {
  battle:
    "M4 3l4 1 12 15-1 1L4 7zM13 19l6-6m-3-4 4-5-3 1-4 3M5 14l5 5m0-5-6 6m14-2 3 3m-15-3-3 3",
  book: "M12 7C9 4 5 4 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 2v13M5 9q2-1 4 .5m6 0q2-1.5 4-.5",
  settings:
    "M9 4l1-2h4l1 2 2 1 3-.2 2 3-1.5 2.5v3l1.5 2.5-2 3-3-.2-2 1-1 2h-4l-1-2-2-1-3 .2-2-3 1.5-2.5v-3L2 8l2-3 3 .2zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  volume: "M3 9h4l5-5v16l-5-5H3ZM15 8q4 4 0 8m3-11q7 7 0 14",
  mute: "M3 9h4l5-5v16l-5-5H3Zm13 .1 6 6m0-6-6 6",
  expand: "M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5",
  close: "M5 5l14 14m0-14L5 19",
  pause: "M8 5v14m8-14v14",
  menu: "M3 6h18M3 12h18M3 18h18",
  back: "M20 12H4l8-8m-8 8 8 8",
  gold: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6l4 6-4 6-4-6z",
  wood: "M4 13l11-9q4-3 6 1 2 3-1 6L9 21M10 17a4 4.5 0 1 1-8 0 4 4.5 0 1 1 8 0M5 16l2 2m5-5 7-6",
  stone: "M2 17l3-9 9-5 5 3 3 10-6 4H6zM6 8l8 3 5-5m-5 5 2 9",
  food: "M5 22L18 5M9 17Q3 15 5 9q5 2 4 8 4-4 9-2-3 5-9 2zm4-5q-6-3-3-8 4 2 3 8 4-5 9-3-2 5-9 3zm3-5q0-5 6-6-1 6-6 6",
  renown: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
  fire: "M6 7q-1 3 2 5 5-5 3-10 6 2 6 10l2-3q7 11-7 13Q0 21 6 7zm4 13q-2-2 2-6 4 5 1 7",
  guard: "M12 2l9 4-1 8q-1 5-8 8-7-3-8-8L3 6zM12 6v12M8 10h8",
  ranger: "M3 2Q12 1 14 5q4 3 6 5t2 11L3 2zm1 18L19 5m-5 0h5v5M9 16H5v4h4z",
  hall: "M3 21V6h3v3h3V3h2v2h2V3h2v6h3V6h3v15H3zm6 0v-5q3-6 6 0v5M7 13v1m10-1v1",
  wall: "M2 5h4v3h4V5h4v3h4V5h4v15H2zm0 7h20M2 16h20M8 12v4m8-4v4m-4 0v4",
  tower: "M4 3h3v3h3V3h4v3h3V3h3v6l-3 3 2 9H5l2-9-3-3zm3 9h10m-5 3v3",
  gate: "M3 20V5h3v3h4V5h4v3h4V5h3v15h-5v-5q-4-7-8 0v5zM8 16h8m-4-4v8",
  well: "M3 9l9-6 9 6H3zm3 0v6m12 0V9M4 15h16v6H4zm8-6v3",
  house: "M2 12L12 3l10 9M5 10v11h14V10M10 21v-7h4v7",
  barracks: "M2 21L12 6l10 15zM12 3v4m0-4 7 2-7 2m-4 14 4-7 4 7",
  mill: "M5 21l3-11 4-5 4 5 3 11zM4 2l15 15m0-15L4 17M12 17v4",
  lumber: "M12 2L5 11h3l-5 7h18l-5-7h3zM12 18v4",
  market:
    "M3 10l3-6h12l3 6q-2 4-5 1-4 4-8 0-2 3-5-1zM5 13v7h14v-7m-9-9-2 7m6-7 2 7M9 20v-5h5v5",
  forge: "M2 7h20l-4 5h-3l-1 5 4 3H6l4-3-1-5H6zM7 5h10",
  people:
    "M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20v-3q7-8 14 0v3H2zM16 4q6 3 0 7m2 3q5 1 4 6h-3",
  arrow: "M3 12h18m-8-8 8 8-8 8",
  plus: "M4 12h16m-8-8v16",
  minus: "M4 12h16",
  compass: "M12 1l8 20-8-5-8 5zM12 1v15",
  heart: "M12 21Q-2 11 4 5q4-3 8 2 4-5 8-2 6 6-8 16z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  pen: "M4 15L16 3l5 5L9 20l-6 1zM13 6l5 5M4 15l5 5",
};
paths.quarry = paths.stone;
paths.farm = paths.food;
export const icon = (key, sz = 20) =>
  `<svg class="ic ${key}" focusable="false" aria-hidden="true" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="${paths[key] || paths.renown}"/></svg>`;
export const crest = `<svg viewBox="0 0 196 116" class="crest" aria-hidden="true" fill="currentColor">
 <defs><g id="wing"><path d="M93 108C65 95 50 77 45 48c10 27 21 42 48 60ZM54 72Q34 60 33 45q4 10 12 13ZM61 84Q42 80 32 65q5 4 17 6Zm10 9Q45 92 43 83q8 3 17 2Zm10 7q-25 2-28-5 14 3 16-1ZM52 66q-7-18 0-24 0 6 3 13Zm8 16q-9-16-3-22l4 12zm11 9q-9-11-7-16l7 8zM45 51q-9-13-6-22 8 10 6 22z"/><path d="M59 39 90 32m-24-6 12 7m-3-16 9 12m1-19 4 15m2-19 3 15" stroke="currentColor" stroke-width="1.1"/></g></defs>
 <use href="#wing"/><use href="#wing" transform="translate(196 0) scale(-1 1)"/>
 <path d="m98 0 2.8 13 8.2 3-8.2 2.7L98 30l-2.7-11.3L87 16l8.3-3z"/>
 <path d="M62 42q19 1 36-10 17 11 36 10-3 42-36 57-33-15-36-57Z" fill="none" stroke="currentColor" stroke-width="2"/>
 <path d="M70 49h5v4h4v-4h5v11l-2 4v9l6 4V46h5v4h3v-6h4v6h3v-4h5v31l6-4v-9l-2-4V49h5v4h4v-4h5l-1 11-3 3v6q-5 12-19 20V76q-5-10-10 0v13Q79 81 74 69v-6l-3-3zM96 56v7h4v-7z" fill-rule="evenodd"/>
</svg>`;
