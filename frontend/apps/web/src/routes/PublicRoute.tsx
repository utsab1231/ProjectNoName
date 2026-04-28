import { useAuthStore } from "@/store/authStore";
import { Navigate, Outlet } from "react-router-dom";

export default function PublicRoute() {
  const user = useAuthStore((s) => s.user);
  const isBootstrapped = useAuthStore((s) => s.isBootstrapped);

  if (!isBootstrapped) return <div>Loading...</div>;
  if (user) {
    const dest = (user as any).role === "Parent" ? "/parent" : "/kid";
    return <Navigate to={dest} replace />;
  }
  return <Outlet />;
}
