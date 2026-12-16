// Greyhaven's score and effects are synthesized locally. One audio clock drives
// every movement. The wall timer only queues a small window of upcoming notes.
let ctx, master, score, effects, movement, room, noise, lute;
let strings,
  horn,
  timer,
  nextBeat = 0,
  beat = 0;
let state = "menu",
  prefs = { muted: false, music: 0.35, volume: 0.6 };
const recent = new Map();
const clamp = (n) => Math.min(1, Math.max(0, n));
const freq = (note) => 440 * Math.pow(2, (note - 69) / 12);
const hidden = () => typeof document !== "undefined" && document.hidden;
const active = () => !hidden() && !prefs.muted;
const musical = () =>
  active() && prefs.music > 0 && ["menu", "plan", "battle"].includes(state);

function bus(value, out) {
  const node = ctx.createGain();
  node.gain.value = value;
  node.connect(out);
  return node;
}
function fade(node, value, tau = 0.03) {
  node.gain.setTargetAtTime(value, ctx.currentTime, tau);
}
function wave(partials) {
  return ctx.createPeriodicWave(
    new Float32Array(partials.length + 1),
    Float32Array.from([0, ...partials]),
  );
}
function buffer(duration, channels, fill) {
  const sampleRate = ctx.sampleRate;
  const result = ctx.createBuffer(
    channels,
    Math.ceil(sampleRate * duration),
    sampleRate,
  );
  for (let c = 0; c < channels; c++) {
    const samples = result.getChannelData(c);
    for (let i = 0; i < samples.length; i++)
      samples[i] = fill(i / sampleRate, i, c);
  }
  return result;
}
function harp() {
  // Damped travelling wave excited by a brief, irregular pluck. A slightly
  // inharmonic transient adds the soft knock of the instrument's soundboard.
  const period = Math.round(ctx.sampleRate / freq(50) - 0.5);
  const seed = Float32Array.from(
    { length: period },
    () => Math.random() * 2 - 1,
  );
  const ring = seed.map(
    (v, i) =>
      (v + seed[(i + period - 1) % period] + seed[(i + 1) % period]) / 3 +
      0.35 * Math.sin((i * 2 * Math.PI) / period) +
      0.12 * Math.sin((i * 4 * Math.PI) / period),
  );
  const dc = ring.reduce((sum, v) => sum + v, 0) / period;
  for (let i = 0; i < period; i++) ring[i] -= dc;
  let last = 0;
  return buffer(3.25, 1, (time, i) => {
    const j = i % period,
      v = ring[j];
    ring[j] = 0.4945 * (v + last);
    last = v;
    return (
      (0.84 * v + 0.054 * Math.sin(time * 1301) * Math.exp(-time * 21)) *
      Math.min(1, time * 310, (3.25 - time) * 9)
    );
  });
}
function initialize() {
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -14;
  limiter.knee.value = 12;
  limiter.ratio.value = 5;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.16;
  limiter.connect(ctx.destination);
  master = bus(active() ? 0.89 : 0, limiter);
  score = bus(prefs.music, master);
  effects = bus(prefs.volume, master);
  movement = bus(1, score);
  noise = buffer(3.6, 1, () => Math.random() * 2 - 1);
  lute = harp();
  strings = wave([
    1, 0.48, 0.36, 0.21, 0.122, 0.086, 0.047, 0.023, 0.014, 0.012, 0.007, 0.004,
  ]);
  horn = wave([0.86, 0.93, 0.55, 0.42, 0.16, 0.057, 0.031, 0.022, 0.008]);
  room = ctx.createConvolver();
  room.buffer = buffer(
    2.42,
    2,
    (t) => (Math.random() * 2 - 1) * Math.exp(-2.83 * t) * Math.min(1, t * 100),
  );
  room.connect(master);
  score.connect(bus(0.39, room));
  effects.connect(bus(0.19, room));
  if (typeof document !== "undefined")
    document.addEventListener("visibilitychange", visibility);
}

