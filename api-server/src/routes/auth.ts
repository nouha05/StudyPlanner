import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db';
import { authMiddleware, AuthRequest } from '../middlewares/auth';
import { Response } from 'express';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'secret123';
const VALID_ROLES = ['student', 'teacher'];

router.post('/auth/signup', async (req, res) => {
  const { email, password, display_name, role } = req.body;
  try {
    const hashed = await bcrypt.hash(password, 10);
    const userRole = VALID_ROLES.includes(role) ? role : 'student';
    const stmt = db.prepare('INSERT INTO users (email, password, display_name, role) VALUES (?, ?, ?, ?)');
    const result = stmt.run(email, hashed, display_name, userRole);
    const user = db.prepare('SELECT id, email, display_name, role, created_at FROM users WHERE id = ?').get(result.lastInsertRowid);
    const token = jwt.sign(
      { id: (user as any).id, email: (user as any).email, role: (user as any).role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({ success: true, data: { token, user } });
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
});

router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
    if (!user) return res.status(400).json({ success: false, error: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ success: false, error: 'Invalid credentials' });
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    const { password: _, ...userWithoutPassword } = user;
    res.json({ success: true, data: { token, user: userWithoutPassword } });
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
});

router.post('/auth/logout', (req, res) => {
  res.json({ success: true, data: null });
});

router.get('/auth/me', authMiddleware, (req: AuthRequest, res: Response) => {
  const user = db.prepare('SELECT id, email, display_name, role, created_at FROM users WHERE id = ?').get(req.userId);
  if (!user) return res.status(404).json({ success: false, error: 'User not found' });
  res.json({ success: true, data: { user } });
});

router.patch('/api/users/role', authMiddleware, (req: AuthRequest, res: Response) => {
  const userId = req.userId!;
  const { role } = req.body as { role: string };
  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({ success: false, error: "Role must be 'student' or 'teacher'." });
  }
  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, userId);
  const user = db.prepare('SELECT id, email, display_name, role FROM users WHERE id = ?').get(userId);
  res.json({ success: true, data: { user } });
});

export default router;