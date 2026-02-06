import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getCases } from "../api/mockApi";
import type { CaseListItem } from "../types";

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString();
};

const getErrorMessage = (err: unknown) => {
  if (err && typeof err === "object" && "message" in err) {
    return String((err as { message?: string }).message);
  }
  return "Unable to load cases.";
};

const CasesList = () => {
  const [cases, setCases] = useState<CaseListItem[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCases = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getCases();
      setCases(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCases();
  }, []);

  const filteredCases = useMemo(() => {
    const term = filter.trim().toLowerCase();
    if (!term) return cases;
    return cases.filter((item) => {
      return (
        item.id.toLowerCase().includes(term) ||
        item.name.toLowerCase().includes(term)
      );
    });
  }, [cases, filter]);

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2>Cases</h2>
          <p className="muted">Review the latest case queue.</p>
        </div>
        <div className="filter">
          <label htmlFor="case-filter">Filter</label>
          <input
            id="case-filter"
            type="text"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Search by id or name"
          />
        </div>
      </div>

      {loading && <p>Loading cases...</p>}

      {!loading && error && (
        <div className="alert alert-error">
          <p>{error}</p>
          <button type="button" onClick={loadCases} className="button">
            Retry
          </button>
        </div>
      )}

      {!loading && !error && filteredCases.length === 0 && (
        <p>No cases found.</p>
      )}

      {!loading && !error && filteredCases.length > 0 && (
        <div className="table">
          <div className="table-row table-header">
            <span>Case ID</span>
            <span>Entity Name</span>
            <span>Status</span>
            <span>Created</span>
          </div>
          {filteredCases.map((item) => (
            <div className="table-row" key={item.id}>
              <span>
                <Link to={`/cases/${item.id}`} className="link">
                  {item.id}
                </Link>
              </span>
              <span>{item.name}</span>
              <span className={`status status-${item.status}`}>{item.status}</span>
              <span>{formatDate(item.created_at)}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default CasesList;
