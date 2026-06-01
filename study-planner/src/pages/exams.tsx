import { useState } from "react";
import { useData } from "@/contexts/DataContext";
import { format, parseISO, isPast, isToday, differenceInDays } from "date-fns";
import { Plus, Pencil, Trash2, GraduationCap, Link2 } from "lucide-react";
import type { Exam } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const EMPTY_FORM = {
  subject: "",
  date: "",
  notes: "",
  task_ids: [] as number[],
};

export default function Exams() {
  const { exams, tasks, addExam, updateExam, deleteExam } = useData();
  const { toast } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [editExam, setEditExam] = useState<Exam | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const openAdd = () => {
    setEditExam(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (e: Exam) => {
    setEditExam(e);
    setForm({
      subject: e.subject,
      date: e.exam_date,
      notes: e.notes,
      task_ids: e.task_ids || [],
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.subject.trim() || !form.date) return;
    setSaving(true);
    try {
      if (editExam) {
        await updateExam(editExam.id, form);
      } else {
        await addExam(form);
      }
      setShowModal(false);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const toggleTaskLink = (taskId: number) => {
    setForm((f) => ({
      ...f,
      task_ids: f.task_ids.includes(taskId)
        ? f.task_ids.filter((id) => id !== taskId)
        : [...f.task_ids, taskId],
    }));
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteExam(id);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const upcoming = exams.filter((e) => !isPast(parseISO(e.exam_date)) || isToday(parseISO(e.exam_date)));
  const past = exams.filter((e) => isPast(parseISO(e.exam_date)) && !isToday(parseISO(e.exam_date)));

  const ExamCard = ({ exam }: { exam: Exam }) => {
    const d = parseISO(exam.exam_date);
    const days = differenceInDays(d, new Date());
    const isPastExam = isPast(d) && !isToday(d);
    const linkedTasks = tasks.filter((t) => (exam.task_ids || []).includes(t.id));
    const completed = linkedTasks.filter((t) => t.status === "done").length;

    return (
      <div className={`bg-white dark:bg-slate-800 rounded-2xl p-5 border shadow-sm transition-all ${isPastExam ? "border-slate-100 dark:border-white/5 opacity-70" : isToday(d) ? "border-red-200 dark:border-red-500/30 bg-red-50/50 dark:bg-red-500/5" : "border-slate-100 dark:border-white/10"}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0 ${isPastExam ? "bg-slate-100 dark:bg-slate-700" : isToday(d) ? "bg-red-100 dark:bg-red-500/20" : "bg-purple-100 dark:bg-purple-500/10"}`}>
              <p className={`text-xs font-bold ${isPastExam ? "text-slate-500 dark:text-slate-400" : isToday(d) ? "text-red-600 dark:text-red-400" : "text-purple-600 dark:text-purple-400"}`}>{format(d, "MMM")}</p>
              <p className={`text-lg font-bold leading-none ${isPastExam ? "text-slate-700 dark:text-slate-300" : isToday(d) ? "text-red-700 dark:text-red-300" : "text-purple-700 dark:text-purple-300"}`}>{format(d, "d")}</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">{exam.subject}</h3>
              <p className={`text-xs mt-0.5 ${isToday(d) ? "text-red-500 font-medium" : isPastExam ? "text-slate-400 dark:text-slate-500" : "text-slate-500 dark:text-slate-400"}`}>
                {isPastExam ? "Completed" : isToday(d) ? "Today!" : `${days} days remaining`}
              </p>
              {exam.notes && <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">{exam.notes}</p>}
            </div>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button onClick={() => openEdit(exam)} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all">
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => handleDelete(exam.id)} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {linkedTasks.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/10">
            <div className="flex items-center gap-1.5 mb-2">
              <Link2 className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Revision Tasks ({completed}/{linkedTasks.length})</span>
            </div>
            <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all" style={{ width: `${linkedTasks.length > 0 ? (completed / linkedTasks.length) * 100 : 0}%` }} />
            </div>
            <div className="mt-2 space-y-1">
              {linkedTasks.slice(0, 3).map((t) => (
                <div key={t.id} className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <span>{t.status === "done" ? "✓" : "○"}</span>
                  <span className={t.status === "done" ? "line-through text-slate-400" : ""}>{t.title}</span>
                </div>
              ))}
              {linkedTasks.length > 3 && <p className="text-xs text-indigo-500">+{linkedTasks.length - 3} more</p>}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Exams</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{upcoming.length} upcoming</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-lg shadow-indigo-500/30 transition-all">
          <Plus className="w-4 h-4" />Add Exam
        </button>
      </div>

      {exams.length === 0 ? (
        <div className="text-center py-20 text-slate-400 dark:text-slate-500">
          <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No exams yet</p>
          <p className="text-sm mt-1">Add your upcoming exams to start tracking</p>
        </div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-3">Upcoming</h2>
              <div className="space-y-3">{upcoming.sort((a, b) => a.exam_date.localeCompare(b.exam_date)).map((e) => <ExamCard key={e.id} exam={e} />)}</div>
            </div>
          )}
          {past.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-3">Past</h2>
              <div className="space-y-3">{past.sort((a, b) => b.exam_date.localeCompare(a.exam_date)).map((e) => <ExamCard key={e.id} exam={e} />)}</div>
            </div>
          )}
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 w-full max-w-md shadow-2xl border border-slate-100 dark:border-white/10 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-5">{editExam ? "Edit Exam" : "New Exam"}</h2>
            <div className="space-y-4">
              <Field label="Subject">
                <input type="text" value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} placeholder="e.g. Mathematics" className={inputCls} />
              </Field>
              <Field label="Exam Date">
                <input type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} className={inputCls} />
              </Field>
              <Field label="Notes">
                <textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} placeholder="Topics, room number, etc." rows={3} className={`${inputCls} resize-none`} />
              </Field>
              {tasks.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Link Revision Tasks</label>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {tasks.map((t) => (
                      <label key={t.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer">
                        <input type="checkbox" checked={form.task_ids.includes(t.id)} onChange={() => toggleTaskLink(t.id)} className="accent-indigo-600" />
                        <span className="text-sm text-slate-700 dark:text-slate-300 truncate">{t.title}</span>
                        <span className="text-xs text-slate-400 ml-auto">{t.subject}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-white/5 transition-all">Cancel</button>
              <button onClick={handleSave} disabled={saving || !form.subject.trim() || !form.date} className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-medium shadow-lg shadow-indigo-500/30 transition-all">
                {saving ? "Saving..." : editExam ? "Update" : "Add Exam"}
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
