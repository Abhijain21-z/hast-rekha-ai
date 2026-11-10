/**
 * Phone-first accounts.
 *
 * Readers never create an email/password account: the moment they submit the
 * reading form their WhatsApp number becomes the account key. We keep using the
 * existing `users.email` column (NOT NULL + unique) by storing a synthetic,
 * non-routable address, so this works on the live database without a migration.
 *
 * A returning reader who enters the same number is signed straight back into
 * the same account, and every new reading is linked to it. That link is what
 * makes a paid report survive the payment redirect instead of falling back to a
 * "create an account" screen.
 */
import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, type User } from "@/db/schema";
import { hashPassword } from "./auth";

const PHONE_EMAIL_DOMAIN = "phone.hastrekhaai.online";

export function normalizePhone(input: string | null | undefined): string {
  const digits = (input ?? "").replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export function phoneAccountEmail(phone: string): string {
  return `phone-${normalizePhone(phone)}@${PHONE_EMAIL_DOMAIN}`;
}

/**
 * Find the account for a phone number, creating it on first use.
 *
 * The random password is never shown or used: phone accounts are signed in by
 * the reading form (and by a verified payment) rather than a password form.
 */
export async function findOrCreatePhoneUser(input: {
  phone: string;
  name?: string | null;
  preferredLang?: "hi" | "en";
}): Promise<User> {
  const phone = normalizePhone(input.phone);
  if (!/^[6-9]\d{9}$/.test(phone)) throw new Error("invalid_phone");

  const email = phoneAccountEmail(phone);
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing) return existing;

  const passwordHash = await hashPassword(randomBytes(24).toString("hex"));
  try {
    const [created] = await db
      .insert(users)
      .values({
        name: (input.name ?? "").trim().slice(0, 80) || "Ji",
        email,
        passwordHash,
        preferredLang: input.preferredLang ?? "hi",
      })
      .returning();
    return created;
  } catch {
    // Two simultaneous form submits can race on the unique email. The other
    // request has already created the account; use it.
    const [raced] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (raced) return raced;
    throw new Error("phone_account_failed");
  }
}
