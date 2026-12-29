/**
 * The public sample Pro kundali.
 *
 * A single deterministic sample used by /sample-kundali and by the PDF smoke
 * test. It is not a real person's data: name "Amuk" (anonymous), 6 Aug 2012,
 * 2:00 PM, Delhi.
 */
import { computeChart } from "./astrology";
import type { ReadingDTO } from "./dto";

export const SAMPLE_BIRTH = {
  name: "अमुक",
  date: "2012-08-06",
  time: "14:00",
  place: "दिल्ली, भारत",
  latitude: 28.6139,
  longitude: 77.209,
  tzOffset: 5.5,
} as const;

export function buildSampleReading(): ReadingDTO {
  const result = computeChart(
    {
      date: SAMPLE_BIRTH.date,
      time: SAMPLE_BIRTH.time,
      latitude: SAMPLE_BIRTH.latitude,
      longitude: SAMPLE_BIRTH.longitude,
      tzOffset: SAMPLE_BIRTH.tzOffset,
    },
    { fullName: SAMPLE_BIRTH.name },
  );

  return {
    id: "11111111-1111-4111-8111-111111111111",
    userId: null,
    title: "सैंपल Pro कुंडली",
    fullName: SAMPLE_BIRTH.name,
    birthDate: SAMPLE_BIRTH.date,
    birthTime: SAMPLE_BIRTH.time,
    timeUnknown: false,
    placeName: SAMPLE_BIRTH.place,
    latitude: SAMPLE_BIRTH.latitude,
    longitude: SAMPLE_BIRTH.longitude,
    tzOffset: SAMPLE_BIRTH.tzOffset,
    result,
    hasPalm: false,
    palmSeed: null,
    palmFeatures: null,
    palmHand: null,
    gender: null,
    married: null,
    notes: null,
    isFavorite: false,
    premium: true,
    premiumUtr: null,
    ultra: false,
    diwaliPdf: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
