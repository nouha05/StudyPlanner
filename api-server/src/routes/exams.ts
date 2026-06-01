import { Router } from 'express';
import db from '../db';
import { authMiddleware, AuthRequest } from '../middlewares/auth';
import { Response } from 'express';

const router = Router();

router.use(authMiddleware);

router.get('/exams', (req: AuthRequest, res: Response) => {
  const exams = db.prepare('SELECT * FROM exams WHERE user_id = ?').all(req.userId);
  const result = exams.map((exam: any) => ({
    ...exam,
    task_ids: db.prepare('SELECT id FROM tasks WHERE exam_id = ?').all(exam.id).map((t: any) => t.id)
  }));
  res.json({ success: true, data: result });
});

router.post('/exams', (req: AuthRequest, res: Response) => {
  const { subject, date, notes, task_ids } = req.body;
  try {
    const stmt = db.prepare('INSERT INTO exams (user_id, subject, exam_date, notes) VALUES (?, ?, ?, ?)');
    const result = stmt.run(req.userId, subject, date, notes || '');
    const exam = db.prepare('SELECT * FROM exams WHERE id = ?').get(result.lastInsertRowid) as any;
    res.json({ success: true, data: { ...exam, task_ids: [] } });
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
});

router.put('/exams/:id', (req: AuthRequest, res: Response) => {
  const { subject, date, notes } = req.body;
  try {
    db.prepare('UPDATE exams SET subject=?, exam_date=?, notes=? WHERE id=? AND user_id=?')
      .run(subject, date, notes, req.params.id, req.userId);
    const exam = db.prepare('SELECT * FROM exams WHERE id = ?').get(req.params.id) as any;
    const task_ids = db.prepare('SELECT id FROM tasks WHERE exam_id = ?').all(exam.id).map((t: any) => t.id);
    res.json({ success: true, data: { ...exam, task_ids } });
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
});

router.delete('/exams/:id', (req: AuthRequest, res: Response) => {
  db.prepare('DELETE FROM exams WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
  res.json({ success: true, data: null });
});

export default router;