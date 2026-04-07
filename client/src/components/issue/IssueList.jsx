import IssueCard from "./IssueCard.jsx";

const IssueList = ({ issues }) => {
  if (!issues.length) {
    return <div className="empty-state">No issues found for the current filters.</div>;
  }

  return (
    <div className="issue-grid">
      {issues.map((issue) => (
        <IssueCard key={issue.id} issue={issue} />
      ))}
    </div>
  );
};

export default IssueList;
