import { Router } from 'express';
import db from '../db';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

// GET /api/news
router.get('/', authMiddleware, (req, res) => {
  const userId = (req as any).user.id;
  const { category, class_id } = req.query;

  let query = `
    SELECT n.*, u.display_name as author_name, u.role as author_role,
           c.name as class_name
    FROM news n
    JOIN users u ON u.id = n.author_id
    LEFT JOIN classes c ON c.id = n.class_id
    WHERE (
      n.is_public = 1 OR n.author_id = ?
      OR n.class_id IN (
        SELECT class_id FROM class_members WHERE student_id = ?
        UNION SELECT id FROM classes WHERE teacher_id = ?
      )
    )
  `;
  const params: any[] = [userId, userId, userId];
  if (category) { query += ' AND n.category = ?'; params.push(category); }
  if (class_id) { query += ' AND n.class_id = ?'; params.push(class_id); }
  query += ' ORDER BY n.created_at DESC LIMIT 50';

  res.json({ success: true, data: { news: db.prepare(query).all(...params) } });
});

// POST /api/news
router.post('/', authMiddleware, (req, res) => {
  const userId = (req as any).user.id;
  const { title, content, category, link, class_id, is_public } = req.body;
  const valid = ['cours','hackathon','certification','opportunite','annonce'];
  if (!title || !content || !valid.includes(category))
    return res.status(400).json({ error: 'Données invalides' });

  if (class_id) {
    const member = db.prepare(`
      SELECT 1 FROM class_members WHERE class_id = ? AND student_id = ?
      UNION SELECT 1 FROM classes WHERE id = ? AND teacher_id = ?
    `).get(class_id, userId, class_id, userId);
    if (!member) return res.status(403).json({ error: 'Non membre de cette classe' });
  }

  const result = db.prepare(`
    INSERT INTO news (title, content, category, link, author_id, class_id, is_public)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(title, content, category, link || null,
         userId, class_id || null, is_public !== false ? 1 : 0);

  const item = db.prepare(`
    SELECT n.*, u.display_name as author_name, u.role as author_role
    FROM news n JOIN users u ON u.id = n.author_id WHERE n.id = ?
  `).get(result.lastInsertRowid);
  res.status(201).json({ success: true, data: { news: item } });
});

// PUT /api/news/:id
router.put('/:id', authMiddleware, (req, res) => {
  const userId = (req as any).user.id;
  const item = db.prepare('SELECT * FROM news WHERE id = ?').get(req.params.id) as any;
  if (!item) return res.status(404).json({ error: 'Introuvable' });
  if (item.author_id !== userId) return res.status(403).json({ error: 'Non autorisé' });
  const { title, content, category, link, is_public } = req.body;
  db.prepare(`UPDATE news SET title=?,content=?,category=?,link=?,is_public=? WHERE id=?`)
    .run(title??item.title, content??item.content, category??item.category,
         link??item.link, is_public!==undefined?(is_public?1:0):item.is_public, req.params.id);
  res.json({ success: true, data: null });
});

// DELETE /api/news/:id
router.delete('/:id', authMiddleware, (req, res) => {
  const userId = (req as any).user.id;
  const item = db.prepare('SELECT * FROM news WHERE id = ?').get(req.params.id) as any;
  if (!item) return res.status(404).json({ error: 'Introuvable' });
  if (item.author_id !== userId) return res.status(403).json({ error: 'Non autorisé' });
  db.prepare('DELETE FROM news WHERE id = ?').run(req.params.id);
  res.json({ success: true, data: null });
});

export default router;