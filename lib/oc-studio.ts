/* OC Maker — the layered character engine.
 * Seven hand-drawn layers (body, face, eyes, hair, outfit, shoes, accessories)
 * drawn on a 1024x1024 transparent canvas. Runs entirely in the visitor's browser. */

export type LayerId =
  | "body"
  | "face"
  | "eyes"
  | "hair"
  | "outfit"
  | "shoes"
  | "accessories";

export type LayerState = {
  option: string;
  color: string;
  trim?: string;
  locked: boolean;
};

export type CharacterState = Record<LayerId, LayerState>;

export type PaletteColor = { id: string; label: string; hex: string };
export type LayerOption = { id: string; label: string };
export type LayerDef = {
  id: LayerId;
  name: string;
  hint: string;
  options: LayerOption[];
  colors: PaletteColor[];
  trimColors?: PaletteColor[];
};

const SKIN: PaletteColor[] = [
  { id: "porcelain", label: "Porcelain", hex: "#f8dcc6" },
  { id: "honey", label: "Honey", hex: "#e8b98f" },
  { id: "amber", label: "Amber", hex: "#c98a5e" },
  { id: "umber", label: "Umber", hex: "#8f5b3c" },
  { id: "deep", label: "Deep", hex: "#5e3a28" },
];

const HAIR: PaletteColor[] = [
  { id: "ink", label: "Ink", hex: "#2a0d18" },
  { id: "chestnut", label: "Chestnut", hex: "#6b3a2a" },
  { id: "butter", label: "Butter", hex: "#f5c13c" },
  { id: "rose", label: "Rose", hex: "#e0688c" },
  { id: "teal", label: "Teal", hex: "#2f6b62" },
  { id: "silver", label: "Silver", hex: "#d8d2c6" },
];

const EYE_COLORS: PaletteColor[] = [
  { id: "fern", label: "Fern", hex: "#2f6b62" },
  { id: "chestnut", label: "Chestnut", hex: "#7a4a2b" },
  { id: "cobalt", label: "Cobalt", hex: "#2f5f9e" },
  { id: "amber", label: "Amber", hex: "#b8742a" },
  { id: "crimson", label: "Crimson", hex: "#b23a48" },
];

const CLOTH: PaletteColor[] = [
  { id: "wine", label: "Wine", hex: "#8a2740" },
  { id: "teal", label: "Teal", hex: "#2f6b62" },
  { id: "ochre", label: "Ochre", hex: "#b8742a" },
  { id: "slate", label: "Slate", hex: "#40485c" },
  { id: "butter", label: "Butter", hex: "#f5c13c" },
  { id: "rose", label: "Rose", hex: "#e0688c" },
  { id: "cream", label: "Cream", hex: "#fff4ec" },
];

const SHOE_COLORS: PaletteColor[] = [
  { id: "ink", label: "Ink", hex: "#2a0d18" },
  { id: "chestnut", label: "Chestnut", hex: "#6b3a2a" },
  { id: "wine", label: "Wine", hex: "#8a2740" },
  { id: "slate", label: "Slate", hex: "#40485c" },
  { id: "cream", label: "Cream", hex: "#fff4ec" },
];

const ACCESSORY_COLORS: PaletteColor[] = [
  { id: "butter", label: "Butter", hex: "#f5c13c" },
  { id: "ink", label: "Ink", hex: "#2a0d18" },
  { id: "rose", label: "Rose", hex: "#e0688c" },
  { id: "teal", label: "Teal", hex: "#2f6b62" },
  { id: "wine", label: "Wine", hex: "#8a2740" },
  { id: "ochre", label: "Ochre", hex: "#b8742a" },
];

export const LAYERS: LayerDef[] = [
  {
    id: "body",
    name: "Body",
    hint: "Build and stance",
    options: [
      { id: "standard", label: "Standard" },
      { id: "tall", label: "Tall" },
      { id: "short", label: "Short" },
      { id: "sturdy", label: "Sturdy" },
    ],
    colors: SKIN,
  },
  {
    id: "face",
    name: "Face shape",
    hint: "Head shape",
    options: [
      { id: "oval", label: "Oval" },
      { id: "round", label: "Round" },
      { id: "square", label: "Square" },
      { id: "long", label: "Long" },
      { id: "heart", label: "Heart" },
    ],
    colors: SKIN,
  },
  {
    id: "eyes",
    name: "Eyes",
    hint: "Shape and iris colour",
    options: [
      { id: "soft", label: "Soft" },
      { id: "wide", label: "Wide" },
      { id: "narrow", label: "Narrow" },
      { id: "sleepy", label: "Sleepy" },
      { id: "surprised", label: "Surprised" },
    ],
    colors: EYE_COLORS,
  },
  {
    id: "hair",
    name: "Hair",
    hint: "Style and colour",
    options: [
      { id: "none", label: "None" },
      { id: "fringe", label: "Short fringe" },
      { id: "bob", label: "Bob" },
      { id: "long", label: "Long" },
      { id: "ponytail", label: "Ponytail" },
      { id: "buns", label: "Buns" },
      { id: "curls", label: "Curls" },
    ],
    colors: HAIR,
  },
  {
    id: "outfit",
    name: "Outfit",
    hint: "Cloth and trim",
    options: [
      { id: "none", label: "None" },
      { id: "hoodie", label: "Hoodie" },
      { id: "tunic", label: "Belted tunic" },
      { id: "dress", label: "Dress" },
      { id: "jacket", label: "Jacket" },
      { id: "cloak", label: "Cloak" },
    ],
    colors: CLOTH,
    trimColors: CLOTH,
  },
  {
    id: "shoes",
    name: "Shoes",
    hint: "Style and colour",
    options: [
      { id: "none", label: "Barefoot" },
      { id: "boots", label: "Boots" },
      { id: "sneakers", label: "Sneakers" },
      { id: "sandals", label: "Sandals" },
    ],
    colors: SHOE_COLORS,
  },
  {
    id: "accessories",
    name: "Accessories",
    hint: "One finishing touch",
    options: [
      { id: "none", label: "None" },
      { id: "glasses", label: "Round glasses" },
      { id: "scarf", label: "Scarf" },
      { id: "beret", label: "Beret" },
      { id: "headphones", label: "Headphones" },
      { id: "pendant", label: "Pendant" },
    ],
    colors: ACCESSORY_COLORS,
  },
];

