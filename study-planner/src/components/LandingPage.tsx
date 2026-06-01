import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

export default function LandingPage({ onGetStarted }: { onGetStarted: () => void }) {
  const { signIn } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'signup'
  const [newsTab, setNewsTab] = useState('all'); // 'all'|'hack'|'cert'|'grant'|'news'
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const { signUp } = useAuth();
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSecs, setTimerSecs] = useState(24 * 60 + 35);

  useEffect(() => {
    let id: any;
    if (timerRunning) {
      id = setInterval(() => {
        setTimerSecs(s => {
          if (s > 0) return s - 1;
          setTimerRunning(false);
          return 0;
        });
      }, 1000);
    }
    return () => clearInterval(id);
  }, [timerRunning]);

  const toggleTimer = () => setTimerRunning(!timerRunning);

  const handleOpenModal = (r: string) => {
    setRole(r);
    setAuthModalOpen(true);
    if (r === 'teacher') setAuthTab('signup');
  };
  const handleCloseModal = () => setAuthModalOpen(false);

  const handleLogin = async (asRole?: string) => {
    try {
      if (asRole) {
        // Fast demo login
        const demoEmail = asRole === 'student' ? 'student@demo.com' : 'teacher@demo.com';
        try {
          await signIn(demoEmail, 'demo123');
        } catch {
          await signUp(demoEmail, 'demo123', asRole === 'student' ? 'Étudiant Démo' : 'Enseignant Démo');
        }
      } else if (authTab === 'login') {
        if (!email || !password) { alert('Veuillez remplir tous les champs'); return; }
        await signIn(email, password);
      } else {
        if (!email || !password || !name) { alert('Veuillez remplir tous les champs'); return; }
        await signUp(email, password, name);
      }
      handleCloseModal();
    } catch (e: any) {
      alert(e.message || 'Erreur lors de la connexion/inscription');
    }
  };

  const timerStr = `${String(Math.floor(timerSecs / 60)).padStart(2, "0")}:${String(timerSecs % 60).padStart(2, "0")}`;

  return (
    <>
      


<div id="page-landing" className="page active">
  <nav>
    <div className="nav-logo">
      <div className="logo-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
      </div>
      StudyPlanner
    </div>
    <ul className="nav-links">
      <li><a href="#features" className="active">Fonctionnalités</a></li>
      <li><a href="#teachers">Enseignants</a></li>
      <li><a href="#news-section">Opportunités</a></li>
      <li><a href="#pricing">Tarifs</a></li>
    </ul>
    <div className="nav-cta">
      <button className="btn btn-outline" onClick={() => handleOpenModal('student')}>Se connecter</button>
      <button className="btn btn-primary" onClick={() => handleOpenModal('student')}>Commencer gratuitement</button>
    </div>
  </nav>

  
  <section id="hero">
    <div className="hero-orb" style={{"width":"400px","height":"400px","background":"radial-gradient(circle,rgba(26,145,240,.12),transparent 70%)","top":"5%","right":"8%","animationDuration":"7s"}}></div>
    <div className="hero-orb" style={{"width":"250px","height":"250px","background":"radial-gradient(circle,rgba(56,189,248,.1),transparent 70%)","bottom":"10%","left":"3%","animationDuration":"10s","animationDelay":"1s"}}></div>
    <div>
      <div className="hero-badge"><span className="badge-dot"></span>Nouveau — Zone Enseignants & Opportunités intégrées</div>
      <h1 className="hero-title">L'outil ultime pour<br/><span>réussir vos études</span><br/>ensemble</h1>
      <p className="hero-desc">Étudiants, gérez tâches et examens avec l'IA. Enseignants, suivez vos classes et partagez vos ressources. Tous, découvrez les meilleures opportunités académiques.</p>
      <div className="hero-btns">
        <button className="btn btn-primary btn-lg" onClick={() => handleOpenModal('student')}>Je suis étudiant →</button>
        <button className="btn btn-outline btn-lg" onClick={() => handleOpenModal('teacher')}>Je suis enseignant</button>
      </div>
      <div className="hero-stats">
        <div><div className="stat-n">10k+</div><div className="stat-l">Étudiants actifs</div></div>
        <div><div className="stat-n">500+</div><div className="stat-l">Enseignants</div></div>
        <div><div className="stat-n">4.9★</div><div className="stat-l">Note moyenne</div></div>
      </div>
    </div>
    <div className="hero-mockup">
      <div className="mockup-float f1">✅ Devoir soumis !</div>
      <div className="mockup-float f2">🔥 Streak : 7 jours</div>
      <div className="mockup-card">
        <div style={{"display":"flex","alignItems":"center","justifyContent":"space-between","marginBottom":"18px"}}>
          <div><div style={{"fontFamily":"'Sora',sans-serif","fontWeight":"700","fontSize":"1rem"}}>Mes tâches du jour</div><div style={{"fontSize":".76rem","color":"var(--slate)","marginTop":"2px"}}>Jeudi, 16 Avril 2026</div></div>
          <div style={{"width":"36px","height":"36px","borderRadius":"50%","background":"var(--grad)"}}></div>
        </div>
        <div className="task-row"><div className="task-chk" style={{"background":"var(--blue)"}}>✓</div><span style={{"textDecoration":"line-through","color":"var(--slate)"}}>Révision Mathématiques</span><span className="task-tag" style={{"background":"#FEE2E2","color":"#DC2626"}}>Haute</span></div>
        <div className="task-row"><div className="task-chk" style={{"background":"var(--blue)"}}>✓</div><span style={{"textDecoration":"line-through","color":"var(--slate)"}}>TP Algorithmique</span><span className="task-tag" style={{"background":"#FEF3C7","color":"#D97706"}}>Moyen</span></div>
        <div className="task-row"><div className="task-chk" style={{"border":"2px solid var(--border)"}}></div><span>Exposé Réseaux</span><span className="task-tag" style={{"background":"#FEE2E2","color":"#DC2626"}}>Haute</span></div>
        <div className="task-row"><div className="task-chk" style={{"border":"2px solid var(--border)"}}></div><span>Lire chapitre BD</span><span className="task-tag" style={{"background":"#DCFCE7","color":"#16A34A"}}>Basse</span></div>
        <div className="pomo-bar">
          <div><div className="pomo-lbl">Session Pomodoro</div><div className="pomo-t" id="landing-timer">24:35</div></div>
          <div onClick={toggleTimer} style={{"width":"36px","height":"36px","background":"rgba(255,255,255,.2)","borderRadius":"50%","display":"flex","alignItems":"center","justifyContent":"center","cursor":"pointer"}} id="landing-timer-btn">▶</div>
        </div>
      </div>
    </div>
  </section>

  
  <div className="logos-bar">
    <span className="label">Utilisé par des étudiants de</span>
    <span>Université de Carthage</span><span>La Sorbonne</span><span>ESPRIT</span><span>ENIT</span><span>IHEC</span><span>UTC Paris</span>
  </div>

  
  <section id="features" style={{"background":"#fff"}}>
    <div className="section-tag">✨ Fonctionnalités</div>
    <h2 className="section-title">Tout ce dont vous avez<br/>besoin pour réussir</h2>
    <p className="section-sub">Une suite complète d'outils pour étudiants et enseignants, avec l'IA au cœur de l'expérience.</p>
    <div className="features-grid">
      <div className="feat-card"><div className="feat-icon">📋</div><h3>Gestion des tâches</h3><p>Créez, organisez et suivez vos tâches avec priorités et dates d'échéance intelligentes.</p></div>
      <div className="feat-card"><div className="feat-icon">📅</div><h3>Calendrier des examens</h3><p>Visualisez vos examens à venir et planifiez vos révisions à l'avance avec des rappels.</p></div>
      <div className="feat-card dark-card"><div className="feat-icon">🤖</div><h3>Assistant IA</h3><p>Un assistant intelligent qui connaît vos tâches et examens pour vous conseiller.</p></div>
      <div className="feat-card"><div className="feat-icon">⏱️</div><h3>Timer Pomodoro</h3><p>Sessions focalisées avec pauses programmées et statistiques de productivité.</p></div>
      <div className="feat-card"><div className="feat-icon">👨🏫</div><h3>Zone Enseignants</h3><p>Gérez vos classes, publiez des ressources et suivez la progression de vos étudiants.</p></div>
      <div className="feat-card"><div className="feat-icon">🏆</div><h3>Opportunités & News</h3><p>Hackathons, certifications, bourses — restez informé des meilleures opportunités.</p></div>
    </div>
  </section>

  
  <section id="how-it-works">
    <div>
      <div className="section-tag">🚀 Comment ça marche</div>
      <h2 className="section-title">Démarrez en<br/>3 étapes simples</h2>
      <p className="section-sub">Pas de configuration complexe. Créez votre compte et commencez en moins de 2 minutes.</p>
      <div style={{"marginTop":"2.5rem"}}>
        <div className="step"><div className="step-num">01</div><div><h4>Choisissez votre profil</h4><p>Inscrivez-vous en tant qu'étudiant ou enseignant. Chaque profil a ses propres outils.</p></div></div>
        <div className="step"><div className="step-num">02</div><div><h4>Configurez votre espace</h4><p>Ajoutez matières, examens et tâches — ou créez votre classe et invitez vos élèves.</p></div></div>
        <div className="step"><div className="step-num">03</div><div><h4>Progressez ensemble</h4><p>L'IA analyse votre planning, les enseignants suivent les progrès en temps réel.</p></div></div>
      </div>
    </div>
    <div className="dash-mock">
      <div className="dash-topbar"><div className="dot" style={{"background":"#FF5F57"}}></div><div className="dot" style={{"background":"#FEBC2E"}}></div><div className="dot" style={{"background":"#28C840"}}></div><span>StudyPlanner — Dashboard</span></div>
      <div className="dash-body">
        <div className="kpi-grid">
          <div className="kpi"><div className="kpi-v">18</div><div className="kpi-l">Tâches en cours</div></div>
          <div className="kpi"><div className="kpi-v">3</div><div className="kpi-l">Examens à venir</div></div>
          <div className="kpi"><div className="kpi-v" style={{"color":"#22C55E"}}>12</div><div className="kpi-l">Complétées</div></div>
          <div className="kpi"><div className="kpi-v" style={{"color":"#F59E0B"}}>16🔥</div><div className="kpi-l">Streak</div></div>
        </div>
        <div className="prog-row"><div className="prog-head"><span>Mathématiques</span><span>75%</span></div><div className="prog-bar"><div className="prog-fill" style={{"width":"75%"}}></div></div></div>
        <div className="prog-row"><div className="prog-head"><span>Algorithmique</span><span>50%</span></div><div className="prog-bar"><div className="prog-fill" style={{"width":"50%"}}></div></div></div>
        <div className="prog-row"><div className="prog-head"><span>Réseaux</span><span>30%</span></div><div className="prog-bar"><div className="prog-fill" style={{"width":"30%"}}></div></div></div>
      </div>
    </div>
  </section>

  
  <section id="teachers">
    <div className="section-tag">👨🏫 Zone Enseignants</div>
    <h2 className="section-title">Conçu pour les<br/>enseignants engagés</h2>
    <p className="section-sub">Gérez vos classes, publiez des ressources et suivez la progression de chaque étudiant.</p>
    <div className="teachers-grid">
      <div>
        <div className="teacher-feat"><div className="teacher-feat-icon">🏫</div><div><h4>Gestion des classes</h4><p>Créez vos classes, invitez par lien ou code, organisez par matière et niveau.</p></div></div>
        <div className="teacher-feat"><div className="teacher-feat-icon">📤</div><div><h4>Publication de ressources</h4><p>Partagez cours, exercices et corrigés directement avec vos classes.</p></div></div>
        <div className="teacher-feat"><div className="teacher-feat-icon">📊</div><div><h4>Suivi de progression</h4><p>Visualisez les progrès de chaque étudiant, recevez des alertes IA.</p></div></div>
        <div className="teacher-feat"><div className="teacher-feat-icon">📝</div><div><h4>Exercices notés</h4><p>Créez et assignez des exercices avec dates limites. Correction automatique.</p></div></div>
        <div style={{"marginTop":"20px"}}><button className="btn btn-primary btn-lg" onClick={() => handleOpenModal('teacher')}>Créer un compte enseignant →</button></div>
      </div>
      <div className="teacher-mock">
        <div style={{"display":"flex","alignItems":"center","justifyContent":"space-between","marginBottom":"20px"}}>
          <div style={{"fontFamily":"'Sora',sans-serif","fontWeight":"700","color":"#fff","fontSize":"1rem"}}>Informatique L3</div>
          <div style={{"display":"flex","alignItems":"center","gap":"6px","background":"rgba(34,197,94,.15)","color":"#22C55E","padding":"4px 12px","borderRadius":"50px","fontSize":".78rem","fontWeight":"600"}}><span style={{"width":"7px","height":"7px","background":"#22C55E","borderRadius":"50%","display":"inline-block"}}></span>En ligne</div>
        </div>
        <div className="student-row"><div className="avatar" style={{"background":"linear-gradient(135deg,#1A91F0,#7C3AED)"}}>SA</div><div style={{"flex":"1"}}><div className="s-name">Sara Amrani</div><div className="s-prog">TP 3/5</div><div className="mini-bar"><div className="mini-fill" style={{"width":"80%"}}></div></div></div><div className="s-score">18/20</div></div>
        <div className="student-row"><div className="avatar" style={{"background":"linear-gradient(135deg,#0EA5E9,#10B981)"}}>MB</div><div style={{"flex":"1"}}><div className="s-name">Mohamed Ben Ali</div><div className="s-prog">TP 2/5</div><div className="mini-bar"><div className="mini-fill" style={{"width":"55%"}}></div></div></div><div className="s-score">14/20</div></div>
        <div className="student-row"><div className="avatar" style={{"background":"linear-gradient(135deg,#8B5CF6,#EC4899)"}}>AR</div><div style={{"flex":"1"}}><div className="s-name">Ahmed Rekik</div><div className="s-prog">TP 1/5</div><div className="mini-bar"><div className="mini-fill" style={{"width":"28%"}}></div></div></div><div className="s-score" style={{"color":"#F87171"}}>9/20</div></div>
        <div style={{"marginTop":"16px","padding":"14px","background":"rgba(26,145,240,.15)","borderRadius":"12px","border":"1px solid rgba(26,145,240,.3)"}}><div style={{"fontSize":".76rem","color":"rgba(255,255,255,.6)","marginBottom":"4px"}}>⚠️ Alerte IA</div><div style={{"fontSize":".85rem","color":"#fff","fontWeight":"600"}}>Ahmed en difficulté — progression -28% cette semaine</div></div>
      </div>
    </div>
  </section>

  
  <section id="news-section">
    <div className="section-tag">🌍 Actualités & Opportunités</div>
    <h2 className="section-title">Restez informé,<br/>saisissez les opportunités</h2>
    <p className="section-sub">Hackathons, certifications, bourses, actualités tech — tout pour booster votre parcours.</p>
    <div className="news-tabs" style={{"marginTop":"2rem"}}>
      <button className={`tab-btn ${newsTab === 'all' ? 'active' : ''}`} onClick={() => setNewsTab('all')}>🌐 Tout voir</button>
      <button className={`tab-btn ${newsTab === 'hack' ? 'active' : ''}`} onClick={() => setNewsTab('hack')}>💻 Hackathons</button>
      <button className={`tab-btn ${newsTab === 'cert' ? 'active' : ''}`} onClick={() => setNewsTab('cert')}>🎓 Certifications</button>
      <button className={`tab-btn ${newsTab === 'grant' ? 'active' : ''}`} onClick={() => setNewsTab('grant')}>💰 Bourses</button>
      <button className={`tab-btn ${newsTab === 'news' ? 'active' : ''}`} onClick={() => setNewsTab('news')}>📰 Actu Tech</button>
    </div>
    <AnimatePresence mode="wait">
      <motion.div
        key={newsTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="news-grid active"
      >
        {/* Render cards based on selection */}
        {(newsTab === 'all' || newsTab === 'hack') && (
          <div className="news-card">
            <div className="news-img" style={{backgroundImage: "url('/hackathon_thumb_1776973041416.png')", backgroundSize: 'cover', backgroundPosition: 'center'}}></div>
            <div className="news-body">
              <span className="news-cat" style={{background: "#DBEAFE", color: "#1D4ED8"}}>Hackathon</span>
              <div className="deadline">⏳ 10 jours</div>
              <h3>HackParis 2026 — IA & Éducation</h3>
              <p>48h pour construire la prochaine app éducative. Prix total 15 000€.</p>
              <div className="news-meta"><span>📅 26–28 Avril · Paris</span><span className="news-link">S'inscrire →</span></div>
            </div>
          </div>
        )}
        
        {(newsTab === 'all' || newsTab === 'cert') && (
          <div className="news-card">
            <div className="news-img" style={{backgroundImage: "url('/certification_thumb_1776973092336.png')", backgroundSize: 'cover', backgroundPosition: 'center'}}></div>
            <div className="news-body">
              <span className="news-cat" style={{background: "#DCFCE7", color: "#16A34A"}}>Certification</span>
              <h3>AWS Cloud Practitioner — Gratuit</h3>
              <p>Amazon offre l'accès gratuit à sa formation Cloud Essentials jusqu'au 30 juin 2026.</p>
              <div className="news-meta"><span>📅 Jusqu'au 30 Juin</span><span className="news-link">Accéder →</span></div>
            </div>
          </div>
        )}

        {(newsTab === 'all' || newsTab === 'grant') && (
          <div className="news-card">
            <div className="news-img" style={{backgroundImage: "url('/scholarship_thumb_new_1776974876715.png')", backgroundSize: 'cover', backgroundPosition: 'center'}}></div>
            <div className="news-body">
              <span className="news-cat" style={{background: "#FEF3C7", color: "#D97706"}}>Bourse</span>
              <div className="deadline">⏳ 2 jours</div>
              <h3>Bourse Erasmus+ 2026–2027</h3>
              <p>Mobilité vers 33 pays. Financement jusqu'à 1 200€/mois.</p>
              <div className="news-meta"><span>📅 Clôture : 18 Avril</span><span className="news-link">Candidater →</span></div>
            </div>
          </div>
        )}

        {(newsTab === 'all' || newsTab === 'news') && (
          <div className="news-card">
            <div className="news-img" style={{backgroundImage: "url('/tech_news_thumb_new_1776975070125.png')", backgroundSize: 'cover', backgroundPosition: 'center'}}></div>
            <div className="news-body">
              <span className="news-cat" style={{background: "#F1F5F9", color: "#475569"}}>Actualité</span>
              <h3>GPT-5 : révolution dans l'éducation</h3>
              <p>OpenAI annonce GPT-5 avec des capacités de tutorat avancées pour étudiants.</p>
              <div className="news-meta"><span>📅 12 Avril 2026</span><span className="news-link">Lire →</span></div>
            </div>
          </div>
        )}

        {(newsTab === 'all' || newsTab === 'hack') && (
           <div className="news-card">
             <div className="news-img" style={{backgroundImage: "url('/hackathon_thumb_1776973041416.png')", backgroundSize: 'cover', backgroundPosition: 'center', filter: 'hue-rotate(45deg)'}}></div>
             <div className="news-body">
               <span className="news-cat" style={{background: "#EDE9FE", color: "#7C3AED"}}>Hackathon</span>
               <h3>Google AI Hackathon Europe 2026</h3>
               <p>Construisez des solutions avec Gemini API. 50 000$ de prix.</p>
               <div className="news-meta"><span>📅 15–17 Mai · Berlin</span><span className="news-link">Détails →</span></div>
             </div>
           </div>
        )}

        {(newsTab === 'all' || newsTab === 'cert') && (
          <div className="news-card">
            <div className="news-img" style={{backgroundImage: "url('/certification_thumb_1776973092336.png')", backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.8)'}}></div>
            <div className="news-body">
              <span className="news-cat" style={{background: "#DCFCE7", color: "#16A34A"}}>Certification</span>
              <h3>CompTIA Security+ — Prépa gratuite</h3>
              <p>6 mois d'accès aux ressources CompTIA pour les étudiants en informatique.</p>
              <div className="news-meta"><span>📅 Disponible maintenant</span><span className="news-link">Postuler →</span></div>
            </div>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
    <div style={{"textAlign":"center","marginTop":"2.5rem"}}><button className="btn btn-outline btn-lg" style={{"borderColor":"var(--blue)","color":"var(--blue)"}}>Voir toutes les opportunités →</button></div>
  </section>

  
  <section id="testimonials" style={{"background":"#fff"}}>
    <div style={{"textAlign":"center","marginBottom":"3.5rem"}}>
      <div className="section-tag">💬 Témoignages</div>
      <h2 className="section-title">Adoré par étudiants<br/>et enseignants</h2>
    </div>
    <div className="testi-grid">
      <div className="testi-card"><div className="testi-stars">★★★★★</div><div className="testi-quote">"</div><p className="testi-text">StudyPlanner a transformé ma façon de préparer les examens. Le Pomodoro + l'IA = combo parfait !</p><div className="testi-author"><div className="testi-avatar" style={{"background":"linear-gradient(135deg,#1A91F0,#7C3AED)"}}>SA</div><div><div className="testi-name">Sara Amrani</div><div className="testi-role">Étudiante en Informatique, 3ème année</div></div></div></div>
      <div className="testi-card"><div className="testi-stars">★★★★★</div><div className="testi-quote">"</div><p className="testi-text">La zone enseignants est incroyable. Je suis la progression de mes 30 étudiants en temps réel. L'alerte IA m'a sauvé plusieurs fois !</p><div className="testi-author"><div className="testi-avatar" style={{"background":"linear-gradient(135deg,#0EA5E9,#10B981)"}}>KM</div><div><div className="testi-name">Dr. Karim Mansour</div><div className="testi-role">Professeur Algorithmique, ENIT</div></div></div></div>
      <div className="testi-card"><div className="testi-stars">★★★★★</div><div className="testi-quote">"</div><p className="testi-text">Grâce aux opportunités, j'ai découvert un hackathon et gagné 2ème place. Je n'aurais jamais trouvé ça seule !</p><div className="testi-author"><div className="testi-avatar" style={{"background":"linear-gradient(135deg,#F59E0B,#EF4444)"}}>LK</div><div><div className="testi-name">Lina Khelifi</div><div className="testi-role">Étudiante en Médecine, 2ème année</div></div></div></div>
    </div>
  </section>

  
  <section id="pricing">
    <div style={{"textAlign":"center","marginBottom":"0"}}>
      <div className="section-tag">💳 Tarifs</div>
      <h2 className="section-title">Simple et transparent</h2>
      <p className="section-sub" style={{"margin":"0 auto"}}>Commencez gratuitement, évoluez selon vos besoins.</p>
    </div>
    <div className="pricing-grid">
      <div className="pricing-card">
        <div className="pricing-name">Étudiant Gratuit</div>
        <div className="pricing-desc">Tout ce qu'il faut pour commencer</div>
        <div className="pricing-price">0€</div>
        <div className="pricing-period">pour toujours</div>
        <ul className="pricing-features">
          <li><div className="check">✓</div>Gestion des tâches (illimité)</li>
          <li><div className="check">✓</div>Calendrier des examens</li>
          <li><div className="check">✓</div>Timer Pomodoro</li>
          <li><div className="check">✓</div>20 messages IA / mois</li>
          <li><div className="check">✓</div>Accès aux opportunités</li>
        </ul>
        <button className="btn btn-outline" style={{"width":"100%","justifyContent":"center"}} onClick={() => handleOpenModal('student')}>Commencer gratuitement</button>
      </div>
      <div className="pricing-card featured">
        <div className="pricing-badge">⭐ Le plus populaire</div>
        <div className="pricing-name">Étudiant Pro</div>
        <div className="pricing-desc" >Toutes les fonctionnalités premium</div>
        <div className="pricing-price">4.99€</div>
        <div className="pricing-period">/mois, sans engagement</div>
        <ul className="pricing-features">
          <li><div className="check">✓</div>Tout du plan Gratuit</li>
          <li><div className="check">✓</div>IA illimitée</li>
          <li><div className="check">✓</div>Statistiques avancées</li>
          <li><div className="check">✓</div>Alertes & rappels push</li>
          <li><div className="check">✓</div>Export PDF</li>
          <li><div className="check">✓</div>Thèmes personnalisés</li>
        </ul>
        <button className="btn btn-primary" style={{"width":"100%","justifyContent":"center"}} onClick={() => handleOpenModal('student')}>Essai gratuit 14 jours</button>
      </div>
      <div className="pricing-card">
        <div className="pricing-name">Enseignant</div>
        <div className="pricing-desc">Pour les professeurs et formateurs</div>
        <div className="pricing-price">9.99€</div>
        <div className="pricing-period">/mois par classe</div>
        <ul className="pricing-features">
          <li><div className="check">✓</div>Classes illimitées</li>
          <li><div className="check">✓</div>Suivi progression IA</li>
          <li><div className="check">✓</div>Publication de ressources</li>
          <li><div className="check">✓</div>Exercices & corrections</li>
          <li><div className="check">✓</div>Rapports détaillés</li>
          <li><div className="check">✓</div>Support prioritaire</li>
        </ul>
        <button className="btn btn-outline" style={{"width":"100%","justifyContent":"center"}} onClick={() => handleOpenModal('teacher')}>Créer un compte enseignant</button>
      </div>
    </div>
  </section>

  
  <section id="cta-section">
    <div className="cta-box">
      <div className="cta-orb" style={{"top":"-60px","right":"-60px","width":"280px","height":"280px","background":"radial-gradient(circle,rgba(26,145,240,.3),transparent 70%)"}}></div>
      <div className="cta-orb" style={{"bottom":"-50px","left":"-40px","width":"240px","height":"240px","background":"radial-gradient(circle,rgba(56,189,248,.2),transparent 70%)"}}></div>
      <h2>Prêt à transformer<br/>votre façon d'apprendre ?</h2>
      <p>Rejoignez étudiants et enseignants qui réussissent mieux ensemble. Gratuit pour toujours.</p>
      <div className="cta-btns">
        <button className="btn btn-white btn-lg" onClick={() => handleOpenModal('student')}>Commencer gratuitement →</button>
        <button className="btn btn-ghost btn-lg" onClick={() => handleOpenModal('teacher')}>Espace enseignant</button>
      </div>
    </div>
  </section>

  
  <footer>
    <div className="footer-grid">
      <div>
        <div className="footer-logo-wrap"><div className="logo-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg></div>StudyPlanner</div>
        <p className="footer-desc">La plateforme éducative intelligente pour étudiants et enseignants. Planifiez, enseignez et saisissez les opportunités.</p>
      </div>
      <div className="footer-col"><h5>Étudiant</h5><ul><li><a href="#">Gestion des tâches</a></li><li><a href="#">Calendrier examens</a></li><li><a href="#">Pomodoro</a></li><li><a href="#">Assistant IA</a></li></ul></div>
      <div className="footer-col"><h5>Enseignant</h5><ul><li><a href="#">Mes classes</a></li><li><a href="#">Ressources</a></li><li><a href="#">Suivi élèves</a></li><li><a href="#">Exercices</a></li></ul></div>
      <div className="footer-col"><h5>Ressources</h5><ul><li><a href="#">Opportunités</a></li><li><a href="#">Blog</a></li><li><a href="#">Documentation</a></li><li><a href="#">Support</a></li></ul></div>
    </div>
    <div className="footer-bottom"><span>© 2026 StudyPlanner — Tous droits réservés</span><span>Fait avec ❤️ pour la communauté étudiante</span></div>
  </footer>
</div>


<div className={`modal-overlay ${authModalOpen ? "open" : ""}`} id="auth-modal" onClick={(e) => { if (e.target === e.currentTarget) handleCloseModal(); }}>
  <div className="modal">
    <button className="modal-close" onClick={handleCloseModal}>✕</button>
    <h3>Bienvenue sur StudyPlanner !</h3>
    <p className="sub">Rejoignez la plateforme éducative intelligente.</p>
    <div className="modal-tabs-wrap">
      <button className={`modal-tab ${authTab === "login" ? "active" : ""}`} onClick={() => setAuthTab("login")} id="mtab-login">Se connecter</button>
      <button className={`modal-tab ${authTab === "signup" ? "active" : ""}`} onClick={() => setAuthTab("signup")} id="mtab-signup">S'inscrire</button>
    </div>
    <div id="mform-login" style={{ display: authTab === "login" ? "block" : "none" }}>
      <div className="form-group"><label>Email</label><input type="email" className="form-input" placeholder="vous@exemple.com" value={email} onChange={e => setEmail(e.target.value)}/></div>
      <div className="form-group"><label>Mot de passe</label><input type="password" className="form-input" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)}/></div>
      <button className="form-submit" onClick={() => handleLogin()}>Se connecter →</button>
      <div id="login-role" style={{"marginTop":"14px","display":"flex","gap":"10px"}}>
        <button className="btn btn-outline btn-sm" style={{"flex":"1","justifyContent":"center"}} onClick={() => handleLogin('student')}>👩🎓 Étudiant démo</button>
        <button className="btn btn-outline btn-sm" style={{"flex":"1","justifyContent":"center"}} onClick={() => handleLogin('teacher')}>👨🏫 Enseignant démo</button>
      </div>
    </div>
    <div id="mform-signup" style={{ display: authTab === "signup" ? "block" : "none" }}>
      <div className="form-group"><label>Nom complet</label><input type="text" className="form-input" placeholder="Votre nom" value={name} onChange={e => setName(e.target.value)}/></div>
      <div className="form-group"><label>Email</label><input type="email" className="form-input" placeholder="vous@exemple.com" value={email} onChange={e => setEmail(e.target.value)}/></div>
      <div className="form-group"><label>Mot de passe</label><input type="password" className="form-input" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)}/></div>
      <div className="form-group"><label>Vous êtes</label>
        <select className="form-input" id="role-select" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="student">👩🎓 Étudiant(e)</option>
          <option value="teacher">👨🏫 Enseignant(e)</option>
        </select>
      </div>
      <div id="inst-group" style={{ display: role === "teacher" ? "block" : "none" }} className="form-group"><label>Établissement</label><input type="text" className="form-input" placeholder="Université / École"/></div>
      <div id="subj-group" style={{ display: role === "teacher" ? "block" : "none" }} className="form-group"><label>Matière(s) enseignée(s)</label><input type="text" className="form-input" placeholder="Ex: Algorithmique, Maths..."/></div>
      <button className="form-submit" onClick={() => handleLogin()}>Créer mon compte →</button>
    </div>
  </div>
</div>

    </>
  );
}
