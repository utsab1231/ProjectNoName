import { Navigate, Route, Routes } from "react-router-dom";

// Layouts
import KidLayout from "@/layouts/KidLayout";
import ParentLayout from "@/layouts/ParentLayout";

// Pages
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import KidBadges from "@/pages/kid/KidBadges";
import KidChores from "@/pages/kid/KidChores";
import KidDashboard from "@/pages/kid/KidDashboard";
import KidRewards from "@/pages/kid/KidRewards";
import ParentChores from "@/pages/parent/ParentChores";
import ParentDashboard from "@/pages/parent/ParentDashboard";
import PrivateRoute from "@/routes/PrivateRoute";
import PublicRoute from "@/routes/PublicRoute";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* All other routes require auth */}
      <Route element={<PrivateRoute />}>
        <Route path="/parent" element={<ParentLayout />}>
          <Route index element={<ParentDashboard />} />
          <Route path="chores" element={<ParentChores />} />
        </Route>

        <Route path="/kid" element={<KidLayout />}>
          <Route index element={<KidDashboard />} />
          <Route path="chores" element={<KidChores />} />
          <Route path="rewards" element={<KidRewards />} />
          <Route path="badges" element={<KidBadges />} />
        </Route>

        {/* default / fallback inside protected area */}
        <Route path="/" element={<Navigate to="/parent" replace />} />
        <Route path="*" element={<Navigate to="/parent" replace />} />
      </Route>
    </Routes>
  );
}
