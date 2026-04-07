export type AmenityBooking = {
  id: string;
  building?: string | null;
  createdBy?: string | null;
  residentLabel?: string | null;
  amenity: "Gym" | "Pool" | "Clubhouse";
  when: string;
  createdAt: number;
};

export type MaintenanceTicket = {
  id: string;
  building?: string | null;
  createdBy?: string | null;
  residentLabel?: string | null;
  title: string;
  location: string;
  status: "open" | "in_progress" | "closed";
  createdAt: number;
};

export type DeliveryRecord = {
  id: string;
  building?: string | null;
  createdBy?: string | null;
  recipient: string;
  courier: string;
  status: "arrived" | "picked_up";
  createdAt: number;
};

export type ServicesStore = {
  mode: "firestore" | "mock";
  // amenities
  createAmenityBooking(input: Omit<AmenityBooking, "id" | "createdAt"> & { createdAt?: number }): Promise<AmenityBooking>;
  listAmenityBookings(input: { limit: number; building?: string | null }): Promise<AmenityBooking[]>;
  listAmenityBookingsByCreator(input: { limit: number; createdBy: string }): Promise<AmenityBooking[]>;
  // maintenance
  createMaintenanceTicket(input: Omit<MaintenanceTicket, "id" | "createdAt" | "status"> & { createdAt?: number }): Promise<MaintenanceTicket>;
  updateMaintenanceStatus(input: { id: string; status: MaintenanceTicket["status"] }): Promise<boolean>;
  listMaintenanceTickets(input: { limit: number; building?: string | null }): Promise<MaintenanceTicket[]>;
  listMaintenanceTicketsByCreator(input: { limit: number; createdBy: string }): Promise<MaintenanceTicket[]>;
  // deliveries
  createDelivery(input: Omit<DeliveryRecord, "id" | "createdAt" | "status"> & { createdAt?: number }): Promise<DeliveryRecord>;
  markDeliveryPickedUp(input: { id: string }): Promise<boolean>;
  listDeliveries(input: { limit: number; building?: string | null }): Promise<DeliveryRecord[]>;
  listDeliveriesByCreator(input: { limit: number; createdBy: string }): Promise<DeliveryRecord[]>;
};

