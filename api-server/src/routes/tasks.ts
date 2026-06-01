import { Router } from 'express';
import db from '../db';
import { authMiddleware, AuthRequest } from '../middlewares/auth';
import { Response } from 'express';

const router = Router();

router.use(authMiddleware);

router.get('/tasks', (req: AuthRequest, res: Response) => {
  const tasks = db.prepare('SELECT * FROM tasks WHERE user_id = ?').all(req.userId);
  res.json({ success: true, data: tasks });
});

router.post('/tasks', (req: AuthRequest, res: Response) => {
  const { title, subject, due_date, priority, status, exam_id } = req.body;
  try {
    const stmt = db.prepare('INSERT INTO tasks (user_id, title, subject, due_date, priority, status, exam_id) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const result = stmt.run(req.userId, title, subject || '', due_date || null, priority || 'medium', status || 'todo', exam_id || null);
    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid);
    res.json({ success: true, data: task });
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
});

router.put('/tasks/:id', (req: AuthRequest, res: Response) => {
  const { title, subject, due_date, priority, status, exam_id } = req.body;
  try {
    db.prepare('UPDATE tasks SET title=?, subject=?, due_date=?, priority=?, status=?, exam_id=? WHERE id=? AND user_id=?')
      .run(title, subject, due_date, priority, status, exam_id, req.params.id, req.userId);
    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
    res.json({ success: true, data: task });
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
});

router.delete('/tasks/:id', (req: AuthRequest, res: Response) => {
  db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
  res.json({ success: true, data: null });
});

export default router;