import { Router, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../lib/prisma';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';
import { walletService } from '../services/walletService';
import { sendDepositApprovedEmail } from '../utils/email';
import { logger } from '../utils/logger';

const router = Router();
router.use(authenticate, requireAdmin);

const logAdminAction = async (adminId: string, action: string, target?: string, details?: string, ip?: string) => {
  await prisma.adminLog.create({ data: { adminId, action, target, details, ipAddress: ip } });
};

// GET /api/admin/users
router.get('/users', async (req: AuthRequest, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const search = req.query.search as string;

  const where = search ? {
    OR: [
      { email: { contains: search, mode: 'insensitive' as const } },
      { firstName: { contains: search, mode: 'insensitive' as const } },
      { lastName: { contains: search, mode: 'insensitive' as const } },
    ],
  } : {};

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true, email: true, firstName: true, lastName: true,
        role: true, isActive: true, isFrozen: true, isEmailVerified: true,
        createdAt: true,
        wallet: { select: { address: true, usdtBalance: true, balance: true } },
        _count: { select: { deposits: true, sentTransactions: true } },
      },
    }),
  ]);

  res.json({ success: true, data: { users, pagination: { total, page, limit, pages: Math.ceil(total / limit) } } });
});

// POST /api/admin/freeze-user
router.post('/freeze-user', [body('userId').notEmpty(), body('freeze').isBoolean()], async (req: AuthRequest, res: Response): Promise<void> => {
  const { userId, freeze } = req.body;
  await prisma.user.update({ where: { id: userId }, data: { isFrozen: freeze } });
  await logAdminAction(req.user!.id, freeze ? 'FREEZE_USER' : 'UNFREEZE_USER', userId, undefined, req.ip);
  res.json({ success: true, message: `User ${freeze ? 'frozen' : 'unfrozen'} successfully` });
});

// GET /api/admin/deposits
router.get('/deposits', async (req: AuthRequest, res: Response): Promise<void> => {
  const status = req.query.status as string;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  const where = status ? { status: status as any } : {};
  const [total, deposits] = await Promise.all([
    prisma.deposit.count({ where }),
    prisma.deposit.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { email: true, firstName: true, lastName: true } } },
    }),
  ]);

  res.json({ success: true, data: { deposits, pagination: { total, page, limit, pages: Math.ceil(total / limit) } } });
});

// POST /api/admin/approve-deposit
router.post('/approve-deposit', [
  body('depositId').notEmpty(),
  body('exchangeRate').isFloat({ min: 0 }),
  body('adminNote').optional().isString(),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return;
  }

  const { depositId, exchangeRate, adminNote } = req.body;

  const deposit = await prisma.deposit.findUnique({
    where: { id: depositId },
    include: { user: true },
  });

  if (!deposit) {
    res.status(404).json({ success: false, message: 'Deposit not found' });
    return;
  }

  if (deposit.status !== 'UNDER_REVIEW' && deposit.status !== 'PENDING') {
    res.status(400).json({ success: false, message: 'Deposit cannot be approved at this stage' });
    return;
  }

  const rate = parseFloat(exchangeRate);
  const convertedAmount = parseFloat((deposit.amount * rate).toFixed(6));

  // Update deposit record
  await prisma.deposit.update({
    where: { id: depositId },
    data: {
      status: 'APPROVED',
      approvedBy: req.user!.id,
      approvedAt: new Date(),
      convertedAmount,
      exchangeRate: rate,
      adminNote,
    },
  });

  // Credit user wallet with USDT
  await walletService.creditUSDT(deposit.userId, convertedAmount);

  // Create transaction record
  await prisma.transaction.create({
    data: {
      type: 'DEPOSIT',
      status: 'CONFIRMED',
      amount: convertedAmount,
      currency: 'USDT',
      receiverId: deposit.userId,
      receiverAddress: (await prisma.wallet.findUnique({ where: { userId: deposit.userId } }))?.address || '',
      note: `Fiat deposit approved. $${deposit.amount} ${deposit.currency} → ${convertedAmount} USDT @ rate ${rate}`,
    },
  });

  // Notify user via email
  sendDepositApprovedEmail(deposit.user.email, deposit.amount, convertedAmount).catch(() => {});

  await logAdminAction(req.user!.id, 'APPROVE_DEPOSIT', depositId, `Credited ${convertedAmount} USDT`, req.ip);

  logger.info(`Admin ${req.user!.email} approved deposit ${depositId}: ${convertedAmount} USDT`);

  res.json({
    success: true,
    message: `Deposit approved. ${convertedAmount} USDT credited to user.`,
    data: { depositId, convertedAmount, exchangeRate: rate },
  });
});

