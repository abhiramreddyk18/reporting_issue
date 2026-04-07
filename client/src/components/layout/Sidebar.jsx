import { NavLink } from "react-router-dom";

const Sidebar = ({ isAdmin = false }) => (
  <aside className="sidebar">
    <NavLink to="/dashboard">Overview</NavLink>
    <NavLink to="/profile">My Profile</NavLink>
    <NavLink to="/issues">Issues</NavLink>
    <NavLink to="/issues/new">Create Issue</NavLink>
    {isAdmin ? <NavLink to="/admin">Admin Queue</NavLink> : null}
  </aside>
);

export default Sidebar;
