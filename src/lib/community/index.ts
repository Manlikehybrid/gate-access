import { firebaseEnabled } from "@/lib/firebase";
import type { CommunityStore } from "./types";
import { createMockCommunityStore } from "./mock";
import { createFirestoreCommunityStore } from "./firestore";

let singleton: CommunityStore | null = null;

export function getCommunityStore(): CommunityStore {
  if (singleton) return singleton;
  singleton = firebaseEnabled ? createFirestoreCommunityStore() : createMockCommunityStore();
  return singleton;
}

