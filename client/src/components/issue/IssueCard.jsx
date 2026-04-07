import { Link } from "react-router-dom";

import StatusBadge from "../admin/StatusBadge.jsx";
import { formatDate } from "../../utils/helpers.js";

const IssueCard = ({ issue }) => (
  <article className="card issue-card">
    <div className="issue-card-header">
      <div>
        <p className="eyebrow">{issue.category}</p>
        <h3>{issue.title}</h3>
      </div>
      <StatusBadge status={issue.status} />
    </div>

    <p className="muted">{issue.description}</p>

    <div className="issue-metrics">
      <span>Votes: {issue.voteCount}</span>
      <span>Reports: {issue.reportCount}</span>
      <span>Priority: {issue.priorityScore}</span>
    </div>

    <div className="issue-card-footer">
      <small>Updated {formatDate(issue.updatedAt)}</small>
      <Link to={`/issues/${issue.id}`} className="text-link">
        View details
      </Link>
    </div>
  </article>
);

export default IssueCard;
