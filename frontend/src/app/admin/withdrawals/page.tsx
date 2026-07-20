'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Wallet, Check, X, Clock, 
  ExternalLink, Filter, Search, AlertCircle,
  FileText, TrendingUp, DollarSign
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '@/lib/api';

export default function AdminWithdrawalsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('PENDING'); // PENDING, APPROVED, REJECTED
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<any>(null);

  const { data: withdrawals, isLoading } = useQuery({
    queryKey: ['admin-withdrawals', filter],
    queryFn: async () => {
      const res = await api.get('/support/withdrawals');
      const all = res.data.data;
      if (filter === 'PENDING') return all.filter((w: any) => w.status === 'PENDING');
      return all.filter((w: any) => w.status === filter);
    },
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.post(`/support/withdrawals/${id}/approve`);
    },
    onSuccess: () => {
      toast.success('Withdrawal approved successfully');
      setSelectedWithdrawal(null);
      queryClient.invalidateQueries({ queryKey: ['admin-withdrawals'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Approval failed');
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      return api.post(`/support/withdrawals/${id}/reject`, { rejectedReason: reason });
    },
    onSuccess: () => {
      toast.success('Withdrawal rejected and user refunded');
      setSelectedWithdrawal(null);
      queryClient.invalidateQueries({ queryKey: ['admin-withdrawals'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Rejection failed');
    }
  });

  const handleApprove = () => {
    if (!selectedWithdrawal) return;
    if (confirm(`Approve withdrawal of ${selectedWithdrawal.amount} USDT to ${selectedWithdrawal.walletAddress}?`)) {
      approveMutation.mutate(selectedWithdrawal.id);
    }
  };

  const handleReject = () => {
    if (!selectedWithdrawal) return;
    const reason = prompt('Reason for rejection (will be sent to the user):');
    if (reason === null) return; // cancelled
    if (!reason.trim()) {
      toast.error('Rejection reason is required');
      return;
    }
    rejectMutation.mutate({
      id: selectedWithdrawal.id,
      reason
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-[#f0f4ff]">Withdrawal Management</h1>
          <p className="text-xs text-[#7b8db0] mt-0.5">Review and approve customer USDT withdrawal requests</p>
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
        {/* Withdrawal List */}
        <div className="lg:col-span-2 space-y-3 max-h-[70vh] overflow-y-auto pr-1 scrollbar-hide">
          {isLoading ? (
            [...Array(3)].map((_, i) => <div key={i} className="h-24 card-trading animate-pulse bg-[#0c0f1d] border border-[#1b2234]" />)
          ) : withdrawals && withdrawals.length > 0 ? (
            withdrawals.map((withdrawal: any) => (
              <motion.div
                key={withdrawal.id}
                layoutId={withdrawal.id}
                onClick={() => setSelectedWithdrawal(withdrawal)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedWithdrawal?.id === withdrawal.id 
                    ? 'bg-amber-500/5 border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.08)]' 
                    : 'bg-[#0c0f1d] border-[#1b2234] hover:border-[#1b2234]/80'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#0c0f1d] border border-[#1b2234] flex items-center justify-center">
                      <Wallet className={`w-5 h-5 ${withdrawal.status === 'APPROVED' ? 'text-[#00e676]' : 'text-amber-500'}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-[#f0f4ff] font-mono text-base">{withdrawal.amount} USDT</p>
                        <span className="text-[9px] text-[#3d4f6b] font-mono">• {withdrawal.id.slice(0, 8)}</span>
                      </div>
                      <p className="text-xs text-[#7b8db0]">
                        From: <span className="text-[#f0f4ff]">{withdrawal.user?.firstName} {withdrawal.user?.lastName}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-[#3d4f6b] flex items-center gap-1 justify-end font-mono">
                      <Clock className="w-3 h-3" /> {format(new Date(withdrawal.createdAt), 'MMM d, h:mm a')}
                    </p>
                    <span className={`text-[9px] font-bold uppercase tracking-widest mt-2 inline-block ${
                      withdrawal.status === 'APPROVED' ? 'text-[#00e676]' : withdrawal.status === 'REJECTED' ? 'text-[#ff3d4a]' : 'text-amber-500'
                    }`}>
                      {withdrawal.status}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-20 bg-[#0c0f1d] border border-[#1b2234] rounded-xl">
              <Wallet className="w-10 h-10 text-[#1b2234] mx-auto mb-3 opacity-40" />
              <p className="text-[#7b8db0] text-xs">No withdrawals found in this category</p>
            </div>
          )}
        </div>

        {/* Details Panel */}
        <div className="lg:col-span-1">
          {selectedWithdrawal ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-trading p-6 space-y-6 sticky top-24 bg-[#0c0f1d] border border-[#1b2234]"
            >
              <div className="space-y-1">
                <h3 className="font-black text-sm uppercase text-[#f0f4ff]">Withdrawal Review</h3>
                <p className="text-[9px] text-[#3d4f6b] font-mono truncate">ID: {selectedWithdrawal.id}</p>
              </div>

              <div className="space-y-4">
                 <div className="bg-[#06080f] rounded-xl p-4 border border-[#1b2234] space-y-3">
                   <div>
                     <p className="text-[9px] text-[#3d4f6b] uppercase font-bold tracking-wider mb-1">User Account Details</p>
                     <p className="text-xs font-semibold text-[#f0f4ff]">
                       {selectedWithdrawal.user?.firstName} {selectedWithdrawal.user?.lastName}
                     </p>
                     <p className="text-[10px] text-[#7b8db0]">{selectedWithdrawal.user?.email}</p>
                   </div>
                   <div className="h-px bg-[#1b2234]" />
                   <div>
                     <p className="text-[9px] text-[#3d4f6b] uppercase font-bold tracking-wider mb-1">Amount Requested</p>
                     <p className="text-lg font-black font-mono text-[#00e676]">{selectedWithdrawal.amount} USDT</p>
                   </div>
                   <div className="h-px bg-[#1b2234]" />
                   <div>
                     <p className="text-[9px] text-[#3d4f6b] uppercase font-bold tracking-wider mb-1">USDT Wallet Address</p>
                     <p className="text-xs font-mono text-[#f0f4ff] break-all select-all">{selectedWithdrawal.walletAddress}</p>
                   </div>
                 </div>

                 <div className="space-y-2">
                   <p className="text-[10px] text-[#7b8db0] uppercase font-bold tracking-widest">Verification Checklist</p>
                   <div className="space-y-1.5">
                     <div className="flex items-center gap-2 text-xs text-[#7b8db0]">
                       <div className="w-1.5 h-1.5 rounded-full bg-[#00e676]" /> Address matches user network selection
                     </div>
                     <div className="flex items-center gap-2 text-xs text-[#7b8db0]">
                       <div className="w-1.5 h-1.5 rounded-full bg-[#00e676]" /> Check for multiple recent withdrawals
                     </div>
                     <div className="flex items-center gap-2 text-xs text-[#7b8db0]">
                       <div className="w-1.5 h-1.5 rounded-full bg-[#ff9800]" /> Verify user has sufficient balance (Auto-debited)
                     </div>
                   </div>
                 </div>

                 {selectedWithdrawal.status === 'PENDING' ? (
                   <div className="space-y-3 pt-3 border-t border-[#1b2234]">
                     <div className="grid grid-cols-2 gap-3">
                       <button
                         onClick={handleReject}
                         disabled={rejectMutation.isPending || approveMutation.isPending}
                         className="flex items-center justify-center gap-1.5 py-3 rounded-lg border border-[#ff3d4a]/20 bg-[#ff3d4a]/5 text-[#ff3d4a] text-xs font-black uppercase tracking-wider hover:bg-[#ff3d4a]/10 transition-all"
                       >
                         <X className="w-3.5 h-3.5" /> Reject
                       </button>
                       <button
                         onClick={handleApprove}
                         disabled={approveMutation.isPending || rejectMutation.isPending}
                         className="flex items-center justify-center gap-1.5 py-3 rounded-lg bg-amber-500 text-black text-xs font-black uppercase tracking-wider hover:shadow-[0_0_15px_rgba(245,158,11,0.2)] transition-all"
                       >
                         <Check className="w-3.5 h-3.5" /> Approve
                       </button>
                     </div>
                   </div>
                 ) : (
                   <div className={`p-3 rounded-xl border text-center ${
                     selectedWithdrawal.status === 'APPROVED' ? 'bg-[#00e676]/5 border-[#00e676]/20 text-[#00e676]' : 'bg-[#ff3d4a]/5 border-[#ff3d4a]/20 text-[#ff3d4a]'
                   }`}>
                     <p className="text-xs font-bold capitalize">
                       This withdrawal request was {selectedWithdrawal.status.toLowerCase()}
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
                <p className="text-xs font-bold text-[#7b8db0]">Select a withdrawal</p>
                <p className="text-[10px] text-[#3d4f6b]">to view details and perform actions</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
