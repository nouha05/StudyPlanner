import { useState } from "react";
import { useData } from "@/contexts/DataContext";
import { format, parseISO, isPast, isToday } from "date-fns";
import { Plus, Pencil, Trash2, CheckCircle, Circle, Filter } from "lucide-react";
import type { Task } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

type FilterState = "all" | "todo" | "done" | "high" | "medium" | "low";

const priorityColor: Record<string, string> = {
  high: "bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 border-red-200 dark:border-red-500/20",
  medium: "bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20",
  low: "bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400 border-green-200 dark:border-green-500/20",
};

const EMPTY_FORM = {
  title: "",
  subject: "",
  due_date: "",
  priority: "medium" as "low" | "medium" | "high",
  status: "todo" as "todo" | "done",
};

export default function Tasks() {
  const { tasks, addTask, updateTask, deleteTask } = useData();
  const { toast } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [filter, setFilter] = useState<FilterState>("all");
  const [saving, setSaving] = useState(false);

  const openAdd = () => {
    setEditTask(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (t: Task) => {
    setEditTask(t);
    setForm({
      title: t.title,
      subject: t.subject,
      due_date: t.due_date ?? "",
      priority: t.priority,
      status: t.status,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      if (editTask) {
        await updateTask(editTask.id, {
          ...form,
          due_date: form.due_date || undefined,
        });
      } else {
        await addTask({
          ...form,
          due_date: form.due_date || undefined,
        });
      }
      setShowModal(false);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (t: Task) => {
    try {
      await updateTask(t.id, { status: t.status === "done" ? "todo" : "done" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteTask(id);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const filtered = tasks.filter((t) => {
    if (filter === "all") return true;
    if (filter === "todo") return t.status === "todo";
    if (filter === "done") return t.status === "done";
    return t.priority === filter;
  });

  const filters: { id: FilterState; label: string }[] = [
    { id: "all", label: "All" },
    { id: "todo", label: "To Do" },
    { id: "done", label: "Done" },
    { id: "high", label: "High" },
    { id: "medium", label: "Medium" },
    { id: "low", label: "Low" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tasks</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {tasks.filter((t) => t.status === "todo").length} remaining
          </p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-lg shadow-indigo-500/30 transition-all">
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="w-4 h-4 text-slate-400" />
        {filters.map((f) => (
          <button key={f.id} onClick={() => setFilter(f.id)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${filter === f.id ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"}`}>
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-slate-400 dark:text-slate-500">
          <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No tasks found</p>
          <p className="text-sm mt-1">Add a new task to get started</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((task) => {
            const overdue =
              task.status === "todo" &&
              task.due_date &&
              isPast(parseISO(task.due_date)) &&
              !isToday(parseISO(task.due_date));
            return (
              <div key={task.id} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${task.status === "done" ? "bg-green-50/50 dark:bg-green-500/5 border-green-100 dark:border-green-500/10" : overdue ? "bg-red-50/50 dark:bg-red-500/5 border-red-100 dark:border-red-500/10" : "bg-white dark:bg-slate-800 border-slate-100 dark:border-white/10 shadow-sm"}`}>
                <button onClick={() => toggleStatus(task)} className="flex-shrink-0 text-indigo-500 hover:text-indigo-600 transition-colors">
                  {task.status === "done" ? <CheckCircle className="w-6 h-6 text-green-500" /> : <Circle className="w-6 h-6" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`font-medium truncate ${task.status === "done" ? "line-through text-slate-400 dark:text-slate-500" : "text-slate-900 dark:text-white"}`}>{task.title}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-xs text-slate-500 dark:text-slate-400">{task.subject}</span>
                    {task.due_date && (
                      <span className={`text-xs ${overdue ? "text-red-500" : "text-slate-500 dark:text-slate-400"}`}>
                        • Due {format(parseISO(task.due_date), "MMM d")}
                        {overdue && " (overdue)"}
                      </span>
                    )}
                  </div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full border flex-shrink-0 ${priorityColor[task.priority]}`}>{task.priority}</span>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => openEdit(task)} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(task.id)} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 w-full max-w-md shadow-2xl border border-slate-100 dark:border-white/10">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-5">{editTask ? "Edit Task" : "New Task"}</h2>
            <div className="space-y-4">
              <Field label="Title">
                <input type="text" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Task title" className={inputCls} />
              </Field>
              <Field label="Subject">
                <input type="text" value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} placeholder="e.g. Mathematics" className={inputCls} />
              </Field>
              <Field label="Due Date">
                <input type="date" value={form.due_date} onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value }))} className={inputCls} />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Priority">
                  <select value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as any }))} className={inputCls}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </Field>
                <Field label="Status">
                  <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as any }))} className={inputCls}>
                    <option value="todo">To Do</option>
                    <option value="done">Done</option>
                  </select>
                </Field>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-white/5 transition-all">Cancel</button>
              <button onClick={handleSave} disabled={saving || !form.title.trim()} className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-medium shadow-lg shadow-indigo-500/30 transition-all">
                {saving ? "Saving..." : editTask ? "Update" : "Add Task"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inputCls = "w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">{label}</label>
      {children}
    </div>
  );
}
