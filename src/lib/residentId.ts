const KEY = "ga_resident_id_v1";

function randomId() {
  const buf = new Uint8Array(12);
  crypto.getRandomValues(buf);
  return Array.from(buf)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function getResidentId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(KEY);
}

export function getOrCreateResidentId() {
  if (typeof window === "undefined") return "r_unknown";
  const existing = localStorage.getItem(KEY);
  if (existing) return existing;
  const id = `r_${randomId()}`;
  localStorage.setItem(KEY, id);
  return id;
}

