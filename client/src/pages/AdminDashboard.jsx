import { useEffect, useState } from "react";

import AdminIssueTable from "../components/admin/AdminIssueTable.jsx";
import Loader from "../components/common/Loader.jsx";
import Footer from "../components/layout/Footer.jsx";
import Navbar from "../components/layout/Navbar.jsx";
import { fetchAdminIssues, updateIssueStatus } from "../services/adminService.js";
import { getErrorMessage } from "../utils/helpers.js";

const AdminDashboard = () => {
  const [issues, setIssues] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAdminIssues = async () => {
      setIsLoading(true);
      setError("");

      try {
        const data = await fetchAdminIssues();
        setIssues(data.issues || []);
      } catch (loadError) {
        setError(getErrorMessage(loadError, "Failed to load admin issues"));
      } finally {
        setIsLoading(false);
      }
    };

    loadAdminIssues();
  }, []);

  const handleStatusChange = async (issueId, status) => {
    const previousIssues = issues;
    setIssues((current) => current.map((issue) => (issue.id === issueId ? { ...issue, status } : issue)));

    try {
      const data = await updateIssueStatus(issueId, { status });
      setIssues((current) => current.map((issue) => (issue.id === issueId ? data.issue : issue)));
    } catch (updateError) {
      setIssues(previousIssues);
      setError(getErrorMessage(updateError, "Failed to update issue status"));
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-wrap">
        <div className="container content-stack">
          <div>
            <p className="eyebrow">Admin dashboard</p>
            <h1>Review, prioritize, and update reported issues</h1>
          </div>
          {error ? <div className="error-banner">{error}</div> : null}
          {isLoading ? <Loader message="Loading admin queue..." /> : <AdminIssueTable issues={issues} onStatusChange={handleStatusChange} />}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard;
