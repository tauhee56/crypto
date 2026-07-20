import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { ethers } from 'ethers';

const prisma = new PrismaClient();

async function encrypt(text: string): Promise<string> {
  const crypto = await import('crypto');
  const key = Buffer.from((process.env.ENCRYPTION_KEY || 'default-32-char-key-change-this!').padEnd(32).slice(0, 32));
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return `${iv.toString('hex')}:${encrypted}`;
}

async function main() {
  console.log('🌱 Seeding database...');

  // Create Admin user
  const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123456', 12);
  const adminWallet = ethers.Wallet.createRandom();

  const admin = await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL || 'admin@cryptowallet.com' },
    update: {},
    create: {
      email: process.env.ADMIN_EMAIL || 'admin@cryptowallet.com',
      password: adminPassword,
      firstName: 'System',
      lastName: 'Admin',
      role: 'ADMIN',
      isEmailVerified: true,
    },
  });

  await prisma.wallet.upsert({
    where: { userId: admin.id },
    update: {},
    create: {
      userId: admin.id,
      address: adminWallet.address,
      encryptedPrivateKey: await encrypt(adminWallet.privateKey),
    },
  });

  // Create a demo user
  const demoPassword = await bcrypt.hash('Demo@123456', 12);
  const demoWallet = ethers.Wallet.createRandom();

  const demo = await prisma.user.upsert({
    where: { email: 'demo@cryptowallet.com' },
    update: {},
    create: {
      email: 'demo@cryptowallet.com',
      password: demoPassword,
      firstName: 'Demo',
      lastName: 'User',
      isEmailVerified: true,
    },
  });

  await prisma.wallet.upsert({
    where: { userId: demo.id },
    update: {},
    create: {
      userId: demo.id,
      address: demoWallet.address,
      encryptedPrivateKey: await encrypt(demoWallet.privateKey),
      usdtBalance: 1000, // seed with some USDT for demo
    },
  });

  console.log('✅ Seeding complete!');
  console.log(`👤 Admin: ${admin.email} / ${process.env.ADMIN_PASSWORD || 'Admin@123456'}`);
  console.log(`👤 Demo:  demo@cryptowallet.com / Demo@123456`);
}

main()
  .catch(console.error)
  .finally(async () => { await prisma.$disconnect(); });
