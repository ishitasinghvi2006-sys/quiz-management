import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Zap, LayoutDashboard, Users, FileQuestion, FolderKanban, BarChart3, Trophy, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

// Nav items that are built already link somewhere real. Items still
// on the roadmap are shown but disabled, so the sidebar tells you
// exactly what's coming and when — instead of quietly linking nowhere.
const navItems = [
  { label: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard, ready: true },
  { label: "Students", to: "/admin/students", icon: Users, ready: true },
  { label: "Quizzes", to: "/admin/quizzes", icon: FileQuestion, ready: true },
  { label: "Categories", to: "/admin/categories", icon: FolderKanban, ready: true },
  { label: "Analytics", to: "/admin/analytics", icon: BarChart3, ready: true },
  { label: "Leaderboard", icon: Trophy, ready: false, day: "Day 12" },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen bg-paper">
      <aside className="flex w-64 shrink-0 flex-col border-r border-ink/10 bg-ink text-paper">
        <div className="flex items-center gap-2 border-b border-paper/10 px-6 py-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-paper/10 text-amber">
            <Zap size={18} strokeWidth={2.5} />
          </span>
          <span className="font-display text-base font-700">QuizForge</span>
          <span className="ml-auto rounded bg-amber/20 px-1.5 py-0.5 font-mono text-[10px] text-amber">ADMIN</span>
        </div>

        <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            if (!item.ready) {
              return (
                <div
                  key={item.label}
                  className="flex cursor-not-allowed items-center justify-between rounded-md px-3 py-2.5 text-paper/35"
                  title={`Coming ${item.day}`}
                >
                  <span className="flex items-center gap-3 font-body text-sm">
                    <Icon size={17} />
                    {item.label}
                  </span>
                  <span className="font-mono text-[10px]">{item.day}</span>
                </div>
              );
            }
            return (
              <NavLink
                key={item.label}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2.5 font-body text-sm font-500 transition-colors ${
                    isActive ? "bg-paper/10 text-paper" : "text-paper/70 hover:bg-paper/5 hover:text-paper"
                  }`
                }
              >
                <Icon size={17} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-paper/10 px-4 py-4">
          <p className="truncate font-body text-sm font-600">{user?.name}</p>
          <p className="truncate font-body text-xs text-paper/50">{user?.email}</p>
          <button
            onClick={handleLogout}
            className="mt-3 flex items-center gap-1.5 font-body text-xs font-600 text-paper/70 hover:text-paper"
          >
            <LogOut size={13} /> Log out
          </button>
        </div>
      </aside>

      <div className="flex-1 overflow-x-hidden">
        <Outlet />
      </div>
    </div>
  );
}
