import type { BirthProfile, Reading } from "@/db/schema";
import type { AstroResult } from "./astrology";
import type { Lang } from "./i18n";
import type { PalmFeatures } from "./palm-features";

export interface ReadingDTO {
  id: string;
  userId: string | null;
  title: string;
  fullName: string;
  birthDate: string;
  birthTime: string;
  timeUnknown: boolean;
  placeName: string;
  latitude: number;
  longitude: number;
  tzOffset: number;
  result: AstroResult;
  /** Palm image is never shipped in the payload (it burned 5 GB of DB egress).
   *  The image is served from /api/readings/[id]/palm with immutable caching. */
  hasPalm: boolean;
  /** Hash of the palm image; drives the deterministic report exactly like the
   *  image bytes used to. Null when the reading has no palm image. */
  palmSeed: number | null;
  /** Vision-detected palm features from the uploaded photo. PRO-ONLY: always
   *  null on a free (locked) reading, so the free preview can neither be
   *  steered by nor leak the paid palm analysis. */
  palmFeatures: PalmFeatures | null;
  palmHand: string | null;
  gender: string | null;
  married: boolean | null;
  notes: string | null;
  isFavorite: boolean;
  premium: boolean;
  premiumUtr: string | null;
  /** Ultra Pro: Pro plus the Dhandayak book link. */
  ultra: boolean;
  /** ₹99 Diwali Puja PDF add-on (grandfathered Pro buyers also have it). */
  diwaliPdf: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Same shape as ReadingDTO (the image itself is never included anymore). */
export type ReadingSummaryDTO = ReadingDTO;

export interface ProfileDTO {
  id: string;
  name: string;
  relation: string;
  birthDate: string;
  birthTime: string;
  placeName: string;
  latitude: number;
  longitude: number;
  tzOffset: number;
  consentAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** A full reading row, or a reduced row that only carries a hasPalm flag. */
type ReadingSource = Omit<Reading, "palmImage"> & { palmImage?: string | null; hasPalm?: boolean };

export const toReadingDTO = (r: ReadingSource): ReadingDTO => {
  // Contact details are private server-side data; never ship them in a public
  // reading payload. The palm image is served separately from a cached route.
  const { whatsappPhone: _whatsappPhone, palmImage, hasPalm, palmFeatures, ...rest } = r;
  return {
    ...rest,
    hasPalm: hasPalm ?? !!palmImage,
    palmSeed: r.palmSeed ?? null,
    // Vision analysis is a Pro benefit: free reports get null here even if a
    // stored value exists, so the free preview stays on the seeded stream.
    palmFeatures: r.premium ? (palmFeatures ?? null) : null,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
};

export const toReadingSummary = (r: ReadingSource): ReadingSummaryDTO => toReadingDTO(r);

export const toProfileDTO = (p: BirthProfile): ProfileDTO => ({
  ...p,
  consentAt: p.consentAt ? p.consentAt.toISOString() : null,
  createdAt: p.createdAt.toISOString(),
  updatedAt: p.updatedAt.toISOString(),
});

/** Show an ISO date (or `YYYY-MM-DD` prefix of a timestamp) as `dd/mm/yyyy`. */
export function formatDate(iso: string, lang: Lang = "en") {
  void lang;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? "");
  if (!match) return iso ?? "";
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function formatTime12(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hr = h % 12 === 0 ? 12 : h % 12;
  return `${hr}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function tzLabel(tz: number) {
  const sign = tz >= 0 ? "+" : "-";
  const abs = Math.abs(tz);
  const h = Math.floor(abs);
  const m = Math.round((abs - h) * 60);
  return `UTC${sign}${h}:${String(m).padStart(2, "0")}`;
}
