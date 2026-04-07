import { Navigate, Outlet } from "react-router-dom";

import Loader from "../components/common/Loader.jsx";
import useAuth from "../hooks/useAuth.js";

const AdminRoute = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <Loader message="Checking permissions..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default AdminRoute;