function visibility() {
  if (!ctx) return;
  if (hidden()) {
    clearInterval(timer);
    timer = undefined;
    ctx.suspend().catch(() => {});
    return;
  }
  if (ctx.state === "suspended" || ctx.state === "interrupted")
    ctx.resume().catch(() => {});
  schedule();
}

export function unlock() {
  if (!ctx) {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    try {
      ctx = new Audio();
      initialize();
    } catch {
      ctx?.close().catch(() => {});
      ctx = undefined;
      return;
    }
  }
  visibility();
}

export function configure(options = {}, mode = state) {
  const changed = mode !== state;
  state = mode;
  prefs = {
    muted: options.muted ?? prefs.muted,
    volume: clamp(options.volume ?? prefs.volume),
    music: clamp(options.music ?? prefs.music),
  };
  if (!ctx) return;
  fade(master, prefs.muted ? 0 : 0.89, 0.008);
  fade(score, prefs.music);
  fade(effects, prefs.volume);
  if (changed) {
    const old = movement;
    fade(old, 0, state === "pause" ? 0.022 : 0.15);
    // Break the old connection after the release, even if a tab is hidden.
    setTimeout(() => old.disconnect(), 900);
    movement = bus(1, score);
    beat = 0;
    nextBeat = ctx.currentTime + 0.053;
  }
  schedule();
}

// Bound every sound's lifetime, including oscillators scheduled in advance.
function play(source, out, t, attack, hold, release, gain, pan = 0, filter) {
  const envelope = ctx.createGain();
  const end = t + attack + hold + release;
  const amp = envelope.gain;
  amp.setValueAtTime(0.00001, t);
  amp.linearRampToValueAtTime(gain, t + attack);
  amp.setValueAtTime(gain, t + attack + hold);
  amp.exponentialRampToValueAtTime(0.00001, end);
  let tail = source;
  if (filter) tail = source.connect(filter);
  tail.connect(envelope);
  if (pan && ctx.createStereoPanner) {
    const panNode = ctx.createStereoPanner();
    panNode.pan.value = pan;
    envelope.connect(panNode).connect(out);
  } else envelope.connect(out);
  source.start(t);
  source.stop(end + 0.01);
}

function tone(
  out,
  t,
  hz,
  level,
  release,
  shape = "sine",
  to = hz,
  attack = 0.003,
  hold = 0,
  pan = 0,
) {
  const osc = ctx.createOscillator();
  if (typeof shape === "string") osc.type = shape;
  else osc.setPeriodicWave(shape);
  osc.frequency.setValueAtTime(hz, t);
  osc.frequency.exponentialRampToValueAtTime(
    to,
    t + attack + hold + release * 0.42,
  );
  play(osc, out, t, attack, hold, release, level, pan);
}
function hiss(
  out,
  t,
  from,
  to,
  level,
  release,
  attack = 0.008,
  pan = 0,
  q = 0.86,
  hold = 0,
) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = 0.82 + Math.random() * 0.3;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(
    to,
    t + attack + hold + release * 0.44,
  );
  play(src, out, t, attack, hold, release, level, pan, filter);
}
function pluck(out, t, note, level, pan = 0) {
  const src = ctx.createBufferSource();
  src.buffer = lute;
  src.playbackRate.value = freq(note) / freq(50);
  play(src, out, t, 0.003, 0.116, 3, level, pan);
}
function choir(out, t, note, level, duration, timbre = strings) {
  const hz = freq(note);
  const attack = Math.min(0.37, duration * 0.23);
  for (const d of [-1, 1]) {
    tone(
      out,
      t,
      hz * (1 + d * 0.0033),
      level * 0.5,
      1.44,
      timbre,
      hz * (1 + d * 0.0017),
      attack,
      duration - attack,
      d * 0.36,
    );
  }
}
function drum(out, t, level, root = 57) {
  tone(out, t, root * 2.8, 0.73 * level, 0.57, "sine", root, 0.003);
  tone(out, t, root * 1.29, level, 0.82, "sine", root * 0.81, 0.003);
  hiss(out, t, 1330, 162, level, 0.305, 0.003);
}

