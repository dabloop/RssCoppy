import { Navigate, Outlet } from "react-router-dom";
import useAuth from "./useAuth";

export default function PublicOnly() {
  const { auth } = useAuth();
  return auth?.accessToken ? <Navigate to="/" replace /> : <Outlet />;
}