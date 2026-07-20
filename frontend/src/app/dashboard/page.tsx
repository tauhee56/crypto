'use client';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowUpRight, ArrowDownLeft, TrendingUp, Copy, ExternalLink, Plus, Send,
  History as HistoryIcon, Zap, Activity, ArrowDownToLine, Clock, CheckCircle2, XCircle
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { format } from 'date-fns';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const chartData = [
  { date: 'Jan', value: 400 },
  { date: 'Feb', value: 800 },
  { date: 'Mar', value: 600 },
  { date: 'Apr', value: 1200 },
  { date: 'May', value: 900 },
  { date: 'Jun', value: 1800 },
  { date: 'Jul', value: 2400 },
];

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  PENDING: { label: 'Pending', className: 'badge-pending' },
  UNDER_REVIEW: { label: 'Under Review', className: 'badge-review' },
  APPROVED: { label: 'Approved', className: 'badge-approved' },
  REJECTED: { label: 'Rejected', className: 'badge-rejected' },
  CONFIRMED: { label: 'Confirmed', className: 'badge-approved' },
};

export default function DashboardPage() {
  const { user, wallet, setWallet } = useAuthStore();

  const { data: balData } = useQuery({
    queryKey: ['wallet-balance'],
    queryFn: async () => {
      const res = await api.get('/wallet/balance');
      const w = res.data.data;
      setWallet(w);
      return w;
    },
    refetchInterval: 30000,
  });

  const { data: txData } = useQuery({
    queryKey: ['transactions-recent'],
    queryFn: async () => {
      const res = await api.get('/transactions/history?limit=5');
      return res.data.data.transactions;
    },
  });

  const { data: depositData } = useQuery({
    queryKey: ['deposits-recent'],
    queryFn: async () => {
      const res = await api.get('/deposits/status');
      return res.data.data.slice(0, 3);
    },
  });

  const balance = balData || wallet;

  const copyAddress = () => {
    if (balance?.address) {
      navigator.clipboard.writeText(balance.address);
      toast.success('Address copied!');
    }
  };

  return (
    <div className="space-y-5">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-xl font-black text-[#f0f4ff]">
            Good day, <span className="text-gradient">{user?.firstName}</span>
          </h1>
          <p className="text-xs text-[#7b8db0] mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#00e676]/10 border border-[#00e676]/20 text-[10px] font-bold text-[#00e676] uppercase tracking-wider">
          <div className="w-1.5 h-1.5 rounded-full bg-[#00e676] animate-pulse" /> Account Active
        </div>
      </motion.div>

      {/* Balance + Quick Stats Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main Balance Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="lg:col-span-2 card-trading p-6 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #0c1528 0%, #091220 100%)', borderColor: 'rgba(0,212,255,0.2)' }}
        >
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 grid-lines opacity-30 pointer-events-none rounded-2xl" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#00d4ff]/4 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-start justify-between mb-5">
              <div>
                <p className="text-[10px] uppercase tracking-widest font-bold text-[#3d4f6b] mb-2">Total USDT Balance</p>
                <p className="text-4xl font-black text-[#f0f4ff] font-mono leading-none">
                  ${(balance?.usdtBalance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-[#7b8db0] mt-1.5">≈ {(balance?.usdtBalance ?? 0).toFixed(2)} USDT</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="price-up-bg text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> +12.4%
                </span>
                <p className="text-[10px] text-[#3d4f6b]">7-day change</p>
              </div>
            </div>

            {/* Wallet address */}
            <div className="bg-[#06080f]/60 rounded-xl p-3 border border-[#1b2234] mb-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] text-[#3d4f6b] uppercase tracking-widest mb-1">Wallet Address</p>
                <div className="flex gap-1">
                  <button
                    id="copy-address-btn"
                    onClick={copyAddress}
                    className="flex items-center gap-1 text-[10px] text-[#7b8db0] hover:text-[#00d4ff] transition-colors"
                  >
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                  {balance?.address && (
                    <a
                      href={`https://sepolia.etherscan.io/address/${balance.address}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-[10px] text-[#7b8db0] hover:text-[#00d4ff] transition-colors ml-2"
                    >
                      <ExternalLink className="w-3 h-3" /> View
                    </a>
                  )}
                </div>
              </div>
              <p className="text-xs text-[#7b8db0] font-mono truncate">{balance?.address ?? 'Generating...'}</p>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <Link href="/dashboard/deposit">
                <button id="dash-deposit-btn" className="w-full btn-primary text-xs py-3 rounded-xl">
                  <Plus className="w-3.5 h-3.5" /> Deposit
                </button>
              </Link>
              <Link href="/dashboard/withdraw">
                <button id="dash-withdraw-btn" className="w-full btn-ghost text-xs py-3 rounded-xl">
                  <Send className="w-3.5 h-3.5" /> Withdraw
                </button>
              </Link>
              <Link href="/dashboard/history">
                <button className="w-full btn-ghost text-xs py-3 rounded-xl">
                  <Activity className="w-3.5 h-3.5" /> History
                </button>
              </Link>
              <Link href="/dashboard/support">
                <button className="w-full btn-ghost text-xs py-3 rounded-xl">
                  <Zap className="w-3.5 h-3.5" /> Support
                </button>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="flex flex-col gap-3"
        >
          {[
            { label: 'Pending Deposits', value: depositData?.filter((d: any) => d.status === 'PENDING').length ?? 0, icon: Clock, color: '#ff9800' },
            { label: 'Under Review', value: depositData?.filter((d: any) => d.status === 'UNDER_REVIEW').length ?? 0, icon: ArrowDownToLine, color: '#00d4ff' },
            { label: 'Transactions', value: txData?.length ?? 0, icon: Activity, color: '#00e676' },
          ].map((stat, i) => (
            <div key={stat.label} className="card-trading flex items-center gap-4 p-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${stat.color}15`, border: `1px solid ${stat.color}30` }}>
                <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
              </div>
              <div>
                <p className="text-xl font-black font-mono text-[#f0f4ff]">{stat.value}</p>
                <p className="text-[10px] text-[#7b8db0] uppercase tracking-wider">{stat.label}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Chart & Activity Row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="lg:col-span-2 card-trading p-5"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-[#f0f4ff] text-sm">Portfolio Performance</h3>
              <p className="text-[10px] text-[#7b8db0] uppercase tracking-wider mt-0.5">Last 7 months</p>
            </div>
            <span className="text-[#00e676] flex items-center gap-1 text-xs font-bold">
              <TrendingUp className="w-3.5 h-3.5" /> +24.5%
            </span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1b2234" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#3d4f6b', fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#3d4f6b', fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#0f1422', border: '1px solid #1b2234', borderRadius: '10px', color: '#f0f4ff', fontSize: '12px' }}
                cursor={{ stroke: '#00d4ff', strokeWidth: 1, strokeDasharray: '4 4' }}
              />
              <Area type="monotone" dataKey="value" stroke="#00d4ff" strokeWidth={1.5} fill="url(#colorVal)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pending Deposits */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="card-trading p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#f0f4ff] text-sm">Deposit Status</h3>
            <Link href="/dashboard/deposit" className="text-[10px] text-[#00d4ff] hover:text-[#00d4ff]/80 uppercase tracking-wider font-bold">
              + New
            </Link>
          </div>
          {depositData && depositData.length > 0 ? (
            <div className="space-y-2.5">
              {depositData.map((dep: any) => {
                const s = STATUS_MAP[dep.status] || { label: dep.status, className: 'badge-pending' };
                return (
                  <div key={dep.id} className="p-3 rounded-xl bg-[#0c0f1d] border border-[#1b2234]">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono font-bold text-sm text-[#f0f4ff]">${dep.amount}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${s.className}`}>{s.label}</span>
                    </div>
                    <p className="text-[10px] text-[#3d4f6b]">{format(new Date(dep.createdAt), 'MMM d, yyyy')}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10">
              <ArrowDownToLine className="w-8 h-8 text-[#1b2234] mx-auto mb-3" />
              <p className="text-[#3d4f6b] text-xs">No deposits yet</p>
              <Link href="/dashboard/deposit">
                <button className="mt-3 text-xs text-[#00d4ff] font-bold hover:underline">Make a deposit →</button>
              </Link>
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent Transactions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
        className="card-trading"
      >
        <div className="flex items-center justify-between p-5 border-b border-[#1b2234]">
          <div>
            <h3 className="font-bold text-[#f0f4ff] text-sm">Recent Transactions</h3>
            <p className="text-[10px] text-[#7b8db0] mt-0.5">Your last 5 activities</p>
          </div>
          <Link href="/dashboard/history">
            <button className="text-[10px] text-[#00d4ff] hover:text-[#00d4ff]/80 uppercase tracking-wider font-bold">View All →</button>
          </Link>
        </div>

        {txData && txData.length > 0 ? (
          <div>
            {txData.map((tx: any, i: number) => {
              const isIn = tx.direction === 'in';
              return (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center justify-between px-5 py-3.5 border-b border-[#131928] hover:bg-[#141926] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isIn ? 'bg-[#00e676]/10 border border-[#00e676]/20' : 'bg-[#ff3d4a]/10 border border-[#ff3d4a]/20'}`}>
                      {isIn
                        ? <ArrowDownLeft className="w-4 h-4 text-[#00e676]" />
                        : <ArrowUpRight className="w-4 h-4 text-[#ff3d4a]" />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#f0f4ff] capitalize">{tx.type?.toLowerCase()}</p>
                      <p className="text-[10px] text-[#3d4f6b]">{format(new Date(tx.createdAt), 'MMM d, h:mm a')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-black font-mono ${isIn ? 'text-[#00e676]' : 'text-[#ff3d4a]'}`}>
                      {isIn ? '+' : '-'}{tx.amount} {tx.currency}
                    </p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${STATUS_MAP[tx.status]?.className ?? 'badge-pending'}`}>
                      {STATUS_MAP[tx.status]?.label ?? tx.status}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <HistoryIcon className="w-10 h-10 text-[#1b2234] mx-auto mb-3" />
            <p className="text-[#3d4f6b] text-sm mb-4">No transactions yet</p>
            <Link href="/dashboard/deposit">
              <button className="btn-primary text-xs px-5 py-2.5">
                <Plus className="w-3.5 h-3.5" /> Make First Deposit
              </button>
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}
