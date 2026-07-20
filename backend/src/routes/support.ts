import { Router, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../lib/prisma';
import { AuthRequest, authenticate, requireSupport } from '../middleware/auth';
import { walletService } from '../services/walletService';
import { logger } from '../utils/logger';

const router = Router();

// =========================================================================
// CUSTOMER SIDE ROUTES (Authenticated users)
// =========================================================================

// POST /api/support/tickets - Create support ticket
router.post('/tickets', [
  authenticate,
  body('subject').trim().notEmpty(),
  body('description').trim().notEmpty(),
  body('category').trim().notEmpty(),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return;
  }

  const userId = req.user?.id;
  const { subject, description, category, priority = 'MEDIUM' } = req.body;

  const ticket = await prisma.supportTicket.create({
    data: {
      userId: userId!,
      subject,
      description,
      category,
      priority: priority as any,
      status: 'OPEN'
    }
  });

  // Create log of user activity
  await prisma.userActivity.create({
    data: {
      userId: userId!,
      action: 'CREATE_TICKET',
      details: `Created support ticket: ${subject}`,
      ipAddress: req.ip
    }
  });

  res.status(201).json({ success: true, data: ticket });
});

// GET /api/support/tickets - Get user's tickets
router.get('/tickets', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const { status, skip = 0, take = 20 } = req.query;

  const tickets = await prisma.supportTicket.findMany({
    where: {
      userId,
      ...(status && { status: status as any })
    },
    skip: Number(skip),
    take: Number(take),
    include: { messages: true },
    orderBy: { createdAt: 'desc' }
  });

  res.json({ success: true, data: tickets });
});

// GET /api/support/tickets/:id - Get ticket details
router.get('/tickets/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const { id } = req.params;

  const ticket = await prisma.supportTicket.findUnique({
    where: { id },
    include: { messages: { orderBy: { createdAt: 'asc' } } }
  });

  if (!ticket) {
    res.status(404).json({ success: false, message: 'Ticket not found' });
    return;
  }

  if (ticket.userId !== userId && req.user?.role !== 'SUPPORT' && req.user?.role !== 'ADMIN' && req.user?.role !== 'MANAGER') {
    res.status(403).json({ success: false, message: 'Access denied' });
    return;
  }

  res.json({ success: true, data: ticket });
});

// POST /api/support/tickets/:id/messages - Add message to ticket
router.post('/tickets/:id/messages', [
  authenticate,
  body('message').trim().notEmpty(),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return;
  }

  const userId = req.user?.id;
  const { id } = req.params;
  const { message, attachment } = req.body;

  // Verify access
  const ticket = await prisma.supportTicket.findUnique({ where: { id } });
  if (!ticket || (ticket.userId !== userId && req.user?.role !== 'SUPPORT' && req.user?.role !== 'ADMIN' && req.user?.role !== 'MANAGER')) {
    res.status(403).json({ success: false, message: 'Access denied' });
    return;
  }

  const supportMessage = await prisma.supportMessage.create({
    data: {
      ticketId: id,
      senderId: userId!,
      message,
      ...(attachment && { attachment })
    }
  });

  // Update ticket status if support staff replies
  if (req.user?.role !== 'USER') {
    await prisma.supportTicket.update({
      where: { id },
      data: { status: 'IN_PROGRESS' }
    });
  }

  res.status(201).json({ success: true, data: supportMessage });
});


// =========================================================================
// SUPPORT STAFF SIDE ROUTES (SUPPORT, MANAGER, ADMIN roles only)
// =========================================================================

router.use(authenticate, requireSupport);

// GET /api/support/admin/tickets - Get all tickets (admin/support staff)
router.get('/admin/tickets', async (req: AuthRequest, res: Response): Promise<void> => {
  const { status, category, skip = 0, take = 50 } = req.query;

  const tickets = await prisma.supportTicket.findMany({
    where: {
      ...(status && { status: status as any }),
      ...(category && { category: category as any })
    },
    skip: Number(skip),
    take: Number(take),
    include: { user: { select: { email: true, firstName: true, lastName: true } } },
    orderBy: { createdAt: 'desc' }
  });

  res.json({ success: true, data: tickets });
});

// PATCH /api/support/admin/tickets/:id - Update ticket status / assign
router.patch('/admin/tickets/:id', [
  body('status').optional().isIn(['OPEN', 'IN_PROGRESS', 'WAITING_USER', 'RESOLVED', 'CLOSED']),
  body('assignedTo').optional().isString(),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { status, assignedTo } = req.body;

  const ticket = await prisma.supportTicket.update({
    where: { id },
    data: {
      ...(status && { status }),
      ...(assignedTo && { assignedTo })
    }
  });

  res.json({ success: true, data: ticket });
});

