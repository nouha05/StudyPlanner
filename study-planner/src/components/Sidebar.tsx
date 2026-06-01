import { useState } from "react";
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  GraduationCap,
  Settings,
  BookOpen,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  Timer,
  Bot,
  Users,
  Globe,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export type Section =
  | "dashboard"
  | "tasks"
  | "calendar"
  | "exams"
  | "pomodoro"
  | "assistant"
  | "classes"
  | "news"
  | "settings";

interface SidebarProps {
  active: Section;
  onChange: (s: Section) => void;
  dark: boolean;
  toggleDark: () => void;
}

const navItems: { id: Section; label: string; icon: React.ReactNode; badge?: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-5 h-5" /> },
  { id: "tasks", label: "Tasks", icon: <CheckSquare className="w-5 h-5" /> },
  { id: "calendar", label: "Calendar", icon: <Calendar className="w-5 h-5" /> },
  { id: "exams", label: "Exams", icon: <GraduationCap className="w-5 h-5" /> },
  { id: "pomodoro", label: "Pomodoro", icon: <Timer className="w-5 h-5" /> },
  { id: "assistant", label: "AI Assistant", icon: <Bot className="w-5 h-5" />, badge: "AI" },
  { id: "classes", label: "Classes", icon: <Users className="w-5 h-5" /> },
  { id: "news", label: "News", icon: <Globe className="w-5 h-5" /> },
  { id: "settings", label: "Settings", icon: <Settings className="w-5 h-5" /> },
];

export default function Sidebar({ active, onChange, dark, toggleDark }: SidebarProps) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const NavContent = () => (
    <>
      <div className="flex items-center gap-3 px-4 py-6 border-b border-white/10 dark:border-white/10 border-slate-200/60">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-500/30">
          <BookOpen className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-slate-900 dark:text-white text-sm">StudyPlanner</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[120px]">
            {user?.email}
          </p>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 mt-2 overflow-y-auto">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              onChange(item.id);
              setMobileOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              active === item.id
                ? item.id === "assistant"
                  ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30"
                  : "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {item.icon}
            <span className="flex-1 text-left">{item.label}</span>
            {item.badge && active !== item.id && (
              <span className="text-xs bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded-full font-medium">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-200/60 dark:border-white/10 space-y-2">
        <button
          onClick={toggleDark}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-all"
        >
          {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          {dark ? "Light Mode" : "Dark Mode"}
        </button>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <>
      <button
        className="md:hidden fixed top-4 left-4 z-50 w-10 h-10 bg-white dark:bg-slate-800 rounded-xl shadow-lg flex items-center justify-center text-slate-700 dark:text-white border border-slate-200 dark:border-white/10"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-64 flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-white/10 shadow-xl md:shadow-none transition-transform duration-300 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <NavContent />
      </aside>
    </>
  );
}
