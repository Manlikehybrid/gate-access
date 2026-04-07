import { firebaseEnabled } from "@/lib/firebase";
import type { EventsStore } from "./types";
import { createMockEventsStore } from "./mock";
import { createFirestoreEventsStore } from "./firestore";

let singleton: EventsStore | null = null;

export function getEventsStore(): EventsStore {
  if (singleton) return singleton;
  singleton = firebaseEnabled ? createFirestoreEventsStore() : createMockEventsStore();
  return singleton;
}

