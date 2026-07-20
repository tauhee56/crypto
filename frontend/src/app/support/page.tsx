'use client';

import { useState } from 'react';
import { BarChart3, TrendingUp, MessageSquare, Users, AlertCircle, CheckCircle, Clock, Zap } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const data = [
  { month: 'Jan', tickets: 45, resolved: 40, pending: 5 },
  { month: 'Feb', tickets: 52, resolved: 48, pending: 4 },
  { month: 'Mar', tickets: 38, resolved: 36, pending: 2 },
  { month: 'Apr', tickets: 61, resolved: 58, pending: 3 },
];

const stats = [
  { label: 'Open Tickets', value: '12', icon: AlertCircle, color: 'text-orange-500' },
  { label: 'Resolved Today', value: '8', icon: CheckCircle, color: 'text-green-500' },
  { label: 'Avg Response Time', value: '2.3m', icon: Clock, color: 'text-blue-500' },
  { label: 'Customer Satisfaction', value: '94%', icon: TrendingUp, color: 'text-purple-500' },
];

export default function SupportDashboard() {
  const [filter, setFilter] = useState('all');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Support Dashboard</h1>
        <p className="text-gray-400">Monitor support tickets and customer interactions</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-slate-900 border border-slate-800 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-400">{stat.label}</h3>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-3xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tickets Over Time */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <h3 className="text-lg font-bold text-white mb-4">Tickets Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Legend />
              <Line type="monotone" dataKey="tickets" stroke="#3b82f6" strokeWidth={2} />
              <Line type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} />
              <Line type="monotone" dataKey="pending" stroke="#f59e0b" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <h3 className="text-lg font-bold text-white mb-4">Tickets by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={[
              { name: 'Deposits', value: 35 },
              { name: 'Withdrawals', value: 28 },
              { name: 'Technical', value: 18 },
              { name: 'Account', value: 22 },
              { name: 'Other', value: 12 },
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Tickets */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-white">Recent Tickets</h3>
          <div className="flex gap-2">
            {['All', 'Urgent', 'High', 'Medium', 'Low'].map((p) => (
              <button
                key={p}
                onClick={() => setFilter(p)}
                className={`px-3 py-1 rounded-lg text-sm transition ${
                  filter === p
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-gray-300 hover:bg-slate-700'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {[
            { id: '#TK-001', user: 'John Doe', subject: 'Deposit not processed', priority: 'urgent', status: 'open' },
            { id: '#TK-002', user: 'Jane Smith', subject: 'Withdrawal request', priority: 'high', status: 'open' },
            { id: '#TK-003', user: 'Bob Wilson', subject: 'KYC verification help', priority: 'medium', status: 'in-progress' },
            { id: '#TK-004', user: 'Alice Brown', subject: 'Password reset', priority: 'low', status: 'resolved' },
          ].map((ticket) => (
            <div key={ticket.id} className="flex items-center justify-between p-4 bg-slate-800 border border-slate-700 rounded-lg hover:border-slate-600 transition cursor-pointer">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <p className="font-mono text-sm text-blue-400">{ticket.id}</p>
                  <span className={`text-xs font-semibold px-2 py-1 rounded ${
                    ticket.priority === 'urgent' ? 'bg-red-500/20 text-red-400' :
                    ticket.priority === 'high' ? 'bg-orange-500/20 text-orange-400' :
                    ticket.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {ticket.priority}
                  </span>
                  <span className={`text-xs font-semibold px-2 py-1 rounded ${
                    ticket.status === 'open' ? 'bg-red-500/20 text-red-400' :
                    ticket.status === 'in-progress' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {ticket.status}
                  </span>
                </div>
                <p className="text-gray-300 text-sm">{ticket.subject}</p>
                <p className="text-gray-500 text-xs mt-1">User: {ticket.user}</p>
              </div>
              <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition">
                View
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
