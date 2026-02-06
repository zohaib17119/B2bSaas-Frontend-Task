import type {
  CaseDetail,
  CaseListItem,
  UpdateDetailsPayload,
  UpdateStatusPayload
} from "../types";

export type ApiError = {
  status: number;
  message: string;
  fieldErrors?: Record<string, string>;
};

const dataStore = new Map<string, CaseDetail>();

const seedCases: CaseDetail[] = [
  {
    id: "C-1001",
    name: "Acme Holdings",
    status: "new",
    created_at: "2025-12-01T09:14:00Z",
    notes: "New onboarding request from enterprise sales."
  },
  {
    id: "C-1002",
    name: "Northwind Group",
    status: "in_review",
    created_at: "2025-12-04T15:30:00Z",
    reference_code: "NW-2025-04",
    category: "standard",
    description: "Standard due diligence package."
  },
  {
    id: "C-1003",
    name: "Pioneer Logistics",
    status: "approved",
    created_at: "2025-12-10T11:05:00Z",
    reference_code: "PL-7741",
    category: "priority"
  },
  {
    id: "C-1004",
    name: "Summit Capital",
    status: "rejected",
    created_at: "2025-12-14T08:42:00Z",
    notes: "Missing compliance documentation."
  },
  {
    id: "C-1005",
    name: "Blue Harbor LLC",
    status: "in_review",
    created_at: "2025-12-18T13:22:00Z",
    reference_code: "BH-9920",
    category: "manual_review",
    description: "Manual review requested due to mixed ownership."
  },
  {
    id: "C-1006",
    name: "Atlas Manufacturing",
    status: "new",
    created_at: "2025-12-20T17:10:00Z"
  },
  {
    id: "C-1007",
    name: "Lumen Labs",
    status: "approved",
    created_at: "2025-12-22T10:58:00Z",
    reference_code: "LL-4402",
    category: "standard"
  },
  {
    id: "C-1008",
    name: "Crescent Retail",
    status: "in_review",
    created_at: "2025-12-29T12:45:00Z",
    notes: "Pending tax documentation."
  }
];

for (const item of seedCases) {
  dataStore.set(item.id, { ...item });
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const randomDelay = async () => {
  const ms = 300 + Math.floor(Math.random() * 500);
  await delay(ms);
};

const maybeFail = (chance: number) => {
  if (Math.random() < chance) {
    const error: ApiError = {
      status: 500,
      message: "Something went wrong. Please try again."
    };
    throw error;
  }
};

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export const getCases = async (): Promise<CaseListItem[]> => {
  await randomDelay();
  maybeFail(0.1);

  return clone(
    Array.from(dataStore.values()).map((item) => ({
      id: item.id,
      name: item.name,
      status: item.status,
      created_at: item.created_at
    }))
  );
};

export const getCase = async (id: string): Promise<CaseDetail> => {
  await randomDelay();
  maybeFail(0.1);

  const item = dataStore.get(id);
  if (!item) {
    const error: ApiError = {
      status: 404,
      message: "Case not found."
    };
    throw error;
  }

  return clone(item);
};

export const updateCaseStatus = async (
  id: string,
  payload: UpdateStatusPayload
): Promise<CaseDetail> => {
  await randomDelay();
  maybeFail(0.15);

  const item = dataStore.get(id);
  if (!item) {
    const error: ApiError = { status: 404, message: "Case not found." };
    throw error;
  }

  const fieldErrors: Record<string, string> = {};

  if (payload.status === item.status) {
    fieldErrors.status = "New status must be different from current status.";
  }

  if (payload.status === "rejected") {
    const reason = payload.reason?.trim() ?? "";
    if (!reason) {
      fieldErrors.reason = "Reason is required for rejected cases.";
    } else if (reason.length < 10) {
      fieldErrors.reason = "Reason must be at least 10 characters.";
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    const error: ApiError = {
      status: 400,
      message: "Validation failed.",
      fieldErrors
    };
    throw error;
  }

  const updated: CaseDetail = {
    ...item,
    status: payload.status
  };

  dataStore.set(id, updated);
  return clone(updated);
};

export const updateCaseDetails = async (
  id: string,
  payload: UpdateDetailsPayload
): Promise<CaseDetail> => {
  await randomDelay();
  maybeFail(0.15);

  const item = dataStore.get(id);
  if (!item) {
    const error: ApiError = { status: 404, message: "Case not found." };
    throw error;
  }

  const fieldErrors: Record<string, string> = {};
  const reference = payload.reference_code.trim();

  if (!reference) {
    fieldErrors.reference_code = "Reference code is required.";
  } else if (reference.length < 5) {
    fieldErrors.reference_code = "Reference code must be at least 5 characters.";
  }

  if (payload.category === "manual_review") {
    const description = payload.description?.trim() ?? "";
    if (!description) {
      fieldErrors.description = "Description is required for manual review.";
    } else if (description.length < 15) {
      fieldErrors.description = "Description must be at least 15 characters.";
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    const error: ApiError = {
      status: 400,
      message: "Validation failed.",
      fieldErrors
    };
    throw error;
  }

  const updated: CaseDetail = {
    ...item,
    reference_code: reference,
    category: payload.category,
    description: payload.description?.trim() || undefined
  };

  dataStore.set(id, updated);
  return clone(updated);
};
