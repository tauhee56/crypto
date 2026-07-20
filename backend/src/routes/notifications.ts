import { Router, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../lib/prisma';
import { AuthRequest, authenticate } from '../middleware/auth';

const router = Router();

// GET /api/notifications - Get user notifications
router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const { skip = 0, take = 20, isRead } = req.query;

  const notifications = await prisma.notification.findMany({
    where: {
      userId,
      ...(isRead !== undefined && { isRead: isRead === 'true' })
    },
    skip: Number(skip),
    take: Number(take),
    orderBy: { createdAt: 'desc' }
  });

  res.json({ success: true, data: notifications });
});

// PATCH /api/notifications/:id - Mark notification as read
router.patch('/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const { id } = req.params;

  const notification = await prisma.notification.findUnique({ where: { id } });

  if (!notification || notification.userId !== userId) {
    res.status(403).json({ success: false, message: 'Access denied' });
    return;
  }

  const updated = await prisma.notification.update({
    where: { id },
    data: { isRead: true }
  });

  res.json({ success: true, data: updated });
});

// PATCH /api/notifications/read-all - Mark all as read
router.patch('/read/all', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;

  await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true }
  });

  res.json({ success: true, message: 'All notifications marked as read' });
});

// Admin broadcast
// POST /api/notifications/admin/broadcast - Send broadcast notification
router.post('/admin/broadcast', [
  authenticate,
  body('title').trim().notEmpty(),
  body('message').trim().notEmpty(),
  body('type').isIn(['DEPOSIT', 'WITHDRAWAL', 'TRANSACTION', 'SECURITY', 'PROMO', 'SUPPORT', 'WARNING']),
], async (req: AuthRequest, res: Response): Promise<void> => {
  if (req.user?.role !== 'ADMIN' && req.user?.role !== 'MANAGER') {
    res.status(403).json({ success: false, message: 'Access denied' });
    return;
  }

  const { title, message, type, userIds } = req.body;

  // Get all users or specific users
  const users = await prisma.user.findMany({
    where: userIds ? { id: { in: userIds } } : {}
  });

  const notifications = await Promise.all(
    users.map(user =>
      prisma.notification.create({
        data: {
          userId: user.id,
          title,
          message,
          type
        }
      })
    )
  );

  res.status(201).json({ success: true, data: notifications });
});

export default router;
