export type EventType =
  | "code_used"
  | "code_cancelled"
  | "code_revoked"
  | "delivery_logged"
  | "maintenance_created"
  | "amenity_booked"
  | "announcement_posted"
  | "parking_reserved"
  | "guest_stay_created"
  | "concierge_requested"
  | "concierge_status_updated";

export type EventRecord = {
  id: string;
  type: EventType;
  createdAt: number; // ms
  createdBy?: string | null; // residentId (when applicable)
  building?: string | null;
  residentLabel?: string | null;

  code?: string | null;
  visitorName?: string | null;
  peopleCount?: number | null;

  message?: string | null;
};

export type EventsStore = {
  mode: "firestore" | "mock";
  logEvent(input: Omit<EventRecord, "id" | "createdAt"> & { createdAt?: number }): Promise<EventRecord>;
  listRecentByCreator(input: { createdBy: string; limit: number }): Promise<EventRecord[]>;
  listRecent(input: { limit: number; building?: string | null }): Promise<EventRecord[]>;
};

