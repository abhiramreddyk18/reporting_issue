import { ISSUE_CATEGORIES, ISSUE_STATUSES } from "../../utils/constants.js";

const IssueFilter = ({ filters, onChange }) => (
  <div className="filter-row card">
    <label className="field">
      <span>Category</span>
      <select
        className="input"
        value={filters.category}
        onChange={(event) => onChange({ ...filters, category: event.target.value })}
      >
        <option value="">All categories</option>
        {ISSUE_CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
    </label>

    <label className="field">
      <span>Status</span>
      <select
        className="input"
        value={filters.status}
        onChange={(event) => onChange({ ...filters, status: event.target.value })}
      >
        <option value="">All statuses</option>
        {ISSUE_STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
    </label>
  </div>
);

export default IssueFilter;
