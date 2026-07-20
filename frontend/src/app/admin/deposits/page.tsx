'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Landmark, Check, X, Clock, 
  Filter, AlertCircle, FileText, TrendingUp
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '@/lib/api';

export default function AdminDepositsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('PENDING'); // PENDING, APPROVED, REJECTED
  const [selectedDeposit, setSelectedDeposit] = useState<any>(null);
  const [exchangeRate, setExchangeRate] = useState('');

  const { data: deposits, isLoading } = useQuery({
    queryKey: ['admin-deposits', filter],
    queryFn: async () => {
      const res = await api.get('/admin/deposits');
      const all = res.data.data;
      if (filter === 'PENDING') return all.filter((d: any) => d.status === 'PENDING' || d.status === 'UNDER_REVIEW');
      return all.filter((d: any) => d.status === filter);
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, exchangeRate, reason }: any) => {
      return api.post('/admin/approve-deposit', { depositId: id, status, exchangeRate, reason });
    },
    onSuccess: () => {
      toast.success('Deposit updated successfully');
      setSelectedDeposit(null);
      setExchangeRate('');
      queryClient.invalidateQueries({ queryKey: ['admin-deposits'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  });

  const handleApprove = () => {
    if (!exchangeRate || parseFloat(exchangeRate) <= 0) {
      toast.error('Please enter a valid exchange rate');
      return;
    }
    updateStatusMutation.mutate({
      id: selectedDeposit.id,
      status: 'APPROVED',
      exchangeRate: parseFloat(exchangeRate)
    });
  };

  const handleReject = () => {
    const reason = prompt('Reason for rejection:');
    if (reason) {
      updateStatusMutation.mutate({
        id: selectedDeposit.id,
        status: 'REJECTED',
        reason
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-[#f0f4ff]">Deposit Management</h1>
          <p className="text-xs text-[#7b8db0] mt-0.5">Review and verify fiat-to-crypto deposits</p>
        </div>
        
        <div className="flex bg-[#0c0f1d] p-1 rounded-xl border border-[#1b2234]">
          {['PENDING', 'APPROVED', 'REJECTED'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                filter === f ? 'bg-amber-500 text-black shadow-lg font-bold' : 'text-[#7b8db0] hover:text-[#f0f4ff]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Deposit List */}
        <div className="lg:col-span-2 space-y-3 max-h-[70vh] overflow-y-auto pr-1 scrollbar-hide">
          {isLoading ? (
            [...Array(3)].map((_, i) => <div key={i} className="h-24 card-trading animate-pulse bg-[#0c0f1d] border border-[#1b2234]" />)
          ) : deposits?.length > 0 ? (
            deposits.map((dep: any) => (
              <motion.div
                key={dep.id}
                layoutId={dep.id}
                onClick={() => setSelectedDeposit(dep)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedDeposit?.id === dep.id 
                    ? 'bg-amber-500/5 border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.08)]' 
                    : 'bg-[#0c0f1d] border-[#1b2234] hover:border-[#1b2234]/80'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#0c0f1d] border border-[#1b2234] flex items-center justify-center">
                      <Landmark className={`w-5 h-5 ${dep.status === 'APPROVED' ? 'text-[#00e676]' : 'text-amber-500'}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-[#f0f4ff] font-mono text-base">${dep.amount} {dep.currency}</p>
                        <span className="text-[9px] text-[#3d4f6b] font-mono">• {dep.id.slice(0, 8)}</span>
                      </div>
                      <p className="text-xs text-[#7b8db0]">From: <span className="text-[#f0f4ff]">{dep.user.firstName} {dep.user.lastName}</span></p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-[#3d4f6b] flex items-center gap-1 justify-end font-mono">
                      <Clock className="w-3 h-3" /> {format(new Date(dep.createdAt), 'MMM d, h:mm a')}
                    </p>
                    <span className={`text-[9px] font-bold uppercase tracking-widest mt-2 inline-block ${
                      dep.status === 'APPROVED' ? 'text-[#00e676]' : dep.status === 'REJECTED' ? 'text-[#ff3d4a]' : 'text-amber-500'
                    }`}>
                      {dep.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-20 bg-[#0c0f1d] border border-[#1b2234] rounded-xl">
              <Landmark className="w-10 h-10 text-[#1b2234] mx-auto mb-3 opacity-40" />
              <p className="text-[#7b8db0] text-xs">No deposits found in this category</p>
            </div>
          )}
        </div>

        {/* Details Panel */}
        <div className="lg:col-span-1">
          {selectedDeposit ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-trading p-6 space-y-6 sticky top-24 bg-[#0c0f1d] border border-[#1b2234]"
            >
              <div className="space-y-1">
                <h3 className="font-black text-sm uppercase text-[#f0f4ff]">Deposit Review</h3>
                <p className="text-[9px] text-[#3d4f6b] font-mono truncate">ID: {selectedDeposit.id}</p>
              </div>

              <div className="space-y-4">
                 {/* Receipt Preview */}
                 <div className="aspect-[4/3] bg-[#06080f] border border-[#1b2234] rounded-xl overflow-hidden relative group flex flex-col items-center justify-center p-2">
                    {selectedDeposit.receiptUrl ? (
                      <>
                        <img 
                          src={`${(process.env.NEXT_PUBLIC_API_URL || '').replace('/api', '')}${selectedDeposit.receiptUrl}`} 
                          className="w-full h-full object-contain opacity-90 group-hover:opacity-100 transition-opacity" 
                          alt="Receipt"
                        />
                        <a
                          href={`${(process.env.NEXT_PUBLIC_API_URL || '').replace('/api', '')}${selectedDeposit.receiptUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          className="absolute bottom-2 right-2 p-1.5 bg-black/60 rounded text-[#00d4ff] hover:text-white text-[10px]"
                        >
                          Open Original ↗
                        </a>
                      </>
                    ) : (
                      <div className="text-center space-y-2">
                         <FileText className="w-10 h-10 text-[#3d4f6b] mx-auto" strokeWidth={1.5} />
                         <p className="text-[10px] text-[#7b8db0] font-bold uppercase tracking-wider">No receipt uploaded</p>
                      </div>
                    )}
                 </div>

                 <div className="space-y-2">
                   <p className="text-[10px] text-[#7b8db0] uppercase font-bold tracking-widest">Verification Checklist</p>
                   <div className="space-y-1.5">
                     <div className="flex items-center gap-2 text-xs text-[#7b8db0]">
                       <div className="w-1.5 h-1.5 rounded-full bg-[#00e676]" /> Amount matches request
                     </div>
                     <div className="flex items-center gap-2 text-xs text-[#7b8db0]">
                       <div className="w-1.5 h-1.5 rounded-full bg-[#00e676]" /> Reference number is correct
                     </div>
                     <div className="flex items-center gap-2 text-xs text-[#7b8db0]">
                       <div className="w-1.5 h-1.5 rounded-full bg-[#ff9800]" /> Bank account verified
                     </div>
                   </div>
                 </div>

                 {selectedDeposit.status === 'PENDING' || selectedDeposit.status === 'UNDER_REVIEW' ? (
                   <div className="space-y-3 pt-3 border-t border-[#1b2234]">
                     <div className="space-y-1.5">
                       <label className="text-[10px] font-bold uppercase tracking-widest text-[#7b8db0]">Exchange Rate (1 USD to USDT)</label>
                       <div className="relative">
                         <TrendingUp className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3d4f6b]" />
                         <input 
                           type="number" 
                           step="0.0001"
                           placeholder="1.00"
                           value={exchangeRate}
                           onChange={(e) => setExchangeRate(e.target.value)}
                           className="input-trading pl-10"
                         />
                       </div>
                       {exchangeRate && (
                         <p className="text-[10px] text-[#00e676] font-bold font-mono">
                           User credits: {(selectedDeposit.amount * parseFloat(exchangeRate)).toFixed(2)} USDT
                         </p>
                       )}
                     </div>

                     <div className="grid grid-cols-2 gap-3">
                       <button
                         onClick={handleReject}
                         className="flex items-center justify-center gap-1.5 py-3 rounded-lg border border-[#ff3d4a]/20 bg-[#ff3d4a]/5 text-[#ff3d4a] text-xs font-black uppercase tracking-wider hover:bg-[#ff3d4a]/10 transition-all"
                       >
                         <X className="w-3.5 h-3.5" /> Reject
                       </button>
                       <button
                         onClick={handleApprove}
                         disabled={updateStatusMutation.isPending}
                         className="flex items-center justify-center gap-1.5 py-3 rounded-lg bg-amber-500 text-black text-xs font-black uppercase tracking-wider hover:shadow-[0_0_15px_rgba(245,158,11,0.2)] transition-all disabled:opacity-50"
                       >
                         <Check className="w-3.5 h-3.5" /> Approve
                       </button>
                     </div>
                   </div>
                 ) : (
                   <div className={`p-3 rounded-xl border text-center ${
                     selectedDeposit.status === 'APPROVED' ? 'bg-[#00e676]/5 border-[#00e676]/20 text-[#00e676]' : 'bg-[#ff3d4a]/5 border-[#ff3d4a]/20 text-[#ff3d4a]'
                   }`}>
                      <p className="text-xs font-bold capitalize">
                        This deposit was {selectedDeposit.status.toLowerCase()} on {format(new Date(selectedDeposit.updatedAt || selectedDeposit.createdAt), 'MMM d')}
                      </p>
                   </div>
                 )}
              </div>
            </motion.div>
          ) : (
            <div className="card-trading p-6 h-full flex flex-col items-center justify-center text-center space-y-3 bg-[#0c0f1d] border border-[#1b2234]">
              <div className="w-12 h-12 rounded-xl bg-[#06080f] border border-[#1b2234] flex items-center justify-center text-[#3d4f6b]">
                <Filter className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#7b8db0]">Select a deposit</p>
                <p className="text-[10px] text-[#3d4f6b]">to view details and perform actions</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
