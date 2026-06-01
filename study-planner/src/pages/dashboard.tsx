import { useMemo } from "react";
import { useData } from "@/contexts/DataContext";
import { useAuth } from "@/contexts/AuthContext";
import { format, isToday, isTomorrow, isPast, parseISO, differenceInDays } from "date-fns";
import { CheckSquare, GraduationCap, AlertCircle, TrendingUp, Clock, Calendar } from "lucide-react";
import type { Task, Exam } from "@/lib/api";

export default function Dashboard() {
  const { tasks, exams } = useData();
  const { user } = useAuth();

  const todayTasks = useMemo(
    () => tasks.filter((t) => t.due_date && isToday(parseISO(t.due_date))),
    [tasks]
  );

  const upcomingExams = useMemo(
    () =>
      exams
        .filter((e) => !isPast(parseISO(e.exam_date)) || isToday(parseISO(e.exam_date)))
        .sort((a, b) => a.exam_date.localeCompare(b.exam_date))
        .slice(0, 5),
    [exams]
  );

  const overdueTasks = useMemo(
    () =>
      tasks.filter(
        (t) =>
          t.status === "todo" &&
          t.due_date &&
          isPast(parseISO(t.due_date)) &&
          !isToday(parseISO(t.due_date))
      ),
    [tasks]
  );

  const completed = tasks.filter((t) => t.status === "done").length;
  const total = tasks.length;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  const priorityColor: Record<string, string> = {
    high: "bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/20",
    medium: "bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20",
    low: "bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-500/20",
  };

  const displayName = user?.display_name || user?.email?.split("@")[0] || "Student";

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {greeting()}, {displayName} 👋
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          {format(new Date(), "EEEE, MMMM do yyyy")}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<CheckSquare className="w-5 h-5 text-indigo-500" />} label="Total Tasks" value={total} bg="bg-indigo-50 dark:bg-indigo-500/10" />
        <StatCard icon={<TrendingUp className="w-5 h-5 text-green-500" />} label="Completed" value={completed} bg="bg-green-50 dark:bg-green-500/10" />
        <StatCard icon={<AlertCircle className="w-5 h-5 text-red-500" />} label="Overdue" value={overdueTasks.length} bg="bg-red-50 dark:bg-red-500/10" />
        <StatCard icon={<GraduationCap className="w-5 h-5 text-purple-500" />} label="Exams" value={upcomingExams.length} bg="bg-purple-50 dark:bg-purple-500/10" />
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-100 dark:border-white/10 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <p className="font-semibold text-slate-900 dark:text-white text-sm">Overall Progress</p>
          <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{progress}%</span>
        </div>
        <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-700" style={{ width: `${progress}%` }} />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{completed} of {total} tasks completed</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-100 dark:border-white/10 shadow-sm">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-500" />
            Today's Tasks
          </h2>
          {todayTasks.length === 0 ? (
            <EmptyState text="No tasks due today" />
          ) : (
            <div className="space-y-2">
              {todayTasks.map((task) => (
                <div
                  key={task.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border ${
                    task.status === "done"
                      ? "bg-green-50 dark:bg-green-500/10 border-green-100 dark:border-green-500/20"
                      : "bg-slate-50 dark:bg-slate-700/50 border-slate-100 dark:border-white/5"
                  }`}
                >
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${task.status === "done" ? "bg-green-500" : "bg-indigo-500"}`} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${task.status === "done" ? "line-through text-slate-400 dark:text-slate-500" : "text-slate-900 dark:text-white"}`}>
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{task.subject}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${priorityColor[task.priority]}`}>{task.priority}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-100 dark:border-white/10 shadow-sm">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-purple-500" />
            Upcoming Exams
          </h2>
          {upcomingExams.length === 0 ? (
            <EmptyState text="No upcoming exams" />
          ) : (
            <div className="space-y-2">
              {upcomingExams.map((exam) => {
                const d = parseISO(exam.exam_date);
                const days = differenceInDays(d, new Date());
                return (
                  <div key={exam.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-white/5">
                    <div className="w-10 h-10 bg-purple-100 dark:bg-purple-500/10 rounded-xl flex flex-col items-center justify-center flex-shrink-0">
                      <p className="text-xs font-bold text-purple-600 dark:text-purple-400">{format(d, "MMM")}</p>
                      <p className="text-sm font-bold text-purple-700 dark:text-purple-300 leading-none">{format(d, "d")}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{exam.subject}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {isToday(d) ? "Today!" : isTomorrow(d) ? "Tomorrow" : `in ${days} days`}
                      </p>
                    </div>
                    {isToday(d) && (
                      <span className="text-xs bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full border border-red-200 dark:border-red-500/20">Today!</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {overdueTasks.length > 0 && (
        <div className="bg-red-50 dark:bg-red-500/10 rounded-2xl p-5 border border-red-100 dark:border-red-500/20">
          <h2 className="font-semibold text-red-700 dark:text-red-400 mb-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Overdue Tasks ({overdueTasks.length})
          </h2>
          <div className="space-y-2">
            {overdueTasks.slice(0, 3).map((task) => (
              <div key={task.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/60 dark:bg-red-900/20 border border-red-100 dark:border-red-500/10">
                <div className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{task.title}</p>
                  <p className="text-xs text-red-500 dark:text-red-400">Due {format(parseISO(task.due_date!), "MMM d")}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, bg }: { icon: React.ReactNode; label: string; value: number; bg: string }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-white/10 shadow-sm">
      <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center mb-3`}>{icon}</div>
      <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{label}</p>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-sm">{text}</div>;
}
