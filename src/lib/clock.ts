/**
 * Helpers for the 12-hour birth-time picker. The API and the database keep
 * 24-hour "HH:mm" strings; only the form controls work in 12-hour time.
 */
export type Meridiem = "AM" | "PM";

export interface Time12 {
  hour: number;
  minute: number;
  meridiem: Meridiem;
}

/** Read a stored 24-hour "HH:mm" value into the picker's three parts. */
export function parseTime12(value: string): Time12 {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  let hours = match ? Number(match[1]) : 12;
  let minutes = match ? Number(match[2]) : 0;
  if (!Number.isFinite(hours) || hours < 0 || hours > 23) hours = 12;
  if (!Number.isFinite(minutes) || minutes < 0 || minutes > 59) minutes = 0;
  return {
    hour: hours % 12 === 0 ? 12 : hours % 12,
    minute: minutes,
    meridiem: hours >= 12 ? "PM" : "AM",
  };
}

/** Turn the three picker parts back into the 24-hour value the API expects. */
export function to24Time(hour: number, minute: number, meridiem: Meridiem): string {
  const h12 = Math.min(12, Math.max(1, Math.round(hour)));
  const m = Math.min(59, Math.max(0, Math.round(minute)));
  let hours = h12 % 12;
  if (meridiem === "PM") hours += 12;
  return `${String(hours).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