// GET /api/support/users - List users for support review
router.get('/users', async (req: AuthRequest, res: Response): Promise<void> => {
  const { search } = req.query;
  const users = await prisma.user.findMany({
    where: {
      role: 'USER',
      ...(search && {
        OR: [
          { email: { contains: String(search) } },
          { firstName: { contains: String(search) } },
          { lastName: { contains: String(search) } }
        ]
      })
    },
    include: {
      wallet: { select: { balance: true, usdtBalance: true, address: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
  res.json({ success: true, data: users });
});

// POST /api/support/users/:id/freeze - Freeze or unfreeze user
router.post('/users/:id/freeze', [
  body('isFrozen').isBoolean()
], async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { isFrozen } = req.body;

  const user = await prisma.user.update({
    where: { id },
    data: { isFrozen }
  });

  logger.info(`Support staff ${req.user!.email} updated user ${id} isFrozen to ${isFrozen}`);
  
  res.json({ success: true, message: `User account has been ${isFrozen ? 'frozen' : 'unfrozen'}.` });
});

// GET /api/support/users/:id/activity - Get user activity log
router.get('/users/:id/activity', async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const activities = await prisma.userActivity.findMany({
    where: { userId: id },
    orderBy: { createdAt: 'desc' },
    take: 100
  });
  res.json({ success: true, data: activities });
});

// POST /api/support/warn - Send warning message to specific user
router.post('/warn', [
  body('userId').notEmpty(),
  body('message').trim().notEmpty(),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const { userId, message } = req.body;

  const notification = await prisma.notification.create({
    data: {
      userId,
      title: '⚠️ SECURITY WARNING',
      message,
      type: 'WARNING'
    }
  });

  logger.info(`Warning sent to user ${userId} by support staff ${req.user!.email}`);
  res.status(201).json({ success: true, message: 'Warning notification sent to user.', data: notification });
});

// POST /api/support/broadcast - Send broadcast message to all users
router.post('/broadcast', [
  body('title').trim().notEmpty(),
  body('message').trim().notEmpty(),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const { title, message } = req.body;

  const users = await prisma.user.findMany({ where: { role: 'USER' } });
  
  await Promise.all(
    users.map(u => 
      prisma.notification.create({
        data: {
          userId: u.id,
          title,
          message,
          type: 'PROMO'
        }
      })
    )
  );

  logger.info(`Broadcast message sent to all users by ${req.user!.email}`);
  res.json({ success: true, message: 'Notification broadcast successfully.' });
});

// GET /api/support/deposits - List all manual deposits for review
router.get('/deposits', async (req: AuthRequest, res: Response): Promise<void> => {
  const { status } = req.query;
  const deposits = await prisma.deposit.findMany({
    where: {
      ...(status && { status: String(status) })
    },
    include: {
      user: { select: { email: true, firstName: true, lastName: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
  res.json({ success: true, data: deposits });
});

// POST /api/support/deposits/:id/approve - Approve a manual deposit
router.post('/deposits/:id/approve', [
  body('exchangeRate').isFloat({ min: 0 }),
  body('adminNote').optional().isString(),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { exchangeRate, adminNote } = req.body;

  const deposit = await prisma.deposit.findUnique({
    where: { id },
    include: { user: true }
  });

  if (!deposit) {
    res.status(404).json({ success: false, message: 'Deposit request not found' });
    return;
  }

  if (deposit.status !== 'PENDING' && deposit.status !== 'UNDER_REVIEW') {
    res.status(400).json({ success: false, message: 'Deposit is already processed' });
    return;
  }

  const rate = parseFloat(exchangeRate);
  const convertedAmount = parseFloat((deposit.amount * rate).toFixed(6));

  // Update deposit record
  await prisma.deposit.update({
    where: { id },
    data: {
      status: 'APPROVED',
      approvedBy: req.user!.id,
      approvedAt: new Date(),
      convertedAmount,
      exchangeRate: rate,
      adminNote
    }
  });

  // Credit user wallet
  await walletService.creditUSDT(deposit.userId, convertedAmount);

  // Create confirmed transaction
  await prisma.transaction.create({
    data: {
      type: 'DEPOSIT',
      status: 'CONFIRMED',
      amount: convertedAmount,
      currency: 'USDT',
      receiverId: deposit.userId,
      receiverAddress: (await prisma.wallet.findUnique({ where: { userId: deposit.userId } }))?.address || '',
      note: `Fiat deposit approved. $${deposit.amount} ${deposit.currency} → ${convertedAmount} USDT @ rate ${rate}`
    }
  });

  // Send notification to user
  await prisma.notification.create({
    data: {
      userId: deposit.userId,
      title: '💵 Deposit Approved',
      message: `Your deposit of $${deposit.amount} has been approved and credited as ${convertedAmount} USDT.`,
      type: 'DEPOSIT'
    }
  });

  logger.info(`Deposit ${id} approved by ${req.user!.email}. Credited ${convertedAmount} USDT.`);
  res.json({ success: true, message: 'Deposit approved and credited.' });
});

// POST /api/support/deposits/:id/reject - Reject a manual deposit
router.post('/deposits/:id/reject', [
  body('adminNote').trim().notEmpty(),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { adminNote } = req.body;

  const deposit = await prisma.deposit.findUnique({ where: { id } });

  if (!deposit) {
    res.status(404).json({ success: false, message: 'Deposit request not found' });
    return;
  }

  if (deposit.status !== 'PENDING' && deposit.status !== 'UNDER_REVIEW') {
    res.status(400).json({ success: false, message: 'Deposit is already processed' });
    return;
  }

  await prisma.deposit.update({
    where: { id },
    data: {
      status: 'REJECTED',
      approvedBy: req.user!.id,
      approvedAt: new Date(),
      adminNote
    }
  });

  // Send notification to user
  await prisma.notification.create({
    data: {
      userId: deposit.userId,
      title: '❌ Deposit Rejected',
      message: `Your deposit of $${deposit.amount} has been rejected. Reason: ${adminNote}`,
      type: 'DEPOSIT'
    }
  });

  logger.info(`Deposit ${id} rejected by ${req.user!.email}.`);
  res.json({ success: true, message: 'Deposit rejected.' });
});

// GET /api/support/withdrawals - List all withdrawals for review
router.get('/withdrawals', async (req: AuthRequest, res: Response): Promise<void> => {
  const { status } = req.query;
  const withdrawals = await prisma.withdrawal.findMany({
    where: {
      ...(status && { status: String(status) })
    },
    include: {
      user: { select: { email: true, firstName: true, lastName: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
  res.json({ success: true, data: withdrawals });
});

// POST /api/support/withdrawals/:id/approve - Approve user withdrawal
router.post('/withdrawals/:id/approve', [
  body('adminNote').optional().isString(),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { adminNote } = req.body;

  const withdrawal = await prisma.withdrawal.findUnique({ where: { id } });

  if (!withdrawal) {
    res.status(404).json({ success: false, message: 'Withdrawal request not found' });
    return;
  }

  if (withdrawal.status !== 'PENDING') {
    res.status(400).json({ success: false, message: 'Withdrawal is already processed' });
    return;
  }

  await prisma.withdrawal.update({
    where: { id },
    data: {
      status: 'COMPLETED',
      approvedBy: req.user!.id,
      approvedAt: new Date(),
      adminNote
    }
  });

  // Create confirmed transaction record
  await prisma.transaction.create({
    data: {
      type: 'SEND',
      status: 'CONFIRMED',
      amount: withdrawal.amount,
      currency: 'USDT',
      senderId: withdrawal.userId,
      receiverAddress: withdrawal.walletAddress,
      note: `Withdrawal request completed. Details: ${withdrawal.walletAddress}`
    }
  });

  // Send notification to user
  await prisma.notification.create({
    data: {
      userId: withdrawal.userId,
      title: '💸 Withdrawal Approved',
      message: `Your withdrawal of ${withdrawal.amount} USDT has been completed.`,
      type: 'WITHDRAWAL'
    }
  });

  logger.info(`Withdrawal ${id} approved by support staff ${req.user!.email}`);
  res.json({ success: true, message: 'Withdrawal request marked completed.' });
});

// POST /api/support/withdrawals/:id/reject - Reject user withdrawal & refund balance
router.post('/withdrawals/:id/reject', [
  body('rejectedReason').trim().notEmpty(),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { rejectedReason } = req.body;

  const withdrawal = await prisma.withdrawal.findUnique({ where: { id } });

  if (!withdrawal) {
    res.status(404).json({ success: false, message: 'Withdrawal request not found' });
    return;
  }

  if (withdrawal.status !== 'PENDING') {
    res.status(400).json({ success: false, message: 'Withdrawal is already processed' });
    return;
  }

  await prisma.withdrawal.update({
    where: { id },
    data: {
      status: 'REJECTED',
      approvedBy: req.user!.id,
      approvedAt: new Date(),
      rejectedReason
    }
  });

  // Credit user wallet back (refund!)
  await walletService.creditUSDT(withdrawal.userId, withdrawal.amount);

  // Send notification to user
  await prisma.notification.create({
    data: {
      userId: withdrawal.userId,
      title: '❌ Withdrawal Rejected',
      message: `Your withdrawal of ${withdrawal.amount} USDT was rejected. Refunded. Reason: ${rejectedReason}`,
      type: 'WITHDRAWAL'
    }
  });

  logger.info(`Withdrawal ${id} rejected by support staff ${req.user!.email}. Refunded ${withdrawal.amount} USDT.`);
  res.json({ success: true, message: 'Withdrawal request rejected. Funds refunded.' });
});

export default router;
