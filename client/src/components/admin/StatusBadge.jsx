import { formatStatusLabel } from "../../utils/helpers.js";

const StatusBadge = ({ status }) => <span className={`status-badge status-${status}`}>{formatStatusLabel(status)}</span>;

export default StatusBadge;
