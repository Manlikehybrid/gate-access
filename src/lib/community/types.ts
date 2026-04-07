export type Announcement = {
  id: string;
  building?: string | null;
  title: string;
  body: string;
  createdAt: number;
};

export type ParkingReservation = {
  id: string;
  building?: string | null;
  residentLabel?: string | null;
  bay: string;
  plate: string;
  from: number; // ms
  to: number; // ms
  createdAt: number;
};

export type GuestStay = {
  id: string;
  building?: string | null;
  unit: string;
  guestName: string;
  from: number; // ms
  to: number; // ms
  createdAt: number;
};

export type CommunityStore = {
  mode: "firestore" | "mock";
  // announcements
  createAnnouncement(input: Omit<Announcement, "id" | "createdAt"> & { createdAt?: number }): Promise<Announcement>;
  listAnnouncements(input: { limit: number; building?: string | null }): Promise<Announcement[]>;
  // parking
  createParkingReservation(input: Omit<ParkingReservation, "id" | "createdAt"> & { createdAt?: number }): Promise<ParkingReservation>;
  listParkingReservations(input: { limit: number; building?: string | null }): Promise<ParkingReservation[]>;
  // stays
  createGuestStay(input: Omit<GuestStay, "id" | "createdAt"> & { createdAt?: number }): Promise<GuestStay>;
  listGuestStays(input: { limit: number; building?: string | null }): Promise<GuestStay[]>;
};

