import { firebaseEnabled } from "@/lib/firebase";
import type { ServicesStore } from "./types";
import { createMockServicesStore } from "./mock";
import { createFirestoreServicesStore } from "./firestore";

let singleton: ServicesStore | null = null;

export function getServicesStore(): ServicesStore {
  if (singleton) return singleton;
  singleton = firebaseEnabled ? createFirestoreServicesStore() : createMockServicesStore();
  return singleton;
}

