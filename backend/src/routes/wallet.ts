import { Router, Response } from 'express';
import QRCode from 'qrcode';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { walletService } from '../services/walletService';

const router = Router();

// All wallet routes require authentication
router.use(authenticate);

// GET /api/wallet/balance
router.get('/balance', async (req: AuthRequest, res: Response): Promise<void> => {
  const wallet = await prisma.wallet.findUnique({
    where: { userId: req.user!.id },
    select: { address: true, balance: true, usdtBalance: true, network: true, updatedAt: true },
  });

  if (!wallet) {
    res.status(404).json({ success: false, message: 'Wallet not found' });
    return;
  }

  // Refresh on-chain ETH balance
  const onChainBalance = await walletService.getOnChainBalance(wallet.address);
  await prisma.wallet.update({
    where: { userId: req.user!.id },
    data: { balance: parseFloat(onChainBalance) },
  });

  res.json({
    success: true,
    data: {
      ...wallet,
      balance: parseFloat(onChainBalance),
    },
  });
});

// GET /api/wallet/address
router.get('/address', async (req: AuthRequest, res: Response): Promise<void> => {
  const wallet = await prisma.wallet.findUnique({
    where: { userId: req.user!.id },
    select: { address: true, network: true },
  });

  if (!wallet) {
    res.status(404).json({ success: false, message: 'Wallet not found' });
    return;
  }

  const qrCode = await QRCode.toDataURL(wallet.address);

  res.json({
    success: true,
    data: { address: wallet.address, network: wallet.network, qrCode },
  });
});

// GET /api/wallet/estimate-gas
router.get('/estimate-gas', async (req: AuthRequest, res: Response): Promise<void> => {
  const { to, amount } = req.query as { to: string; amount: string };
  const wallet = await prisma.wallet.findUnique({ where: { userId: req.user!.id } });

  if (!wallet) {
    res.status(404).json({ success: false, message: 'Wallet not found' });
    return;
  }

  const estimate = await walletService.estimateGas(wallet.address, to, amount);
  res.json({ success: true, data: { estimatedFee: estimate, currency: 'ETH' } });
});

export default router;
