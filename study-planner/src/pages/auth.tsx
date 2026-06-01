import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, Eye, EyeOff } from "lucide-react";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await signIn(email, password);
      } else {
        await signUp(email, password, name);
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "An error occurred.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#EEF6FF", fontFamily: "'DM Sans', sans-serif", position: "relative", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');

        /* ── Waves ── */
        .wave-container {
          position: absolute; bottom: 0; left: 0; right: 0;
          height: 220px; overflow: hidden; pointer-events: none;
        }
        .wave {
          position: absolute; bottom: 0; left: -50%;
          width: 200%; height: 100%;
        }
        .wave svg { width: 100%; height: 100%; }

        .wave1 { animation: wave-move 8s linear infinite; opacity: .5; }
        .wave2 { animation: wave-move 12s linear infinite reverse; opacity: .35; bottom: 10px; }
        .wave3 { animation: wave-move 6s linear infinite; opacity: .2; bottom: 20px; }

        @keyframes wave-move {
          0%   { transform: translateX(0); }
          100% { transform: translateX(50%); }
        }

        /* Top wave */
        .wave-top-container {
          position: absolute; top: 0; left: 0; right: 0;
          height: 180px; overflow: hidden; pointer-events: none;
          transform: rotate(180deg);
        }
        .wave-top1 { animation: wave-move 10s linear infinite; opacity: .4; }
        .wave-top2 { animation: wave-move 7s linear infinite reverse; opacity: .25; bottom: 10px; }

        /* Floating orbs */
        .orb {
          position: absolute; border-radius: 50%; pointer-events: none;
          animation: orb-float ease-in-out infinite;
        }
        @keyframes orb-float {
          0%,100% { transform: translateY(0) scale(1); }
          50%      { transform: translateY(-20px) scale(1.05); }
        }

        /* Card */
        .auth-card {
          background: rgba(255,255,255,.92);
          backdrop-filter: blur(20px);
          border-radius: 28px; padding: 36px;
          box-shadow: 0 25px 60px rgba(15,23,42,.12), 0 0 0 1px rgba(255,255,255,.8);
          position: relative; overflow: hidden;
        }
        .auth-card::before {
          content: ''; position: absolute; top: -2px; left: 20%; right: 20%; height: 3px;
          background: linear-gradient(90deg, transparent, #1A91F0, #38BDF8, transparent);
          border-radius: 0 0 4px 4px;
        }

        /* Inputs */
        .auth-input {
          width: 100%; background: #F8FAFF;
          border: 1.5px solid #E2E8F0; border-radius: 12px;
          padding: 13px 16px; font-size: .95rem; color: #0F172A;
          outline: none; transition: all .2s; font-family: 'DM Sans', sans-serif;
        }
        .auth-input:focus {
          border-color: #1A91F0; background: #fff;
          box-shadow: 0 0 0 4px rgba(26,145,240,.1);
        }
        .auth-input::placeholder { color: #94A3B8; }

        /* Tabs */
        .auth-tab-active   { background: #1A91F0; color: #fff; box-shadow: 0 4px 14px rgba(26,145,240,.35); }
        .auth-tab-inactive { background: transparent; color: #64748B; }
        .auth-tab-inactive:hover { color: #1A91F0; }

        /* Submit */
        .auth-submit {
          width: 100%; background: linear-gradient(135deg, #1A91F0, #0EA5E9);
          color: #fff; font-weight: 700; font-size: 1rem;
          padding: 14px; border-radius: 12px; border: none; cursor: pointer;
          transition: all .22s; font-family: 'DM Sans', sans-serif;
          box-shadow: 0 4px 20px rgba(26,145,240,.4);
          letter-spacing: .01em;
        }
        .auth-submit:hover:not(:disabled) {
          background: linear-gradient(135deg, #0E6DBF, #0284C7);
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(26,145,240,.5);
        }
        .auth-submit:active:not(:disabled) { transform: translateY(0); }
        .auth-submit:disabled { opacity: .65; cursor: not-allowed; }

        .auth-label { display:block; font-size:.85rem; font-weight:600; color:#374151; margin-bottom:6px; }

        /* Logo pulse */
        @keyframes logo-pulse {
          0%,100% { box-shadow: 0 8px 24px rgba(26,145,240,.4); }
          50%      { box-shadow: 0 8px 40px rgba(26,145,240,.7); }
        }
        .logo-icon { animation: logo-pulse 3s ease-in-out infinite; }

        /* Shimmer on card top border */
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
      `}</style>

      {/* ── Floating orbs ── */}
      <div className="orb" style={{ width: 300, height: 300, background: "radial-gradient(circle, rgba(26,145,240,.15), transparent 70%)", top: "5%", right: "10%", animationDuration: "7s", animationDelay: "0s" }} />
      <div className="orb" style={{ width: 200, height: 200, background: "radial-gradient(circle, rgba(56,189,248,.12), transparent 70%)", top: "40%", left: "5%", animationDuration: "9s", animationDelay: "1s" }} />
      <div className="orb" style={{ width: 150, height: 150, background: "radial-gradient(circle, rgba(14,165,233,.1), transparent 70%)", bottom: "25%", right: "5%", animationDuration: "6s", animationDelay: "2s" }} />

      {/* ── Top waves ── */}
      <div className="wave-top-container">
        <div className="wave wave-top1">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M0,60 C150,100 350,0 600,60 C850,120 1050,20 1200,60 L1200,120 L0,120 Z" fill="#1A91F0" />
          </svg>
        </div>
        <div className="wave wave-top2">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M0,40 C200,90 400,10 600,50 C800,90 1000,10 1200,40 L1200,120 L0,120 Z" fill="#38BDF8" />
          </svg>
        </div>
      </div>

      {/* ── Bottom waves ── */}
      <div className="wave-container">
        <div className="wave wave1">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M0,60 C150,20 350,100 600,60 C850,20 1050,100 1200,60 L1200,120 L0,120 Z" fill="#1A91F0" />
          </svg>
        </div>
        <div className="wave wave2">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M0,40 C200,80 400,0 600,40 C800,80 1000,0 1200,40 L1200,120 L0,120 Z" fill="#38BDF8" />
          </svg>
        </div>
        <div className="wave wave3">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M0,70 C100,30 300,90 600,50 C900,10 1100,80 1200,70 L1200,120 L0,120 Z" fill="#BAE6FD" />
          </svg>
        </div>
      </div>

      {/* ── Auth card ── */}
      <div style={{ width: "100%", maxWidth: 440, margin: "0 16px", position: "relative", zIndex: 10 }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div className="logo-icon" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 68, height: 68, background: "linear-gradient(135deg, #1A91F0, #0EA5E9)", borderRadius: 20, marginBottom: 16 }}>
            <BookOpen style={{ width: 32, height: 32, color: "#fff" }} />
          </div>
          <h1 style={{ fontFamily: "'Sora',sans-serif", fontSize: "1.9rem", fontWeight: 800, color: "#0F172A", marginBottom: 6, letterSpacing: "-.02em" }}>StudyPlanner</h1>
          <p style={{ color: "#64748B", fontSize: ".95rem" }}>Your personal study companion</p>
        </div>

        <div className="auth-card">
          {/* Tabs */}
          <div style={{ display: "flex", background: "#F1F5F9", borderRadius: 14, padding: 4, marginBottom: 28 }}>
            {["Sign In", "Sign Up"].map((tab, i) => (
              <button
                key={tab}
                onClick={() => setIsLogin(i === 0)}
                className={isLogin === (i === 0) ? "auth-tab-active" : "auth-tab-inactive"}
                style={{ flex: 1, padding: "10px", borderRadius: 11, fontSize: ".9rem", fontWeight: 600, border: "none", cursor: "pointer", transition: "all .2s", fontFamily: "'DM Sans',sans-serif" }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {!isLogin && (
              <div>
                <label className="auth-label">Nom complet</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Votre nom" required={!isLogin} className="auth-input" />
              </div>
            )}
            <div>
              <label className="auth-label">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="vous@exemple.com" required className="auth-input" />
            </div>
            <div>
              <label className="auth-label">Mot de passe</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="auth-input"
                  style={{ paddingRight: 48 }}
                />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#94A3B8", display: "flex", alignItems: "center" }}>
                  {showPw ? <EyeOff style={{ width: 16, height: 16 }} /> : <Eye style={{ width: 16, height: 16 }} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="auth-submit" style={{ marginTop: 4 }}>
              {loading ? "Chargement..." : isLogin ? "Se connecter →" : "Créer un compte →"}
            </button>
          </form>

          <p style={{ textAlign: "center", fontSize: ".82rem", color: "#94A3B8", marginTop: 22 }}>
            {isLogin ? "Pas encore de compte ? " : "Déjà un compte ? "}
            <button onClick={() => setIsLogin(!isLogin)} style={{ background: "none", border: "none", color: "#1A91F0", fontWeight: 600, cursor: "pointer", fontSize: ".82rem", fontFamily: "'DM Sans',sans-serif" }}>
              {isLogin ? "S'inscrire" : "Se connecter"}
            </button>
          </p>
        </div>

        <p style={{ textAlign: "center", marginTop: 20, fontSize: ".85rem", color: "#94A3B8" }}>
          <a href="/" style={{ color: "#1A91F0", textDecoration: "none", fontWeight: 500 }}>← Retour à l'accueil</a>
        </p>
      </div>
    </div>
  );
}