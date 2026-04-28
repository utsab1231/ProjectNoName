import { useAuthStore } from "@/store/authStore";
import { useKidStore } from "@/store/kidStore";
import { useGetApiChildrenIdProgress } from "@choremon/api";
import { List, ShoppingCart, Sparkles, Trophy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, Outlet, useLocation } from "react-router-dom";

type ThemePreference = "light" | "dark" | "system";

const CHILD_THEME_KEY = "child-theme-preference";

export default function KidLayout() {
  const { user } = useAuthStore();
  const location = useLocation();
  const {} = useKidStore();
  useGetApiChildrenIdProgress(
    (user as any)?.profileId || (user as any)?.userId || 0,
  );
  const [isSystemDark, setIsSystemDark] = useState(false);
  const [childThemePreference, setChildThemePreference] =
    useState<ThemePreference>("system");

  const isDark = useMemo(() => {
    if (childThemePreference === "dark") {
      return true;
    }
    if (childThemePreference === "light") {
      return false;
    }
    return isSystemDark;
  }, [childThemePreference, isSystemDark]);

  useEffect(() => {
    // child progress fetched by React Query
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const savedTheme = localStorage.getItem(
      CHILD_THEME_KEY,
    ) as ThemePreference | null;

    if (
      savedTheme === "light" ||
      savedTheme === "dark" ||
      savedTheme === "system"
    ) {
      setChildThemePreference(savedTheme);
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const syncSystemTheme = () => {
      setIsSystemDark(media.matches);
    };

    const syncChildTheme = () => {
      const nextTheme = localStorage.getItem(
        CHILD_THEME_KEY,
      ) as ThemePreference | null;
      if (
        nextTheme === "light" ||
        nextTheme === "dark" ||
        nextTheme === "system"
      ) {
        setChildThemePreference(nextTheme);
      }
    };

    syncSystemTheme();
    media.addEventListener("change", syncSystemTheme);
    window.addEventListener("storage", syncChildTheme);
    window.addEventListener("child-theme-change", syncChildTheme);

    return () => {
      media.removeEventListener("change", syncSystemTheme);
      window.removeEventListener("storage", syncChildTheme);
      window.removeEventListener("child-theme-change", syncChildTheme);
    };
  }, []);

  if (user?.role !== "Child") return <Navigate to="/login" />;

  const navItems = [
    { name: "Home", path: "/kid", icon: Sparkles },
    { name: "Chores", path: "/kid/chores", icon: List },
    { name: "Shop", path: "/kid/rewards", icon: ShoppingCart },
    { name: "Badges", path: "/kid/badges", icon: Trophy },
  ];

  return (
    <div
      className={`min-h-screen flex flex-col font-outfit ${
        isDark ? "bg-slate-950 text-slate-100" : "bg-[#F5F5F5] text-[#1F2937]"
      }`}
    >
      {/* Main Content */}
      <main
        className={`flex-1 w-full max-w-md mx-auto sm:max-w-xl pb-24 shadow-sm relative ${
          isDark ? "bg-slate-950" : "bg-[#F5F5F5]"
        }`}
      >
        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        className={`fixed bottom-0 w-full z-50 border-t safe-area-pb ${
          isDark ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200"
        }`}
      >
        <div className="max-w-xl mx-auto flex justify-between items-center px-6 h-20">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex flex-col items-center justify-center w-16 h-16 rounded-2xl transition-all ${
                  isActive
                    ? isDark
                      ? "text-sky-300"
                      : "text-[#2563EB]"
                    : isDark
                      ? "text-slate-500 hover:text-slate-300"
                      : "text-slate-400 hover:text-slate-600"
                }`}
              >
                <div
                  className={`p-2 rounded-xl transition-all ${
                    isActive ? (isDark ? "bg-slate-800" : "bg-blue-50") : ""
                  }`}
                >
                  <Icon
                    size={26}
                    className={isActive ? "stroke-[2.5]" : "stroke-2"}
                  />
                </div>
                <span
                  className={`text-[11px] mt-1 ${isActive ? "font-bold" : "font-medium"}`}
                >
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
