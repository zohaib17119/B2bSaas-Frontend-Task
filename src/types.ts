export type CaseStatus = "new" | "in_review" | "approved" | "rejected";

export type CaseListItem = {
  id: string;
  name: string;
  status: CaseStatus;
  created_at: string; // ISO string
};

export type CaseDetail = CaseListItem & {
  notes?: string;
  reference_code?: string;
  category?: "standard" | "priority" | "manual_review";
  description?: string;
};

export type UpdateStatusPayload = {
  status: CaseStatus;
  reason?: string;
};

export type UpdateDetailsPayload = {
  reference_code: string;
  category: "standard" | "priority" | "manual_review";
  description?: string;
};
