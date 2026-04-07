"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { useThemeSetting } from "@/components/ThemeClient";
import { Moon, Sun } from "lucide-react";

export function AppShell({
  title,
  subtitle,
  right,
  children,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { theme, setTheme } = useThemeSetting();
  return (
    <div className="flex min-h-[100svh] flex-col">
      <header className="px-5 pt-6">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4">
          <Link
            href="/"
            className={cn(
              "inline-flex items-center gap-2 rounded-2xl bg-white/5 px-3 py-2 ring-1 ring-white/10 transition",
              "hover:bg-white/7 hover:ring-white/16 focus:outline-none focus-visible:ring-2",
            )}
          >
            <span className="inline-flex size-2 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 shadow-[0_0_18px_rgba(168,85,247,0.45)]" />
            <span className="text-xs font-bold tracking-wide text-white/85">Gate Access</span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="inline-flex items-center gap-2 rounded-2xl bg-white/5 px-3 py-2 text-xs font-semibold text-white/75 ring-1 ring-white/10 transition hover:bg-white/7 hover:ring-white/16 focus:outline-none focus-visible:ring-2"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Moon className="size-4" /> : <Sun className="size-4" />}
              {theme === "dark" ? "Dark" : "Light"}
            </button>
            {right}
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-8">
        <div className="mx-auto w-full max-w-4xl">
          <div className="mb-4">
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
            {subtitle ? <p className="mt-1 text-sm text-white/60">{subtitle}</p> : null}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

