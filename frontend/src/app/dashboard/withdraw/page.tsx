'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet, ArrowRight, CheckCircle2, AlertCircle, HelpCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function WithdrawPage() {
  const router = useRouter();
  const { wallet, setWallet } = useAuthStore();
  const [amount, setAmount] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Form, 2: Success

  const handleWithdrawRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    if (!address.trim()) {
      toast.error('Please enter a valid wallet address');
      return;
    }
    if (parseFloat(amount) > (wallet?.usdtBalance ?? 0)) {
      toast.error('Insufficient USDT balance');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/withdrawals', {
        amount: parseFloat(amount),
        walletAddress: address,
        currency: 'USDT'
      });
      
      // Update local wallet balance immediately (deducted on request)
      if (wallet) {
        setWallet({
          ...wallet,
          usdtBalance: wallet.usdtBalance - parseFloat(amount)
        });
      }

      setStep(2);
      toast.success('Withdrawal request submitted!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit withdrawal request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div
            key="withdraw-form"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div>
              <h1 className="text-xl font-black text-[#f0f4ff]">Withdraw USDT</h1>
              <p className="text-xs text-[#7b8db0] mt-0.5">Request manual withdrawal of USDT to any external wallet</p>
            </div>

            <div className="card-trading rounded-2xl p-6 space-y-6">
              <form onSubmit={handleWithdrawRequest} className="space-y-5">
                {/* Balance Widget */}
                <div className="bg-[#0c0f1d] border border-[#1b2234] rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <p className="text-[10px] text-[#3d4f6b] uppercase font-bold tracking-wider mb-1">Available USDT Balance</p>
                    <p className="text-lg font-black font-mono text-[#f0f4ff]">
                      {(wallet?.usdtBalance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT
                    </p>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-[#00d4ff]/10 border border-[#00d4ff]/20 flex items-center justify-center text-[#00d4ff]">
                    <Wallet className="w-4 h-4" />
                  </div>
                </div>

                {/* Amount */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-[#7b8db0] uppercase tracking-wider">Amount to Withdraw</label>
                    <button
                      type="button"
                      onClick={() => setAmount((wallet?.usdtBalance ?? 0).toString())}
                      className="text-[10px] text-[#00d4ff] uppercase tracking-wider font-bold hover:underline"
                    >
                      Use Max
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      required
                      className="input-trading pr-16 text-lg font-bold font-mono"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#7b8db0]">USDT</span>
                  </div>
                </div>

                {/* Wallet Address */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#7b8db0] uppercase tracking-wider">Recipient Wallet Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter external USDT (ERC-20/Sepolia) wallet address"
                    required
                    className="input-trading font-mono text-xs"
                  />
                  <p className="text-[10px] text-[#3d4f6b]">Ensure the address is on the ERC-20 / Sepolia network. Incorrect addresses may result in permanent loss of funds.</p>
                </div>

                {/* Warning Card */}
                <div className="bg-[#ff3d4a]/5 border border-[#ff3d4a]/10 rounded-xl p-4 flex gap-3">
                  <AlertCircle className="w-4 h-4 text-[#ff3d4a] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-[#ff3d4a] uppercase tracking-wider">Verification Review</p>
                    <p className="text-[10px] text-[#7b8db0] leading-relaxed mt-1">
                      Withdrawal requests are processed manually by our compliance team. The requested amount is deducted from your trading balance immediately and will be transferred to your destination address upon approval.
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !amount || !address}
                  className="btn-primary w-full py-3.5 rounded-xl font-bold flex items-center justify-center gap-2"
                >
                  {loading ? 'Submitting request...' : (
                    <>Submit Withdrawal Request <ArrowRight className="w-4 h-4" /></>
                  )}
                </button>
              </form>
            </div>

            <div className="flex justify-center">
              <button 
                onClick={() => router.push('/dashboard/support')}
                className="text-[#3d4f6b] hover:text-[#7b8db0] transition-colors text-xs font-medium flex items-center gap-1.5"
              >
                <HelpCircle className="w-4 h-4" /> Having trouble? Contact Support
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="withdraw-success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-6 py-8"
          >
            <div className="w-20 h-20 rounded-full bg-[#00e676]/10 border border-[#00e676]/20 flex items-center justify-center mx-auto text-[#00e676] glow-green">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-black text-[#f0f4ff]">Request Received</h1>
              <p className="text-sm text-[#7b8db0] max-w-sm mx-auto">
                Your request to withdraw <span className="text-[#f0f4ff] font-bold">{amount} USDT</span> has been submitted to compliance for manual review.
              </p>
            </div>

            <div className="card-trading rounded-2xl p-5 max-w-sm mx-auto space-y-3 bg-[#0c0f1d] border border-[#1b2234]">
              <div className="flex justify-between text-xs">
                <span className="text-[#7b8db0]">Destination Wallet</span>
                <span className="text-[#f0f4ff] font-mono">{address.slice(0, 6)}...{address.slice(-4)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#7b8db0]">Status</span>
                <span className="text-amber-500 font-bold uppercase">Pending Approval</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#7b8db0]">Est. Review Time</span>
                <span className="text-[#f0f4ff] font-bold">1 - 4 hours</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 max-w-sm mx-auto">
              <button
                onClick={() => router.push('/dashboard')}
                className="w-full btn-primary py-3 rounded-xl font-bold"
              >
                Return to Dashboard
              </button>
              <button
                onClick={() => router.push('/dashboard/history')}
                className="w-full btn-ghost py-3 rounded-xl text-xs text-[#7b8db0] hover:text-[#f0f4ff]"
              >
                Track in Transaction History
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
