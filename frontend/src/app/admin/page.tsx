'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  Users, Landmark, Activity, AlertTriangle, 
  TrendingUp, ShieldCheck, ArrowUpRight
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, 
  ResponsiveContainer, CartesianGrid
} from 'recharts';
import api from '@/lib/api';

const chartData = [
  { name: 'Mon', deposits: 4000, transfers: 2400 },
  { name: 'Tue', deposits: 3000, transfers: 1398 },
  { name: 'Wed', deposits: 2000, transfers: 9800 },
  { name: 'Thu', deposits: 2780, transfers: 3908 },
  { name: 'Fri', deposits: 1890, transfers: 4800 },
  { name: 'Sat', deposits: 2390, transfers: 3800 },
  { name: 'Sun', deposits: 3490, transfers: 4300 },
];

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const res = await api.get('/admin/analytics');
      return res.data.data;
    },
    refetchInterval: 60000
  });

  const cards = [
    { label: 'Total Users', value: stats?.totalUsers || '0', icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
    { label: 'Total Deposits', value: `$${(stats?.totalUSDTDeposited || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: Landmark, color: 'text-[#00e676]', bg: 'bg-[#00e676]/10', border: 'border-[#00e676]/20' },
    { label: 'Total Volume', value: `${(stats?.totalUSDTSent || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT`, icon: Activity, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
    { label: 'Pending Reviews', value: stats?.pendingDeposits || '0', icon: AlertTriangle, color: 'text-[#ff3d4a]', bg: 'bg-[#ff3d4a]/10', border: 'border-[#ff3d4a]/20' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-[#f0f4ff]">System Overview</h1>
        <p className="text-xs text-[#7b8db0] mt-0.5">Real-time platform analytics and key performance indicators</p>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`card-trading p-5 relative overflow-hidden bg-[#0c0f1d] border ${card.border}`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#7b8db0] mb-2">{card.label}</p>
                <h3 className="text-lg font-black text-[#f0f4ff] font-mono leading-none">
                  {isLoading ? '...' : card.value}
                </h3>
              </div>
              <div className={`w-9 h-9 rounded-xl ${card.bg} flex items-center justify-center`}>
                <card.icon className={`w-4 h-4 ${card.color}`} />
              </div>
            </div>
            <div className="absolute bottom-2 right-3 opacity-20">
               <TrendingUp className="w-3.5 h-3.5 text-[#3d4f6b]" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-2 card-trading p-6 bg-[#0c0f1d] border border-[#1b2234]"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-sm text-[#f0f4ff]">Deposit vs Transfer Volume</h3>
              <p className="text-[10px] text-[#7b8db0] uppercase tracking-wider">Weekly transaction flow</p>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#7b8db0]">
                <div className="w-2.5 h-2.5 rounded bg-blue-500" /> Deposits
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#7b8db0]">
                <div className="w-2.5 h-2.5 rounded bg-amber-500" /> Transfers
              </div>
            </div>
          </div>
          
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1b2234" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#3d4f6b', fontSize: 10, fontFamily: 'Inter'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#3d4f6b', fontSize: 10, fontFamily: 'Inter'}} />
                <Tooltip 
                  cursor={{fill: 'rgba(0, 212, 255, 0.02)'}}
                  contentStyle={{background: '#0f1422', border: '1px solid #1b2234', borderRadius: '10px', color: '#f0f4ff', fontSize: '11px'}}
                />
                <Bar dataKey="deposits" fill="#3b82f6" radius={[3, 3, 0, 0]} barSize={14} />
                <Bar dataKey="transfers" fill="#f59e0b" radius={[3, 3, 0, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* System Health */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="card-trading p-6 bg-[#0c0f1d] border border-[#1b2234] flex flex-col"
        >
          <h3 className="font-bold text-sm text-[#f0f4ff] mb-6">System Health</h3>
          <div className="flex-1 flex flex-col justify-center space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                <span className="text-[#7b8db0]">Database Load</span>
                <span className="text-blue-400 font-mono">12%</span>
              </div>
              <div className="w-full h-1.5 bg-[#141926] rounded-full overflow-hidden">
                <div className="h-full w-[12%] bg-blue-500" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                <span className="text-[#7b8db0]">Memory Usage</span>
                <span className="text-amber-400 font-mono">42%</span>
              </div>
              <div className="w-full h-1.5 bg-[#141926] rounded-full overflow-hidden">
                <div className="h-full w-[42%] bg-amber-500" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                <span className="text-[#7b8db0]">Storage</span>
                <span className="text-[#00e676] font-mono">8%</span>
              </div>
              <div className="w-full h-1.5 bg-[#141926] rounded-full overflow-hidden">
                <div className="h-full w-[8%] bg-[#00e676]" />
              </div>
            </div>

            <div className="pt-5 border-t border-[#1b2234]">
               <div className="flex items-center gap-3 p-3 bg-[#06080f] rounded-xl border border-[#1b2234]">
                 <ShieldCheck className="w-5 h-5 text-[#00e676] shrink-0" />
                 <div>
                   <p className="text-xs font-bold text-[#f0f4ff]">Compliance Core</p>
                   <p className="text-[9px] text-[#7b8db0] uppercase tracking-wider font-bold">256-bit Security Active</p>
                 </div>
               </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
