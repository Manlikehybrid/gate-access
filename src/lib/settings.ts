export type AppSettings = {
  soundEnabled: boolean;
  theme: "dark" | "light";
};

const KEY = "ga_settings_v1";

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { soundEnabled: false, theme: "dark" };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const theme = parsed.theme === "light" ? "light" : "dark";
    return { soundEnabled: Boolean(parsed.soundEnabled), theme };
  } catch {
    return { soundEnabled: false, theme: "dark" };
  }
}

export function saveSettings(next: AppSettings) {
  localStorage.setItem(KEY, JSON.stringify(next));
}

