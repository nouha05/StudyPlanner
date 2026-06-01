import { Router } from 'express';
import authRoutes from './auth';
import classesRoutes from './classes';
import examsRoutes from './exams';
import healthRoutes from './health';
import newsRoutes from './news';
import tasksRoutes from './tasks';
import aiRoutes from './ai';

const router = Router();

router.use('/', authRoutes);
router.use('/classes', classesRoutes);
router.use('/', examsRoutes);
router.use('/', healthRoutes);
router.use('/news', newsRoutes);
router.use('/', tasksRoutes);
router.use('/', aiRoutes);

export default router;
