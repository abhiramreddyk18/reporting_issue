import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import StatusBadge from "../components/admin/StatusBadge.jsx";
import Loader from "../components/common/Loader.jsx";
import CommentForm from "../components/issue/CommentForm.jsx";
import ReportForm from "../components/issue/ReportForm.jsx";
import VoteButton from "../components/issue/VoteButton.jsx";
import Footer from "../components/layout/Footer.jsx";
import Navbar from "../components/layout/Navbar.jsx";
import useAuth from "../hooks/useAuth.js";
import { addCommentToIssue, addReportToIssue, fetchIssueById, upvoteIssue } from "../services/issueService.js";
import { formatDate, getErrorMessage } from "../utils/helpers.js";

const IssueDetails = () => {
  const { issueId } = useParams();
  const { isAuthenticated } = useAuth();
  const [issue, setIssue] = useState(null);
  const [reports, setReports] = useState([]);
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isVoteSubmitting, setIsVoteSubmitting] = useState(false);
  const [isReportSubmitting, setIsReportSubmitting] = useState(false);
  const [isCommentSubmitting, setIsCommentSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadIssue = async () => {
      setIsLoading(true);
      setError("");

      try {
        const data = await fetchIssueById(issueId);
        setIssue(data.issue);
        setReports(data.reports || []);
        setComments(data.comments || []);
      } catch (loadError) {
        setError(getErrorMessage(loadError, "Failed to load issue"));
      } finally {
        setIsLoading(false);
      }
    };

    loadIssue();
  }, [issueId]);

  const handleVote = async () => {
    setIsVoteSubmitting(true);
    setError("");

    try {
      const data = await upvoteIssue(issueId);
      setIssue(data.issue);
    } catch (voteError) {
      setError(getErrorMessage(voteError, "Failed to save vote"));
    } finally {
      setIsVoteSubmitting(false);
    }
  };

  const handleAddReport = async (payload) => {
    setIsReportSubmitting(true);
    setError("");

    try {
      const data = await addReportToIssue(issueId, payload);
      setIssue(data.issue);
      setReports((current) => [data.report, ...current]);
    } catch (reportError) {
      setError(getErrorMessage(reportError, "Failed to add report"));
      throw reportError;
    } finally {
      setIsReportSubmitting(false);
    }
  };

  const handleAddComment = async (payload) => {
    setIsCommentSubmitting(true);
    setError("");

    try {
      const data = await addCommentToIssue(issueId, payload);
      setComments((current) => [data.comment, ...current]);
    } catch (commentError) {
      setError(getErrorMessage(commentError, "Failed to add comment"));
      throw commentError;
    } finally {
      setIsCommentSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-wrap">
        <div className="container content-stack">
          {isLoading ? <Loader message="Loading issue details..." /> : null}
          {error ? <div className="error-banner">{error}</div> : null}

          {!isLoading && issue ? (
            <>
              <section className="card details-card">
                <div className="issue-card-header">
                  <div>
                    <p className="eyebrow">{issue.category}</p>
                    <h1>{issue.title}</h1>
                  </div>
                  <StatusBadge status={issue.status} />
                </div>

                <p>{issue.description}</p>

                <div className="details-grid">
                  <div className="detail-chip">Votes: {issue.voteCount}</div>
                  <div className="detail-chip">Reports: {issue.reportCount}</div>
                  <div className="detail-chip">Priority: {issue.priorityScore}</div>
                  <div className="detail-chip">Address: {issue.address || "Not provided"}</div>
                  <div className="detail-chip">
                    Coordinates: {issue.coordinates?.lat}, {issue.coordinates?.lng}
                  </div>
                  <div className="detail-chip">Updated: {formatDate(issue.updatedAt)}</div>
                </div>

                {isAuthenticated ? <VoteButton onClick={handleVote} isSubmitting={isVoteSubmitting} /> : null}
              </section>

              {isAuthenticated ? <ReportForm onSubmit={handleAddReport} isSubmitting={isReportSubmitting} /> : null}
              {isAuthenticated ? <CommentForm onSubmit={handleAddComment} isSubmitting={isCommentSubmitting} /> : null}

              <section className="card form-stack">
                <h2>Reports</h2>
                {!reports.length ? <p className="muted">No supporting reports yet.</p> : null}
                {reports.map((report) => (
                  <article key={report.id} className="report-item">
                    <div className="report-head">
                      <strong>{report.user?.name || "Community member"}</strong>
                      <small>{formatDate(report.createdAt)}</small>
                    </div>
                    <p>{report.description}</p>
                    {report.imageUrl ? (
                      <div className="report-image-wrap">
                        <img src={report.imageUrl} alt="Issue report" className="report-image" />
                        <a href={report.imageUrl} target="_blank" rel="noreferrer" className="text-link">
                          Open attached image
                        </a>
                      </div>
                    ) : null}
                  </article>
                ))}
              </section>

              <section className="card form-stack">
                <h2>Community responses</h2>
                {!comments.length ? <p className="muted">No comments yet. Start the discussion.</p> : null}
                {comments.map((comment) => (
                  <article key={comment.id} className="report-item">
                    <div className="report-head">
                      <strong>{comment.user?.name || "Community member"}</strong>
                      <small>{formatDate(comment.createdAt)}</small>
                    </div>
                    <p>{comment.body}</p>
                  </article>
                ))}
              </section>
            </>
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default IssueDetails;
