"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock,
  Hand,
  MapPin,
  Phone,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { Button, ErrorText, Input, Label, cn } from "@/components/ui";
import DateInput from "@/components/ui/DateInput";
import PalmUpload from "./PalmUpload";
import type { City } from "@/lib/cities";
import { useCitySearch } from "@/lib/use-city-search";
import { FOCUS_OPTIONS, isFocusKey } from "@/lib/focus";
import { FREE_POPUP_EVENT } from "@/lib/free-popup";
import { parseTime12, to24Time } from "@/lib/clock";
import { trackEvent } from "@/lib/track-client";

const STEPS = ["name", "phone", "birth", "place", "about", "focus", "palm"] as const;
type Step = (typeof STEPS)[number];

const SEEN_KEY = "hr-free-popup-seen";
const DONE_KEY = "hr-free-popup-done";
const COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000;
const OPEN_DELAY_MS = 2800;
const BLOCKED_PATHS = [
  "/reading",
  "/dashboard",
  "/admin",
  "/login",
  "/register",
  "/payment",
  "/membership",
  "/pricing",
  "/sample-pro-pdf",
  "/sample-kundali",
  "/pro-users",
];

function isBlockedPath(path: string) {
  return BLOCKED_PATHS.some((p) => path === p || path.startsWith(`${p}/`));
}

const STEP_ICON: Record<Step, typeof Sparkles> = {
  name: Sparkles,
  phone: Phone,
  birth: CalendarDays,
  place: MapPin,
  about: UserRound,
  focus: Sparkles,
  palm: Hand,
};

