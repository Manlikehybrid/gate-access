"use client";

import * as React from "react";
import { loadSettings, saveSettings } from "@/lib/settings";

export function ThemeClient({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    const s = loadSettings();
    const root = document.documentElement;
    root.classList.toggle("dark", s.theme !== "light");
    root.classList.toggle("light", s.theme === "light");
  }, []);

  return children;
}

export function useThemeSetting() {
  const [theme, setTheme] = React.useState<"dark" | "light">("dark");

  React.useEffect(() => {
    setTheme(loadSettings().theme);
  }, []);

  React.useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme !== "light");
    root.classList.toggle("light", theme === "light");
    const s = loadSettings();
    saveSettings({ ...s, theme });
  }, [theme]);

  return { theme, setTheme };
}

