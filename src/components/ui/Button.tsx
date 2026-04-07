"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "success" | "danger";

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: "md" | "lg";
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition will-change-transform " +
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30 disabled:opacity-50 disabled:pointer-events-none";

  const sizes = size === "lg" ? "h-14 px-6 text-base" : "h-12 px-5 text-sm";

  const variants: Record<Variant, string> = {
    primary:
      "text-white bg-gradient-to-r from-indigo-600 to-fuchsia-600 shadow-[0_10px_30px_rgba(79,70,229,0.25)] " +
      "hover:brightness-110 active:translate-y-[1px]",
    secondary:
      "text-white bg-white/8 ring-1 ring-white/12 hover:bg-white/10 hover:ring-white/18 active:translate-y-[1px]",
    success:
      "text-white bg-emerald-500/16 ring-1 ring-emerald-400/25 shadow-[0_0_30px_rgba(34,197,94,0.15)] " +
      "hover:bg-emerald-500/20 active:translate-y-[1px]",
    danger:
      "text-white bg-red-500/14 ring-1 ring-red-400/25 shadow-[0_0_30px_rgba(239,68,68,0.14)] " +
      "hover:bg-red-500/18 active:translate-y-[1px]",
  };

  return <button className={cn(base, sizes, variants[variant], className)} {...props} />;
}

