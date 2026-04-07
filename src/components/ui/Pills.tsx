"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export type PillOption<T extends string> = { id: T; label: string; sublabel?: string };

export function Pills<T extends string>({
  value,
  onChange,
  options,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: Array<PillOption<T>>;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-3 gap-2", className)}>
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={cn(
              "rounded-2xl px-3 py-3 text-left ring-1 transition focus:outline-none focus-visible:ring-2",
              active
                ? "bg-white/10 ring-white/18 shadow-[0_0_0_1px_rgba(255,255,255,0.05)_inset]"
                : "bg-white/5 ring-white/10 hover:bg-white/7 hover:ring-white/16",
            )}
          >
            <div className="text-sm font-semibold">{opt.label}</div>
            {opt.sublabel ? (
              <div className="mt-0.5 text-xs text-white/60">{opt.sublabel}</div>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

