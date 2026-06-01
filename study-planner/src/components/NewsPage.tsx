import { useState, useEffect } from 'react';
import { api } from '../lib/api';

const CATEGORIES = [
  { value: '', label: 'Toutes les catégories', emoji: '🌍', catClass: 'badge-blue' },
  { value: 'cours', label: 'Cours en ligne', emoji: '🎓', catClass: 'badge-purple' },
  { value: 'hackathon', label: 'Hackathon', emoji: '💻', catClass: 'badge-blue' },
  { value: 'certification', label: 'Certification', emoji: '☁️', catClass: 'badge-green' },
  { value: 'opportunite', label: 'Bourse', emoji: '💰', catClass: 'badge-amber' },
  { value: 'annonce', label: 'Actualité', emoji: '📰', catClass: 'badge-slate' },
];

interface NewsItem {
  id: number; title: string; content: string; category: string;
  link?: string; author_name: string; author_role: string;
  class_name?: string; created_at: string;
}

export default function NewsPage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [filter, setFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title:'', content:'', category:'cours', link:'', is_public: true
  });

  useEffect(() => { fetchNews(); }, [filter]);

  async function fetchNews() {
    const params = filter ? `?category=${filter}` : '';
    const data = await api.get(`/news${params}`);
    setNews(data.news || []);
  }

  async function createNews() {
    if (!form.title || !form.content) {
      setError('Le titre et la description sont requis.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.post('/news', form);
      setShowCreate(false);
      setForm({ title:'', content:'', category:'cours', link:'', is_public: true });
      fetchNews();
    } catch (e: any) {
      setError(e.message || 'Erreur lors de la publication. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  }

  function getCatMeta(value: string) {
    return CATEGORIES.find(c => c.value === value) || CATEGORIES[0];
  }

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `il y a ${mins}min`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `il y a ${hrs}h`;
    return `il y a ${Math.floor(hrs / 24)}j`;
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="widget" style={{ marginBottom: '20px' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: '16px' }}>
          <div>
            <div className="widget-title" style={{ margin: 0 }}>🌍 Toutes les opportunités</div>
            <div style={{ color: 'var(--slate)', fontSize: '.85rem', marginTop: '4px' }}>Mises à jour quotidiennement</div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <select 
              className="border border-[#E2E8F0] rounded-[10px] bg-white px-3 py-2 text-[.85rem]" 
              value={filter} 
              onChange={e => setFilter(e.target.value)}
            >
              {CATEGORIES.map(cat => <option key={cat.value} value={cat.value}>{cat.label}</option>)}
            </select>
            <button onClick={() => setShowCreate(true)} className="btn btn-outline btn-sm">+ Publier</button>
          </div>
        </div>
        
        <div>
          {news.map(item => {
            const cat = getCatMeta(item.category);
            return (
              <div key={item.id} className="opportunity-card">
                <div className="opp-left">{cat.emoji}</div>
                <div className="opp-body">
                  <span className={`opp-cat badge ${cat.catClass || 'badge-blue'}`}>{cat.label}</span>
                  <div className="opp-title">{item.title}</div>
                  <div className="opp-desc">{item.content}</div>
                  <div className="opp-meta">
                    <span>📅 {timeAgo(item.created_at)}</span>
                    {item.class_name && <span>· {item.class_name}</span>}
                    {item.author_name && <span>· par {item.author_name} ({item.author_role === 'teacher' ? 'Enseignant' : 'Élève'})</span>}
                  </div>
                </div>
                <div className="opp-right">
                  {item.link ? (
                    <a href={item.link} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm w-full text-center block">S'inscrire →</a>
                  ) : (
                    <button className="btn btn-primary btn-sm">S'inscrire →</button>
                  )}
                  <button className="btn btn-outline btn-sm">💾 Sauver</button>
                </div>
              </div>
            )
          })}
          {news.length === 0 && (
             <div className="text-center py-12 text-gray-400">Aucune opportunité</div>
          )}
        </div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <h2 className="font-semibold text-lg mb-4 font-sora">Publier une opportunité</h2>
            <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 mb-3 text-sm">
              {CATEGORIES.slice(1).map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
            <input placeholder="Titre *" value={form.title}
              onChange={e => setForm({...form, title: e.target.value})}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 mb-3 text-sm" />
            <textarea placeholder="Description *" value={form.content}
              onChange={e => setForm({...form, content: e.target.value})}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 mb-3 text-sm" rows={4} />
            <input placeholder="Lien (optionnel)" value={form.link}
              onChange={e => setForm({...form, link: e.target.value})}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 mb-3 text-sm" />
            <label className="flex items-center gap-2 text-sm text-gray-600 mb-4">
              <input type="checkbox" checked={form.is_public}
                onChange={e => setForm({...form, is_public: e.target.checked})} />
              Visible par tous (public)
            </label>
            <div className="flex gap-2">
              <button onClick={() => setShowCreate(false)}
                className="flex-1 btn btn-outline" style={{justifyContent: 'center'}}>Annuler</button>
              <button onClick={createNews}
                className="flex-1 btn btn-primary" style={{justifyContent: 'center'}}>Publier</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}