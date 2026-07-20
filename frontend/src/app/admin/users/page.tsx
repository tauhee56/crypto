'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { 
  Search, ShieldAlert, History,
  ChevronLeft, ChevronRight, UserMinus, UserPlus
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '@/lib/api';

export default function UserManagementPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isPending: isLoading } = useQuery({
    queryKey: ['admin-users', page, search],
    queryFn: async () => {
      const res = await api.get(`/admin/users?page=${page}&limit=10&search=${search}`);
      return res.data.data;
    },
    placeholderData: (prev) => prev
  });

  const freezeMutation = useMutation({
    mutationFn: async ({ userId, freeze }: { userId: string, freeze: boolean }) => {
      return api.post('/admin/freeze-user', { userId, freeze });
    },
    onSuccess: (res) => {
      toast.success(res.data.message);
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  });

  const users = data?.users || [];
  const totalPages = data?.pagination?.pages || 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-[#f0f4ff]">User Management</h1>
          <p className="text-xs text-[#7b8db0] mt-0.5">Monitor and control system access for all users</p>
        </div>
        
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3d4f6b]" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="input-trading pl-10"
          />
        </div>
      </div>

      <div className="card-trading rounded-2xl overflow-hidden bg-[#0c0f1d] border border-[#1b2234]">
        <div className="overflow-x-auto">
          <table className="table-trading">
            <thead>
              <tr>
                <th>User</th>
                <th>Wallet Balance</th>
                <th>Status</th>
                <th>Joined Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="py-6"><div className="h-4 bg-[#141926] rounded w-full" /></td>
                  </tr>
                ))
              ) : users.map((user: any) => (
                <tr key={user.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center text-xs font-black text-black shrink-0">
                        {user.firstName?.[0]}{user.lastName?.[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#f0f4ff] truncate">{user.firstName} {user.lastName}</p>
                        <p className="text-[10px] text-[#3d4f6b] truncate">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="font-mono text-xs font-bold text-[#f0f4ff]">
                      {(user.wallet?.usdtBalance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      <span className="text-[9px] text-[#7b8db0] ml-1">USDT</span>
                    </div>
                  </td>
                  <td>
                    <div className="flex flex-col gap-1">
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full w-fit ${
                        user.isFrozen ? 'badge-rejected' : 'badge-approved'
                      }`}>
                        {user.isFrozen ? 'Frozen' : 'Active'}
                      </span>
                      {!user.isEmailVerified && (
                        <span className="text-[9px] text-amber-500 font-bold uppercase">Unverified</span>
                      )}
                    </div>
                  </td>
                  <td className="font-mono text-xs text-[#7b8db0]">
                    {format(new Date(user.createdAt), 'MMM d, yyyy')}
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                       <button
                        onClick={() => freezeMutation.mutate({ userId: user.id, freeze: !user.isFrozen })}
                        disabled={freezeMutation.isPending}
                        title={user.isFrozen ? "Unfreeze Account" : "Freeze Account"}
                        className={`p-2 rounded-lg transition-all border ${
                          user.isFrozen 
                            ? 'bg-[#00e676]/10 border-[#00e676]/20 text-[#00e676] hover:bg-[#00e676]/20' 
                            : 'bg-[#ff3d4a]/10 border-[#ff3d4a]/20 text-[#ff3d4a] hover:bg-[#ff3d4a]/20'
                        }`}
                      >
                        {user.isFrozen ? <UserPlus className="w-3.5 h-3.5" /> : <UserMinus className="w-3.5 h-3.5" />}
                      </button>
                      <button className="p-2 rounded-lg bg-[#0c0f1d] border border-[#1b2234] text-[#7b8db0] hover:text-[#f0f4ff] hover:border-[#00d4ff]/30 transition-all">
                        <History className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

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

      <div className="card-trading p-5 flex gap-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0 border border-amber-500/20">
            <ShieldAlert className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#f0f4ff] uppercase tracking-wider">Administrative Safeguards</h4>
            <p className="text-xs text-[#7b8db0] leading-relaxed mt-1">
              Freezing an account immediately revokes the user&apos;s ability to send or receive funds and prevents login sessions. 
              Always verify user identity before performing destructive actions.
            </p>
          </div>
      </div>
    </div>
  );
}
