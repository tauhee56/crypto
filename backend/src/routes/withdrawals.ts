import { Router, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../lib/prisma';
import { createError } from '../middleware/errorHandler';
import { AuthRequest, authenticate } from '../middleware/auth';
import { walletService } from '../services/walletService';

const router = Router();

// GET /api/withdrawals - Get user's withdrawals
router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const { status, skip = 0, take = 10 } = req.query;

  const withdrawals = await prisma.withdrawal.findMany({
    where: {
      userId,
      ...(status && { status: status as any })
    },
    skip: Number(skip),
    take: Number(take),
    orderBy: { createdAt: 'desc' }
  });

  res.json({ success: true, data: withdrawals });
});

// POST /api/withdrawals - Request withdrawal (Debits balance immediately)
router.post('/', [
  authenticate,
  body('amount').isFloat({ min: 0.01 }),
  body('walletAddress').trim().notEmpty(),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return;
  }

  const userId = req.user?.id;
  const { amount, walletAddress, currency = 'USDT' } = req.body;

  try {
    // debitUSDT checks balance and throws if insufficient, decrementing it
    await walletService.debitUSDT(userId!, parseFloat(amount));

    const withdrawal = await prisma.withdrawal.create({
      data: {
        userId: userId!,
        amount: parseFloat(amount),
        currency,
        walletAddress,
        status: 'PENDING'
      }
    });

    // Create log activity
    await prisma.userActivity.create({
      data: {
        userId: userId!,
        action: 'REQUEST_WITHDRAWAL',
        details: `Requested withdrawal of ${amount} USDT to ${walletAddress}`,
        ipAddress: req.ip
      }
    });

    res.status(201).json({ success: true, data: withdrawal });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message || 'Withdrawal failed' });
  }
});

// GET /api/withdrawals/:id - Get withdrawal details
router.get('/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const { id } = req.params;

  const withdrawal = await prisma.withdrawal.findUnique({
    where: { id }
  });

  if (!withdrawal) {
    res.status(404).json({ success: false, message: 'Withdrawal not found' });
    return;
  }

  if (withdrawal.userId !== userId && req.user?.role === 'USER') {
    res.status(403).json({ success: false, message: 'Access denied' });
    return;
  }

  res.json({ success: true, data: withdrawal });
});

export default router;
