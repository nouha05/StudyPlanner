import { Router } from 'express';
import { randomBytes } from 'crypto';
import db from '../db';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

function generateCode(): string {
  return randomBytes(3).toString('hex').toUpperCase();
}

// GET /api/classes
router.get('/', authMiddleware, (req, res) => {
  const userId = (req as any).user.id;
  const role = (req as any).user.role;

  let classes;
  if (role === 'teacher') {
    classes = db.prepare(`
      SELECT c.*, COUNT(cm.student_id) as member_count
      FROM classes c
      LEFT JOIN class_members cm ON c.id = cm.class_id
      WHERE c.teacher_id = ?
      GROUP BY c.id ORDER BY c.created_at DESC
    `).all(userId);
  } else {
    classes = db.prepare(`
      SELECT c.*, u.display_name as teacher_name,
             COUNT(cm2.student_id) as member_count
      FROM class_members cm
      JOIN classes c ON c.id = cm.class_id
      JOIN users u ON u.id = c.teacher_id
      LEFT JOIN class_members cm2 ON c.id = cm2.class_id
      WHERE cm.student_id = ?
      GROUP BY c.id ORDER BY cm.joined_at DESC
    `).all(userId);
  }
  res.json({ success: true, data: { classes } });
});

// POST /api/classes
router.post('/', authMiddleware, (req, res) => {
  const user = (req as any).user;
  if (user.role !== 'teacher')
    return res.status(403).json({ error: 'Réservé aux enseignants' });

  const { name, subject, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Le nom est requis' });

  const invite_code = generateCode();
  const result = db.prepare(`
    INSERT INTO classes (name, subject, description, invite_code, teacher_id)
    VALUES (?, ?, ?, ?, ?)
  `).run(name, subject || null, description || null, invite_code, user.id);

  const cls = db.prepare('SELECT * FROM classes WHERE id = ?')
    .get(result.lastInsertRowid);
  res.status(201).json({ success: true, data: { class: cls } });
});

// POST /api/classes/join
router.post('/join', authMiddleware, (req, res) => {
  const userId = (req as any).user.id;
  const { invite_code } = req.body;
  if (!invite_code) return res.status(400).json({ error: 'Code requis' });

  const cls = db.prepare('SELECT * FROM classes WHERE invite_code = ?')
    .get(invite_code.toUpperCase());
  if (!cls) return res.status(404).json({ error: 'Code invalide' });
  if ((cls as any).teacher_id === userId)
    return res.status(400).json({ error: 'Vous êtes l\'enseignant de cette classe' });

  try {
    db.prepare(`INSERT INTO class_members (class_id, student_id) VALUES (?, ?)`)
      .run((cls as any).id, userId);
    res.json({ success: true, data: { class: cls } });
  } catch {
    res.status(409).json({ error: 'Vous êtes déjà membre de cette classe' });
  }
});

// GET /api/classes/:id
router.get('/:id', authMiddleware, (req, res) => {
  const cls = db.prepare(`
    SELECT c.*, u.display_name as teacher_name
    FROM classes c JOIN users u ON u.id = c.teacher_id WHERE c.id = ?
  `).get(req.params.id);
  if (!cls) return res.status(404).json({ error: 'Classe introuvable' });

  const members = db.prepare(`
    SELECT u.id, u.display_name as name, u.email, cm.joined_at
    FROM class_members cm JOIN users u ON u.id = cm.student_id
    WHERE cm.class_id = ? ORDER BY cm.joined_at DESC
  `).all(req.params.id);

  res.json({ success: true, data: { class: cls, members } });
});

// DELETE /api/classes/:id
router.delete('/:id', authMiddleware, (req, res) => {
  const user = (req as any).user;
  const cls = db.prepare('SELECT * FROM classes WHERE id = ?')
    .get(req.params.id) as any;
  if (!cls) return res.status(404).json({ error: 'Classe introuvable' });
  if (cls.teacher_id !== user.id) return res.status(403).json({ error: 'Non autorisé' });
  db.prepare('DELETE FROM classes WHERE id = ?').run(req.params.id);
  res.json({ success: true, data: null });
});

// DELETE /api/classes/:id/leave
router.delete('/:id/leave', authMiddleware, (req, res) => {
  const userId = (req as any).user.id;
  db.prepare('DELETE FROM class_members WHERE class_id = ? AND student_id = ?')
    .run(req.params.id, userId);
  res.json({ success: true, data: null });
});

export default router;