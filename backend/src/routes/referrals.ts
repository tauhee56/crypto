import { Router, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../lib/prisma';
import { generateRandomToken } from '../utils/encryption';
import { AuthRequest, authenticate } from '../middleware/auth';

const router = Router();

// GET /api/referrals - Get user's referral info
router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;

  // Get user's referral code
  let user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user?.referralCode) {
    const referralCode = generateRandomToken().substring(0, 8).toUpperCase();
    user = await prisma.user.update({
      where: { id: userId },
      data: { referralCode }
    });
  }

  // Get referral statistics
  const referrals = await prisma.referral.findMany({
    where: { referrerId: userId }
  });

  const totalReward = referrals.reduce((sum, r) => sum + r.reward, 0);
  const activeReferrals = referrals.filter(r => r.status === 'ACTIVE').length;

  res.json({
    success: true,
    data: {
      referralCode: user.referralCode,
      totalReward,
      activeReferrals,
      totalReferrals: referrals.length,
      referrals
    }
  });
});

// POST /api/referrals - Join with referral code
router.post('/', [
  authenticate,
  body('referralCode').trim().notEmpty()
], async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return;
  }

  const userId = req.user?.id;
  const { referralCode } = req.body;

  // Find referrer
  const referrer = await prisma.user.findUnique({
    where: { referralCode }
  });

  if (!referrer) {
    res.status(404).json({ success: false, message: 'Referral code not found' });
    return;
  }

  // Create referral record
  const referral = await prisma.referral.create({
    data: {
      referrerId: referrer.id,
      refereeId: userId,
      referralCode: generateRandomToken().substring(0, 8).toUpperCase(),
      status: 'PENDING'
    }
  });

  // Update user's referredBy
  await prisma.user.update({
    where: { id: userId },
    data: { referredBy: referrer.id }
  });

  res.status(201).json({ success: true, data: referral });
});

// GET /api/referrals/stats - Get referral statistics
router.get('/stats', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;

  const referrals = await prisma.referral.findMany({
    where: { referrerId: userId },
    include: { referrer: true }
  });

  const stats = {
    total: referrals.length,
    active: referrals.filter(r => r.status === 'ACTIVE').length,
    completed: referrals.filter(r => r.status === 'COMPLETED').length,
    pending: referrals.filter(r => r.status === 'PENDING').length,
    totalEarnings: referrals.reduce((sum, r) => sum + r.reward, 0)
  };

  res.json({ success: true, data: { stats, referrals } });
});

export default router;
