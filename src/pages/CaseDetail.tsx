import { FormEvent, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getCase,
  updateCaseDetails,
  updateCaseStatus
} from "../api/mockApi";
import type { ApiError } from "../api/mockApi";
import type { CaseDetail, CaseStatus, UpdateDetailsPayload } from "../types";

const statusOptions: CaseStatus[] = [
  "new",
  "in_review",
  "approved",
  "rejected"
];

const categoryOptions: UpdateDetailsPayload["category"][] = [
  "standard",
  "priority",
  "manual_review"
];

const formatDateTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString();
};

const parseApiError = (err: unknown): ApiError | null => {
  if (!err || typeof err !== "object") return null;
  if ("status" in err && "message" in err) {
    return err as ApiError;
  }
  return null;
};

const CaseDetailPage = () => {
  const { caseId } = useParams();
  const [detail, setDetail] = useState<CaseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [statusValue, setStatusValue] = useState<CaseStatus>("new");
  const [reason, setReason] = useState("");
  const [statusErrors, setStatusErrors] = useState<Record<string, string>>({});
  const [statusSubmitting, setStatusSubmitting] = useState(false);
  const [statusNotice, setStatusNotice] = useState<
    { type: "success" | "error"; text: string } | null
  >(null);

  const [referenceCode, setReferenceCode] = useState("");
  const [category, setCategory] =
    useState<UpdateDetailsPayload["category"]>("standard");
  const [description, setDescription] = useState("");
  const [detailsErrors, setDetailsErrors] = useState<Record<string, string>>({});
  const [detailsSubmitting, setDetailsSubmitting] = useState(false);
  const [detailsNotice, setDetailsNotice] = useState<
    { type: "success" | "error"; text: string } | null
  >(null);

  const loadDetail = async () => {
    if (!caseId) return;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getCase(caseId);
      setDetail(data);
    } catch (err) {
      const apiError = parseApiError(err);
      setLoadError(apiError?.message ?? "Unable to load case details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDetail();
  }, [caseId]);

  useEffect(() => {
    if (!detail) return;
    setStatusValue(detail.status);
    setReason("");

    setReferenceCode(detail.reference_code ?? "");
    setCategory(detail.category ?? "standard");
    setDescription(detail.description ?? "");
  }, [detail]);

  const handleStatusSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!detail || !caseId) return;

    const nextErrors: Record<string, string> = {};

    if (statusValue === detail.status) {
      nextErrors.status = "New status must be different from current status.";
    }

    if (statusValue === "rejected") {
      const trimmedReason = reason.trim();
      if (!trimmedReason) {
        nextErrors.reason = "Reason is required when rejecting a case.";
      } else if (trimmedReason.length < 10) {
        nextErrors.reason = "Reason must be at least 10 characters.";
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setStatusErrors(nextErrors);
      setStatusNotice(null);
      return;
    }

    setStatusSubmitting(true);
    setStatusErrors({});
    setStatusNotice(null);

    try {
      const updated = await updateCaseStatus(caseId, {
        status: statusValue,
        reason: reason.trim() || undefined
      });
      setDetail(updated);
      setStatusNotice({ type: "success", text: "Status updated." });
      setReason("");
    } catch (err) {
      const apiError = parseApiError(err);
      if (apiError?.status === 400 && apiError.fieldErrors) {
        setStatusErrors(apiError.fieldErrors);
      }
      setStatusNotice({
        type: "error",
        text: apiError?.message ?? "Unable to update status."
      });
    } finally {
      setStatusSubmitting(false);
    }
  };

  const handleDetailsSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!detail || !caseId) return;

    const nextErrors: Record<string, string> = {};
    const trimmedReference = referenceCode.trim();

    if (!trimmedReference) {
      nextErrors.reference_code = "Reference code is required.";
    } else if (trimmedReference.length < 5) {
      nextErrors.reference_code = "Reference code must be at least 5 characters.";
    }

    if (category === "manual_review") {
      const trimmedDescription = description.trim();
      if (!trimmedDescription) {
        nextErrors.description = "Description is required for manual review.";
      } else if (trimmedDescription.length < 15) {
        nextErrors.description = "Description must be at least 15 characters.";
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setDetailsErrors(nextErrors);
      setDetailsNotice(null);
      return;
    }

    setDetailsSubmitting(true);
    setDetailsErrors({});
    setDetailsNotice(null);

    try {
      const updated = await updateCaseDetails(caseId, {
        reference_code: trimmedReference,
        category,
        description: description.trim() || undefined
      });
      setDetail(updated);
      setDetailsNotice({ type: "success", text: "Details saved." });
    } catch (err) {
      const apiError = parseApiError(err);
      if (apiError?.status === 400 && apiError.fieldErrors) {
        setDetailsErrors(apiError.fieldErrors);
      }
      setDetailsNotice({
        type: "error",
        text: apiError?.message ?? "Unable to save details."
      });
    } finally {
      setDetailsSubmitting(false);
    }
  };

  if (loading) {
    return <p>Loading case details...</p>;
  }

  if (loadError) {
    return (
      <div className="card">
        <p className="error-text">{loadError}</p>
        <button type="button" className="button" onClick={loadDetail}>
          Retry
        </button>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="card">
        <p>Case not found.</p>
        <Link to="/cases" className="link">
          Back to cases
        </Link>
      </div>
    );
  }

  return (
    <div className="detail-grid">
      <section className="card">
        <div className="detail-header">
          <div>
            <p className="muted">Case Overview</p>
            <h2>{detail.id}</h2>
            <p>{detail.name}</p>
          </div>
          <div className={`status status-${detail.status}`}>
            {detail.status}
          </div>
        </div>
        <div className="detail-meta">
          <div>
            <span className="label">Created</span>
            <span>{formatDateTime(detail.created_at)}</span>
          </div>
          <div>
            <span className="label">Notes</span>
            <span>{detail.notes ?? "-"}</span>
          </div>
        </div>
        <Link to="/cases" className="link">
          &lt;- Back to case list
        </Link>
      </section>

      <section className="card">
        <h3>Update Status</h3>
        <form onSubmit={handleStatusSubmit} className="form">
          <div className="field">
            <label htmlFor="status">
              New status <span className="required">*</span>
            </label>
            <select
              id="status"
              value={statusValue}
              onChange={(event) => setStatusValue(event.target.value as CaseStatus)}
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            {statusErrors.status && (
              <span className="field-error">{statusErrors.status}</span>
            )}
          </div>

          <div className="field">
            <label htmlFor="reason">
              Reason {statusValue === "rejected" && <span className="required">*</span>}
            </label>
            <textarea
              id="reason"
              rows={4}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Provide a reason when rejecting"
            />
            {statusErrors.reason && (
              <span className="field-error">{statusErrors.reason}</span>
            )}
          </div>

          {statusNotice && (
            <p
              className={
                statusNotice.type === "success" ? "notice" : "notice error-text"
              }
            >
              {statusNotice.text}
            </p>
          )}

          <button type="submit" className="button" disabled={statusSubmitting}>
            {statusSubmitting ? "Updating..." : "Update Status"}
          </button>
        </form>
      </section>

      <section className="card">
        <h3>Update Case Details</h3>
        <form onSubmit={handleDetailsSubmit} className="form">
          <div className="field">
            <label htmlFor="reference">
              Reference code <span className="required">*</span>
            </label>
            <input
              id="reference"
              type="text"
              value={referenceCode}
              onChange={(event) => setReferenceCode(event.target.value)}
            />
            {detailsErrors.reference_code && (
              <span className="field-error">{detailsErrors.reference_code}</span>
            )}
          </div>

          <div className="field">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as UpdateDetailsPayload["category"])
              }
            >
              {categoryOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="description">
              Description {category === "manual_review" && <span className="required">*</span>}
            </label>
            <textarea
              id="description"
              rows={4}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Required for manual review"
            />
            {detailsErrors.description && (
              <span className="field-error">{detailsErrors.description}</span>
            )}
          </div>

          {detailsNotice && (
            <p
              className={
                detailsNotice.type === "success" ? "notice" : "notice error-text"
              }
            >
              {detailsNotice.text}
            </p>
          )}

          <button type="submit" className="button" disabled={detailsSubmitting}>
            {detailsSubmitting ? "Saving..." : "Save Details"}
          </button>
        </form>
      </section>
    </div>
  );
};

export default CaseDetailPage;
