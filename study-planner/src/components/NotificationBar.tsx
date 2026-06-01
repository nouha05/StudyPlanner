import { useMemo, useState } from "react";
import { useData } from "@/contexts/DataContext";
import { differenceInDays, parseISO, isToday, isTomorrow } from "date-fns";
import { Bell, X } from "lucide-react";

export default function NotificationBar() {
  const { tasks, exams } = useData();
  const [dismissed, setDismissed] = useState<string[]>([]);

  const notifications = useMemo(() => {
    const items: { id: string; message: string; type: "task" | "exam" | "warning" }[] = [];

    tasks.forEach((t) => {
      if (t.status === "done") return;
      if (!t.due_date) return;
      const d = parseISO(t.due_date);
      if (isToday(d) && !dismissed.includes(`task-today-${t.id}`)) {
        items.push({ id: `task-today-${t.id}`, message: `Task "${t.title}" is due today!`, type: "warning" });
      } else if (isTomorrow(d) && !dismissed.includes(`task-tomorrow-${t.id}`)) {
        items.push({ id: `task-tomorrow-${t.id}`, message: `Task "${t.title}" is due tomorrow`, type: "task" });
      }
    });

    exams.forEach((e) => {
      if (!e.exam_date) return;
      const d = parseISO(e.exam_date);
      const days = differenceInDays(d, new Date());
      if (days >= 0 && days <= 3 && !dismissed.includes(`exam-${e.id}`)) {
        items.push({
          id: `exam-${e.id}`,
          message:
            days === 0
              ? `Exam "${e.subject}" is TODAY!`
              : days === 1
              ? `Exam "${e.subject}" is tomorrow!`
              : `Exam "${e.subject}" is in ${days} days`,
          type: "exam",
        });
      }
    });

    return items;
  }, [tasks, exams, dismissed]);

  if (notifications.length === 0) return null;

  const colors = {
    warning: "bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-300",
    exam: "bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/20 text-purple-700 dark:text-purple-300",
    task: "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-300",
  };

  return (
    <div className="space-y-2 mb-4">
      {notifications.map((n) => (
        <div
          key={n.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm ${colors[n.type]}`}
        >
          <Bell className="w-4 h-4 flex-shrink-0" />
          <p className="flex-1 font-medium">{n.message}</p>
          <button
            onClick={() => setDismissed((d) => [...d, n.id])}
            className="flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
