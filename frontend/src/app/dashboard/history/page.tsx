'use client';

import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowUpRight, ArrowDownLeft, Wallet, ChevronLeft, ChevronRight, Clock, Download, Info
} from 'lucide-react';
import { useState } from 'react';
import { format } from 'date-fns';
import api from '@/lib/api';

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  PENDING: { label: 'Pending', className: 'badge-pending' },
  UNDER_REVIEW: { label: 'Under Review', className: 'badge-review' },
  APPROVED: { label: 'Approved', className: 'badge-approved' },
  REJECTED: { label: 'Rejected', className: 'badge-rejected' },
  CONFIRMED: { label: 'Confirmed', className: 'badge-approved' },
};

export default function HistoryPage() {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('ALL'); // ALL, SEND, RECEIVE, DEPOSIT, WITHDRAWAL

  const { data, isLoading } = useQuery({
    queryKey: ['transactions', page, filter],
    queryFn: async () => {
      const res = await api.get(`/transactions/history?page=${page}&limit=10`);
      return res.data.data;
    },
    placeholderData: (prev) => prev
  });

  const transactions = data?.transactions || [];
  const totalPages = data?.pagination?.pages || 1;

  const filteredTransactions = filter === 'ALL' 
    ? transactions 
    : transactions.filter((tx: any) => tx.type === filter);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-[#f0f4ff]">Transaction History</h1>
          <p className="text-xs text-[#7b8db0] mt-0.5">Review your past activities and transaction states</p>
        </div>
        
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
          {['ALL', 'SEND', 'RECEIVE', 'DEPOSIT', 'WITHDRAWAL'].map((f) => (
            <button
              key={f}
              onClick={() => { setFilter(f); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider whitespace-nowrap transition-all border ${
                filter === f 
                  ? 'bg-[#00d4ff] text-black border-[#00d4ff] font-bold' 
                  : 'bg-[#0c0f1d] border-[#1b2234] text-[#7b8db0] hover:text-[#f0f4ff]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="card-trading rounded-2xl overflow-hidden bg-[#0c0f1d] border border-[#1b2234]">
        <div className="overflow-x-auto">
          <table className="table-trading">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Amount</th>
                <th>Recipient / Source</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={`skeleton-${i}`} className="animate-pulse">
                      <td colSpan={5} className="py-5">
                        <div className="h-4 bg-[#141926] rounded w-full" />
                      </td>
                    </tr>
                  ))
                ) : filteredTransactions.length > 0 ? (
                  filteredTransactions.map((tx: any, i: number) => {
                    const isIn = tx.direction === 'in';
                    const s = STATUS_MAP[tx.status] || { label: tx.status, className: 'badge-pending' };
                    return (
                      <motion.tr
                        key={tx.id}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                      >
                        <td>
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                              isIn ? 'bg-[#00e676]/10 border-[#00e676]/20 text-[#00e676]' : 'bg-[#ff3d4a]/10 border-[#ff3d4a]/20 text-[#ff3d4a]'
                            }`}>
                              {tx.type === 'DEPOSIT' ? <Download className="w-4 h-4" /> : 
                               isIn ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-[#f0f4ff] capitalize">{tx.type?.toLowerCase()}</p>
                              <p className="text-[9px] text-[#3d4f6b] font-mono">{tx.id.slice(0, 8)}...</p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div>
                            <p className={`text-xs font-black font-mono ${isIn ? 'text-[#00e676]' : 'text-[#ff3d4a]'}`}>
                              {isIn ? '+' : '-'}{tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} {tx.currency}
                            </p>
                          </div>
                        </td>
                        <td>
                          <p className="text-xs font-mono text-[#7b8db0]">
                            {tx.direction === 'out' ? `${tx.receiverAddress?.slice(0, 8)}...${tx.receiverAddress?.slice(-4)}` : 
                             tx.senderAddress ? `${tx.senderAddress.slice(0, 8)}...${tx.senderAddress.slice(-4)}` : 'External'}
                          </p>
                        </td>
                        <td>
                          <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${s.className}`}>
                            {s.label}
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center gap-1 text-[10px] text-[#3d4f6b] font-mono">
                            <Clock className="w-3 h-3" />
                            {format(new Date(tx.createdAt), 'MMM d, h:mm a')}
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="py-16 text-center">
                      <Wallet className="w-8 h-8 text-[#1b2234] mx-auto mb-3" />
                      <p className="text-xs text-[#7b8db0]">No transactions found</p>
                      <p className="text-[10px] text-[#3d4f6b] mt-0.5">Start by depositing funds into your wallet.</p>
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-5 py-4 border-t border-[#1b2234] bg-[#0c0f1d]/50 flex items-center justify-between">
            <p className="text-xs text-[#7b8db0]">
              Page <span className="text-[#f0f4ff] font-bold font-mono">{page}</span> of <span className="text-[#f0f4ff] font-bold font-mono">{totalPages}</span>
            </p>
            <div className="flex gap-1.5">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="p-2 bg-[#0c0f1d] border border-[#1b2234] rounded-lg text-[#7b8db0] hover:text-[#f0f4ff] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                disabled={page === totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                className="p-2 bg-[#0c0f1d] border border-[#1b2234] rounded-lg text-[#7b8db0] hover:text-[#f0f4ff] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="card-trading p-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#0c0f1d]">
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#00d4ff]/10 border border-[#00d4ff]/20 flex items-center justify-center shrink-0 text-[#00d4ff]">
            <Info className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#f0f4ff] uppercase tracking-wider">Export Statement</h4>
            <p className="text-[10px] text-[#7b8db0] mt-0.5">
              Download your full transaction history for accounting or tax purposes.
            </p>
          </div>
        </div>
        <button className="btn-ghost text-xs py-2 px-4 flex items-center gap-1.5">
          Export CSV <Download className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
