export type ConciergeRequest = {
  id: string;
  building?: string | null;
  createdBy?: string | null;
  residentLabel?: string | null;
  category: "concierge" | "cleaning" | "food" | "transport";
  details: string;
  assignee?: string | null; // vendor/staff (optional)
  status: "new" | "in_progress" | "done";
  createdAt: number;
};

export type LuxuryStore = {
  mode: "firestore" | "mock";
  createConciergeRequest(
    input: Omit<ConciergeRequest, "id" | "createdAt" | "status"> & { createdAt?: number },
  ): Promise<ConciergeRequest>;
  updateConciergeStatus(input: { id: string; status: ConciergeRequest["status"] }): Promise<boolean>;
  assignConcierge(input: { id: string; assignee: string | null }): Promise<boolean>;
  listConciergeRequests(input: { limit: number; building?: string | null }): Promise<ConciergeRequest[]>;
  listConciergeRequestsByCreator(input: { limit: number; createdBy: string }): Promise<ConciergeRequest[]>;
};

