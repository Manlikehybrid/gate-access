import { firebaseEnabled } from "@/lib/firebase";
import type { AccessStore } from "./types";
import { createFirestoreStore } from "./firestore";
import { createMockStore } from "./mock";
import { wrapWithOfflineCache } from "./wrapOfflineCache";

let singleton: AccessStore | null = null;

export function getAccessStore(): AccessStore {
  if (singleton) return singleton;
  singleton = firebaseEnabled ? wrapWithOfflineCache(createFirestoreStore()) : createMockStore();
  return singleton;
}

