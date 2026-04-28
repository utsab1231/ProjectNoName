import AppAvatar from "@/components/AppAvatar";
import { useAuthStore } from "@/store/authStore";
import { postApiAuthLogout, tokenManager } from "@choremon/api";
import {
  CheckSquare,
  ChevronDown,
  Gift,
  Home,
  ListTodo,
  LogOut,
  Moon,
  Sun,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Link,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

type ThemePreference = "light" | "dark" | "system";

const PARENT_THEME_KEY = "parent-theme-preference";
const CHILD_THEME_KEY = "child-theme-preference";

export default function ParentLayout() {
  const user = useAuthStore((s) => s.user);
  const logoutStore = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const location = useLocation();
  const [isSystemDark, setIsSystemDark] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [parentThemePreference, setParentThemePreference] =
    useState<ThemePreference>("system");
  const [childThemePreference, setChildThemePreference] =
    useState<ThemePreference>("system");
  const menuRef = useRef<HTMLDivElement>(null);

  const isDark = useMemo(() => {
    if (parentThemePreference === "dark") {
      return true;
    }
    if (parentThemePreference === "light") {
      return false;
    }
    return isSystemDark;
  }, [isSystemDark, parentThemePreference]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const savedParentTheme = localStorage.getItem(
      PARENT_THEME_KEY,
    ) as ThemePreference | null;
    const savedChildTheme = localStorage.getItem(
      CHILD_THEME_KEY,
    ) as ThemePreference | null;

    if (
      savedParentTheme === "light" ||
      savedParentTheme === "dark" ||
      savedParentTheme === "system"
    ) {
      setParentThemePreference(savedParentTheme);
    }

    if (
      savedChildTheme === "light" ||
      savedChildTheme === "dark" ||
      savedChildTheme === "system"
    ) {
      setChildThemePreference(savedChildTheme);
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const syncTheme = () => {
      setIsSystemDark(media.matches);
    };

    syncTheme();
    media.addEventListener("change", syncTheme);

    return () => {
      media.removeEventListener("change", syncTheme);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isMenuOpen]);

  const applyParentTheme = (theme: ThemePreference) => {
    setParentThemePreference(theme);
    localStorage.setItem(PARENT_THEME_KEY, theme);
    setIsMenuOpen(false);
  };

  const applyChildTheme = (theme: ThemePreference) => {
    setChildThemePreference(theme);
    localStorage.setItem(CHILD_THEME_KEY, theme);
    window.dispatchEvent(
      new CustomEvent("child-theme-change", { detail: theme }),
    );
    setIsMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      await postApiAuthLogout();
    } catch {
      // best effort; local logout still proceeds
    } finally {
      tokenManager.clear();
      logoutStore();
      setIsMenuOpen(false);
      navigate("/login", { replace: true });
    }
  };

  if (user?.role !== "Parent") return <Navigate to="/login" />;

  const navItems = [
    { name: "Dashboard", path: "/parent", icon: Home },
    { name: "Chores", path: "/parent/chores", icon: ListTodo },
    { name: "Approvals", path: "/parent/approvals", icon: CheckSquare },
    { name: "Rewards", path: "/parent/rewards", icon: Gift },
    { name: "Children", path: "/parent/children", icon: Users },
  ];

  return (
    <div
      className={`parent-page-container flex ${
        isDark ? "bg-slate-950" : "bg-[#ECEFF3]"
      }`}
    >
      {/* Sidebar */}
      <div
        className={`w-64 border-r hidden md:flex flex-col h-screen fixed ${
          isDark
            ? "bg-slate-900 border-slate-700"
            : "bg-[#E7ECF2] border-slate-300"
        }`}
      >
        <div
          className={`px-4 py-4 border-b ${
            isDark ? "border-slate-700" : "border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="relative shrink-0" ref={menuRef}>
              <button
                type="button"
                onClick={() => setIsMenuOpen((open) => !open)}
                className={`group relative w-11 h-11 rounded-xl shadow-sm border overflow-hidden transition-colors ${
                  isDark
                    ? "border-slate-600 bg-slate-800"
                    : "border-slate-300 bg-slate-100"
                }`}
                aria-haspopup="menu"
                aria-expanded={isMenuOpen}
                aria-label="Open theme menu"
              >
                <AppAvatar
                  role="parent"
                  seed={`${user.userId ?? user.displayName}-parent`}
                  size={44}
                  className="w-11 h-11"
                  alt="Parent avatar"
                />
                <span
                  className={`absolute -bottom-0.5 -right-0.5 rounded-full p-0.5 ${
                    isDark ? "bg-slate-700" : "bg-white"
                  }`}
                >
                  <ChevronDown
                    size={12}
                    className={isDark ? "text-slate-200" : "text-slate-600"}
                  />
                </span>
              </button>

              {isMenuOpen ? (
                <div
                  className={`absolute left-0 top-14 z-30 w-48 rounded-xl border p-2 shadow-xl ${
                    isDark
                      ? "bg-slate-900 border-slate-700"
                      : "bg-white border-slate-200"
                  }`}
                  role="menu"
                >
                  <p
                    className={`px-2 pb-1 text-[10px] font-bold uppercase tracking-wider ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    Parent Theme
                  </p>
                  <div className="mb-2 space-y-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => applyParentTheme("light")}
                      className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium ${
                        parentThemePreference === "light"
                          ? isDark
                            ? "bg-slate-800 text-sky-300"
                            : "bg-blue-50 text-blue-700"
                          : isDark
                            ? "text-slate-200 hover:bg-slate-800"
                            : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <Sun size={14} /> Light
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => applyParentTheme("dark")}
                      className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium ${
                        parentThemePreference === "dark"
                          ? isDark
                            ? "bg-slate-800 text-sky-300"
                            : "bg-blue-50 text-blue-700"
                          : isDark
                            ? "text-slate-200 hover:bg-slate-800"
                            : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <Moon size={14} /> Dark
                    </button>
                  </div>

                  <p
                    className={`px-2 pb-1 text-[10px] font-bold uppercase tracking-wider ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    Child Theme
                  </p>
                  <div className="space-y-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => applyChildTheme("light")}
                      className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium ${
                        childThemePreference === "light"
                          ? isDark
                            ? "bg-slate-800 text-sky-300"
                            : "bg-blue-50 text-blue-700"
                          : isDark
                            ? "text-slate-200 hover:bg-slate-800"
                            : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <Sun size={14} /> Light
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => applyChildTheme("dark")}
                      className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium ${
                        childThemePreference === "dark"
                          ? isDark
                            ? "bg-slate-800 text-sky-300"
                            : "bg-blue-50 text-blue-700"
                          : isDark
                            ? "text-slate-200 hover:bg-slate-800"
                            : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <Moon size={14} /> Dark
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => applyChildTheme("system")}
                      className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium ${
                        childThemePreference === "system"
                          ? isDark
                            ? "bg-slate-800 text-sky-300"
                            : "bg-blue-50 text-blue-700"
                          : isDark
                            ? "text-slate-200 hover:bg-slate-800"
                            : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <Users size={14} /> System
                    </button>

                    {/* Divider + Logout */}
                    <div
                      className={`border-t mt-3 pt-3 ${isDark ? "border-slate-700" : "border-slate-200"}`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          void handleLogout();
                        }}
                        className={`w-full flex items-center gap-2 rounded-md px-2 py-2 text-sm font-medium justify-center transition-colors ${
                          isDark
                            ? "bg-transparent text-rose-400 hover:bg-slate-800 hover:text-rose-300"
                            : "bg-transparent text-rose-600 hover:bg-red-50 hover:text-rose-700"
                        }`}
                      >
                        <LogOut size={14} /> Logout
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex flex-col gap-2 flex-1">
              <span
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-md text-center leading-tight border ${
                  isDark
                    ? "bg-slate-800 text-sky-300 border-slate-600"
                    : "bg-[#DBE8F8] text-[#1D4ED8] border-[#BFD3ED]"
                }`}
              >
                Parent Mode
              </span>
              <Link
                to="/parent/children"
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-md transition-colors text-center leading-tight ${
                  isDark
                    ? "bg-sky-600 text-white hover:bg-sky-500"
                    : "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                }`}
              >
                Manage Household
              </Link>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${
                  isActive
                    ? isDark
                      ? "bg-slate-800 text-sky-300"
                      : "bg-[#DDE8F7] text-[#1D4ED8]"
                    : isDark
                      ? "text-slate-300 hover:bg-slate-800 hover:text-sky-200"
                      : "text-slate-700 hover:bg-[#E1E8F1] hover:text-[#1F2937]"
                }`}
              >
                <Icon
                  size={20}
                  className={
                    isActive
                      ? isDark
                        ? "text-sky-300"
                        : "text-[#1D4ED8]"
                      : isDark
                        ? "text-slate-500"
                        : "text-slate-500"
                  }
                />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main Content Area */}
      <div
        className={`flex-1 md:ml-64 min-h-screen ${
          isDark ? "bg-slate-950 text-slate-100" : "bg-[#ECEFF3] text-slate-900"
        }`}
      >
        <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
