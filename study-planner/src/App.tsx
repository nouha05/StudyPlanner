import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { DataProvider } from "@/contexts/DataContext";
import AuthPage from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import Tasks from "@/pages/tasks";
import CalendarPage from "@/pages/calendar";
import Exams from "@/pages/exams";
import Pomodoro from "@/pages/pomodoro";
import Settings from "@/pages/settings";
import Assistant from "@/pages/assistant";
import ClassesPage from "@/components/ClassesPage";
import NewsPage from "@/components/NewsPage";
import Sidebar, { type Section } from "@/components/Sidebar";
import NotificationBar from "@/components/NotificationBar";
import NotFound from "@/pages/not-found";
import { useState, useEffect } from "react";

const queryClient = new QueryClient();

import LandingPage from "@/components/LandingPage";

// ── App Shell ────────────────────────────────────────────────────────
function AppShell() {
  const { user, loading } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [section, setSection] = useState<Section>("dashboard");
  const [dark, setDark] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("theme") === "dark" ||
        (!localStorage.getItem("theme") && window.matchMedia("(prefers-color-scheme: dark)").matches);
    }
    return false;
  });

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [dark]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 dark:text-slate-400 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  // Show landing if not logged in and hasn't clicked login/signup
  if (!user && !showAuth) return <LandingPage onGetStarted={() => setShowAuth(true)} />;

  // Show auth page
  if (!user) return <AuthPage />;

  const renderSection = () => {
    switch (section) {
      case "dashboard":  return <Dashboard />;
      case "tasks":      return <Tasks />;
      case "calendar":   return <CalendarPage />;
      case "exams":      return <Exams />;
      case "pomodoro":   return <Pomodoro />;
      case "assistant":  return <Assistant />;
      case "classes":    return <ClassesPage />;
      case "news":       return <NewsPage />;
      case "settings":   return <Settings dark={dark} toggleDark={() => setDark(!dark)} />;
      default:           return <Dashboard />;
    }
  };

  return (
    <DataProvider>
      <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">
        <Sidebar active={section} onChange={setSection} dark={dark} toggleDark={() => setDark(!dark)} />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pt-16 md:pt-8">
            <NotificationBar />
            {renderSection()}
          </div>
        </main>
      </div>
    </DataProvider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={AppShell} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}


export default App;