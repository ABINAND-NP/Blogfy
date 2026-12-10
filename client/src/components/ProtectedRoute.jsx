
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "./Loader";

const ProtectedRoute = ({ allowedRole }) => {
  const { user, loading } = useAuth();

  // Wait until authentication check is complete
  if (loading) {
    return <Loader message="Checking authentication..." fullScreen />;
  }

  // User is not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // User does not have permission
  if (allowedRole && user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin" : "/customer"}
        replace
      />
    );
  }

  // Allow access to the requested route
  return <Outlet />;
};

export default ProtectedRoute;