export const LAYER_MAP: Record<LayerId, LayerDef> = LAYERS.reduce(
  (acc, l) => {
    acc[l.id] = l;
    return acc;
  },
  {} as Record<LayerId, LayerDef>,
);

export function layerOptionLabel(layer: LayerId, option: string): string {
  const def = LAYER_MAP[layer];
  const found = def.options.find((o) => o.id === option);
  return found ? found.label : option;
}

export function colorLabel(layer: LayerId, hex: string): string {
  const def = LAYER_MAP[layer];
  const all = [...def.colors, ...(def.trimColors ?? [])];
  const found = all.find((c) => c.hex.toLowerCase() === hex.toLowerCase());
  return found ? found.label : hex;
}

export const DEFAULT_STATE: CharacterState = {
  body: { option: "standard", color: "#f8dcc6", locked: false },
  face: { option: "oval", color: "#f8dcc6", locked: false },
  eyes: { option: "soft", color: "#2f6b62", locked: false },
  hair: { option: "none", color: "#6b3a2a", locked: false },
  outfit: { option: "none", color: "#8a2740", trim: "#f5c13c", locked: false },
  shoes: { option: "none", color: "#2a0d18", locked: false },
  accessories: { option: "none", color: "#2a0d18", locked: false },
};

export const SAMPLE_STATE: CharacterState = {
  body: { option: "standard", color: "#f8dcc6", locked: false },
  face: { option: "long", color: "#f8dcc6", locked: false },
  eyes: { option: "narrow", color: "#2f6b62", locked: false },
  hair: { option: "fringe", color: "#6b3a2a", locked: false },
  outfit: { option: "tunic", color: "#2f6b62", trim: "#f5c13c", locked: false },
  shoes: { option: "boots", color: "#2a0d18", locked: false },
  accessories: { option: "glasses", color: "#2a0d18", locked: false },
};

export function cloneState(s: CharacterState): CharacterState {
  const out = {} as CharacterState;
  for (const layer of LAYERS) {
    out[layer.id] = { ...s[layer.id] };
  }
  return out;
}

function hexOk(v: unknown, fallback: string): string {
  return typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback;
}

/** Accepts anything read back from localStorage and returns a valid state. */
export function normalizeState(raw: unknown): CharacterState {
  const base = cloneState(DEFAULT_STATE);
  if (!raw || typeof raw !== "object") return base;
  const obj = raw as Record<string, unknown>;
  for (const layer of LAYERS) {
    const entry = obj[layer.id];
    if (!entry || typeof entry !== "object") continue;
    const e = entry as Record<string, unknown>;
    const opt = layer.options.find((o) => o.id === e.option);
    base[layer.id] = {
      option: opt ? opt.id : base[layer.id].option,
      color: hexOk(e.color, base[layer.id].color),
      ...(layer.trimColors
        ? { trim: hexOk(e.trim, base[layer.id].trim ?? layer.trimColors[0].hex) }
        : {}),
      locked: e.locked === true,
    };
  }
  return base;
}

function pick<T>(arr: T[], avoid?: T): T {
  if (arr.length === 0) throw new Error("empty");
  if (arr.length === 1) return arr[0];
  const pool = avoid === undefined ? arr : arr.filter((x) => x !== avoid);
  const list = pool.length ? pool : arr;
  return list[Math.floor(Math.random() * list.length)];
}

/** Randomises every unlocked layer to a different option (and colour), keeping
 * locked layers exactly as they are. Always produces at least one visible change. */
export function randomizeUnlocked(s: CharacterState): CharacterState {
  const next = cloneState(s);
  for (const layer of LAYERS) {
    const cur = next[layer.id];
    if (cur.locked) continue;
    const real = layer.options.filter((o) => o.id !== "none");
    const pool = real.length ? real : layer.options;
    const avoid = cur.option === "none" ? undefined : pool.find((o) => o.id === cur.option);
    const chosen = pick(pool, avoid);
    const colorAvoid = layer.colors.find((c) => c.hex === cur.color);
    const color = layer.id === "face" && next.body.color && !next.body.locked
      ? next.body.color
      : pick(layer.colors, colorAvoid).hex;
    const updated: LayerState = { ...cur, option: chosen.id, color };
    if (layer.trimColors) {
      const trimAvoid = layer.trimColors.find((c) => c.hex === (cur.trim ?? cur.color));
      updated.trim = pick(layer.trimColors, trimAvoid).hex;
      if (updated.trim === updated.color && layer.trimColors.length > 1) {
        updated.trim = pick(layer.trimColors, layer.trimColors.find((c) => c.hex === updated.trim)).hex;
      }
    }
    next[layer.id] = updated;
  }
  if (next.face.color !== next.body.color) {
    // keep the face on the body's skin unless the visitor set the face colour on purpose
    if (s.face.color === s.body.color) next.face.color = next.body.color;
  }
  return next;
}

export function lockedSummary(s: CharacterState): string {
  const locked = LAYERS.filter((l) => s[l.id].locked).map((l) => l.id);
  if (locked.length === 0) return "nothing locked";
  return `${locked.join(", ")} locked`;
}

