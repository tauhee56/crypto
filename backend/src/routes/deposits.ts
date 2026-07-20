import { Router, Response } from 'express';
import { body, validationResult } from 'express-validator';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticate);

// Configure multer for receipt uploads
let uploadDir = process.env.UPLOAD_DIR || './uploads';
if (process.env.VERCEL) {
  uploadDir = '/tmp';
}
try {
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
} catch (err) {
  console.warn(`Warning: Could not create upload directory ${uploadDir}. Falling back to /tmp`, err);
  uploadDir = '/tmp';
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `receipt-${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880') },
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|pdf/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) cb(null, true);
    else cb(new Error('Only images and PDFs are allowed'));
  },
});

// POST /api/deposits/create
router.post('/create', [
  body('amount').isFloat({ min: 10 }),
  body('currency').optional().isIn(['USD', 'EUR', 'GBP']),
  body('bankReference').optional().isString(),
], async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return;
  }

  const { amount, currency = 'USD', bankReference } = req.body;

  const deposit = await prisma.deposit.create({
    data: {
      userId: req.user!.id,
      amount: parseFloat(amount),
      currency,
      bankReference,
    },
  });

  // Bank details for the user to transfer to
  const bankDetails = {
    bankName: 'First National Bank',
    accountName: 'CryptoWallet Inc.',
    accountNumber: '1234567890',
    routingNumber: '021000021',
    swiftCode: 'FNBAUS33',
    reference: `DEP-${deposit.id.slice(0, 8).toUpperCase()}`,
    amount,
    currency,
  };

  res.status(201).json({
    success: true,
    message: 'Deposit request created. Please transfer funds using the bank details below.',
    data: { deposit, bankDetails },
  });
});

// POST /api/deposits/upload-receipt
router.post('/upload-receipt', upload.single('receipt'), async (req: AuthRequest, res: Response): Promise<void> => {
  const { depositId } = req.body;
  if (!depositId || !req.file) {
    res.status(400).json({ success: false, message: 'depositId and receipt file required' });
    return;
  }

  const deposit = await prisma.deposit.findFirst({
    where: { id: depositId, userId: req.user!.id },
  });

  if (!deposit) {
    res.status(404).json({ success: false, message: 'Deposit not found' });
    return;
  }

  if (deposit.status !== 'PENDING') {
    res.status(400).json({ success: false, message: 'Cannot update receipt at this stage' });
    return;
  }

  await prisma.deposit.update({
    where: { id: depositId },
    data: { receiptPath: req.file.filename, status: 'UNDER_REVIEW' },
  });

  res.json({ success: true, message: 'Receipt uploaded. Your deposit is under review.' });
});

// GET /api/deposits/status
router.get('/status', async (req: AuthRequest, res: Response): Promise<void> => {
  const deposits = await prisma.deposit.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: deposits });
});

// GET /api/deposits/:id
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  const deposit = await prisma.deposit.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
  });

  if (!deposit) {
    res.status(404).json({ success: false, message: 'Deposit not found' });
    return;
  }

  res.json({ success: true, data: deposit });
});

export default router;