// POST /api/admin/reject-deposit
router.post('/reject-deposit', [body('depositId').notEmpty(), body('adminNote').optional()], async (req: AuthRequest, res: Response): Promise<void> => {
  const { depositId, adminNote } = req.body;

  await prisma.deposit.update({
    where: { id: depositId },
    data: { status: 'REJECTED', adminNote, approvedBy: req.user!.id, approvedAt: new Date() },
  });

  await logAdminAction(req.user!.id, 'REJECT_DEPOSIT', depositId, adminNote, req.ip);
  res.json({ success: true, message: 'Deposit rejected' });
});

// GET /api/admin/transactions
router.get('/transactions', async (req: AuthRequest, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  const [total, transactions] = await Promise.all([
    prisma.transaction.count(),
    prisma.transaction.findMany({
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        sender: { select: { email: true, firstName: true, lastName: true } },
        receiver: { select: { email: true, firstName: true, lastName: true } },
      },
    }),
  ]);

  res.json({ success: true, data: { transactions, pagination: { total, page, limit, pages: Math.ceil(total / limit) } } });
});

// GET /api/admin/analytics
router.get('/analytics', async (_req: AuthRequest, res: Response): Promise<void> => {
  const [
    totalUsers,
    totalDeposits,
    pendingDeposits,
    approvedDeposits,
    totalTransactions,
    frozenAccounts,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'USER' } }),
    prisma.deposit.count(),
    prisma.deposit.count({ where: { status: { in: ['PENDING', 'UNDER_REVIEW'] } } }),
    prisma.deposit.count({ where: { status: 'APPROVED' } }),
    prisma.transaction.count(),
    prisma.user.count({ where: { isFrozen: true } }),
  ]);

  const totalUSDTDeposited = await prisma.deposit.aggregate({
    _sum: { convertedAmount: true },
    where: { status: 'APPROVED' },
  });

  const totalUSDTSent = await prisma.transaction.aggregate({
    _sum: { amount: true },
    where: { type: 'SEND', currency: 'USDT' },
  });

  res.json({
    success: true,
    data: {
      totalUsers,
      totalDeposits,
      pendingDeposits,
      approvedDeposits,
      totalTransactions,
      frozenAccounts,
      totalUSDTDeposited: totalUSDTDeposited._sum.convertedAmount || 0,
      totalUSDTSent: totalUSDTSent._sum.amount || 0,
    },
  });
});

// GET /api/admin/logs
router.get('/logs', async (_req: AuthRequest, res: Response): Promise<void> => {
  const logs = await prisma.adminLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { admin: { select: { email: true, firstName: true, lastName: true } } },
  });
  res.json({ success: true, data: logs });
});

// PATCH /api/admin/users/:id/role - Update user role
router.patch('/users/:id/role', [
  body('role').isIn(['USER', 'SUPPORT', 'MANAGER', 'ADMIN'])
], async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { role } = req.body;

  const user = await prisma.user.update({
    where: { id },
    data: { role }
  });

  await logAdminAction(req.user!.id, 'UPDATE_USER_ROLE', id, `Updated role to ${role}`, req.ip);

  res.json({ success: true, message: `User role updated to ${role} successfully.`, data: user });
});

// GET /api/admin/cms - Retrieve all CMS Content keys
router.get('/cms', async (_req: AuthRequest, res: Response): Promise<void> => {
  const contents = await prisma.cMSContent.findMany();
  res.json({ success: true, data: contents });
});

// POST /api/admin/cms - Upsert CMS Content keys
router.post('/cms', [
  body('key').notEmpty(),
  body('title').notEmpty(),
  body('content').notEmpty(),
  body('type').optional().isString()
], async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return;
  }

  const { key, title, content, type = 'text' } = req.body;

  const cms = await prisma.cMSContent.upsert({
    where: { key },
    update: { title, content, type },
    create: { key, title, content, type }
  });

  await logAdminAction(req.user!.id, 'UPSERT_CMS_CONTENT', key, `Title: ${title}`, req.ip);

  res.json({ success: true, message: 'CMS content saved successfully.', data: cms });
});

export default router;
