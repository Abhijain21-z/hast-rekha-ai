"use client";

import { forwardRef, useEffect, useRef, useState, type ChangeEvent } from "react";
import { Input } from "@/components/ui";
import { formatIsoAsDdMmYyyy, maskDobInput, parseDdMmYyyyToIso } from "@/lib/dob";

type DateInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "onChange" | "placeholder" | "maxLength"
> & {
  /** ISO `YYYY-MM-DD`, or "" when empty. */
  value: string;
  /** Called with ISO `YYYY-MM-DD` once a complete valid date is typed, or "". */
  onChange: (iso: string) => void;
  placeholder?: string;
};

/**
 * Date-of-birth field that always displays and accepts `dd/mm/yyyy`,
 * independent of the browser's locale. The form state still receives ISO
 * `YYYY-MM-DD`, so the existing API/validation contract does not change.
 */
export const DateInput = forwardRef<HTMLInputElement, DateInputProps>(function DateInput(
  { value, onChange, placeholder = "dd/mm/yyyy", onBlur, ...rest },
  ref,
) {
  const [text, setText] = useState(() => formatIsoAsDdMmYyyy(value));
  const textRef = useRef(text);
  textRef.current = text;
  const lastFormattedRef = useRef(formatIsoAsDdMmYyyy(value));

  // Keep the visible text in sync when the parent sets the value externally
  // (editing a saved profile, resetting the form, a `?dob=` prefill, etc.).
  useEffect(() => {
    const formatted = formatIsoAsDdMmYyyy(value);
    if (formatted !== lastFormattedRef.current) {
      lastFormattedRef.current = formatted;
      setText(formatted);
      textRef.current = formatted;
    }
  }, [value]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value;
    const previous = textRef.current;
    const isoPaste = /^\d{4}-\d{2}-\d{2}$/.test(raw.trim());
    const candidate = isoPaste ? formatIsoAsDdMmYyyy(raw.trim()) : raw;

    let masked = maskDobInput(candidate);
    // Backspace over an auto-inserted slash should delete the digit before it
    // instead of immediately putting the slash back.
    const prevDigits = previous.replace(/\D/g, "");
    const nextDigits = candidate.replace(/\D/g, "").slice(0, 8);
    if (
      masked === previous &&
      raw.length < previous.length &&
      nextDigits.length === prevDigits.length &&
      prevDigits.length > 0
    ) {
      masked = maskDobInput(prevDigits.slice(0, -1));
    }

    textRef.current = masked;
    setText(masked);
    const iso = parseDdMmYyyyToIso(masked);
    lastFormattedRef.current = formatIsoAsDdMmYyyy(iso);
    onChange(iso);
  }

  return (
    <Input
      {...rest}
      ref={ref}
      type="text"
      value={text}
      onChange={handleChange}
      onBlur={onBlur}
      placeholder={placeholder}
      inputMode="numeric"
      autoComplete="off"
      maxLength={10}
      spellCheck={false}
    />
  );
});

export default DateInput;
