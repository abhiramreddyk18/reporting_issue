import { Link } from "react-router-dom";

import Button from "../components/common/Button.jsx";
import Footer from "../components/layout/Footer.jsx";
import Navbar from "../components/layout/Navbar.jsx";
import Sidebar from "../components/layout/Sidebar.jsx";
import useAuth from "../hooks/useAuth.js";

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-wrap">
        <div className="container dashboard-grid">
          <Sidebar isAdmin={user?.role === "admin"} />

          <section className="content-stack">
            <div className="card highlight-card">
              <p className="eyebrow">Dashboard</p>
              <h1>Hello, {user?.name}</h1>
              <p className="muted">
                Report new issues, review ongoing cases, and help highlight the most urgent local problems.
              </p>
              <div className="inline-actions">
                <Link to="/issues/new">
                  <Button>Create issue</Button>
                </Link>
                <Link to="/profile" className="text-link">
                  Open my profile
                </Link>
                <Link to="/issues" className="text-link">
                  View issue feed
                </Link>
              </div>
            </div>

            <div className="stats-grid">
              <div className="card stat-card">
                <span className="stat-label">Role</span>
                <strong>{user?.role}</strong>
              </div>
              <div className="card stat-card">
                <span className="stat-label">Quick action</span>
                <strong>Submit a new civic issue</strong>
              </div>
              <div className="card stat-card">
                <span className="stat-label">Collaboration</span>
                <strong>Upvote or add reports to existing issues</strong>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;
