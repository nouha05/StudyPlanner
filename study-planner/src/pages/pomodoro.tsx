import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Pause, RotateCcw, Coffee, Brain } from "lucide-react";

type Phase = "focus" | "break";

export default function Pomodoro() {
  const FOCUS_MINS = 25;
  const BREAK_MINS = 5;

  const [phase, setPhase] = useState<Phase>("focus");
  const [seconds, setSeconds] = useState(FOCUS_MINS * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const total = phase === "focus" ? FOCUS_MINS * 60 : BREAK_MINS * 60;
  const pct = ((total - seconds) / total) * 100;

  const reset = useCallback(() => {
    setRunning(false);
    setSeconds(phase === "focus" ? FOCUS_MINS * 60 : BREAK_MINS * 60);
  }, [phase]);

  const switchPhase = useCallback(
    (newPhase: Phase) => {
      setRunning(false);
      setPhase(newPhase);
      setSeconds(newPhase === "focus" ? FOCUS_MINS * 60 : BREAK_MINS * 60);
    },
    []
  );

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s <= 1) {
            clearInterval(intervalRef.current!);
            setRunning(false);
            if (phase === "focus") {
              setSessions((c) => c + 1);
              try {
                new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2hLR3qexuKoTjU5X5nQ6bZ3RD1viNbtvnlFPnmU0e23e0k/e5TR8LuARER+ktHyuoFMRoOS0fO0g1JJjJnY9raIV02SlN33t4lZVJOi5vuylWdfnKr7t5pqaKOx/bKibHikuv3Bq3B8r8b/x72/i8TJzc7Q19vex+K+yeDs5+X1/fHp9/7///////////////8=").play();
              } catch (_) {}
            }
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, phase]);

  useEffect(() => {
    reset();
  }, [phase]);

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const circumference = 2 * Math.PI * 88;
  const strokeDash = circumference - (pct / 100) * circumference;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Pomodoro Timer</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Stay focused with 25-minute study sessions
        </p>
      </div>

      <div className="flex justify-center">
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-100 dark:border-white/10 shadow-sm w-full max-w-sm">
          <div className="flex bg-slate-100 dark:bg-slate-700/50 rounded-xl p-1 mb-8">
            <button
              onClick={() => switchPhase("focus")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                phase === "focus"
                  ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <Brain className="w-4 h-4" />
              Focus
            </button>
            <button
              onClick={() => switchPhase("break")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                phase === "break"
                  ? "bg-white dark:bg-slate-700 text-green-600 dark:text-green-400 shadow-sm"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <Coffee className="w-4 h-4" />
              Break
            </button>
          </div>

          <div className="flex justify-center mb-8">
            <div className="relative w-48 h-48">
              <svg className="w-48 h-48 -rotate-90" viewBox="0 0 200 200">
                <circle
                  cx="100"
                  cy="100"
                  r="88"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-slate-100 dark:text-slate-700"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="88"
                  fill="none"
                  stroke={phase === "focus" ? "#6366f1" : "#22c55e"}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDash}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-4xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {fmt(seconds)}
                </p>
                <p className={`text-xs font-medium mt-1 uppercase tracking-wider ${
                  phase === "focus" ? "text-indigo-500" : "text-green-500"
                }`}>
                  {phase === "focus" ? "Focus Time" : "Break Time"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={reset}
              className="w-12 h-12 flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              onClick={() => setRunning(!running)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-white shadow-lg transition-all ${
                phase === "focus"
                  ? "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/30"
                  : "bg-green-600 hover:bg-green-500 shadow-green-500/30"
              }`}
            >
              {running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              {running ? "Pause" : "Start"}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-white/10 shadow-sm text-center">
          <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{sessions}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Sessions Today</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-white/10 shadow-sm text-center">
          <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{sessions * 25}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Minutes Focused</p>
        </div>
      </div>

      <div className="bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl p-4 border border-indigo-100 dark:border-indigo-500/20 max-w-sm mx-auto">
        <h3 className="font-semibold text-indigo-700 dark:text-indigo-300 text-sm mb-2">How it works</h3>
        <ul className="text-xs text-indigo-600 dark:text-indigo-400 space-y-1">
          <li>• Work for 25 minutes without interruptions</li>
          <li>• Take a 5-minute break</li>
          <li>• After 4 sessions, take a longer break</li>
          <li>• Repeat to maximize focus and productivity</li>
        </ul>
      </div>
    </div>
  );
}
