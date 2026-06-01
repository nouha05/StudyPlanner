import { useState, useMemo } from "react";
import { useData } from "@/contexts/DataContext";
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, isSameMonth, isToday, parseISO, isSameDay,
  addMonths, subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight, CalendarDays, List } from "lucide-react";
import type { Task, Exam } from "@/lib/api";

type ViewMode = "month" | "week";

function getDayEvents(day: Date, tasks: Task[], exams: Exam[]) {
  const dayTasks = tasks.filter((t) => t.due_date && isSameDay(parseISO(t.due_date), day));
  const dayExams = exams.filter((e) => e.exam_date && isSameDay(parseISO(e.exam_date), day));
  return { dayTasks, dayExams };
}

export default function CalendarPage() {
  const { tasks, exams } = useData();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentDate));
    const end = endOfWeek(endOfMonth(currentDate));
    return eachDayOfInterval({ start, end });
  }, [currentDate]);

  const weekDays = useMemo(() => {
    const start = startOfWeek(currentDate);
    const end = endOfWeek(currentDate);
    return eachDayOfInterval({ start, end });
  }, [currentDate]);

  const days = viewMode === "month" ? monthDays : weekDays;

  const prev = () => {
    if (viewMode === "month") setCurrentDate(subMonths(currentDate, 1));
    else setCurrentDate((d) => new Date(d.getTime() - 7 * 86400000));
  };

  const next = () => {
    if (viewMode === "month") setCurrentDate(addMonths(currentDate, 1));
    else setCurrentDate((d) => new Date(d.getTime() + 7 * 86400000));
  };

  const selectedEvents = selectedDay ? getDayEvents(selectedDay, tasks, exams) : null;

  const priorityDot: Record<string, string> = {
    high: "bg-red-500",
    medium: "bg-amber-500",
    low: "bg-green-500",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Calendar</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {format(currentDate, viewMode === "month" ? "MMMM yyyy" : "'Week of' MMM d, yyyy")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
            <button onClick={() => setViewMode("month")} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${viewMode === "month" ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 dark:text-slate-400"}`}>
              <CalendarDays className="w-3.5 h-3.5" />Month
            </button>
            <button onClick={() => setViewMode("week")} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${viewMode === "week" ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 dark:text-slate-400"}`}>
              <List className="w-3.5 h-3.5" />Week
            </button>
          </div>
          <button onClick={prev} className="w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300 transition-all">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={next} className="w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300 transition-all">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-white/10 shadow-sm overflow-hidden">
        <div className="grid grid-cols-7 border-b border-slate-100 dark:border-white/10">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">{d}</div>
          ))}
        </div>
        <div className={`grid grid-cols-7 ${viewMode === "month" ? "auto-rows-[80px]" : "auto-rows-[120px]"}`}>
          {days.map((day) => {
            const { dayTasks, dayExams } = getDayEvents(day, tasks, exams);
            const isCurrentMonth = isSameMonth(day, currentDate);
            const isSelected = selectedDay && isSameDay(day, selectedDay);
            return (
              <button key={day.toString()} onClick={() => setSelectedDay(isSameDay(day, selectedDay!) ? null : day)} className={`p-2 border-b border-r border-slate-50 dark:border-white/5 text-left transition-all overflow-hidden ${isSelected ? "bg-indigo-50 dark:bg-indigo-500/10" : "hover:bg-slate-50 dark:hover:bg-white/5"}`}>
                <span className={`inline-flex w-7 h-7 items-center justify-center rounded-full text-xs font-medium ${isToday(day) ? "bg-indigo-600 text-white" : isCurrentMonth ? "text-slate-900 dark:text-white" : "text-slate-300 dark:text-slate-600"}`}>
                  {format(day, "d")}
                </span>
                <div className="mt-1 space-y-0.5">
                  {dayExams.slice(0, 1).map((e) => (
                    <div key={e.id} className="text-xs px-1.5 py-0.5 bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 rounded truncate">📝 {e.subject}</div>
                  ))}
                  {dayTasks.slice(0, viewMode === "month" ? 1 : 3).map((t) => (
                    <div key={t.id} className="flex items-center gap-1 truncate">
                      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${priorityDot[t.priority]}`} />
                      <span className="text-xs text-slate-600 dark:text-slate-300 truncate">{t.title}</span>
                    </div>
                  ))}
                  {dayTasks.length + dayExams.length > 2 && viewMode === "month" && (
                    <span className="text-xs text-indigo-500">+{dayTasks.length + dayExams.length - 2} more</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {selectedDay && selectedEvents && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-white/10 shadow-sm p-5">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">{format(selectedDay, "EEEE, MMMM d")}</h3>
          {selectedEvents.dayExams.length === 0 && selectedEvents.dayTasks.length === 0 ? (
            <p className="text-sm text-slate-400 dark:text-slate-500">No events on this day</p>
          ) : (
            <div className="space-y-2">
              {selectedEvents.dayExams.map((e) => (
                <div key={e.id} className="p-3 bg-purple-50 dark:bg-purple-500/10 rounded-xl border border-purple-100 dark:border-purple-500/20">
                  <p className="text-sm font-medium text-purple-700 dark:text-purple-300">📝 Exam: {e.subject}</p>
                  {e.notes && <p className="text-xs text-purple-500 dark:text-purple-400 mt-1">{e.notes}</p>}
                </div>
              ))}
              {selectedEvents.dayTasks.map((t) => (
                <div key={t.id} className={`p-3 rounded-xl border ${t.status === "done" ? "bg-green-50 dark:bg-green-500/10 border-green-100 dark:border-green-500/20" : "bg-slate-50 dark:bg-slate-700/50 border-slate-100 dark:border-white/5"}`}>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${t.priority === "high" ? "bg-red-500" : t.priority === "medium" ? "bg-amber-500" : "bg-green-500"}`} />
                    <p className={`text-sm font-medium ${t.status === "done" ? "line-through text-slate-400" : "text-slate-900 dark:text-white"}`}>{t.title}</p>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 ml-4 mt-0.5">{t.subject}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-purple-500/30" />Exam</div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-500" />High priority task</div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-500" />Medium priority task</div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-green-500" />Low priority task</div>
      </div>
    </div>
  );
}
