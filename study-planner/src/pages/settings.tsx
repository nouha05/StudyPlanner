import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { User, Moon, Sun, Info, LogOut } from "lucide-react";

interface SettingsProps {
  dark: boolean;
  toggleDark: () => void;
}

export default function Settings({ dark, toggleDark }: SettingsProps) {
  const { user, logout } = useAuth();
  const { tasks, exams } = useData();

  const completed = tasks.filter((t) => t.status === "done").length;
  const total = tasks.length;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage your account and preferences</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-white/10 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-white/10">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <User className="w-4 h-4" />
            Account
          </h2>
        </div>
        <div className="p-5 space-y-3">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Email</p>
            <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">{user?.email}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Name</p>
            <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">{user?.display_name || "—"}</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-white/10 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-white/10">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            {dark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            Appearance
          </h2>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Dark Mode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Switch between light and dark theme</p>
            </div>
            <button
              onClick={toggleDark}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                dark ? "bg-indigo-600" : "bg-slate-200"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                  dark ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-white/10 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-white/10">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <Info className="w-4 h-4" />
            Statistics
          </h2>
        </div>
        <div className="p-5 grid grid-cols-2 gap-4">
          <StatItem label="Total Tasks" value={total} />
          <StatItem label="Completed" value={completed} />
          <StatItem label="Progress" value={`${progress}%`} />
          <StatItem label="Total Exams" value={exams.length} />
        </div>
      </div>

      <button
        onClick={logout}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 font-medium text-sm transition-all"
      >
        <LogOut className="w-4 h-4" />
        Sign Out
      </button>
    </div>
  );
}

function StatItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-3">
      <p className="text-xl font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{label}</p>
    </div>
  );
}
