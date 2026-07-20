'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Search, AlertCircle, CheckCircle2, ChevronRight, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function SendCryptoPage() {
  const router = useRouter();
  const { wallet } = useAuthStore();
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<'USDT' | 'ETH'>('USDT');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [estimating, setEstimating] = useState(false);
  const [estimatedFee, setEstimatedFee] = useState<string | null>(null);
  const [step, setStep] = useState(1); // 1: Info, 2: Review, 3: Success

  // Debounced gas estimation
  useEffect(() => {
    const timer = setTimeout(() => {
      if (recipient && amount && currency === 'ETH') {
        estimateFee();
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [recipient, amount, currency]);

  const estimateFee = async () => {
    setEstimating(true);
    try {
      const res = await api.get(`/wallet/estimate-gas?to=${recipient}&amount=${amount}`);
      setEstimatedFee(res.data.data.estimatedFee);
    } catch (err) {
      console.error('Estimation error:', err);
    } finally {
      setEstimating(false);
    }
  };

  const handleNext = () => {
    if (!recipient || !amount) {
      toast.error('Recipient and amount are required');
      return;
    }
    if (parseFloat(amount) <= 0) {
      toast.error('Amount must be greater than zero');
      return;
    }
    setStep(2);
  };

  const handleSend = async () => {
    setLoading(true);
    try {
      await api.post('/transactions/send', {
        toAddress: recipient,
        amount: parseFloat(amount),
        currency,
        note
      });
      toast.success('Transaction sent successfully!');
      setStep(3);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Transaction failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="send-form"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-black text-[#f0f4ff]">Send Crypto</h1>
                <p className="text-xs text-[#7b8db0] mt-0.5">Transfer funds to another wallet instantly</p>
              </div>
              <div className="bg-[#00d4ff]/10 border border-[#00d4ff]/20 px-3 py-1 rounded-full text-[10px] text-[#00d4ff] font-bold uppercase tracking-wider">
                Network: Ethereum {process.env.NEXT_PUBLIC_NETWORK || 'Sepolia'}
              </div>
            </div>

            <div className="card-trading rounded-2xl p-6 space-y-6">
              <div className="space-y-4">
                {/* Currency Selection */}
                <div className="flex bg-[#0c0f1d] p-1 rounded-xl border border-[#1b2234]">
                  <button
                    onClick={() => setCurrency('USDT')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-bold transition-all ${currency === 'USDT' ? 'bg-[#00d4ff] text-black shadow-lg font-bold' : 'text-[#7b8db0] hover:text-[#f0f4ff]'}`}
                  >
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${currency === 'USDT' ? 'bg-white text-black' : 'bg-[#00e676]/20 text-[#00e676]'}`}>₮</div>
                    USDT
                  </button>
                  <button
                    onClick={() => setCurrency('ETH')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-bold transition-all ${currency === 'ETH' ? 'bg-[#00d4ff] text-black shadow-lg font-bold' : 'text-[#7b8db0] hover:text-[#f0f4ff]'}`}
                  >
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${currency === 'ETH' ? 'bg-white text-black' : 'bg-[#3d4f6b]/20 text-[#7b8db0]'}`}>Ξ</div>
                    ETH
                  </button>
                </div>

                {/* Recipient Address */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#7b8db0] uppercase tracking-wider">Recipient Address</label>
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3d4f6b]" />
                    <input
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      placeholder="Enter Ethereum wallet address or recipient email..."
                      className="input-trading pl-10 text-xs font-mono"
                    />
                  </div>
                </div>

                {/* Amount */}
                <div className="space-y-2">
                  <div className="flex justify-between items-end">
                    <label className="text-xs font-bold text-[#7b8db0] uppercase tracking-wider">Amount</label>
                    <span className="text-[10px] text-[#3d4f6b] font-mono">
                      Balance: {currency === 'USDT' ? wallet?.usdtBalance?.toFixed(2) : wallet?.balance?.toFixed(6)} {currency}
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="input-trading pr-20 text-lg font-bold font-mono"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-[#7b8db0]">
                      {currency}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {[25, 50, 75, 100].map((percent) => (
                      <button
                        key={percent}
                        onClick={() => {
                          const bal = currency === 'USDT' ? wallet?.usdtBalance : wallet?.balance;
                          setAmount(((bal || 0) * (percent / 100)).toString());
                        }}
                        className="flex-1 bg-[#0c0f1d] border border-[#1b2234] rounded-lg py-1.5 text-xs text-[#7b8db0] hover:text-[#00d4ff] hover:border-[#00d4ff]/30 transition-all font-mono"
                      >
                        {percent}%
                      </button>
                    ))}
                  </div>
                </div>

                {/* Note */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#7b8db0] uppercase tracking-wider">Note (Optional)</label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Reference memo or description..."
                    className="input-trading h-20 resize-none"
                  />
                </div>
              </div>

              {currency === 'ETH' && estimatedFee && (
                <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-4 flex items-start gap-3">
                  <Zap className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-blue-100 uppercase tracking-wider">Estimated Gas Fee</p>
                    <p className="text-[10px] text-[#7b8db0] mt-0.5">~{estimatedFee} ETH will be deducted from your native Sepolia balance.</p>
                  </div>
                </div>
              )}

              <button
                onClick={handleNext}
                className="btn-primary w-full py-3.5 rounded-xl font-bold flex items-center justify-center gap-1.5 group"
              >
                Review Transfer <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="send-review"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h1 className="text-xl font-bold text-[#f0f4ff]">Review Transaction</h1>
            
            <div className="card-trading rounded-2xl p-6 space-y-6">
              <div className="text-center space-y-2">
                <p className="text-[#7b8db0] uppercase text-[10px] font-bold tracking-widest">You are sending</p>
                <h2 className="text-4xl font-black text-gradient font-mono">
                  {amount} {currency}
                </h2>
                <div className="inline-block bg-[#0c0f1d] px-4 py-1.5 rounded-full text-xs border border-[#1b2234] text-[#7b8db0] font-mono">
                  ≈ ${parseFloat(amount).toFixed(2)} USD
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#1b2234]">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#7b8db0]">Recipient Address</span>
                  <span className="font-mono text-[#f0f4ff] break-all text-right ml-4">{recipient}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#7b8db0]">Network Fee</span>
                  <span className="text-[#f0f4ff] font-mono">{currency === 'ETH' ? (estimatedFee || '0.0005') : '0.00'} {currency === 'ETH' ? 'ETH' : 'USDT'}</span>
                </div>
                {note && (
                  <div className="flex justify-between items-start text-xs">
                    <span className="text-[#7b8db0]">Note</span>
                    <span className="text-[#f0f4ff] text-right max-w-[200px]">{note}</span>
                  </div>
                )}
              </div>

              <div className="bg-[#ff9800]/5 border border-[#ff9800]/10 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-[#7b8db0] leading-relaxed">
                  Blockchain transfers are permanent and cannot be reversed. Verify that the destination wallet address is absolutely correct before proceeding.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="btn-ghost flex-1 py-3"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSend}
                  disabled={loading}
                  className="btn-primary flex-[2] py-3 font-bold"
                >
                  {loading ? 'Processing...' : 'Confirm & Send'}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="send-success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-6 py-8"
          >
            <div className="w-20 h-20 rounded-full bg-[#00e676]/10 border border-[#00e676]/20 flex items-center justify-center mx-auto text-[#00e676] glow-green">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            
            <div className="space-y-2">
              <h1 className="text-3xl font-black text-[#f0f4ff]">Transfer Sent!</h1>
              <p className="text-sm text-[#7b8db0] max-w-sm mx-auto">
                Your transfer of <span className="text-[#f0f4ff] font-bold font-mono">{amount} {currency}</span> has been dispatched successfully.
              </p>
            </div>

            <div className="card-trading rounded-2xl p-5 max-w-sm mx-auto space-y-3 bg-[#0c0f1d] border border-[#1b2234]">
              <div className="flex justify-between text-xs">
                <span className="text-[#7b8db0]">Recipient</span>
                <span className="text-[#f0f4ff] font-mono">{recipient.slice(0, 8)}...{recipient.slice(-4)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#7b8db0]">Status</span>
                <span className="text-[#00e676] font-bold uppercase">Dispatched</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 max-w-sm mx-auto">
              <button
                onClick={() => router.push('/dashboard/history')}
                className="w-full btn-primary py-3 rounded-xl font-bold"
              >
                View in History
              </button>
              <button
                onClick={() => {
                  setStep(1);
                  setRecipient('');
                  setAmount('');
                  setNote('');
                }}
                className="w-full btn-ghost py-3 rounded-xl text-xs text-[#7b8db0] hover:text-[#f0f4ff]"
              >
                Send More
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
