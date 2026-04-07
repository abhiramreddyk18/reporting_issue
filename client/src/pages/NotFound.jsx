import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar.jsx";

const NotFound = () => (
  <div className="app-shell">
    <Navbar />
    <main className="page-wrap auth-wrap">
      <div className="card auth-card form-stack">
        <h1>Page not found</h1>
        <p className="muted">The page you are looking for does not exist.</p>
        <Link to="/" className="text-link">
          Go back home
        </Link>
      </div>
    </main>
  </div>
);

export default NotFound;
