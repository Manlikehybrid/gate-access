import { firebaseEnabled } from "@/lib/firebase";
import type { LuxuryStore } from "./types";
import { createMockLuxuryStore } from "./mock";
import { createFirestoreLuxuryStore } from "./firestore";

let singleton: LuxuryStore | null = null;

export function getLuxuryStore(): LuxuryStore {
  if (singleton) return singleton;
  singleton = firebaseEnabled ? createFirestoreLuxuryStore() : createMockLuxuryStore();
  return singleton;
}

