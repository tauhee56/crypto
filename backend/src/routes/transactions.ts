import { Router, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { ethers } from 'ethers';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { walletService } from '../services/walletService';

const router = Router();

router.use(authenticate);

// POST /api/transactions/send
router.post('/send', [
  body('toAddress').notEmpty(),
  body('amount').isFloat({ min: 0.000001 }),
  body('currency').optional().isIn(['USDT', 'ETH']),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return;
  }

  const { toAddress, amount, currency = 'USDT', note } = req.body;
  const userId = req.user!.id;

  // Validate address
  if (!ethers.isAddress(toAddress)) {
    res.status(400).json({ success: false, message: 'Invalid recipient address' });
    return;
  }

  const senderWallet = await prisma.wallet.findUnique({ where: { userId } });
  if (!senderWallet) {
    res.status(404).json({ success: false, message: 'Wallet not found' });
    return;
  }

  if (currency === 'USDT') {
    if (senderWallet.usdtBalance < amount) {
      res.status(400).json({ success: false, message: 'Insufficient USDT balance' });
      return;
    }

    // Check if receiver is internal user
    const receiverWallet = await prisma.wallet.findUnique({ where: { address: toAddress } });

    // Debit sender
    await walletService.debitUSDT(userId, amount);

    // If internal, credit receiver
    if (receiverWallet) {
      await walletService.creditUSDT(receiverWallet.userId, amount);
    }

    // Record transaction
    const tx = await prisma.transaction.create({
      data: {
        type: 'SEND',
        status: 'CONFIRMED',
        amount,
        currency: 'USDT',
        senderId: userId,
        receiverId: receiverWallet?.userId || null,
        senderAddress: senderWallet.address,
        receiverAddress: toAddress,
        note,
        blockchainHash: receiverWallet ? null : `internal-${Date.now()}`,
      },
    });

    res.json({ success: true, message: 'Transfer successful', data: { transactionId: tx.id } });
    return;
  }

  // Native ETH transfer
  try {
    if (senderWallet.balance < amount + 0.0005) {
      res.status(400).json({ success: false, message: 'Insufficient ETH balance (including gas)' });
      return;
    }

    const { hash, blockNumber } = await walletService.sendTransaction(userId, toAddress, amount.toString());

    const tx = await prisma.transaction.create({
      data: {
        type: 'SEND',
        status: 'CONFIRMED',
        amount,
        currency: 'ETH',
        senderId: userId,
        senderAddress: senderWallet.address,
        receiverAddress: toAddress,
        blockchainHash: hash,
        blockNumber,
        note,
      },
    });

    res.json({ success: true, message: 'Transaction submitted', data: { transactionId: tx.id, hash, blockNumber } });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Transaction failed' });
  }
});

// GET /api/transactions/history
router.get('/history', async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user!.id;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const skip = (page - 1) * limit;

  const [total, transactions] = await Promise.all([
    prisma.transaction.count({
      where: { OR: [{ senderId: userId }, { receiverId: userId }] },
    }),
    prisma.transaction.findMany({
      where: { OR: [{ senderId: userId }, { receiverId: userId }] },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        sender: { select: { firstName: true, lastName: true, email: true } },
        receiver: { select: { firstName: true, lastName: true, email: true } },
      },
    }),
  ]);

  res.json({
    success: true,
    data: {
      transactions: transactions.map(tx => ({
        ...tx,
        direction: tx.senderId === userId ? 'out' : 'in',
      })),
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    },
  });
});

export default router;
