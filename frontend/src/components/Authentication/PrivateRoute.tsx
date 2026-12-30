import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const PrivateRoute = () => {
  const user = useAuth().user;
  if (!user || user === "") return <Navigate to="/login" />;
  return <Outlet />;
};

export default PrivateRoute;