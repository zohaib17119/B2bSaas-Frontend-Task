import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import CasesList from "./pages/CasesList";
import CaseDetail from "./pages/CaseDetail";

const NotFound = () => {
  return (
    <div className="card">
      <h2>Page not found</h2>
      <p>The page you requested does not exist.</p>
    </div>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <div className="app">
        <header className="app-header">
          <div>
            <h1>Case Workflow</h1>
            <p className="subtitle">Internal review queue</p>
          </div>
        </header>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Navigate to="/cases" replace />} />
            <Route path="/cases" element={<CasesList />} />
            <Route path="/cases/:caseId" element={<CaseDetail />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
};

export default App;
