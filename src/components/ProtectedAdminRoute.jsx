
import { Navigate } from "react-router-dom";

function ProtectedAdminRoute({ children }) {
  const isAuthenticated =
    sessionStorage.getItem("echoAdminAuthenticated") === "true";

  return isAuthenticated
    ? children
    : <Navigate to="/admin-login" replace />;
}

export default ProtectedAdminRoute;
