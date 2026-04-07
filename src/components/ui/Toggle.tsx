"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export function Toggle({
  checked,
  onChange,
  label,
  className,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={cn(
        "inline-flex items-center gap-2 rounded-2xl bg-white/5 px-3 py-2 ring-1 ring-white/10 transition hover:bg-white/7 hover:ring-white/16 focus:outline-none focus-visible:ring-2",
        className,
      )}
      aria-pressed={checked}
    >
      <span className="text-xs font-semibold text-white/80">{label}</span>
      <span
        className={cn(
          "relative inline-flex h-6 w-11 items-center rounded-full ring-1 transition",
          checked ? "bg-emerald-500/25 ring-emerald-400/25" : "bg-white/10 ring-white/14",
        )}
      >
        <span
          className={cn(
            "absolute left-1 size-4 rounded-full bg-white/80 shadow transition",
            checked ? "translate-x-5 bg-white" : "translate-x-0",
          )}
        />
      </span>
    </button>
  );
}

