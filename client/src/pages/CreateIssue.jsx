import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Modal from "../components/common/Modal.jsx";
import IssueForm from "../components/issue/IssueForm.jsx";
import Footer from "../components/layout/Footer.jsx";
import Navbar from "../components/layout/Navbar.jsx";
import { createIssue, fetchNearbyIssue } from "../services/issueService.js";
import { getErrorMessage } from "../utils/helpers.js";

const CreateIssue = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [nearbyIssue, setNearbyIssue] = useState(null);

  const handleSubmit = async (form) => {
    setIsSubmitting(true);
    setError("");
    setNearbyIssue(null);

    try {
      const nearby = await fetchNearbyIssue({
        lat: form.lat,
        lng: form.lng
      });

      if (nearby.issue) {
        setNearbyIssue(nearby.issue);
        return;
      }

      const data = await createIssue(form);
      navigate(`/issues/${data.issue.id}`);
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Failed to create issue"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-wrap">
        <div className="container content-stack">
          <div>
            <p className="eyebrow">New issue</p>
            <h1>Report something your local area needs fixed</h1>
          </div>

          {error ? <div className="error-banner">{error}</div> : null}
          <IssueForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
        </div>
      </main>
      <Footer />

      {nearbyIssue ? (
        <Modal title="Nearby issue already exists" onClose={() => setNearbyIssue(null)}>
          <p className="muted">
            A similar issue has already been reported nearby. You can support it instead of creating a duplicate.
          </p>
          <p>
            <strong>{nearbyIssue.title}</strong>
          </p>
          <p>{nearbyIssue.description}</p>
          <Link to={`/issues/${nearbyIssue.id}`} className="text-link">
            Open existing issue
          </Link>
        </Modal>
      ) : null}
    </div>
  );
};

export default CreateIssue;
