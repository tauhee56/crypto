'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { 
  Receipt, Search, Filter, ArrowUpRight, ArrowDownLeft, 
  ExternalLink, Clock, User, Download, ShieldCheck
} from 'lucide-react';
import { format } from 'date-fns';
import api from '@/lib/api';

export default function AdminTransactionsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-transactions', page, search],
    queryFn: async () => {
      const res = await api.get(`/admin/transactions?page=${page}&limit=15`);
      return res.data.data;
    },
  });

  const transactions = data?.transactions || [];
  const totalPages = data?.pagination?.pages || 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black">Global Transactions</h1>
          <p className="text-gray-400 text-sm">Monitoring all on-chain and internal transfers</p>
        </div>
        
        <div className="relative w-full md:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search TX hash or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-amber-500/50 transition-colors"
          />
        </div>
      </div>

      <div className="glass-dark border border-white/5 rounded-[32px] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 bg-white/3">
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-500">Hash / ID</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-500">Type</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-500">Amount</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-500">From / To</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-500">Date & Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                [...Array(5)].map((_, i) => <tr key={i} className="animate-pulse"><td colSpan={5} className="p-8"><div className="h-4 bg-white/5 rounded" /></td></tr>)
              ) : transactions.map((tx: any) => (
                <tr key={tx.id} className="hover:bg-white/2 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       <p className="text-xs font-mono text-gray-500">{tx.txHash ? `${tx.txHash.slice(0, 10)}...` : `INT-${tx.id.slice(0, 8)}`}</p>
                       {tx.txHash && (
                         <a href={`${process.env.NEXT_PUBLIC_EXPLORER_URL}/tx/${tx.txHash}`} target="_blank" rel="noreferrer" className="text-amber-500 hover:text-amber-400">
                           <ExternalLink className="w-3 h-3" />
                         </a>
                       )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       <span className={`p-1.5 rounded-lg ${tx.type === 'DEPOSIT' ? 'bg-green-500/10 text-green-400' : 'bg-purple-500/10 text-purple-400'}`}>
                         {tx.type === 'DEPOSIT' ? <Download className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                       </span>
                       <span className="text-[10px] font-black uppercase tracking-widest text-gray-200">{tx.type}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-black text-gray-200">{tx.amount.toLocaleString()} {tx.currency}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <span className="text-gray-500 uppercase font-bold">BY:</span>
                        <span className="text-gray-300">{tx.user?.firstName} {tx.user?.lastName}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <span className="text-gray-500 uppercase font-bold">TO:</span>
                        <span className="text-gray-400 font-mono">{tx.receiverAddress?.slice(0, 8)}...</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1 text-right items-end">
                      <p className="text-[10px] text-gray-500 flex items-center gap-1 italic">
                        <Clock className="w-3 h-3" /> {format(new Date(tx.createdAt), 'MMM d, h:mm a')}
                      </p>
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${
                        tx.status === 'CONFIRMED' ? 'border-green-500/20 text-green-400 bg-green-500/5' : 'border-amber-500/20 text-amber-400 bg-amber-500/5'
                      }`}>
                        {tx.status}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="bg-white/3 border border-white/5 rounded-[32px] p-6 flex items-center justify-between">
         <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-xs text-gray-400 max-w-sm">All transactions are immutable on the blockchain. This page reflects the current state of our nodes.</p>
         </div>
         <button className="glass px-6 py-3 rounded-xl text-xs font-bold border border-white/10 hover:border-amber-500/30 transition-all">
           Review Critical Alerts
         </button>
      </div>
    </div>
  );
}
