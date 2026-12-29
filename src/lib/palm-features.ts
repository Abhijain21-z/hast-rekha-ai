/**
 * Structured palm features detected from the uploaded palm photo by the vision
 * model (Gemini). Stored on `readings.palm_features` (jsonb) and consumed by
 * the report engine (src/lib/palm.ts) so the interpretations match what is
 * actually visible on the hand instead of relying on the seeded random stream
 * alone.
 *
 * Client-safe: types, constants and a defensive sanitizer only — no network or
 * server imports. The Gemini call lives in ./palm-vision.ts.
 */

export const PALM_FEATURES_VERSION = 1;

export type PalmClarity = "clear" | "moderate" | "faint" | "unknown";
export type PalmLength = "long" | "medium" | "short" | "unknown";
export type PalmMountState = "full" | "normal" | "flat" | "unknown";

export type PalmLineKey =
  | "life"
  | "head"
  | "heart"
  | "fate"
  | "sun"
  | "money"
  | "marriage"
  | "travel"
  | "health"
  | "mercury";

export type PalmMountKey =
  | "venus"
  | "jupiter"
  | "saturn"
  | "sun"
  | "mercury"
  | "mars"
  | "moon";

export const PALM_LINE_KEYS: readonly PalmLineKey[] = [
  "life",
  "head",
  "heart",
  "fate",
  "sun",
  "money",
  "marriage",
  "travel",
  "health",
  "mercury",
];

export const PALM_MOUNT_KEYS: readonly PalmMountKey[] = [
  "venus",
  "jupiter",
  "saturn",
  "sun",
  "mercury",
  "mars",
  "moon",
];

/** Positive mark keys matching src/content/palm-signs.json. */
export const PALM_POSITIVE_SIGN_KEYS = [
  "trident",
  "fish",
  "star",
  "lotus",
  "square",
  "flag",
  "triangle",
  "cross_jupiter",
  "temple",
] as const;

/** Caution mark keys matching src/content/palm-signs.json. */
export const PALM_CAUTION_SIGN_KEYS = [
  "island",
  "chain",
  "break",
  "grille",
  "cross_mars",
] as const;

export const PALM_HANDS = ["left", "right", "unknown"] as const;
export const PALM_SHAPES = ["square", "rectangular", "spatulate", "conical", "mixed", "unknown"] as const;
export const PALM_FINGER_TYPES = ["long", "balanced", "short", "unknown"] as const;
export const PALM_THUMB_TYPES = ["long", "balanced", "flexible", "unknown"] as const;
export const PALM_QUALITIES = ["good", "poor", "unknown"] as const;

export interface PalmLineFeature {
  clarity: PalmClarity;
  length: PalmLength;
  /** Visible breaks on the line (0–3). */
  breaks: number;
  /** True when the line ends in a fork. */
  fork: boolean;
  /** Optional free-form note from the vision model (short). */
  curve?: string;
}

export interface PalmFeatures {
  v: number;
  analyzedAt: string;
  engine: string;
  hand: (typeof PALM_HANDS)[number];
  shape: (typeof PALM_SHAPES)[number];
  fingers: (typeof PALM_FINGER_TYPES)[number];
  thumb: (typeof PALM_THUMB_TYPES)[number];
  /** True when the Life and Head lines start joined at the thumb web. */
  joined: boolean | null;
  lines: Partial<Record<PalmLineKey, PalmLineFeature>>;
  mounts: Partial<Record<PalmMountKey, PalmMountState>>;
  /** Positive marks actually visible on the palm (keys from palm-signs.json). */
  signs: string[];
  /** Caution marks actually visible on the palm (keys from palm-signs.json). */
  cautions: string[];
  quality: (typeof PALM_QUALITIES)[number];
  /** 0–1 model confidence in the reading of this photo. */
  confidence: number;
  /** One short line naming the clearest visible features. */
  summary: string;
}

type Rec = Record<string, unknown>;

const isRec = (v: unknown): v is Rec => typeof v === "object" && v !== null && !Array.isArray(v);

function pick<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  if (typeof value !== "string") return fallback;
  const lowered = value.trim().toLowerCase();
  return (allowed as readonly string[]).includes(lowered) ? (lowered as T) : fallback;
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function bool(value: unknown): boolean {
  return value === true || value === "true";
}

