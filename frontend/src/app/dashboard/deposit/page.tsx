'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, ArrowRight, Upload, Info, CheckCircle2, 
  ExternalLink, Copy, HelpCircle, FileText, AlertCircle
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '@/lib/api';

export default function DepositPage() {
  const router = useRouter();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Amount, 2: Bank Details/Upload, 3: Success
  const [depositData, setDepositData] = useState<any>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleCreateDeposit = async () => {
    if (!amount || parseFloat(amount) < 10) {
      toast.error('Minimum deposit is $10');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/deposits/create', { 
        amount: parseFloat(amount),
        currency: 'USD'
      });
      setDepositData(res.data.data);
      setStep(2);
      toast.success('Deposit request created');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create deposit');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async () => {
    if (!file) {
      toast.error('Please select a receipt file');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('receipt', file);
      formData.append('depositId', depositData.deposit.id);

      await api.post('/deposits/upload-receipt', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Receipt uploaded successfully!');
      setStep(3);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied!`);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="deposit-amount"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="mb-8">
              <h1 className="text-2xl font-black text-[#f0f4ff]">Deposit Fiat</h1>
              <p className="text-sm text-[#7b8db0] mt-1">Add funds to your wallet via bank transfer</p>
            </div>

            <div className="card-trading rounded-2xl p-8 space-y-7">
              <div className="space-y-4">
                <label className="text-sm font-medium text-gray-400 block text-center uppercase tracking-widest">
                  Enter Amount to Deposit
                </label>
                <div className="relative max-w-sm mx-auto">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-4xl font-black text-[#3d4f6b]">$</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-[#0c0f1d] border border-[#1b2234] rounded-2xl py-8 pl-14 pr-24 text-5xl font-black text-[#f0f4ff] focus:outline-none focus:border-[#00d4ff] transition-colors text-center font-mono"
                  />
                  <span className="absolute right-8 top-1/2 -translate-y-1/2 text-xl font-bold text-[#7b8db0]">USD</span>
                </div>
                <div className="flex justify-center gap-2">
                  {[100, 500, 1000, 5000].map((val) => (
                    <button
                      key={val}
                      onClick={() => setAmount(val.toString())}
                      className="px-4 py-2 bg-[#0c0f1d] border border-[#1b2234] rounded-full text-xs text-[#7b8db0] hover:text-[#00d4ff] hover:border-[#00d4ff]/30 transition-all"
                    >
                      +${val}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="glass border border-white/5 rounded-3xl p-6 space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center mb-2">
                    <Building2 className="w-5 h-5 text-green-400" />
                  </div>
                  <h4 className="text-sm font-bold">Secure Bank Transfer</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">Deposit directly from your account. Most transfers arrive within 24 hours.</p>
                </div>
                <div className="glass border border-white/5 rounded-3xl p-6 space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center mb-2">
                    <CheckCircle2 className="w-5 h-5 text-purple-400" />
                  </div>
                  <h4 className="text-sm font-bold">Auto USDT Conversion</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">Funds are automatically converted to USDT at the current market rate.</p>
                </div>
              </div>

              <button
                onClick={handleCreateDeposit}
                disabled={loading || !amount || parseFloat(amount) < 10}
                className="btn-primary w-full py-4 rounded-2xl font-black text-base"
              >
                {loading ? 'Processing...' : (
                  <>Continue to Bank Details <ArrowRight className="w-5 h-5" /></>
                )}
              </button>

              <p className="text-[10px] text-gray-500 text-center uppercase tracking-widest leading-loose">
                Min: $10 • No hidden fees • 24/7 Processing
              </p>
            </div>
          </motion.div>
        )}

        {step === 2 && depositData && (
          <motion.div
            key="deposit-details"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">Transfer Funds</h1>
                <p className="text-gray-400 text-sm">Send the exact amount to the bank account below</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 uppercase font-black tracking-widest">Reference</p>
                <p className="text-purple-400 font-mono font-bold">{depositData.bankDetails.reference}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-6">
                <div className="glass-dark border border-white/5 rounded-3xl p-6 space-y-5">
                  <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-purple-400" /> Bank Details
                  </h3>
                  
                  <div className="space-y-4">
                    {[
                      { label: 'Bank Name', val: depositData.bankDetails.bankName },
                      { label: 'Account Name', val: depositData.bankDetails.accountName },
                      { label: 'Account Number', val: depositData.bankDetails.accountNumber },
                      { label: 'Routing Number', val: depositData.bankDetails.routingNumber },
                      { label: 'SWIFT / BIC', val: depositData.bankDetails.swiftCode },
                      { label: 'Transfer Amount', val: `$${depositData.bankDetails.amount} ${depositData.bankDetails.currency}`, highlight: true },
                    ].map((item) => (
                      <div key={item.label} className="group relative">
                        <p className="text-[10px] text-[#3d4f6b] uppercase font-bold tracking-wider mb-1">{item.label}</p>
                        <div className="flex items-center justify-between">
                          <p className={`text-sm font-medium ${item.highlight ? 'text-[#00e676] font-black' : 'text-[#f0f4ff]'}`}>
                            {item.val}
                          </p>
                          <button 
                            onClick={() => copyToClipboard(item.val, item.label)}
                            className="p-1.5 bg-[#0c0f1d] rounded-lg opacity-0 group-hover:opacity-100 transition-all text-[#3d4f6b] hover:text-[#00d4ff]"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-purple-500/5 border border-purple-500/10 rounded-2xl p-4 flex gap-3">
                    <AlertCircle className="w-4 h-4 text-purple-400 shrink-0" />
                    <p className="text-[11px] text-purple-200/60 leading-normal">
                      CRITICAL: You MUST include the reference <span className="text-white font-bold">{depositData.bankDetails.reference}</span> in your bank transfer notes.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="glass-dark border border-white/5 rounded-3xl p-6 space-y-5 h-full flex flex-col">
                  <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                    <Upload className="w-4 h-4 text-purple-400" /> Upload Receipt
                  </h3>
                  
                  <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-2xl p-8 transition-colors hover:border-purple-500/30 group relative overflow-hidden">
                    <input
                      type="file"
                      id="receipt-upload"
                      className="absolute inset-0 opacity-0 cursor-pointer z-10"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      accept=".jpg,.jpeg,.png,.pdf"
                    />
                    
                    {file ? (
                      <div className="text-center space-y-3 relative z-0">
                        <FileText className="w-12 h-12 text-purple-400 mx-auto" strokeWidth={1.5} />
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-gray-200 truncate max-w-[200px]">{file.name}</p>
                          <p className="text-[10px] text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                        <button 
                          onClick={() => setFile(null)}
                          className="text-[10px] text-red-400 hover:text-red-300 font-bold uppercase tracking-wider underline"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="text-center space-y-4 relative z-0">
                        <div className="w-16 h-16 rounded-full glass border border-white/5 flex items-center justify-center mx-auto group-hover:glow transition-all">
                          <Upload className="w-8 h-8 text-gray-500 group-hover:text-purple-400" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-bold">Choose a file or drag here</p>
                          <p className="text-xs text-gray-500">JPG, PNG or PDF (Max 5MB)</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleFileUpload}
                    disabled={!file || uploading}
                    className="btn-primary w-full py-4 rounded-2xl font-bold"
                  >
                    {uploading ? 'Uploading...' : (
                      <>Confirm Deposit <CheckCircle2 className="w-4 h-4" /></>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <button 
                onClick={() => setStep(1)}
                className="text-gray-500 hover:text-white transition-colors text-sm font-medium flex items-center gap-2"
              >
                <HelpCircle className="w-4 h-4" /> Having trouble? Contact Support
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="deposit-success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-8"
          >
            <div className="w-24 h-24 rounded-full gradient-green flex items-center justify-center mx-auto glow-green">
              <CheckCircle2 className="w-12 h-12 text-white" />
            </div>
            
            <div className="space-y-3">
              <h1 className="text-4xl font-black">Deposit Submitted</h1>
              <p className="text-gray-400 max-w-sm mx-auto">
                We&apos;ve received your request and receipt. Our team will verify the transfer and credit your wallet shortly.
              </p>
            </div>

            <div className="glass-dark border border-white/5 rounded-3xl p-8 max-w-md mx-auto space-y-6">
              <div className="space-y-1">
                <p className="text-xs text-gray-500 uppercase font-black tracking-widest">Estimated Time</p>
                <p className="text-lg font-bold text-gray-200">2 - 24 Hours</p>
              </div>
              
              <div className="h-px bg-white/5" />
              
              <div className="flex items-center gap-4 text-left">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0">
                  <Info className="w-5 h-5 text-blue-400" />
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  You will receive an email notification once your deposit is approved and converted to USDT.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 max-w-sm mx-auto">
              <button
                onClick={() => router.push('/dashboard')}
                className="w-full gradient-primary py-4 rounded-2xl font-bold shadow-lg"
              >
                Return to Dashboard
              </button>
              <button
                onClick={() => router.push('/dashboard/history')}
                className="w-full glass border border-white/10 py-4 rounded-2xl font-bold text-gray-400 hover:text-white transition-all text-sm"
              >
                Track Status in History
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
