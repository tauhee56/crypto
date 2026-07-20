'use client';

import { useState } from 'react';
import { Search, Lock, Unlock, Eye, MoreVertical } from 'lucide-react';

export default function WalletManagement() {
  const [search, setSearch] = useState('');

  const wallets = [
    { id: '1', user: 'John Doe', address: '0x742d35Cc6634C0532925a3b844Bc9e7595f42488', balance: '1500.50', network: 'Sepolia', status: 'Active', frozen: false },
    { id: '2', user: 'Jane Smith', address: '0x8ba1f109551bD432803012645Ac136ddd64DBA72', balance: '2300.00', network: 'Sepolia', status: 'Active', frozen: false },
    { id: '3', user: 'Bob Wilson', address: '0x9f5f5e3d3e3d3e3d3e3d3e3d3e3d3e3d3e3d3e3d', balance: '500.00', network: 'Sepolia', status: 'Frozen', frozen: true },
  ];

  const filtered = wallets.filter(w => 
    w.user.toLowerCase().includes(search.toLowerCase()) ||
    w.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Wallet Management</h1>
        <p className="text-gray-400">Monitor and manage user wallets</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
        <input
          type="text"
          placeholder="Search wallets..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800 border-b border-slate-700">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">User</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Wallet Address</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Balance (USDT)</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Network</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Status</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {filtered.map((wallet) => (
                <tr key={wallet.id} className="hover:bg-slate-800 transition">
                  <td className="px-6 py-4 text-sm font-medium text-white">{wallet.user}</td>
                  <td className="px-6 py-4 text-sm font-mono text-blue-400">{wallet.address}</td>
                  <td className="px-6 py-4 text-sm text-white font-semibold">${wallet.balance}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">{wallet.network}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-semibold px-2 py-1 rounded ${
                      wallet.frozen 
                        ? 'bg-red-500/20 text-red-400' 
                        : 'bg-green-500/20 text-green-400'
                    }`}>
                      {wallet.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 hover:bg-slate-700 rounded-lg transition" title={wallet.frozen ? 'Unfreeze' : 'Freeze'}>
                        {wallet.frozen ? (
                          <Unlock className="w-4 h-4 text-green-400" />
                        ) : (
                          <Lock className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                      <button className="p-2 hover:bg-slate-700 rounded-lg transition">
                        <MoreVertical className="w-4 h-4 text-gray-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
