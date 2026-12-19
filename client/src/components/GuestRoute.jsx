
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function GuestRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <p>Loading TaskFlow...</p>;
  }

  return isAuthenticated
    ? <Navigate to="/" replace />
    : <Outlet />;
}

export default GuestRoute;
