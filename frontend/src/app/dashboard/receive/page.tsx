'use client';

import { motion } from 'framer-motion';
import { Copy, Check, Download, Info, ShieldCheck, Globe } from 'lucide-react';
import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';

export default function ReceiveCryptoPage() {
  const { wallet } = useAuthStore();
  const [copied, setCopied] = useState(false);

  const copyAddress = () => {
    if (wallet?.address) {
      navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      toast.success('Address copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-[#f0f4ff]">Receive Crypto</h1>
          <p className="text-xs text-[#7b8db0] mt-0.5">Deposit ETH or USDT directly to your wallet</p>
        </div>
        <div className="bg-[#00d4ff]/10 border border-[#00d4ff]/20 px-3 py-1 rounded-full text-[10px] text-[#00d4ff] font-bold uppercase tracking-wider flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5" />
          Network: {wallet?.network || 'Sepolia'}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-trading rounded-2xl p-8 flex flex-col items-center text-center bg-[#0c0f1d] border border-[#1b2234]"
      >
        <div className="bg-white p-5 rounded-2xl mb-6 shadow-xl">
          {wallet?.address ? (
            <QRCodeSVG
              value={wallet.address}
              size={180}
              level="H"
              includeMargin={false}
            />
          ) : (
            <div className="w-[180px] h-[180px] bg-[#06080f] animate-pulse rounded-xl flex items-center justify-center text-[#3d4f6b] text-xs">
              Generating...
            </div>
          )}
        </div>

        <div className="space-y-4 w-full max-w-sm">
          <div>
            <p className="text-[#7b8db0] text-[10px] uppercase font-bold tracking-widest mb-1.5">Your Deposit Address</p>
            <div 
              onClick={copyAddress}
              className="group cursor-pointer bg-[#06080f] border border-[#1b2234] rounded-xl p-3.5 hover:border-[#00d4ff]/30 transition-all relative"
            >
              <p className="text-xs font-mono text-[#00d4ff] break-all pr-8 leading-normal text-left">
                {wallet?.address || 'Loading Address...'}
              </p>
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#3d4f6b] group-hover:text-[#00d4ff] transition-colors">
                {copied ? <Check className="w-4 h-4 text-[#00e676]" /> : <Copy className="w-4 h-4" />}
              </div>
            </div>
          </div>
          
          <button
            onClick={copyAddress}
            className="btn-primary w-full py-3 rounded-xl font-bold text-xs"
          >
            Copy Wallet Address <Download className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 w-full max-w-sm">
          <div className="bg-[#06080f] border border-[#1b2234] rounded-xl p-3.5 flex flex-col items-center gap-1">
            <ShieldCheck className="w-5 h-5 text-[#00e676]" />
            <p className="text-[9px] text-[#7b8db0] uppercase font-bold tracking-wider">Secure Storage</p>
          </div>
          <div className="bg-[#06080f] border border-[#1b2234] rounded-xl p-3.5 flex flex-col items-center gap-1">
            <Info className="w-5 h-5 text-[#00d4ff]" />
            <p className="text-[9px] text-[#7b8db0] uppercase font-bold tracking-wider">Fast Crediting</p>
          </div>
        </div>
      </motion.div>

      <div className="bg-[#ff3d4a]/5 border border-[#ff3d4a]/10 rounded-xl p-4 flex gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#ff3d4a]/10 border border-[#ff3d4a]/20 flex items-center justify-center shrink-0 text-[#ff3d4a]">
          <Info className="w-4 h-4" />
        </div>
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-[#f0f4ff] uppercase tracking-wider">Asset Safety Warning</h4>
          <p className="text-[10px] text-[#7b8db0] leading-relaxed">
            Only send <span className="text-[#f0f4ff] font-bold">ETH</span> or <span className="text-[#f0f4ff] font-bold">USDT</span> to this address. 
            Sending other tokens will result in permanent loss. This address is valid only on the <span className="text-[#00d4ff] font-bold capitalize">{wallet?.network || 'Sepolia'}</span> network.
          </p>
        </div>
      </div>
    </div>
  );
}