// An original 6/8 air. Open fifths persist across phrases while the top voice
// answers on alternate bars. Battle uses a faster tread and a low horn call.
const air = [
  [38, 45, 53, 57, 60, 62],
  [36, 43, 52, 55, 62, 60],
  [34, 41, 50, 53, 57, 58],
  [33, 40, 52, 57, 53, 52],
  [38, 45, 50, 53, 57, 65],
  [41, 48, 53, 60, 62, 64],
  [36, 43, 52, 55, 60, 57],
  [38, 45, 50, 57, 53, 50],
  [43, 50, 55, 58, 62, 67],
  [41, 48, 57, 60, 65, 64],
  [36, 43, 52, 55, 62, 60],
  [38, 45, 53, 57, 62, 65],
  [34, 41, 50, 58, 65, 62],
  [36, 43, 52, 60, 62, 64],
  [33, 40, 52, 57, 60, 57],
  [38, 45, 50, 53, 57, 62],
];
function noteAt(t, index, step) {
  const battle = state === "battle",
    calm = state === "plan";
  const bar = Math.floor(index / 6) % 16,
    pulse = index % 6,
    row = air[bar];
  const out = movement,
    variation = Math.floor(index / 96) % 3;
  if (!pulse) {
    choir(out, t, row[0], battle ? 0.177 : 0.124, step * 5.61);
    if (bar % 2 === 0 || variation === 1)
      choir(out, t + 0.074, row[1], 0.063, step * 4.8);
    if (battle) {
      drum(out, t, 0.207);
      if (bar % 4 !== 3) choir(out, t, row[3] - 12, 0.069, step * 2.1, horn);
    } else if ((bar + variation) % 4 === 1 || bar === 7) {
      choir(out, t + 0.042, row[5], calm ? 0.039 : 0.057, step * 4.9);
    }
    if (bar % 4 === 0)
      hiss(
        out,
        t,
        330,
        610,
        0.049,
        2.62,
        0.41,
        bar % 8 ? 0.6 : -0.6,
        0.46,
        0.25,
      );
  }
  if (battle) {
    if (pulse === 3) drum(out, t, 0.135, 76);
    if (pulse === 5 && bar % 2) drum(out, t, 0.081, 87);
    if (bar % 4 === 3 && pulse === 2)
      hiss(out, t, 2100, 3300, 0.037, 0.76, 0.045);
    if ([0, 2, 3, 5].includes(pulse))
      pluck(
        out,
        t + 0.012,
        row[pulse === 3 ? 2 : 1],
        0.151,
        pulse % 2 ? 0.31 : -0.31,
      );
  } else {
    const pattern = variation === 1 ? [1, 3, 4, 2, 3, 5] : [1, 2, 3, 5, 4, 3];
    const sparse =
      (pulse === 5 && bar % 2) ||
      (pulse === 2 && bar % 4 === 3) ||
      (bar === 15 && pulse > 1);
    if (!sparse)
      pluck(
        out,
        t + (pulse % 3 ? 0.013 : 0),
        row[pattern[pulse]],
        pulse % 3 ? 0.16 : 0.245,
        pulse % 2 ? 0.28 : -0.32,
      );
    if (variation === 2 && pulse === 3 && bar % 2 === 0)
      pluck(out, t + 0.096, row[3] + 12, 0.117, 0.45);
  }
}
function tick() {
  if (!musical() || ctx.state !== "running") return;
  const now = ctx.currentTime;
  if (nextBeat < now - 0.04) nextBeat = now + 0.022;
  const step = state === "battle" ? 0.219 : state === "plan" ? 0.341 : 0.38;
  while (nextBeat < now + 0.173) {
    noteAt(nextBeat, beat++, step);
    nextBeat += step;
  }
}
function schedule() {
  if (!musical()) {
    clearInterval(timer);
    timer = undefined;
  } else if (!timer) {
    tick();
    timer = setInterval(tick, 68);
  }
}