export default function FreeReadingPopup({ loggedIn }: { loggedIn: boolean }) {
  const { L } = useLang();
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loadProgress, setLoadProgress] = useState(1);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [placeQuery, setPlaceQuery] = useState("");
  const [city, setCity] = useState<City | null>(null);
  const [showSug, setShowSug] = useState(false);
  const [gender, setGender] = useState<"" | "male" | "female" | "trans">("");
  const [married, setMarried] = useState<"" | "yes" | "no">("");
  const [focus, setFocus] = useState("");
  const [customQ, setCustomQ] = useState("");
  const [palm, setPalm] = useState<string | null>(null);
  const [hand, setHand] = useState<"left" | "right">("right");

  const current = STEPS[step] ?? "name";
  const timeParts = parseTime12(birthTime || "12:00");
  const cityLabel = city ? `${city.name}${city.region ? `, ${city.region}` : ""}` : "";
  const searching = !!placeQuery.trim() && placeQuery !== cityLabel;
  const { results: suggestions, ensure: ensureCityData } = useCitySearch(placeQuery, searching);

  const dismiss = useCallback(() => {
    try {
      window.localStorage.setItem(SEEN_KEY, String(Date.now()));
    } catch {}
    setOpen(false);
  }, []);

  // While the report request is in flight, closing would abandon the user
  // mid-navigation, so every close path respects the submitting flag.
  const requestClose = useCallback(() => {
    if (submitting) return;
    dismiss();
  }, [submitting, dismiss]);

  // Auto-open on the first visit, then respect a short cool-down so the site
  // does not feel like a wall of popups on every page.
  useEffect(() => {
    if (loggedIn || isBlockedPath(pathname)) return;
    if (typeof window === "undefined") return;
    if (window.location.search.includes("nopopup=1")) return;

    let timer: number | undefined;
    try {
      if (window.localStorage.getItem(DONE_KEY)) return;
      const seen = Number(window.localStorage.getItem(SEEN_KEY) ?? 0);
      if (Number.isFinite(seen) && Date.now() - seen < COOLDOWN_MS) return;
      timer = window.setTimeout(() => {
        setStep(0);
        setOpen(true);
      }, OPEN_DELAY_MS);
    } catch {}
    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [loggedIn, pathname]);

  // Close when the visitor moves to a page where the flow does not belong.
  useEffect(() => {
    if (isBlockedPath(pathname)) setOpen(false);
  }, [pathname]);

  // Any CTA can open the wizard immediately on the current page.
  useEffect(() => {
    const openNow = () => {
      setStep(0);
      setError("");
      setOpen(true);
    };
    window.addEventListener(FREE_POPUP_EVENT, openNow);
    return () => window.removeEventListener(FREE_POPUP_EVENT, openNow);
  }, []);

  // Lock background scroll and support Escape while the wizard is open.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, requestClose]);

  // Fake-but-honest progress: it climbs quickly at first, slows near the end,
  // and only jumps to 100% when the API has actually returned the report id.
  useEffect(() => {
    if (!submitting) return;
    setLoadProgress(1);
    const timer = window.setInterval(() => {
      setLoadProgress((value) => {
        if (value >= 96) return value;
        return Math.min(96, value + Math.max(1, Math.round((100 - value) / 14)));
      });
    }, 260);
    return () => window.clearInterval(timer);
  }, [submitting]);

  function chooseCity(picked: City) {
    setCity(picked);
    setPlaceQuery(`${picked.name}${picked.region ? `, ${picked.region}` : ""}`);
    setShowSug(false);
    setError("");
  }

  function validate(): string | null {
    switch (current) {
      case "name":
        if (fullName.trim().length < 2) {
          return L({ en: "Please enter your name (at least 2 letters).", hi: "कृपया अपना नाम दर्ज करें (कम से कम 2 अक्षर)।" });
        }
        return null;
      case "phone":
        if (!/^[6-9]\d{9}$/.test(phone)) {
          return L({ en: "Enter a valid 10-digit Indian WhatsApp number.", hi: "कृपया सही 10 अंकों का WhatsApp नंबर लिखें।" });
        }
        return null;
      case "birth": {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
          return L({ en: "Please choose your date of birth.", hi: "कृपया अपनी जन्म तिथि चुनें।" });
        }
        const chosen = new Date(`${birthDate}T12:00:00`);
        if (Number.isNaN(chosen.getTime()) || chosen > new Date()) {
          return L({ en: "The date of birth looks invalid.", hi: "जन्म तिथि सही नहीं लग रही।" });
        }
        return null;
      }
      case "place":
        if (placeQuery.trim().length < 2) {
          return L({ en: "Please enter your birth city.", hi: "कृपया अपना जन्म शहर लिखें।" });
        }
        return null;
      case "about":
        if (!gender) return L({ en: "Please select your gender.", hi: "कृपया लिंग चुनें।" });
        if (!married) return L({ en: "Please select your marital status.", hi: "कृपया वैवाहिक स्थिति चुनें।" });
        return null;
      case "focus":
        return null;
      case "palm":
        if (!palm) {
          return L({ en: "Please upload your palm photo to see the reading.", hi: "रीडिंग देखने के लिए कृपया अपनी हथेली की फ़ोटो अपलोड करें।" });
        }
        return null;
      default:
        return null;
    }
  }

  function next() {
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }

  function back() {
    setError("");
    setStep((s) => Math.max(0, s - 1));
  }

  async function submit() {
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    setSubmitting(true);
    setError("");
    const latitude = city ? city.lat : 28.6139;
    const longitude = city ? city.lng : 77.209;
    const tzOffset = city ? city.tz : 5.5;

    try {
      const res = await fetch("/api/readings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          birthDate,
          birthTime: timeUnknown || !birthTime ? "12:00" : birthTime,
          timeUnknown: timeUnknown || !birthTime,
          placeName: placeQuery.trim(),
          latitude,
          longitude,
          tzOffset,
          palmImage: palm,
          palmHand: palm ? hand : null,
          gender,
          married: married === "yes",
          focus: isFocusKey(focus) ? focus : null,
          customQuestion: customQ.trim() || null,
          whatsappPhone: `+91${phone}`,
          // No separate WhatsApp checkbox: the privacy policy explains that
          // the number receives payment/report updates, the twice-weekly
          // rashifal and Pro information, and STOP opts out.
          dailyRashifalOptIn: true,
          marketingOptIn: true,
        }),
      });
      if (!res.ok) throw new Error(`request failed: ${res.status}`);
      const data = (await res.json()) as { id: string };
      trackEvent("form_submit", data.id, { source: "free_popup" });
      try {
        window.localStorage.setItem(DONE_KEY, "1");
        window.localStorage.setItem(SEEN_KEY, String(Date.now()));
        window.localStorage.setItem("hr-whatsapp", phone);
      } catch {}
      setLoadProgress(100);
      await new Promise((resolve) => window.setTimeout(resolve, 500));
      setOpen(false);
      await router.push(`/reading/${data.id}`);
    } catch (err) {
      console.error("[free-popup] submit failed", err);
      setSubmitting(false);
      setError(L({ en: "The report could not be created. Please try again.", hi: "रिपोर्ट नहीं बन पाई। कृपया दोबारा कोशिश करें।" }));
    }
  }

  const Icon = STEP_ICON[current];
  const progress = ((step + 1) / STEPS.length) * 100;
  const loadHint =
    loadProgress < 34
      ? L({ en: "Calculating your birth chart and planetary positions…", hi: "जन्म कुंडली और ग्रहों की स्थिति की गणना हो रही है…" })
      : loadProgress < 72
        ? L({ en: "Reading your palm lines and life areas…", hi: "हथेली की रेखाओं और जीवन-क्षेत्रों का विश्लेषण हो रहा है…" })
        : L({ en: "Writing your personalised report…", hi: "आपकी व्यक्तिगत रिपोर्ट लिखी जा रही है…" });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          onClick={requestClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 48, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.985 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={L({ en: "Free palm reading", hi: "मुफ़्त हस्तरेखा रिपोर्ट" })}
            className="glass-strong flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[1.75rem] border border-gold-400/30 shadow-2xl sm:max-w-md sm:rounded-[1.75rem]"
          >
            {/* Header: progress, step counter, close */}
            <div className="shrink-0 border-b border-white/10 px-5 pb-4 pt-3">
              <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-white/20 sm:hidden" aria-hidden="true" />
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={back}
                  disabled={step === 0 || submitting}
                  aria-label={L({ en: "Back", hi: "पीछे" })}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-slate-300 transition hover:border-gold-400/50 hover:text-white",
                    step === 0 && "invisible",
                  )}
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-300/90">
                  {submitting
                    ? L({ en: "Preparing report", hi: "रिपोर्ट तैयार हो रही है" })
                    : L({ en: `Step ${step + 1} of ${STEPS.length}`, hi: `कदम ${step + 1}/${STEPS.length}` })}
                </p>
                <button
                  type="button"
                  onClick={requestClose}
                  disabled={submitting}
                  aria-label={L({ en: "Close", hi: "बंद करें" })}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-slate-300 transition hover:border-rose-300/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-gold-400 to-amber-300"
                  animate={{ width: `${progress}%` }}
                  transition={{ type: "spring", stiffness: 220, damping: 28 }}
                />
              </div>
            </div>

            {/* Body */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {submitting ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-gold-400/30 bg-gold-400/10 shadow-[0_0_50px_-12px_rgba(245,194,66,0.55)]">
                    <span className="font-display text-3xl font-semibold text-gold-200">{loadProgress}%</span>
                  </div>
                  <p className="mt-5 font-display text-xl text-white">
                    {L({ en: "Preparing your free report…", hi: "आपकी Free रिपोर्ट तैयार हो रही है…" })}
                  </p>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-400">{loadHint}</p>
                  <div className="mt-5 w-full max-w-xs">
                    <div
                      className="h-2.5 overflow-hidden rounded-full bg-white/10"
                      role="progressbar"
                      aria-valuemin={1}
                      aria-valuemax={100}
                      aria-valuenow={loadProgress}
                      aria-label={L({ en: "Report progress", hi: "रिपोर्ट की प्रगति" })}
                    >
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-gold-400 via-amber-300 to-gold-400"
                        animate={{ width: `${loadProgress}%` }}
                        transition={{ duration: 0.28, ease: "easeOut" }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                      <span>{L({ en: "Preparing", hi: "तैयारी" })}</span>
                      <span>{loadProgress} / 100</span>
                    </div>
                  </div>
                </div>
              ) : (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={current}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                  >
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-gold-400/30 bg-gold-400/10 text-gold-300">
                      <Icon className="h-5 w-5" />
                    </div>

                    {current === "name" && (
                      <>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300/90">
                          {L({ en: "Welcome to Hast Rekha AI", hi: "स्वागत है आपका हस्तरेखा AI में" })}
                        </p>
                        <h2 className="mt-1.5 font-display text-2xl leading-snug text-white">
                          {L({
                            en: "What do your palm lines say about you?",
                            hi: "क्या कहती हैं आपकी हथेली की रेखाएँ आपके बारे में?",
                          })}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-400">
                          {L({
                            en: "Discover personal astrological insights from your palm and birth details. Get your free palm + kundli report in just 60 seconds.",
                            hi: "अपनी हथेली और जन्म विवरण के आधार पर जानें खास ज्योतिषीय संकेत। अपनी Free हस्तरेखा + कुंडली रिपोर्ट पाएं सिर्फ 60 सेकंड में।",
                          })}
                        </p>
                        <div className="mt-5">
                          <Label htmlFor="popup-name">{L({ en: "Enter your name", hi: "अपना नाम दर्ज करें" })}</Label>
                          <div className="relative">
                            <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                            <Input
                              id="popup-name"
                              value={fullName}
                              onChange={(event) => {
                                setFullName(event.target.value);
                                setError("");
                              }}
                              placeholder={L({ en: "e.g. Rahul Sharma", hi: "जैसे: राहुल शर्मा" })}
                              className="pl-10"
                              autoComplete="name"
                              autoFocus
                              maxLength={80}
                              onKeyDown={(event) => {
                                if (event.key === "Enter") next();
                              }}
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {current === "phone" && (
                      <>
                        <h2 className="font-display text-2xl leading-snug text-white">
                          {L({ en: "Your WhatsApp number", hi: "आपका WhatsApp नंबर" })}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-400">
                          {L({
                            en: "Your report link and important updates will be sent to this number.",
                            hi: "रिपोर्ट का लिंक और ज़रूरी अपडेट इसी नंबर पर मिलेंगे।",
                          })}
                        </p>
                        <div className="mt-5">
                          <Label htmlFor="popup-phone">{L({ en: "WhatsApp number", hi: "WhatsApp नंबर" })}</Label>
                          <div className="flex items-center gap-2">
                            <span className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-slate-300">+91</span>
                            <div className="relative flex-1">
                              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                              <Input
                                id="popup-phone"
                                value={phone}
                                onChange={(event) => {
                                  setPhone(event.target.value.replace(/\D/g, "").slice(0, 10));
                                  setError("");
                                }}
                                placeholder="98765 43210"
                                className="pl-10"
                                inputMode="numeric"
                                autoComplete="tel"
                                autoFocus
                                onKeyDown={(event) => {
                                  if (event.key === "Enter") next();
                                }}
                              />
                            </div>
                          </div>
                          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                            {L({
                              en: "10-digit Indian number. Your report link, payment updates and the twice-weekly rashifal are sent here. Reply STOP anytime.",
                              hi: "10 अंकों का भारतीय नंबर। आपकी रिपोर्ट लिंक, payment updates और हफ़्ते में 2 दिन का राशिफल इसी नंबर पर आएगा। कभी भी STOP लिखकर बंद करें।",
                            })}
                          </p>
                        </div>
                      </>
                    )}

                    {current === "birth" && (
                      <>
                        <h2 className="font-display text-2xl leading-snug text-white">
                          {L({ en: "Date and time of birth", hi: "जन्म तिथि और समय" })}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-400">
                          {L({
                            en: "This keeps your kundli and palm reading accurate.",
                            hi: "इससे आपकी कुंडली और हस्तरेखा रिपोर्ट सटीक बनती है।",
                          })}
                        </p>
                        <div className="mt-5 space-y-4">
                          <div>
                            <Label htmlFor="popup-dob">{L({ en: "Date of birth", hi: "जन्म तिथि" })}</Label>
                            <div className="relative">
                              <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                              <DateInput
                                id="popup-dob"
                                value={birthDate}
                                onChange={(iso) => {
                                  setBirthDate(iso);
                                  setError("");
                                }}
                                className="pl-10"
                                aria-invalid={!!error}
                                autoFocus
                              />
                            </div>
                          </div>
                          <div>
                            <Label htmlFor="popup-tob" hint={timeUnknown ? L({ en: "not needed", hi: "ज़रूरी नहीं" }) : undefined}>
                              {L({ en: "Time of birth", hi: "जन्म समय" })}
                            </Label>
                            <div className="relative">
                              <Clock className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-500" />
                              <div className="grid grid-cols-[1fr_1fr_auto] gap-1.5 pl-10">
                                <select
                                  id="popup-tob"
                                  aria-label={L({ en: "Birth time — hour", hi: "जन्म समय — घंटा" })}
                                  value={timeParts.hour}
                                  disabled={timeUnknown}
                                  onChange={(event) => setBirthTime(to24Time(Number(event.target.value), timeParts.minute, timeParts.meridiem))}
                                  className="rounded-xl border border-white/25 bg-white/[0.05] px-2 py-3 text-sm text-slate-100 outline-none transition focus:border-gold-400/80 focus:ring-2 focus:ring-gold-400/30 disabled:opacity-50"
                                >
                                  {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                                    <option key={h} value={h} className="bg-cosmic-900 text-slate-100">
                                      {h}
                                    </option>
                                  ))}
                                </select>
                                <select
                                  aria-label={L({ en: "Birth time — minute", hi: "जन्म समय — मिनट" })}
                                  value={timeParts.minute}
                                  disabled={timeUnknown}
                                  onChange={(event) => setBirthTime(to24Time(timeParts.hour, Number(event.target.value), timeParts.meridiem))}
                                  className="rounded-xl border border-white/25 bg-white/[0.05] px-2 py-3 text-sm text-slate-100 outline-none transition focus:border-gold-400/80 focus:ring-2 focus:ring-gold-400/30 disabled:opacity-50"
                                >
                                  {Array.from({ length: 60 }, (_, i) => i).map((m) => (
                                    <option key={m} value={m} className="bg-cosmic-900 text-slate-100">
                                      {String(m).padStart(2, "0")}
                                    </option>
                                  ))}
                                </select>
                                <select
                                  aria-label={L({ en: "Birth time — AM or PM", hi: "जन्म समय — AM या PM" })}
                                  value={timeParts.meridiem}
                                  disabled={timeUnknown}
                                  onChange={(event) => setBirthTime(to24Time(timeParts.hour, timeParts.minute, event.target.value as "AM" | "PM"))}
                                  className="rounded-xl border border-white/25 bg-white/[0.05] px-2 py-3 text-sm text-slate-100 outline-none transition focus:border-gold-400/80 focus:ring-2 focus:ring-gold-400/30 disabled:opacity-50"
                                >
                                  <option value="AM" className="bg-cosmic-900 text-slate-100">AM</option>
                                  <option value="PM" className="bg-cosmic-900 text-slate-100">PM</option>
                                </select>
                              </div>
                            </div>
                            <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-slate-400">
                              <input
                                type="checkbox"
                                checked={timeUnknown}
                                onChange={(event) => setTimeUnknown(event.target.checked)}
                                className="h-4 w-4 accent-[#f5c242]"
                              />
                              {L({ en: "I do not know my birth time", hi: "मुझे अपना जन्म समय नहीं पता" })}
                            </label>
                          </div>
                        </div>
                      </>
                    )}

                    {current === "place" && (
                      <>
                        <h2 className="font-display text-2xl leading-snug text-white">
                          {L({ en: "Place of birth", hi: "जन्म स्थान" })}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-400">
                          {L({
                            en: "Pick your city from the list so the time and direction are correct.",
                            hi: "लिस्ट से अपना शहर चुनें ताकि समय और दिशा सही रहे।",
                          })}
                        </p>
                        <div className="mt-5">
                          <Label htmlFor="popup-place">{L({ en: "Birth city", hi: "जन्म शहर" })}</Label>
                          <div className="relative">
                            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                            <Input
                              id="popup-place"
                              value={placeQuery}
                              onChange={(event) => {
                                setPlaceQuery(event.target.value);
                                setCity(null);
                                setShowSug(true);
                                ensureCityData();
                                setError("");
                              }}
                              onFocus={() => {
                                setShowSug(true);
                                ensureCityData();
                              }}
                              placeholder={L({ en: "e.g. Jaipur, Rajasthan", hi: "जैसे: जयपुर, राजस्थान" })}
                              className="pl-10"
                              autoComplete="off"
                              autoFocus
                              onKeyDown={(event) => {
                                if (event.key === "Enter" && suggestions.length > 0) {
                                  event.preventDefault();
                                  chooseCity(suggestions[0]);
                                }
                              }}
                            />
                          </div>
                          {showSug && suggestions.length > 0 && (
                            <ul className="mt-2 max-h-44 overflow-y-auto rounded-2xl border border-white/10 bg-cosmic-950/95 p-1.5">
                              {suggestions.map((suggestion) => (
                                <li key={`${suggestion.name}-${suggestion.region}`}>
                                  <button
                                    type="button"
                                    onClick={() => chooseCity(suggestion)}
                                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm text-slate-200 transition hover:bg-white/8 hover:text-white"
                                  >
                                    <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-300" />
                                    <span>{suggestion.name}</span>
                                    <span className="truncate text-xs text-slate-500">{suggestion.region}</span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                          {!city && placeQuery.trim().length > 1 && (
                            <p className="mt-2 text-[11px] leading-relaxed text-amber-200/80">
                              {L({
                                en: "Tip: choosing a suggestion gives the most accurate report.",
                                hi: "सुझाव: लिस्ट से शहर चुनने पर रिपोर्ट सबसे सटीक बनती है।",
                              })}
                            </p>
                          )}
                        </div>
                      </>
                    )}

                    {current === "about" && (
                      <>
                        <h2 className="font-display text-2xl leading-snug text-white">
                          {L({ en: "A little about you", hi: "आपके बारे में थोड़ा" })}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-400">
                          {L({
                            en: "This helps personalise the reading for your life stage.",
                            hi: "इससे रिपोर्ट आपकी जीवन-स्थिति के हिसाब से बनती है।",
                          })}
                        </p>
                        <div className="mt-5 space-y-5">
                          <div>
                            <Label>{L({ en: "Gender", hi: "लिंग" })}</Label>
                            <div className="grid grid-cols-3 gap-2">
                              {([
                                { value: "male", label: L({ en: "Male", hi: "पुरुष" }) },
                                { value: "female", label: L({ en: "Female", hi: "महिला" }) },
                                { value: "trans", label: L({ en: "Other", hi: "अन्य" }) },
                              ] as const).map((option) => (
                                <button
                                  key={option.value}
                                  type="button"
                                  aria-pressed={gender === option.value}
                                  onClick={() => {
                                    setGender(option.value);
                                    setHand(option.value === "female" ? "left" : "right");
                                    setError("");
                                  }}
                                  className={cn(
                                    "rounded-xl border px-2 py-2.5 text-sm transition",
                                    gender === option.value
                                      ? "border-gold-400/70 bg-gold-400/15 text-gold-100"
                                      : "border-white/20 bg-white/[0.06] text-slate-300 hover:border-gold-400/50 hover:text-white",
                                  )}
                                >
                                  {option.label}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div>
                            <Label>{L({ en: "Marital status", hi: "वैवाहिक स्थिति" })}</Label>
                            <div className="grid grid-cols-2 gap-2">
                              {([
                                { value: "yes", label: L({ en: "Married", hi: "विवाहित" }) },
                                { value: "no", label: L({ en: "Unmarried", hi: "अविवाहित" }) },
                              ] as const).map((option) => (
                                <button
                                  key={option.value}
                                  type="button"
                                  aria-pressed={married === option.value}
                                  onClick={() => {
                                    setMarried(option.value);
                                    setError("");
                                  }}
                                  className={cn(
                                    "rounded-xl border px-3 py-2.5 text-sm transition",
                                    married === option.value
                                      ? "border-gold-400/70 bg-gold-400/15 text-gold-100"
                                      : "border-white/20 bg-white/[0.06] text-slate-300 hover:border-gold-400/50 hover:text-white",
                                  )}
                                >
                                  {option.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {current === "focus" && (
                      <>
                        <h2 className="font-display text-2xl leading-snug text-white">
                          {L({ en: "What do you want to know first?", hi: "आप सबसे पहले क्या जानना चाहते हैं?" })}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-400">
                          {L({
                            en: "Pick one area. You can skip this if you are unsure.",
                            hi: "एक विषय चुनें। अगर तय नहीं है तो छोड़ भी सकते हैं।",
                          })}
                        </p>
                        <div className="mt-5 grid grid-cols-2 gap-2">
                          {FOCUS_OPTIONS.map((option) => (
                            <button
                              key={option.key}
                              type="button"
                              aria-pressed={focus === option.key}
                              onClick={() => setFocus(focus === option.key ? "" : option.key)}
                              className={cn(
                                "rounded-xl border px-3 py-2.5 text-left text-xs leading-snug transition",
                                focus === option.key
                                  ? "border-gold-400/70 bg-gold-400/15 text-gold-100"
                                  : "border-white/20 bg-white/[0.06] text-slate-300 hover:border-gold-400/50 hover:text-white",
                              )}
                            >
                              {L(option.label)}
                            </button>
                          ))}
                          <button
                            type="button"
                            aria-pressed={focus === "other"}
                            onClick={() => setFocus(focus === "other" ? "" : "other")}
                            className={cn(
                              "rounded-xl border px-3 py-2.5 text-left text-xs leading-snug transition",
                              focus === "other"
                                ? "border-gold-400/70 bg-gold-400/15 text-gold-100"
                                : "border-white/20 bg-white/[0.06] text-slate-300 hover:border-gold-400/50 hover:text-white",
                            )}
                          >
                            {L({ en: "Something else — write my own question", hi: "कुछ और — अपना सवाल लिखें" })}
                          </button>
                        </div>
                        {focus === "other" && (
                          <Input
                            value={customQ}
                            onChange={(e) => setCustomQ(e.target.value)}
                            placeholder={L({ en: "Type your question...", hi: "अपना सवाल लिखें..." })}
                            className="mt-3"
                            maxLength={200}
                          />
                        )}
                      </>
                    )}

                    {current === "palm" && (
                      <>
                        <h2 className="font-display text-2xl leading-snug text-white">
                          {L({ en: "Palm photo", hi: "हथेली की फोटो" })}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-400">
                          {L({
                            en: "A clear palm photo is required for your reading — it is how the palm lines and mounts are read.",
                            hi: "आपकी रीडिंग के लिए साफ़ हथेली की फोटो आवश्यक है — इसी से हथेली की रेखाएँ और पर्वत पढ़े जाते हैं।",
                          })}
                        </p>
                        <div className="mt-4">
                          <PalmUpload value={palm} onChange={setPalm} hand={hand} onHandChange={setHand} compact />
                        </div>
                      </>
                    )}

                    <ErrorText>{error}</ErrorText>
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            {/* Footer */}
            {!submitting && (
              <div className="shrink-0 border-t border-white/10 bg-cosmic-950/60 px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 sm:px-6">
                {current === "palm" ? (
                  <Button type="button" size="lg" className="w-full" icon={<Sparkles className="h-5 w-5" />} onClick={submit}>
                    {L({ en: "Show my free report", hi: "मेरी Free रिपोर्ट देखें" })}
                  </Button>
                ) : (
                  <Button type="button" size="lg" className="w-full" onClick={next}>
                    {L({ en: "Continue", hi: "आगे बढ़ें" })}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
                <p className="mt-2.5 text-center text-[10px] leading-relaxed text-slate-500">
                  {L({ en: "By continuing you accept our", hi: "आगे बढ़ने पर आप स्वीकार करते हैं:" })}{" "}
                  <Link href="/terms" className="underline underline-offset-2 hover:text-gold-300">
                    {L({ en: "Terms", hi: "T&C" })}
                  </Link>{" "}
                  {L({ en: "and", hi: "और" })}{" "}
                  <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-gold-300">
                    {L({ en: "Privacy Policy", hi: "Privacy Policy" })}
                  </Link>
                  . {L({ en: "Traditional belief, not scientific fact.", hi: "पारंपरिक मान्यता, वैज्ञानिक तथ्य नहीं।" })}
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