function stringList(value: unknown, allowed: readonly string[]): string[] {
  if (!Array.isArray(value)) return [];
  const kept: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") continue;
    const key = item.trim().toLowerCase().replace(/[\s-]+/g, "_");
    if ((allowed as readonly string[]).includes(key) && !kept.includes(key)) kept.push(key);
  }
  return kept;
}

const CLARITIES: readonly PalmClarity[] = ["clear", "moderate", "faint", "unknown"];
const LENGTHS: readonly PalmLength[] = ["long", "medium", "short", "unknown"];
const MOUNT_STATES: readonly PalmMountState[] = ["full", "normal", "flat", "unknown"];

function sanitizeLine(value: unknown): PalmLineFeature | null {
  if (!isRec(value)) return null;
  const clarity = pick(value.clarity, CLARITIES, "unknown");
  const length = pick(value.length, LENGTHS, "unknown");
  const breaks = Math.round(clampNumber(value.breaks, 0, 3, 0));
  const fork = bool(value.fork);
  const curve = typeof value.curve === "string" ? value.curve.trim().slice(0, 80) : "";
  if (clarity === "unknown" && length === "unknown" && breaks === 0 && !fork) return null;
  return { clarity, length, breaks, fork, ...(curve ? { curve } : {}) };
}

/**
 * Normalize whatever the vision model returned (or what was stored in jsonb)
 * into a safe, bounded PalmFeatures object. Returns null when the value is not
 * an object at all.
 */
export function sanitizePalmFeatures(raw: unknown): PalmFeatures | null {
  if (!isRec(raw)) return null;

  const lines: Partial<Record<PalmLineKey, PalmLineFeature>> = {};
  if (isRec(raw.lines)) {
    for (const key of PALM_LINE_KEYS) {
      const line = sanitizeLine(raw.lines[key]);
      if (line) lines[key] = line;
    }
  }

  const mounts: Partial<Record<PalmMountKey, PalmMountState>> = {};
  if (isRec(raw.mounts)) {
    for (const key of PALM_MOUNT_KEYS) {
      const state = pick(raw.mounts[key], MOUNT_STATES, "unknown");
      if (state !== "unknown") mounts[key] = state;
    }
  }

  const joined = typeof raw.joined === "boolean" ? raw.joined : null;
  const quality = pick(raw.quality, PALM_QUALITIES, "unknown");
  const confidence = clampNumber(raw.confidence, 0, 1, 0);
  const summary = typeof raw.summary === "string" ? raw.summary.trim().slice(0, 300) : "";
  const analyzedAt =
    typeof raw.analyzedAt === "string" && raw.analyzedAt.trim()
      ? raw.analyzedAt.trim().slice(0, 40)
      : new Date().toISOString();
  const engine = typeof raw.engine === "string" && raw.engine.trim() ? raw.engine.trim().slice(0, 40) : "gemini";

  return {
    v: PALM_FEATURES_VERSION,
    analyzedAt,
    engine,
    hand: pick(raw.hand, PALM_HANDS, "unknown"),
    shape: pick(raw.shape, PALM_SHAPES, "unknown"),
    fingers: pick(raw.fingers, PALM_FINGER_TYPES, "unknown"),
    thumb: pick(raw.thumb, PALM_THUMB_TYPES, "unknown"),
    joined,
    lines,
    mounts,
    signs: stringList(raw.signs, PALM_POSITIVE_SIGN_KEYS),
    cautions: stringList(raw.cautions, PALM_CAUTION_SIGN_KEYS),
    quality,
    confidence,
    summary,
  };
}

/** True when the stored value is a usable PalmFeatures record. */
export function isPalmFeatures(value: unknown): value is PalmFeatures {
  return isRec(value) && value.v === PALM_FEATURES_VERSION && isRec(value.lines) && isRec(value.mounts);
}

/** Read back a jsonb column defensively. */
export function palmFeaturesFromStored(value: unknown): PalmFeatures | null {
  if (value === null || value === undefined) return null;
  if (isPalmFeatures(value)) return value;
  return sanitizePalmFeatures(value);
}

/** True when at least one detected feature can steer the report engine. */
export function hasPalmSignal(features: PalmFeatures | null | undefined): features is PalmFeatures {
  if (!features) return false;
  return (
    Object.keys(features.lines).length > 0 ||
    Object.keys(features.mounts).length > 0 ||
    features.signs.length > 0 ||
    features.cautions.length > 0 ||
    features.thumb !== "unknown" ||
    features.fingers !== "unknown" ||
    features.joined !== null
  );
}
