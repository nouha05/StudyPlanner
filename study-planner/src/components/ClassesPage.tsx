import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../lib/api';

interface Class {
  id: number; name: string; subject: string;
  invite_code: string; member_count: number;
  teacher_name?: string; description?: string;
}

const GRADIENTS = [
  'linear-gradient(135deg,#1A91F0,#7C3AED)',
  'linear-gradient(135deg,#0EA5E9,#10B981)',
  'linear-gradient(135deg,#F59E0B,#EF4444)',
  'linear-gradient(135deg,#8B5CF6,#EC4899)'
];

function getGradient(id: number) {
  return GRADIENTS[id % GRADIENTS.length];
}

export default function ClassesPage() {
  const { user } = useAuth();
  const [classes, setClasses] = useState<Class[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [newClass, setNewClass] = useState({ name:'', subject:'', description:'' });
  const [copied, setCopied] = useState<number|null>(null);

  useEffect(() => { fetchClasses(); }, []);

  async function fetchClasses() {
    const data = await api.get('/classes');
    setClasses(data.classes || []);
  }

  async function createClass() {
    if (!newClass.name) return;
    await api.post('/classes', newClass);
    setShowCreate(false);
    setNewClass({ name:'', subject:'', description:'' });
    fetchClasses();
  }

  async function joinClass() {
    if (!joinCode) return;
    try {
      await api.post('/classes/join', { invite_code: joinCode });
      setShowJoin(false); setJoinCode(''); fetchClasses();
    } catch (e: any) { alert(e.message || 'Code invalide'); }
  }

  async function leaveClass(id: number) {
    if (!confirm('Quitter cette classe ?')) return;
    await api.delete(`/classes/${id}/leave`); fetchClasses();
  }

  async function deleteClass(id: number) {
    if (!confirm('Supprimer cette classe ?')) return;
    await api.delete(`/classes/${id}`); fetchClasses();
  }

  function copyCode(code: string, id: number) {
    navigator.clipboard.writeText(code);
    setCopied(id); setTimeout(() => setCopied(null), 2000);
  }

  const isTeacher = user?.role === 'teacher';

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
        <h1 className="text-2xl font-bold font-sora text-gray-800">
          {isTeacher ? 'Mes classes' : 'Mes cours'}
        </h1>
        {isTeacher ? (
          <button onClick={() => setShowCreate(true)} className="btn btn-primary">
            ➕ Nouvelle classe
          </button>
        ) : (
          <button onClick={() => setShowJoin(true)} className="btn btn-primary">
            Rejoindre une classe
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {classes.map(cls => {
          const grad = getGradient(cls.id);
          // Fake progress for visual completeness as per the model mockup
          const progress = 40 + (cls.id * 13) % 40; 
          
          return (
            <div key={cls.id} className="class-card">
              <div style={{width: '100%', height: '6px', borderRadius: '50px', background: grad, marginBottom: '16px'}}></div>
              <div className="class-name">{cls.name}</div>
              <div className="class-meta">
                {cls.subject || 'Général'} • {cls.member_count} étudiant{cls.member_count !== 1 ? 's' : ''}
              </div>
              
              {!isTeacher && cls.teacher_name && (
                <div style={{fontSize: '.82rem', color: 'var(--slate)', marginBottom: '10px'}}>
                  par {cls.teacher_name}
                </div>
              )}

              {cls.description && (
                <div style={{fontSize: '.88rem', color: 'var(--slate)', marginBottom: '16px', lineHeight: 1.5}}>
                  {cls.description}
                </div>
              )}

              <div className="class-progress-label">
                <span>Progression</span>
                <span>{progress}%</span>
              </div>
              <div className="progress-bar" style={{marginBottom: '16px'}}>
                <div className="progress-fill" style={{width: progress + '%', background: grad}}></div>
              </div>

              {isTeacher && (
                <div style={{fontSize: '.82rem', background: 'var(--card)', padding: '10px', borderRadius: '8px', marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <span className="font-mono text-blue-700 font-bold">Code: {cls.invite_code}</span>
                  <button onClick={() => copyCode(cls.invite_code, cls.id)} className="text-blue-600 font-semibold" style={{cursor: 'pointer'}}>
                    {copied === cls.id ? '✓ Copié' : 'Copier'}
                  </button>
                </div>
              )}

              <div style={{display: 'flex', gap: '8px', marginTop: 'auto'}}>
                {isTeacher ? (
                  <>
                    <button className="btn btn-outline btn-sm" style={{flex: 1, justifyContent: 'center'}}>👥 Élèves</button>
                    <button onClick={() => deleteClass(cls.id)} className="btn btn-sm" style={{flex: 1, justifyContent: 'center', background: '#FEE2E2', color: '#DC2626'}}>Supprimer</button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-outline btn-sm" style={{flex: 1, justifyContent: 'center'}}>📚 Cours</button>
                    <button onClick={() => leaveClass(cls.id)} className="btn btn-sm" style={{flex: 1, justifyContent: 'center', background: '#F1F5F9', color: '#64748B'}}>Quitter</button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      {classes.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          {isTeacher ? "Vous n'avez pas encore créé de classe." : "Vous n'avez pas encore rejoint de classe."}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="font-semibold text-lg mb-4 font-sora">Créer une classe</h2>
            <input placeholder="Nom (ex: Informatique L3) *" value={newClass.name}
              onChange={e => setNewClass({...newClass, name: e.target.value})}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 mb-3 text-sm" />
            <input placeholder="Matière" value={newClass.subject}
              onChange={e => setNewClass({...newClass, subject: e.target.value})}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 mb-3 text-sm" />
            <textarea placeholder="Description" value={newClass.description}
              onChange={e => setNewClass({...newClass, description: e.target.value})}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 mb-4 text-sm" rows={3} />
            <div className="flex gap-2">
              <button onClick={() => setShowCreate(false)}
                className="flex-1 btn btn-outline" style={{justifyContent: 'center'}}>Annuler</button>
              <button onClick={createClass}
                className="flex-1 btn btn-primary" style={{justifyContent: 'center'}}>Créer</button>
            </div>
          </div>
        </div>
      )}

      {showJoin && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="font-semibold text-lg mb-2 font-sora">Rejoindre une classe</h2>
            <p className="text-sm text-gray-500 mb-4">Entrez le code fourni par votre enseignant.</p>
            <input placeholder="Ex: ABCDEF" value={joinCode}
              onChange={e => setJoinCode(e.target.value.toUpperCase())}
              className="w-full border border-gray-300 rounded-lg px-3 py-3 mb-4 text-center font-mono tracking-widest text-lg font-bold bg-gray-50 uppercase" />
            <div className="flex gap-2">
              <button onClick={() => setShowJoin(false)}
                className="flex-1 btn btn-outline" style={{justifyContent: 'center'}}>Annuler</button>
              <button onClick={joinClass}
                className="flex-1 btn btn-primary" style={{justifyContent: 'center'}}>Rejoindre</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}