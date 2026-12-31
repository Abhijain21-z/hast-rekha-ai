import { after, NextResponse } from "next/server";
import { desc, eq, getTableColumns, sql } from "drizzle-orm";
import { db } from "@/db";
import { readings } from "@/db/schema";
import {
  createSession,
  getCurrentUser,
  SESSION_COOKIE,
  sessionCookieOptions,
  toSafeUser,
} from "@/lib/auth";
import { computeChart } from "@/lib/astrology";
import { hashString, RASHIS } from "@/lib/content";
import { toReadingSummary } from "@/lib/dto";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { upsertWhatsAppSubscriber } from "@/lib/whatsapp-subscribers";
import { encodeFocus, isFocusKey, withCustomQ } from "@/lib/focus";
import { membershipCanUnlockReport } from "@/lib/membership";
import { syncFreeUsersToSheet } from "@/lib/google-sheets";
import { findOrCreatePhoneUser } from "@/lib/phone-account";
import { analyzePalmImageForReading } from "@/lib/palm-vision";

export const dynamic = "force-dynamic";
// Palm photo analysis (Gemini vision) runs inside POST before the reading is
// saved; give the function enough headroom for a slow model reply.
export const maxDuration = 60;

/** All reading columns except the base64 photo (served from the cached palm route). */
const { palmImage: _palmImage, ...readingCols } = getTableColumns(readings);
const readingSelect = {
  ...readingCols,
  hasPalm: sql<boolean>`(${readings.palmImage} IS NOT NULL)`.as("has_palm"),
};

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db.select(readingSelect).from(readings).where(eq(readings.userId, user.id)).orderBy(desc(readings.createdAt));
  return NextResponse.json({ readings: rows.map(toReadingSummary) });
}

interface Body {
  fullName?: string;
  birthDate?: string;
  birthTime?: string;
  timeUnknown?: boolean;
  placeName?: string;
  latitude?: number;
  longitude?: number;
  tzOffset?: number;
  palmImage?: string | null;
  palmHand?: string | null;
  gender?: string | null;
  married?: boolean | null;
  whatsappPhone?: string | null;
  dailyRashifalOptIn?: boolean;
  marketingOptIn?: boolean;
  focus?: string | null;
  customQuestion?: string | null;
  title?: string;
}

