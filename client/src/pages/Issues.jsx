import { useState } from "react";

import Loader from "../components/common/Loader.jsx";
import IssueFilter from "../components/issue/IssueFilter.jsx";
import IssueList from "../components/issue/IssueList.jsx";
import Footer from "../components/layout/Footer.jsx";
import Navbar from "../components/layout/Navbar.jsx";
import useIssues from "../hooks/useIssues.js";

const Issues = () => {
  const [filters, setFilters] = useState({
    category: "",
    status: ""
  });
  const { issues, isLoading, error } = useIssues(filters);

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-wrap">
        <div className="container content-stack">
          <div>
            <p className="eyebrow">Shared issue feed</p>
            <h1>Track what your community has reported</h1>
          </div>

          <IssueFilter filters={filters} onChange={setFilters} />

          {isLoading ? <Loader message="Loading issues..." /> : null}
          {error ? <div className="error-banner">{error}</div> : null}
          {!isLoading && !error ? <IssueList issues={issues} /> : null}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Issues;