/** Plain-text character sheet: the same build, written out. */
export function characterSheet(s: CharacterState): string {
  const lines: string[] = [];
  lines.push("OC MAKER — CHARACTER SHEET");
  lines.push("Generated in the browser at ocmaker.link");
  lines.push("");
  for (const layer of LAYERS) {
    const st = s[layer.id];
    const bits = [`${layerOptionLabel(layer.id, st.option)}`];
    if (layer.id === "body") bits.push(`skin ${colorLabel("body", st.color)} ${st.color.toUpperCase()}`);
    else if (layer.id === "face") bits.push(`skin ${colorLabel("face", st.color)} ${st.color.toUpperCase()}`);
    else if (layer.id === "hair" && st.option === "none") bits.push("no hair");
    else if (layer.id === "outfit" && st.option === "none") bits.push("no outfit");
    else if (layer.id === "shoes" && st.option === "none") bits.push("barefoot");
    else if (layer.id === "accessories" && st.option === "none") bits.push("none");
    else {
      const name = layer.id === "outfit" ? "cloth" : "colour";
      bits.push(`${name} ${colorLabel(layer.id, st.color)} ${st.color.toUpperCase()}`);
      if (layer.trimColors && st.trim) {
        bits.push(`trim ${colorLabel(layer.id, st.trim)} ${st.trim.toUpperCase()}`);
      }
    }
    if (st.locked) bits.push("(locked)");
    lines.push(`${layer.name}: ${bits.join(" · ")}`);
  }
  lines.push("");
  lines.push("Every layer is original art drawn for OC Maker. No AI, no upload.");
  lines.push("FREE EXPORT: 1024 x 1024 px transparent PNG.");
  return lines.join("\n") + "\n";
}

/* ------------------------------------------------------------------ */
/* Drawing                                                             */
/* ------------------------------------------------------------------ */

const INK = "#2a0d18";
const CX = 512;
const SOLE_Y = 912;
const CREAM = "#fff4ec";

type Build = {
  sh: number;
  waist: number;
  hip: number;
  legLen: number;
  torsoLen: number;
  armW: number;
  headW: number;
  headH: number;
};

const BUILDS: Record<string, Build> = {
  standard: { sh: 94, waist: 68, hip: 84, legLen: 250, torsoLen: 214, armW: 24, headW: 62, headH: 78 },
  tall: { sh: 82, waist: 58, hip: 72, legLen: 292, torsoLen: 230, armW: 20, headW: 52, headH: 86 },
  short: { sh: 92, waist: 72, hip: 86, legLen: 196, torsoLen: 190, armW: 26, headW: 68, headH: 74 },
  sturdy: { sh: 114, waist: 94, hip: 108, legLen: 232, torsoLen: 210, armW: 32, headW: 66, headH: 80 },
};

type Layout = {
  b: Build;
  ankleY: number;
  hipY: number;
  shoulderY: number;
  neckY: number;
  handY: number;
  headCy: number;
  headRx: number;
  headRy: number;
  eyeY: number;
  eyeDx: number;
};

const FACE_RX: Record<string, number> = { oval: 62, round: 70, square: 64, long: 54, heart: 66 };
const FACE_RY: Record<string, number> = { oval: 78, round: 68, square: 72, long: 92, heart: 74 };

function layoutOf(state: CharacterState): Layout {
  const b = BUILDS[state.body.option] ?? BUILDS.standard;
  const ankleY = SOLE_Y - 26;
  const hipY = ankleY - b.legLen;
  const shoulderY = hipY - b.torsoLen;
  const neckY = shoulderY - 22;
  const headCy = neckY - b.headH - 4;
  const scale = b.headW / 62;
  const face = state.face.option;
  const headRx = (FACE_RX[face] ?? FACE_RX.oval) * scale;
  const headRy = (FACE_RY[face] ?? FACE_RY.oval) * (b.headH / 78);
  return {
    b,
    ankleY,
    hipY,
    shoulderY,
    neckY,
    handY: hipY + 38,
    headCy,
    headRx,
    headRy,
    eyeY: headCy + headRy * 0.08,
    eyeDx: headRx * 0.44,
  };
}

