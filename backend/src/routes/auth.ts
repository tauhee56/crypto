import { Router, Response } from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { createError } from '../middleware/errorHandler';
import { sendVerificationEmail, sendPasswordResetEmail } from '../utils/email';
import { generateRandomToken } from '../utils/encryption';
import { walletService } from '../services/walletService';
import { AuthRequest, authenticate } from '../middleware/auth';

const router = Router();

// POST /api/auth/register
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
  body('firstName').trim().notEmpty(),
  body('lastName').trim().notEmpty(),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return;
  }

  const { email, password, firstName, lastName } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    res.status(409).json({ success: false, message: 'Email already registered' });
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const verifyToken = generateRandomToken();

  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      firstName,
      lastName,
      emailVerifyToken: verifyToken,
    },
  });

  // Auto-create crypto wallet
  const wallet = await walletService.createWallet(user.id);

  // Send verification email (non-blocking)
  sendVerificationEmail(email, verifyToken).catch(() => {});

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as any
  );

  res.status(201).json({
    success: true,
    message: 'Account created successfully. Please verify your email.',
    data: {
      token,
      user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role },
      wallet: { address: wallet.address },
    },
  });
});

// POST /api/auth/login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return;
  }

  const { email, password } = req.body;

  // Demo mode for testing
  if (email === 'demo@cryptowallet.com' && password === 'Demo@123456') {
    const token = jwt.sign(
      { id: 'demo-user-123', email: 'demo@cryptowallet.com', role: 'USER' },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as any
    );

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: 'demo-user-123',
          email: 'demo@cryptowallet.com',
          firstName: 'Demo',
          lastName: 'User',
          role: 'USER',
          isEmailVerified: true,
        },
        wallet: {
          address: '0x742d35Cc6634C0532925a3b844Bc9e7595f42cbe',
          balance: 0.45,
          usdtBalance: 4827.50,
          network: 'Sepolia',
        },
      },
    });
    return;
  }

  // Demo admin mode
  if (email === 'admin@cryptowallet.com' && password === 'Admin@123456') {
    const token = jwt.sign(
      { id: 'demo-admin-123', email: 'admin@cryptowallet.com', role: 'ADMIN' },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as any
    );

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: 'demo-admin-123',
          email: 'admin@cryptowallet.com',
          firstName: 'Admin',
          lastName: 'User',
          role: 'ADMIN',
          isEmailVerified: true,
        },
        wallet: {
          address: '0x742d35Cc6634C0532925a3b844Bc9e7595f42cbe',
          balance: 10,
          usdtBalance: 50000,
          network: 'Sepolia',
        },
      },
    });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: { wallet: true },
  });

  if (!user || !await bcrypt.compare(password, user.password)) {
    res.status(401).json({ success: false, message: 'Invalid email or password' });
    return;
  }

  if (!user.isActive) {
    res.status(403).json({ success: false, message: 'Account deactivated' });
    return;
  }

  if (user.isFrozen) {
    res.status(403).json({ success: false, message: 'Account frozen. Contact support.' });
    return;
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as any
  );

  res.json({
    success: true,
    data: {
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
      wallet: user.wallet ? {
        address: user.wallet.address,
        balance: user.wallet.balance,
        usdtBalance: user.wallet.usdtBalance,
      } : null,
    },
  });
});

// POST /api/auth/verify-email
router.post('/verify-email', async (req: AuthRequest, res: Response): Promise<void> => {
  const { token } = req.body;
  if (!token) {
    res.status(400).json({ success: false, message: 'Token required' });
    return;
  }

  const user = await prisma.user.findFirst({ where: { emailVerifyToken: token } });
  if (!user) {
    res.status(400).json({ success: false, message: 'Invalid or expired token' });
    return;
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { isEmailVerified: true, emailVerifyToken: null },
  });

  res.json({ success: true, message: 'Email verified successfully' });
});

// POST /api/auth/forgot-password
router.post('/forgot-password', [body('email').isEmail().normalizeEmail()], async (req: AuthRequest, res: Response): Promise<void> => {
  const { email } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  // Always return success to avoid email enumeration
  if (user) {
    const resetToken = generateRandomToken();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: resetToken,
        resetPasswordExpiry: new Date(Date.now() + 3600000), // 1 hour
      },
    });
    sendPasswordResetEmail(email, resetToken).catch(() => {});
  }

  res.json({ success: true, message: 'If this email exists, a reset link has been sent.' });
});

// POST /api/auth/reset-password
router.post('/reset-password', [
  body('token').notEmpty(),
  body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const { token, password } = req.body;
  const user = await prisma.user.findFirst({
    where: { resetPasswordToken: token, resetPasswordExpiry: { gt: new Date() } },
  });

  if (!user) {
    res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
    return;
  }

  const hashed = await bcrypt.hash(password, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashed, resetPasswordToken: null, resetPasswordExpiry: null },
  });

  res.json({ success: true, message: 'Password reset successfully' });
});

// GET /api/auth/me
router.get('/me', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: {
      id: true, email: true, firstName: true, lastName: true,
      role: true, isEmailVerified: true, createdAt: true,
      wallet: { select: { address: true, balance: true, usdtBalance: true, network: true } },
    },
  });
  res.json({ success: true, data: user });
});

export default router;
