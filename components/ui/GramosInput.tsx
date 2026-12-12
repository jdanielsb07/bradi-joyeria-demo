"use client";
import { useState, type KeyboardEvent } from "react";
import { cn } from "./cn";

function parse(text: string): number | null {
  const t = text.replace(",", ".").trim();
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/**
 * Input de gramos que conserva lo que el usuario escribe ("113.") mientras
 * reporta el número al instante. Enter salta al siguiente input del mismo grupo.
 */
export function GramosInput({
  value,
  onChange,
  group,
  className,
  placeholder = "0.00",
  ariaLabel,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  group?: string;
  className?: string;
  placeholder?: string;
  ariaLabel?: string;
}) {
  const [text, setText] = useState(value === null ? "" : value.toFixed(2));
  const [prev, setPrev] = useState(value);

  // Si el valor cambia desde fuera (p. ej. "Llenar pesos de ejemplo"), se refleja aquí.
  if (value !== prev) {
    setPrev(value);
    if (parse(text) !== value) setText(value === null ? "" : value.toFixed(2));
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter" || !group) return;
    e.preventDefault();
    const all = Array.from(document.querySelectorAll<HTMLInputElement>(`input[data-group="${group}"]`)).filter(
      (el) => el.offsetParent !== null,
    );
    const i = all.indexOf(e.currentTarget);
    all[i + 1]?.focus();
    all[i + 1]?.select();
  };

  return (
    <div className="relative">
      <input
        inputMode="decimal"
        data-group={group}
        aria-label={ariaLabel}
        value={text}
        placeholder={placeholder}
        onFocus={(e) => e.currentTarget.select()}
        onKeyDown={onKeyDown}
        onChange={(e) => {
          const t = e.target.value;
          if (!/^\d*[.,]?\d{0,2}$/.test(t)) return;
          setText(t);
          const n = parse(t);
          setPrev(n);
          onChange(n);
        }}
        onBlur={() => {
          const n = parse(text);
          if (n !== null) setText(n.toFixed(2));
        }}
        className={cn(
          "tabular h-9 w-full rounded-lg border border-zinc-200 bg-white pr-7 pl-2.5 text-right text-sm text-zinc-900 shadow-xs outline-none transition-[border,box-shadow] placeholder:text-zinc-300 focus:border-brand focus:ring-4 focus:ring-brand/10",
          className,
        )}
      />
      <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-xs text-zinc-400">g</span>
    </div>
  );
}
