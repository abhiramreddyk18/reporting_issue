import { ISSUE_STATUSES } from "../../utils/constants.js";

import StatusBadge from "./StatusBadge.jsx";

const AdminIssueTable = ({ issues, onStatusChange }) => {
  if (!issues.length) {
    return <div className="empty-state">No issues available for admin review.</div>;
  }

  return (
    <div className="card table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Status</th>
            <th>Votes</th>
            <th>Reports</th>
            <th>Priority</th>
            <th>Update</th>
          </tr>
        </thead>
        <tbody>
          {issues.map((issue) => (
            <tr key={issue.id}>
              <td>{issue.title}</td>
              <td>{issue.category}</td>
              <td>
                <StatusBadge status={issue.status} />
              </td>
              <td>{issue.voteCount}</td>
              <td>{issue.reportCount}</td>
              <td>{issue.priorityScore}</td>
              <td>
                <select className="input" value={issue.status} onChange={(event) => onStatusChange(issue.id, event.target.value)}>
                  {ISSUE_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminIssueTable;
