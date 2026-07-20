import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../lib/prisma';
import { AuthRequest, authenticate } from '../middleware/auth';

const router = Router();

// Cache for prices
let priceCache: { [key: string]: { price: number; timestamp: number } } = {};
const CACHE_DURATION = 60000; // 1 minute

// GET /api/crypto/prices - Get current crypto prices
router.get('/prices', async (req: Request, res: Response): Promise<void> => {
  const { cryptos = 'BTC,ETH,USDT,USDC', vs_currency = 'USD' } = req.query;

  try {
    // Mock crypto prices for now (integrate with real API later)
    const mockPrices = {
      bitcoin: { usd: 45000, eur: 41500 },
      ethereum: { usd: 2500, eur: 2300 },
      tether: { usd: 1.00, eur: 0.92 },
      'usd-coin': { usd: 1.00, eur: 0.92 }
    };

    res.json({ success: true, data: mockPrices });
  } catch (error) {
    console.error('Crypto price fetch error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch prices' });
  }
});

// GET /api/crypto/price/:crypto - Get specific crypto price
router.get('/price/:crypto', async (req: Request, res: Response): Promise<void> => {
  const { crypto } = req.params;
  const { vs_currency = 'USD' } = req.query;

  const cacheKey = `${crypto.toLowerCase()}_${vs_currency}`;

  // Check cache
  if (priceCache[cacheKey] && Date.now() - priceCache[cacheKey].timestamp < CACHE_DURATION) {
    const vsCurrencyKey = String(vs_currency).toLowerCase();
    res.json({ success: true, data: { [crypto.toLowerCase()]: { [vsCurrencyKey]: priceCache[cacheKey].price } } });
    return;
  }

  try {
    // Mock price response
    const vsCurrencyKey = String(vs_currency).toLowerCase();
    const mockPrice = { [crypto.toLowerCase()]: { [vsCurrencyKey]: 2500 } };
    res.json({ success: true, data: mockPrice });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch price' });
  }
});

// Admin Routes
// GET /api/crypto/admin/settings - Get crypto price settings
router.get('/admin/settings', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  if (req.user?.role !== 'ADMIN') {
    res.status(403).json({ success: false, message: 'Access denied' });
    return;
  }

  const settings = await prisma.cryptoPriceSetting.findMany();
  res.json({ success: true, data: settings });
});

// POST /api/crypto/admin/settings - Add crypto price provider
router.post('/admin/settings', [
  authenticate,
  body('apiProvider').trim().notEmpty(),
  body('apiKey').trim().notEmpty(),
  body('endpoint').trim().notEmpty()
], async (req: AuthRequest, res: Response): Promise<void> => {
  if (req.user?.role !== 'ADMIN') {
    res.status(403).json({ success: false, message: 'Access denied' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return;
  }

  const { apiProvider, apiKey, endpoint, isActive = true } = req.body;

  // Check if provider already exists
  const existing = await prisma.cryptoPriceSetting.findUnique({
    where: { apiProvider }
  });

  if (existing) {
    res.status(409).json({ success: false, message: 'Provider already exists' });
    return;
  }

  const setting = await prisma.cryptoPriceSetting.create({
    data: {
      apiProvider,
      apiKey,
      endpoint,
      isActive
    }
  });

  res.status(201).json({ success: true, data: setting });
});

// PATCH /api/crypto/admin/settings/:id - Update provider settings
router.patch('/admin/settings/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  if (req.user?.role !== 'ADMIN') {
    res.status(403).json({ success: false, message: 'Access denied' });
    return;
  }

  const { id } = req.params;
  const { isActive, apiKey } = req.body;

  const setting = await prisma.cryptoPriceSetting.update({
    where: { id },
    data: {
      ...(isActive !== undefined && { isActive }),
      ...(apiKey && { apiKey })
    }
  });

  res.json({ success: true, data: setting });
});

// DELETE /api/crypto/admin/settings/:id - Remove provider
router.delete('/admin/settings/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  if (req.user?.role !== 'ADMIN') {
    res.status(403).json({ success: false, message: 'Access denied' });
    return;
  }

  const { id } = req.params;

  await prisma.cryptoPriceSetting.delete({
    where: { id }
  });

  res.json({ success: true, message: 'Provider deleted' });
});

export default router;