const gaps = {
  attack: 0.174,
  kill: 0.071,
  ignite: 0.37,
  hurt: 0.168,
  breach: 0.334,
  hit: 0.063,
  click: 0.03,
  build: 0.092,
};
export function sound(type) {
  if (!ctx || !active() || prefs.volume === 0) return;
  const t = ctx.currentTime + 0.009;
  if (t - (recent.get(type) ?? -99) < (gaps[type] ?? 0.055)) return;
  recent.set(type, t);
  const out = effects,
    side = (Math.random() - 0.5) * 1.25;
  switch (type) {
    case "click":
      tone(out, t, 484, 0.061, 0.083, "triangle", 344);
      hiss(out, t, 2400, 1400, 0.068, 0.073, 0.002);
      break;
    case "build":
      for (const delay of [0, 0.096]) {
        tone(out, t + delay, 235, 0.13, 0.156, "triangle", 147);
        hiss(out, t + delay, 1100, 306, 0.195, 0.144, 0.003);
      }
      pluck(out, t + 0.12, 62, 0.18, 0.24);
      break;
    case "order":
    case "rally":
      choir(out, t, 50, 0.132, 0.284, horn);
      choir(out, t + 0.19, 57, 0.106, 0.352, horn);
      break;
    case "begin":
      drum(out, t, 0.28);
      choir(out, t + 0.04, 38, 0.193, 0.877, horn);
      choir(out, t + 0.39, 45, 0.149, 0.95, horn);
      break;
    case "shot":
      hiss(out, t, 3100, 620, 0.253, 0.191, 0.003);
      tone(out, t, 291, 0.165, 0.301, "triangle", 117);
      tone(out, t + 0.007, 613, 0.052, 0.174, "sine", 512);
      hiss(out, t + 0.027, 1720, 530, 0.119, 0.4, 0.032, 0.24, 1.8);
      break;
    case "melee":
      hiss(out, t, 475, 1930, 0.29, 0.249, 0.046, -0.26);
      tone(out, t + 0.036, 781, 0.046, 0.263, "sine", 525);
      break;
    case "attack":
      hiss(out, t, 790, 290, 0.091, 0.211, 0.016, side);
      tone(out, t, 139, 0.063, 0.16, "sine", 87, 0.004, 0, side);
      break;
    case "hit":
    case "headshot":
      tone(out, t, 195, 0.142, 0.21, "triangle", 81);
      hiss(out, t, 1184, 360, 0.262, 0.177, 0.002);
      if (type === "headshot") {
        tone(out, t + 0.01, 989, 0.079, 0.336);
        tone(out, t + 0.044, 1482, 0.038, 0.307);
      }
      break;
    case "kill":
      hiss(out, t, 487, 177, 0.144, 0.38, 0.017, side);
      tone(out, t + 0.03, 239, 0.058, 0.227, "triangle", 111, 0.01, 0, side);
      break;
    case "hurt":
      drum(out, t, 0.278, 78);
      hiss(out, t + 0.01, 471, 113, 0.243, 0.475);
      break;
    case "breach":
      drum(out, t, 0.281, 46);
      hiss(out, t, 718, 94, 0.272, 1.38, 0.048, side, 0.36);
      for (let j = 0; j < 5; j++)
        hiss(out, t + 0.076 * j, 1490, 440, 0.163, 0.215, 0.003, -side);
      break;
    case "ignite":
      hiss(out, t, 275, 1250, 0.159, 1.37, 0.172, side, 0.48);
      for (let j = 0; j < 6; j++)
        hiss(out, t + 0.21 * j, 2090, 1162, 0.08, 0.083, 0.004, side);
      break;
    case "douse":
      hiss(out, t, 2100, 577, 0.151, 1.31, 0.071, side, 0.42);
      break;
    case "win":
    case "lose": {
      const won = type === "win";
      drum(out, t, 0.15, 52);
      const notes = won ? [50, 57, 62, 65, 69, 74] : [53, 52, 45, 38];
      notes.forEach((n, j) =>
        pluck(
          out,
          t + j * (won ? 0.127 : 0.293),
          n,
          0.319,
          j % 2 ? 0.21 : -0.21,
        ),
      );
      choir(out, t + 0.32, won ? 50 : 38, 0.119, 1.33, horn);
      choir(out, t + 0.54, won ? 57 : 45, 0.091, 1.33);
      break;
    }
  }
}
