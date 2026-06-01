import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, type Task, type Exam, type CreateTask, type CreateExam } from "@/lib/api";
import { useAuth } from "./AuthContext";

interface DataContextType {
  tasks: Task[];
  exams: Exam[];
  addTask: (task: Omit<CreateTask, "userId">) => Promise<void>;
  updateTask: (id: number | string, data: Partial<CreateTask>) => Promise<void>;
  deleteTask: (id: number | string) => Promise<void>;
  addExam: (exam: CreateExam) => Promise<void>;
  updateExam: (id: number | string, data: Partial<CreateExam>) => Promise<void>;
  deleteExam: (id: number | string) => Promise<void>;
  loading: boolean;
  refresh: () => Promise<void>;
}

const DataContext = createContext<DataContextType | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [t, e] = await Promise.all([api.getTasks(), api.getExams()]);
      setTasks(t);
      setExams(e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      setExams([]);
      setLoading(false);
      return;
    }
    refresh();
  }, [user, refresh]);

  const handleAddTask = async (task: Omit<CreateTask, "userId">) => {
    const created = await api.createTask(task);
    setTasks((prev) => [created, ...prev]);
  };

  const handleUpdateTask = async (id: number | string, data: Partial<CreateTask>) => {
    const updated = await api.updateTask(id, data);
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleDeleteTask = async (id: number | string) => {
    await api.deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== Number(id)));
  };

  const handleAddExam = async (exam: CreateExam) => {
    const created = await api.createExam(exam);
    setExams((prev) => [created, ...prev]);
  };

  const handleUpdateExam = async (id: number | string, data: Partial<CreateExam>) => {
    const updated = await api.updateExam(id, data);
    setExams((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  };

  const handleDeleteExam = async (id: number | string) => {
    await api.deleteExam(id);
    setExams((prev) => prev.filter((e) => e.id !== Number(id)));
  };

  return (
    <DataContext.Provider
      value={{
        tasks,
        exams,
        addTask: handleAddTask,
        updateTask: handleUpdateTask,
        deleteTask: handleDeleteTask,
        addExam: handleAddExam,
        updateExam: handleUpdateExam,
        deleteExam: handleDeleteExam,
        loading,
        refresh,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}
