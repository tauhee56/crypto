import { ethers } from 'ethers';
import { prisma } from '../lib/prisma';
import { encrypt, decrypt } from '../utils/encryption';
import { logger } from '../utils/logger';

const getProvider = () => {
  const rpcUrl = process.env.RPC_URL || `https://eth-sepolia.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`;
  return new ethers.JsonRpcProvider(rpcUrl);
};

export const walletService = {
  async createWallet(userId: string) {
    const wallet = ethers.Wallet.createRandom();
    const encryptedPrivateKey = encrypt(wallet.privateKey);

    const dbWallet = await prisma.wallet.create({
      data: {
        userId,
        address: wallet.address,
        encryptedPrivateKey,
        network: process.env.BLOCKCHAIN_NETWORK || 'sepolia',
      },
    });

    logger.info(`Wallet created for user ${userId}: ${wallet.address}`);
    return dbWallet;
  },

  async getWalletForUser(userId: string) {
    return prisma.wallet.findUnique({ where: { userId } });
  },

  async getDecryptedWallet(userId: string): Promise<ethers.Wallet> {
    const dbWallet = await prisma.wallet.findUnique({ where: { userId } });
    if (!dbWallet) throw new Error('Wallet not found');
    const privateKey = decrypt(dbWallet.encryptedPrivateKey);
    const provider = getProvider();
    return new ethers.Wallet(privateKey, provider);
  },

  async getOnChainBalance(address: string): Promise<string> {
    try {
      const provider = getProvider();
      const balance = await provider.getBalance(address);
      return ethers.formatEther(balance);
    } catch (err) {
      logger.error('Error getting on-chain balance', err);
      return '0';
    }
  },

  async estimateGas(from: string, to: string, amount: string): Promise<string> {
    try {
      const provider = getProvider();
      const feeData = await provider.getFeeData();
      const gasPrice = feeData.gasPrice || BigInt(0);
      const gasLimit = BigInt(21000);
      const gasFeeWei = gasPrice * gasLimit;
      return ethers.formatEther(gasFeeWei);
    } catch {
      return '0.0005'; // fallback estimate
    }
  },

  async sendTransaction(userId: string, toAddress: string, amountEther: string): Promise<{ hash: string; blockNumber: number }> {
    const wallet = await this.getDecryptedWallet(userId);
    const provider = getProvider();

    // Validate address
    if (!ethers.isAddress(toAddress)) {
      throw new Error('Invalid recipient address');
    }

    const feeData = await provider.getFeeData();
    const tx = await wallet.sendTransaction({
      to: toAddress,
      value: ethers.parseEther(amountEther),
      gasPrice: feeData.gasPrice,
    });

    logger.info(`Transaction sent: ${tx.hash} from ${wallet.address} to ${toAddress}`);
    const receipt = await tx.wait();

    return {
      hash: tx.hash,
      blockNumber: receipt?.blockNumber || 0,
    };
  },

  async creditUSDT(userId: string, usdtAmount: number): Promise<void> {
    await prisma.wallet.update({
      where: { userId },
      data: { usdtBalance: { increment: usdtAmount } },
    });
    logger.info(`Credited ${usdtAmount} USDT to user ${userId}`);
  },

  async debitUSDT(userId: string, usdtAmount: number): Promise<void> {
    const wallet = await prisma.wallet.findUnique({ where: { userId } });
    if (!wallet || wallet.usdtBalance < usdtAmount) {
      throw new Error('Insufficient USDT balance');
    }
    await prisma.wallet.update({
      where: { userId },
      data: { usdtBalance: { decrement: usdtAmount } },
    });
  },
};