export async function POST(req: Request) {
  try {
    const limit = rateLimit(`readings:${clientIp(req)}`, 20, 10 * 60_000);
    if (!limit.ok) return NextResponse.json({ error: "rate_limited" }, { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });

    let body: Body;
    try {
      body = (await req.json()) as Body;
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const fullName = (body.fullName ?? "").trim();
    const birthDate = body.birthDate ?? "";
    const birthTime = /^\d{2}:\d{2}$/.test(body.birthTime ?? "") ? (body.birthTime as string) : "12:00";
    const placeName = (body.placeName ?? "").trim();
    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);
    const tzOffset = Number.isFinite(Number(body.tzOffset)) ? Number(body.tzOffset) : 5.5;

    if (fullName.length < 2 || fullName.length > 80) return NextResponse.json({ error: "Invalid name" }, { status: 400 });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || Number.isNaN(Date.parse(birthDate))) return NextResponse.json({ error: "Invalid date" }, { status: 400 });
    if (!placeName || !Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 89.9 || Math.abs(longitude) > 180)
      return NextResponse.json({ error: "Invalid place" }, { status: 400 });
    const palmImage = typeof body.palmImage === "string" && body.palmImage.startsWith("data:image/") && body.palmImage.length < 1_200_000 ? body.palmImage : null;
    if (!palmImage) return NextResponse.json({ error: "Palm photo is required" }, { status: 400 });
    // Vision palm analysis is a Pro benefit: at creation the reader is free
    // (membership unlock is only known after the account lookup below), so
    // no paid vision call runs here — features stay null for free readings.
    // A membership-unlocked reading is analysed after the membership check.
    const palmHand = body.palmHand === "left" || body.palmHand === "right" ? body.palmHand : null;
    const gender = body.gender === "male" || body.gender === "female" || body.gender === "trans" ? body.gender : null;
    if (!gender) return NextResponse.json({ error: "Gender is required" }, { status: 400 });
    const married = typeof body.married === "boolean" ? body.married : null;
    if (married === null) return NextResponse.json({ error: "Marital status is required" }, { status: 400 });

    // Normalize WhatsApp phone: accept 10-digit or +91-prefixed 12-digit numbers.
    const rawPhone = typeof body.whatsappPhone === "string" ? body.whatsappPhone.replace(/\D/g, "") : "";
    const digits = rawPhone.startsWith("91") && rawPhone.length === 12 ? rawPhone.slice(2) : rawPhone;
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return NextResponse.json({ error: "WhatsApp number is required" }, { status: 400 });
    }
    const normalizedPhone = "+91" + digits;

    const dailyRashifalOptIn = body.dailyRashifalOptIn === true;
    const marketingOptIn = body.marketingOptIn !== false;
    const focus = isFocusKey(body.focus) ? body.focus : null;
    const customQ = typeof body.customQuestion === "string" ? body.customQuestion.trim().slice(0, 200) : "";

    let result;
    try {
      result = computeChart({ date: birthDate, time: birthTime, latitude, longitude, tzOffset }, { fullName });
    } catch {
      return NextResponse.json({ error: "Calculation failed" }, { status: 400 });
    }

    if (!result) {
      return NextResponse.json({ error: "Calculation failed" }, { status: 400 });
    }

    let user = await getCurrentUser();
    let newSession: { token: string; expiresAt: Date } | null = null;
    if (!user) {
      try {
        const phoneUser = await findOrCreatePhoneUser({ phone: normalizedPhone, name: fullName });
        user = toSafeUser(phoneUser);
        newSession = await createSession(phoneUser.id);
      } catch (error) {
        console.error("[account] phone account failed:", error instanceof Error ? error.message : error);
      }
    }

    const memberUnlock = user ? await membershipCanUnlockReport(user.id).catch(() => false) : false;

    // Membership-unlocked readings are Pro from birth, so they get the vision
    // analysis now; everyone else stays free (null) until a verified payment.
    const palmFeatures = await analyzePalmImageForReading(palmImage, memberUnlock);

    const [row] = await db
      .insert(readings)
      .values({
        userId: user?.id ?? null,
        title: (body.title ?? "").trim() || `${fullName.split(" ")[0]} — Kundli`,
        fullName,
        birthDate,
        birthTime,
        timeUnknown: !!body.timeUnknown,
        placeName,
        latitude,
        longitude,
        tzOffset,
        result,
        palmImage,
        palmSeed: palmImage ? hashString(palmImage.slice(0, 4000) + palmImage.length) : null,
        palmFeatures,
        palmHand,
        gender,
        married,
        notes: withCustomQ(encodeFocus(focus), customQ),
        whatsappPhone: normalizedPhone,
        marketingOptIn,
        premium: memberUnlock,
        premiumAt: memberUnlock ? new Date() : null,
      })
      .returning();

    if (dailyRashifalOptIn && digits) {
      const rashiKey = RASHIS[result.moonRashi]?.key;
      if (rashiKey) {
        try {
          await upsertWhatsAppSubscriber({
            phone: normalizedPhone,
            name: fullName,
            rashiKey,
            readingId: row.id,
            source: "reading_form",
          });
        } catch (error) {
          console.error("[whatsapp] daily opt-in save failed:", error instanceof Error ? error.message : error);
        }
      }
    }

    after(async () => {
      try {
        const sheet = await syncFreeUsersToSheet();
        if (!sheet.ok && sheet.configured) {
          console.error("[sheet] post-reading sync failed:", sheet.error ?? "unknown");
        }
      } catch (error) {
        console.error("[sheet] post-reading sync failed:", error instanceof Error ? error.message : error);
      }
    });

    const res = NextResponse.json({ id: row.id, result, memberUnlock }, { status: 201 });
    if (newSession) {
      res.cookies.set(SESSION_COOKIE, newSession.token, sessionCookieOptions(newSession.expiresAt));
    }
    return res;
  } catch (error) {
    console.error("[readings] POST failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "कुछ गलत हो गया। कृपया पुनः प्रयास करें।" }, { status: 500 });
  }
}