function fillPath(
  ctx: CanvasRenderingContext2D,
  build: () => void,
  fill: string | null,
  stroke: string | null = INK,
  lw = 8,
) {
  ctx.beginPath();
  build();
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function strokePath(
  ctx: CanvasRenderingContext2D,
  build: () => void,
  color = INK,
  lw = 8,
) {
  ctx.beginPath();
  build();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.stroke();
}

function torsoPath(ctx: CanvasRenderingContext2D, L: Layout, pad = 0, bottom = 0) {
  const { b, shoulderY, hipY } = L;
  const sh = b.sh + pad;
  const waist = b.waist + pad;
  const hip = b.hip + pad;
  const hy = hipY + bottom;
  ctx.moveTo(CX - 28, shoulderY);
  ctx.quadraticCurveTo(CX - sh, shoulderY - 2, CX - sh, shoulderY + 34);
  ctx.bezierCurveTo(CX - sh + 2, shoulderY + 90, CX - waist - 14, hy - 90, CX - hip, hy);
  ctx.quadraticCurveTo(CX, hy + 18, CX + hip, hy);
  ctx.bezierCurveTo(CX + waist + 14, hy - 90, CX + sh - 2, shoulderY + 90, CX + sh, shoulderY + 34);
  ctx.quadraticCurveTo(CX + sh, shoulderY - 2, CX + 28, shoulderY);
}

function armPoints(L: Layout, side: 1 | -1, pad = 0) {
  const { b, shoulderY, handY } = L;
  const x0 = CX + side * (b.sh - 8 + pad);
  const y0 = shoulderY + 26;
  const x1 = CX + side * (b.sh + 20 + pad);
  const y1 = shoulderY + b.torsoLen * 0.52;
  const x2 = CX + side * (b.sh + 16 + pad);
  const y2 = handY;
  return { x0, y0, x1, y1, x2, y2 };
}

function drawLimb(ctx: CanvasRenderingContext2D, path: () => void, w: number, color: string, outline = 8) {
  strokePath(ctx, path, INK, w + outline * 2);
  strokePath(ctx, path, color, w);
}

function drawBody(ctx: CanvasRenderingContext2D, s: CharacterState, L: Layout) {
  const { b, hipY, ankleY, neckY, shoulderY } = L;
  const skin = s.body.color;

  // neck
  fillPath(
    ctx,
    () => {
      ctx.moveTo(CX - 22, neckY - 10);
      ctx.lineTo(CX + 22, neckY - 10);
      ctx.lineTo(CX + 26, shoulderY + 14);
      ctx.lineTo(CX - 26, shoulderY + 14);
    },
    skin,
    INK,
    7,
  );

  // legs
  const legX = b.hip * 0.5;
  for (const side of [-1, 1] as const) {
    drawLimb(
      ctx,
      () => {
        ctx.moveTo(CX + side * legX, hipY - 6);
        ctx.quadraticCurveTo(CX + side * (legX + 4), hipY + b.legLen * 0.5, CX + side * legX, ankleY);
      },
      Math.max(30, b.hip * 0.46),
      skin,
    );
    // bare foot
    fillPath(
      ctx,
      () => {
        ctx.ellipse(CX + side * (legX + 6), ankleY + 14, 28, 16, 0, 0, Math.PI * 2);
      },
      skin,
      INK,
      7,
    );
  }

  // torso
  fillPath(ctx, () => torsoPath(ctx, L), skin, INK, 8);

  // arms + hands
  for (const side of [-1, 1] as const) {
    const p = armPoints(L, side);
    drawLimb(
      ctx,
      () => {
        ctx.moveTo(p.x0, p.y0);
        ctx.quadraticCurveTo(p.x1, p.y1, p.x2, p.y2);
      },
      b.armW,
      skin,
    );
    fillPath(
      ctx,
      () => {
        ctx.arc(p.x2, p.y2 + 10, b.armW * 0.72, 0, Math.PI * 2);
      },
      skin,
      INK,
      7,
    );
  }
}

function facePath(ctx: CanvasRenderingContext2D, L: Layout, shape: string) {
  const { headCy: cy, headRx: rx, headRy: ry } = L;
  if (shape === "square") {
    ctx.moveTo(CX - rx, cy - ry * 0.68);
    ctx.quadraticCurveTo(CX, cy - ry * 1.06, CX + rx, cy - ry * 0.68);
    ctx.lineTo(CX + rx, cy + ry * 0.34);
    ctx.quadraticCurveTo(CX + rx, cy + ry * 0.96, CX + rx * 0.62, cy + ry * 0.99);
    ctx.lineTo(CX - rx * 0.62, cy + ry * 0.99);
    ctx.quadraticCurveTo(CX - rx, cy + ry * 0.96, CX - rx, cy + ry * 0.34);
  } else if (shape === "heart") {
    ctx.moveTo(CX - rx, cy - ry * 0.24);
    ctx.bezierCurveTo(CX - rx, cy - ry * 1.04, CX + rx, cy - ry * 1.04, CX + rx, cy - ry * 0.24);
    ctx.bezierCurveTo(CX + rx, cy + ry * 0.34, CX + rx * 0.44, cy + ry * 0.72, CX, cy + ry * 1.02);
    ctx.bezierCurveTo(CX - rx * 0.44, cy + ry * 0.72, CX - rx, cy + ry * 0.34, CX - rx, cy - ry * 0.24);
  } else if (shape === "long") {
    ctx.moveTo(CX, cy - ry);
    ctx.bezierCurveTo(CX + rx * 1.05, cy - ry * 0.95, CX + rx * 1.02, cy + ry * 0.52, CX, cy + ry);
    ctx.bezierCurveTo(CX - rx * 1.02, cy + ry * 0.52, CX - rx * 1.05, cy - ry * 0.95, CX, cy - ry);
  } else {
    ctx.ellipse(CX, cy, rx, ry, 0, 0, Math.PI * 2);
  }
}

function drawFace(ctx: CanvasRenderingContext2D, s: CharacterState, L: Layout) {
  const { headCy: cy, headRx: rx, headRy: ry } = L;
  // ears
  for (const side of [-1, 1] as const) {
    fillPath(
      ctx,
      () => {
        ctx.ellipse(CX + side * (rx + 2), cy + ry * 0.1, 13, 18, 0, 0, Math.PI * 2);
      },
      s.face.color || s.body.color,
      INK,
      7,
    );
  }
  fillPath(ctx, () => facePath(ctx, L, s.face.option), s.face.color || s.body.color, INK, 8);

  // cheek warmth
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = "#e0688c";
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.ellipse(CX + side * rx * 0.55, cy + ry * 0.36, rx * 0.22, ry * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // mouth
  const mouthY = cy + ry * 0.58;
  strokePath(
    ctx,
    () => {
      ctx.moveTo(CX - rx * 0.26, mouthY - 2);
      ctx.quadraticCurveTo(CX, mouthY + ry * 0.12, CX + rx * 0.26, mouthY - 2);
    },
    INK,
    6,
  );
}

const EYE_DIMS: Record<string, [number, number]> = {
  soft: [12, 14],
  wide: [14, 17],
  narrow: [14, 7.5],
  sleepy: [13, 10],
  surprised: [10, 16],
};

function drawEyes(ctx: CanvasRenderingContext2D, s: CharacterState, L: Layout) {
  const { eyeY, eyeDx, headRx: rx } = L;
  const shape = s.eyes.option;
  const [w, h] = EYE_DIMS[shape] ?? EYE_DIMS.soft;
  const scaleX = rx / 62;
  const ew = w * scaleX;
  const eh = h * scaleX;
  for (const side of [-1, 1] as const) {
    const ex = CX + side * eyeDx;
    // sclera
    fillPath(
      ctx,
      () => {
        ctx.ellipse(ex, eyeY, ew, eh, 0, 0, Math.PI * 2);
      },
      "#fffaf4",
      INK,
      5.5,
    );
    // iris + pupil
    const irisR = Math.max(4.5, Math.min(ew, eh) * 0.72);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, Math.max(2, ew - 3), Math.max(2, eh - 3), 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = s.eyes.color;
    ctx.beginPath();
    ctx.arc(ex, eyeY + 1, irisR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(ex, eyeY + 1, irisR * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fffaf4";
    ctx.beginPath();
    ctx.arc(ex - irisR * 0.32, eyeY - irisR * 0.28, Math.max(1.4, irisR * 0.22), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // upper lid
    const lidLift = shape === "sleepy" ? -eh * 0.35 : shape === "narrow" ? -eh * 0.1 : 0;
    strokePath(
      ctx,
      () => {
        ctx.moveTo(ex - ew - 2, eyeY + lidLift);
        ctx.quadraticCurveTo(ex, eyeY - eh * 1.2 + lidLift, ex + ew + 2, eyeY + lidLift);
      },
      INK,
      7,
    );
    // brow
    const browY = eyeY - eh - 20 * scaleX;
    const tilt = shape === "narrow" ? 6 : shape === "surprised" ? -8 : shape === "sleepy" ? 3 : 0;
    strokePath(
      ctx,
      () => {
        ctx.moveTo(ex - ew - 4, browY + tilt + side * 2);
        ctx.quadraticCurveTo(ex, browY - 6 + (shape === "surprised" ? -8 : 0), ex + ew + 4, browY - tilt - side * 2);
      },
      INK,
      6.5,
    );
  }
}

function hairCap(ctx: CanvasRenderingContext2D, L: Layout, grow: number) {
  const { headCy: cy, headRx: rx, headRy: ry } = L;
  const r = rx + grow;
  ctx.moveTo(CX - r, cy - ry * 0.1);
  ctx.bezierCurveTo(CX - r * 1.08, cy - ry * 1.22, CX + r * 1.08, cy - ry * 1.22, CX + r, cy - ry * 0.1);
  ctx.quadraticCurveTo(CX + r * 0.7, cy - ry * 0.46, CX + r * 0.2, cy - ry * 0.38);
  ctx.quadraticCurveTo(CX - r * 0.35, cy - ry * 0.3, CX - r * 0.86, cy - ry * 0.42);
  ctx.closePath();
}

function drawHair(ctx: CanvasRenderingContext2D, s: CharacterState, L: Layout) {
  const style = s.hair.option;
  if (style === "none") return;
  const { headCy: cy, headRx: rx, headRy: ry, shoulderY } = L;
  const col = s.hair.color;
  const ink = INK;

  if (style === "long") {
    // back panels behind the shoulders
    fillPath(
      ctx,
      () => {
        ctx.moveTo(CX - rx - 10, cy - ry * 0.3);
        ctx.bezierCurveTo(CX - rx - 34, cy + ry * 0.6, CX - rx - 26, shoulderY + 60, CX - rx - 6, shoulderY + 86);
        ctx.quadraticCurveTo(CX - rx * 0.5, shoulderY + 96, CX - rx * 0.36, shoulderY + 60);
        ctx.lineTo(CX - rx * 0.36, cy);
        ctx.closePath();
      },
      col,
      ink,
      7,
    );
    fillPath(
      ctx,
      () => {
        ctx.moveTo(CX + rx + 10, cy - ry * 0.3);
        ctx.bezierCurveTo(CX + rx + 34, cy + ry * 0.6, CX + rx + 26, shoulderY + 60, CX + rx + 6, shoulderY + 86);
        ctx.quadraticCurveTo(CX + rx * 0.5, shoulderY + 96, CX + rx * 0.36, shoulderY + 60);
        ctx.lineTo(CX + rx * 0.36, cy);
        ctx.closePath();
      },
      col,
      ink,
      7,
    );
  } else if (style === "bob") {
    for (const side of [-1, 1] as const) {
      fillPath(
        ctx,
        () => {
          ctx.moveTo(CX + side * (rx + 6), cy - ry * 0.42);
          ctx.quadraticCurveTo(CX + side * (rx + 26), cy + ry * 0.2, CX + side * (rx + 6), cy + ry * 0.82);
          ctx.quadraticCurveTo(CX + side * rx * 0.7, cy + ry * 0.92, CX + side * rx * 0.55, cy + ry * 0.5);
          ctx.lineTo(CX + side * rx * 0.62, cy - ry * 0.3);
          ctx.closePath();
        },
        col,
        ink,
        7,
      );
    }
  } else if (style === "ponytail") {
    fillPath(
      ctx,
      () => {
        ctx.moveTo(CX + rx * 0.7, cy - ry * 0.5);
        ctx.bezierCurveTo(CX + rx + 66, cy - ry * 0.7, CX + rx + 86, cy + ry * 0.5, CX + rx + 34, cy + ry * 1.32);
        ctx.bezierCurveTo(CX + rx + 54, cy + ry * 0.55, CX + rx + 34, cy - ry * 0.1, CX + rx * 0.56, cy - ry * 0.16);
        ctx.closePath();
      },
      col,
      ink,
      7,
    );
  } else if (style === "buns") {
    for (const side of [-1, 1] as const) {
      fillPath(
        ctx,
        () => {
          ctx.arc(CX + side * rx * 0.58, cy - ry - 20, 30, 0, Math.PI * 2);
        },
        col,
        ink,
        7,
      );
    }
  } else if (style === "curls") {
    const spots: [number, number][] = [
      [-0.98, -0.42],
      [-1.04, 0.08],
      [-0.92, 0.56],
      [0.98, -0.42],
      [1.04, 0.08],
      [0.92, 0.56],
    ];
    for (const [mx, my] of spots) {
      fillPath(
        ctx,
        () => {
          ctx.arc(CX + mx * rx, cy + my * ry, 28, 0, Math.PI * 2);
        },
        col,
        ink,
        7,
      );
    }
  }

  // cap + fringe for every style
  fillPath(ctx, () => hairCap(ctx, L, 6), col, ink, 7);
  if (style === "fringe") {
    const y0 = cy - ry * 0.46;
    const y1 = cy - ry * 0.02;
    fillPath(
      ctx,
      () => {
        ctx.moveTo(CX - rx * 0.86, y0);
        ctx.lineTo(CX + rx * 0.86, y0);
        ctx.lineTo(CX + rx * 0.72, y1);
        ctx.lineTo(CX + rx * 0.42, y0 + 12);
        ctx.lineTo(CX + rx * 0.16, y1 + 4);
        ctx.lineTo(CX - rx * 0.14, y0 + 10);
        ctx.lineTo(CX - rx * 0.46, y1);
        ctx.lineTo(CX - rx * 0.72, y0 + 12);
      },
      col,
      ink,
      6,
    );
  }
}

function drawOutfit(ctx: CanvasRenderingContext2D, s: CharacterState, L: Layout) {
  const style = s.outfit.option;
  if (style === "none") return;
  const { b, hipY, ankleY, shoulderY, neckY, headCy, headRx, headRy } = L;
  const cloth = s.outfit.color;
  const trim = s.outfit.trim ?? "#f5c13c";
  const ink = INK;

  if (style === "tunic") {
    const hem = hipY + b.legLen * 0.26;
    fillPath(
      ctx,
      () => {
        const sh = b.sh + 8;
        const waist = b.waist + 12;
        const hemW = b.hip + 22;
        ctx.moveTo(CX - 30, shoulderY - 2);
        ctx.quadraticCurveTo(CX - sh, shoulderY, CX - sh, shoulderY + 34);
        ctx.bezierCurveTo(CX - sh + 2, shoulderY + 96, CX - waist - 16, hem - 96, CX - hemW, hem);
        ctx.quadraticCurveTo(CX, hem + 18, CX + hemW, hem);
        ctx.bezierCurveTo(CX + waist + 16, hem - 96, CX + sh - 2, shoulderY + 96, CX + sh, shoulderY + 34);
        ctx.quadraticCurveTo(CX + sh, shoulderY, CX + 30, shoulderY - 2);
        ctx.closePath();
      },
      cloth,
      ink,
      8,
    );
    // sleeves
    for (const side of [-1, 1] as const) {
      const p = armPoints(L, side, 2);
      drawLimb(
        ctx,
        () => {
          ctx.moveTo(p.x0, p.y0);
          ctx.quadraticCurveTo(p.x1, p.y1, p.x2, p.y2 - 8);
        },
        b.armW + 8,
        cloth,
      );
    }
    // belt + buckle
    const beltY = (shoulderY + hipY) / 2 + 12;
    fillPath(
      ctx,
      () => {
        ctx.rect(CX - b.waist - 22, beltY - 13, (b.waist + 22) * 2, 26);
      },
      trim,
      ink,
      6,
    );
    fillPath(
      ctx,
      () => {
        ctx.rect(CX - 16, beltY - 15, 32, 30);
      },
      cloth,
      ink,
      5,
    );
    // collar
    fillPath(
      ctx,
      () => {
        ctx.moveTo(CX - 34, neckY + 4);
        ctx.lineTo(CX + 34, neckY + 4);
        ctx.lineTo(CX + 26, shoulderY + 18);
        ctx.lineTo(CX - 26, shoulderY + 18);
      },
      trim,
      ink,
      6,
    );
    return;
  }

  if (style === "dress") {
    const hem = hipY + b.legLen * 0.44;
    fillPath(
      ctx,
      () => {
        const sh = b.sh - 4;
        ctx.moveTo(CX - 28, shoulderY - 2);
        ctx.quadraticCurveTo(CX - sh, shoulderY, CX - sh, shoulderY + 32);
        ctx.bezierCurveTo(CX - b.waist - 10, shoulderY + 100, CX - b.hip - 44, hem - 70, CX - b.hip - 62, hem);
        ctx.quadraticCurveTo(CX, hem + 24, CX + b.hip + 62, hem);
        ctx.bezierCurveTo(CX + b.hip + 44, hem - 70, CX + b.waist + 10, shoulderY + 100, CX + sh, shoulderY + 32);
        ctx.quadraticCurveTo(CX + sh, shoulderY, CX + 28, shoulderY - 2);
        ctx.closePath();
      },
      cloth,
      ink,
      8,
    );
    // hem trim
    fillPath(
      ctx,
      () => {
        ctx.moveTo(CX - b.hip - 58, hem - 16);
        ctx.quadraticCurveTo(CX, hem + 8, CX + b.hip + 58, hem - 16);
        ctx.lineTo(CX + b.hip + 60, hem + 6);
        ctx.quadraticCurveTo(CX, hem + 30, CX - b.hip - 60, hem + 6);
        ctx.closePath();
      },
      trim,
      ink,
      5,
    );
    // waist sash
    fillPath(
      ctx,
      () => {
        ctx.rect(CX - b.waist - 14, shoulderY + 104, (b.waist + 14) * 2, 22);
      },
      trim,
      ink,
      5,
    );
    return;
  }

  if (style === "hoodie") {
    fillPath(
      ctx,
      () => {
        torsoPath(ctx, L, 12, 26);
      },
      cloth,
      ink,
      8,
    );
    // sleeves
    for (const side of [-1, 1] as const) {
      const p = armPoints(L, side, 4);
      drawLimb(
        ctx,
        () => {
          ctx.moveTo(p.x0, p.y0);
          ctx.quadraticCurveTo(p.x1, p.y1, p.x2, p.y2 - 4);
        },
        b.armW + 10,
        cloth,
      );
      // cuff
      fillPath(
        ctx,
        () => {
          ctx.ellipse(p.x2, p.y2 - 4, b.armW * 0.62, 12, 0, 0, Math.PI * 2);
        },
        trim,
        ink,
        5,
      );
    }
    // pocket
    strokePath(
      ctx,
      () => {
        ctx.moveTo(CX - 66, hipY - 34);
        ctx.quadraticCurveTo(CX, hipY - 12, CX + 66, hipY - 34);
      },
      ink,
      6,
    );
    // hood
    fillPath(
      ctx,
      () => {
        ctx.moveTo(CX - 58, neckY + 2);
        ctx.bezierCurveTo(CX - 84, neckY - 44, CX + 84, neckY - 44, CX + 58, neckY + 2);
        ctx.quadraticCurveTo(CX, neckY + 30, CX - 58, neckY + 2);
        ctx.closePath();
      },
      cloth,
      ink,
      7,
    );
    // drawstrings
    strokePath(
      ctx,
      () => {
        ctx.moveTo(CX - 14, neckY + 20);
        ctx.lineTo(CX - 16, neckY + 62);
        ctx.moveTo(CX + 14, neckY + 20);
        ctx.lineTo(CX + 16, neckY + 62);
      },
      trim,
      6,
    );
    return;
  }

  if (style === "jacket") {
    // sleeves
    for (const side of [-1, 1] as const) {
      const p = armPoints(L, side, 4);
      drawLimb(
        ctx,
        () => {
          ctx.moveTo(p.x0, p.y0);
          ctx.quadraticCurveTo(p.x1, p.y1, p.x2, p.y2 - 6);
        },
        b.armW + 10,
        cloth,
      );
      fillPath(
        ctx,
        () => {
          ctx.ellipse(p.x2, p.y2 - 6, b.armW * 0.62, 11, 0, 0, Math.PI * 2);
        },
        trim,
        ink,
        5,
      );
    }
    // inner shirt
    fillPath(
      ctx,
      () => {
        torsoPath(ctx, L, 0, 4);
      },
      trim,
      ink,
      6,
    );
    // jacket panels
    for (const side of [-1, 1] as const) {
      fillPath(
        ctx,
        () => {
          ctx.moveTo(CX + side * 26, shoulderY - 2);
          ctx.quadraticCurveTo(CX + side * (b.sh + 8), shoulderY, CX + side * (b.sh + 8), shoulderY + 34);
          ctx.bezierCurveTo(
            CX + side * (b.sh + 4),
            shoulderY + 96,
            CX + side * (b.waist + 26),
            hipY - 60,
            CX + side * (b.hip + 10),
            hipY + 10,
          );
          ctx.lineTo(CX + side * 22, hipY + 10);
          ctx.lineTo(CX + side * 30, shoulderY + 40);
          ctx.closePath();
        },
        cloth,
        ink,
        8,
      );
    }
    // collar
    for (const side of [-1, 1] as const) {
      fillPath(
        ctx,
        () => {
          ctx.moveTo(CX + side * 28, neckY + 2);
          ctx.lineTo(CX + side * 60, shoulderY + 18);
          ctx.lineTo(CX + side * 26, shoulderY + 30);
          ctx.closePath();
        },
        cloth,
        ink,
        6,
      );
    }
    return;
  }

  // cloak
  const hem = hipY + b.legLen * 0.66;
  fillPath(
    ctx,
    () => {
      const sh = b.sh + 26;
      const hemW = b.hip + 84;
      ctx.moveTo(CX - 34, shoulderY - 6);
      ctx.quadraticCurveTo(CX - sh, shoulderY + 4, CX - sh - 6, shoulderY + 46);
      ctx.quadraticCurveTo(CX - hemW - 10, hipY - 20, CX - hemW, hem);
      ctx.quadraticCurveTo(CX, hem + 34, CX + hemW, hem);
      ctx.quadraticCurveTo(CX + hemW + 10, hipY - 20, CX + sh + 6, shoulderY + 46);
      ctx.quadraticCurveTo(CX + sh, shoulderY + 4, CX + 34, shoulderY - 6);
      ctx.closePath();
    },
    cloth,
    ink,
    8,
  );
  // clasp
  fillPath(
    ctx,
    () => {
      ctx.arc(CX, shoulderY + 30, 15, 0, Math.PI * 2);
    },
    trim,
    ink,
    5,
  );
  // fold lines
  strokePath(
    ctx,
    () => {
      ctx.moveTo(CX - 44, shoulderY + 90);
      ctx.quadraticCurveTo(CX - 70, hipY + 20, CX - 84, hem - 30);
      ctx.moveTo(CX + 44, shoulderY + 90);
      ctx.quadraticCurveTo(CX + 70, hipY + 20, CX + 84, hem - 30);
    },
    INK,
    5,
  );
  void ankleY;
  void headCy;
  void headRx;
  void headRy;
}

function drawShoes(ctx: CanvasRenderingContext2D, s: CharacterState, L: Layout) {
  const style = s.shoes.option;
  if (style === "none") return;
  const { b, ankleY } = L;
  const legX = b.hip * 0.5;
  const col = s.shoes.color;
  const ink = INK;

  for (const side of [-1, 1] as const) {
    const fx = CX + side * (legX + 4);
    if (style === "boots") {
      fillPath(
        ctx,
        () => {
          ctx.moveTo(fx - 32, ankleY - 54);
          ctx.lineTo(fx + 32, ankleY - 54);
          ctx.lineTo(fx + 34, SOLE_Y - 4);
          ctx.quadraticCurveTo(fx + 38, SOLE_Y + 14, fx + 18 * side + side * 16, SOLE_Y + 12);
          ctx.lineTo(fx - 36, SOLE_Y + 12);
          ctx.quadraticCurveTo(fx - 46, SOLE_Y - 6, fx - 32, SOLE_Y - 4);
          ctx.closePath();
        },
        col,
        ink,
        7,
      );
      strokePath(
        ctx,
        () => {
          ctx.moveTo(fx - 32, ankleY - 44);
          ctx.lineTo(fx + 32, ankleY - 44);
        },
        ink,
        5,
      );
    } else if (style === "sneakers") {
      fillPath(
        ctx,
        () => {
          ctx.moveTo(fx - 32, ankleY - 6);
          ctx.quadraticCurveTo(fx - 40, SOLE_Y - 18, fx - 30, SOLE_Y);
          ctx.lineTo(fx + 48, SOLE_Y);
          ctx.quadraticCurveTo(fx + 54, SOLE_Y - 26, fx + 26, ankleY + 8);
          ctx.lineTo(fx + 30, ankleY - 6);
          ctx.closePath();
        },
        col,
        ink,
        7,
      );
      fillPath(
        ctx,
        () => {
          ctx.rect(fx - 34, SOLE_Y - 12, 86, 14);
        },
        CREAM,
        ink,
        5,
      );
    } else {
      // sandals
      fillPath(
        ctx,
        () => {
          ctx.ellipse(fx + 8, SOLE_Y + 6, 40, 12, 0, 0, Math.PI * 2);
        },
        col,
        ink,
        6,
      );
      strokePath(
        ctx,
        () => {
          ctx.moveTo(fx - 2, ankleY + 6);
          ctx.lineTo(fx + 16, SOLE_Y - 2);
          ctx.moveTo(fx + 28, ankleY + 12);
          ctx.lineTo(fx + 40, SOLE_Y - 4);
        },
        col,
        10,
      );
      strokePath(
        ctx,
        () => {
          ctx.moveTo(fx - 2, ankleY + 6);
          ctx.lineTo(fx + 16, SOLE_Y - 2);
          ctx.moveTo(fx + 28, ankleY + 12);
          ctx.lineTo(fx + 40, SOLE_Y - 4);
        },
        ink,
        3,
      );
    }
  }
}

function drawAccessories(ctx: CanvasRenderingContext2D, s: CharacterState, L: Layout) {
  const style = s.accessories.option;
  if (style === "none") return;
  const { headCy: cy, headRx: rx, headRy: ry, neckY, shoulderY, eyeY, eyeDx } = L;
  const col = s.accessories.color;
  const ink = INK;

  if (style === "glasses") {
    const r = rx * 0.36;
    for (const side of [-1, 1] as const) {
      strokePath(
        ctx,
        () => {
          ctx.arc(CX + side * eyeDx, eyeY, r, 0, Math.PI * 2);
        },
        col,
        7,
      );
    }
    strokePath(
      ctx,
      () => {
        ctx.moveTo(CX - eyeDx + r, eyeY - 2);
        ctx.quadraticCurveTo(CX, eyeY - 10, CX + eyeDx - r, eyeY - 2);
        ctx.moveTo(CX - eyeDx - r, eyeY - 2);
        ctx.lineTo(CX - rx - 6, eyeY - 8);
        ctx.moveTo(CX + eyeDx + r, eyeY - 2);
        ctx.lineTo(CX + rx + 6, eyeY - 8);
      },
      col,
      7,
    );
    return;
  }

  if (style === "scarf") {
    fillPath(
      ctx,
      () => {
        ctx.moveTo(CX - 64, neckY - 6);
        ctx.quadraticCurveTo(CX, neckY + 34, CX + 64, neckY - 6);
        ctx.lineTo(CX + 70, neckY + 40);
        ctx.quadraticCurveTo(CX, neckY + 80, CX - 70, neckY + 40);
        ctx.closePath();
      },
      col,
      ink,
      7,
    );
    fillPath(
      ctx,
      () => {
        ctx.moveTo(CX + 34, neckY + 56);
        ctx.lineTo(CX + 72, neckY + 52);
        ctx.lineTo(CX + 84, neckY + 148);
        ctx.lineTo(CX + 44, neckY + 156);
        ctx.closePath();
      },
      col,
      ink,
      7,
    );
    return;
  }

  if (style === "beret") {
    fillPath(
      ctx,
      () => {
        ctx.ellipse(CX + 8, cy - ry * 1.02, rx * 1.12, ry * 0.44, -0.16, 0, Math.PI * 2);
      },
      col,
      ink,
      7,
    );
    fillPath(
      ctx,
      () => {
        ctx.arc(CX + 10, cy - ry * 1.56, 9, 0, Math.PI * 2);
      },
      col,
      ink,
      5,
    );
    return;
  }

  if (style === "headphones") {
    strokePath(
      ctx,
      () => {
        ctx.moveTo(CX - rx - 16, cy + 4);
        ctx.bezierCurveTo(CX - rx - 20, cy - ry * 1.5, CX + rx + 20, cy - ry * 1.5, CX + rx + 16, cy + 4);
      },
      col,
      14,
    );
    strokePath(
      ctx,
      () => {
        ctx.moveTo(CX - rx - 16, cy + 4);
        ctx.bezierCurveTo(CX - rx - 20, cy - ry * 1.5, CX + rx + 20, cy - ry * 1.5, CX + rx + 16, cy + 4);
      },
      ink,
      4,
    );
    for (const side of [-1, 1] as const) {
      fillPath(
        ctx,
        () => {
          ctx.ellipse(CX + side * (rx + 10), cy + 8, 20, 34, 0, 0, Math.PI * 2);
        },
        col,
        ink,
        7,
      );
    }
    return;
  }

  // pendant
  strokePath(
    ctx,
    () => {
      ctx.moveTo(CX - 40, neckY + 8);
      ctx.quadraticCurveTo(CX, shoulderY + 96, CX + 40, neckY + 8);
    },
    col,
    6,
  );
  fillPath(
    ctx,
    () => {
      ctx.arc(CX, shoulderY + 82, 16, 0, Math.PI * 2);
    },
    col,
    ink,
    5,
  );
}

/** Draws the whole character onto a square canvas context (size in px, 1024 design units). */
export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  state: CharacterState,
  size = 1024,
) {
  ctx.save();
  ctx.clearRect(0, 0, size, size);
  ctx.scale(size / 1024, size / 1024);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const L = layoutOf(state);
  drawBody(ctx, state, L);
  drawFace(ctx, state, L);
  drawEyes(ctx, state, L);
  drawHair(ctx, state, L);
  drawOutfit(ctx, state, L);
  drawShoes(ctx, state, L);
  drawAccessories(ctx, state, L);
  ctx.restore();
}

/** Compact URL token for a saved character (share links, presets). */
export function encodeState(state: CharacterState): string {
  const compact: Record<string, { o: string; c: string; t?: string; l: 0 | 1 }> = {};
  for (const layer of LAYERS) {
    const s = state[layer.id];
    compact[layer.id] = { o: s.option, c: s.color, t: s.trim, l: s.locked ? 1 : 0 };
  }
  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeState(token: string): CharacterState | null {
  try {
    const b64 = token.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const json = JSON.parse(new TextDecoder().decode(bytes));
    const raw: Record<string, unknown> = {};
    for (const layer of LAYERS) {
      const c = (json as Record<string, { o?: string; c?: string; t?: string; l?: number }>)[
        layer.id
      ];
      if (c && typeof c === "object") {
        raw[layer.id] = {
          option: c.o,
          color: c.c,
          trim: c.t,
          locked: Boolean(c.l),
        };
      }
    }
    return normalizeState(raw);
  } catch {
    return null;
  }
}
