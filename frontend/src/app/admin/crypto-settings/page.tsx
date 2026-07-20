'use client';

import { useState } from 'react';
import { Save, Trash2, Plus, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';

export default function CryptoPriceSettings() {
  const [providers, setProviders] = useState([
    { id: 1, name: 'CoinGecko API', endpoint: 'api.coingecko.com', isActive: true, lastSync: '2 min ago' },
    { id: 2, name: 'Binance API', endpoint: 'api.binance.com', isActive: true, lastSync: '3 min ago' },
    { id: 3, name: 'Kraken API', endpoint: 'api.kraken.com', isActive: false, lastSync: 'Failed' },
  ]);

  const [newProvider, setNewProvider] = useState({
    name: '',
    endpoint: '',
    apiKey: '',
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Crypto Price Settings</h1>
        <p className="text-gray-400">Configure cryptocurrency price data sources</p>
      </div>

      {/* Active Providers */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Active Providers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {providers.map((provider) => (
            <div key={provider.id} className="bg-slate-900 border border-slate-800 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white">{provider.name}</h3>
                {provider.isActive ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-500" />
                )}
              </div>

              <div className="space-y-3 mb-4">
                <div>
                  <p className="text-xs text-gray-400">Endpoint</p>
                  <p className="text-sm text-gray-300 font-mono">{provider.endpoint}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Last Sync</p>
                  <p className="text-sm text-gray-300">{provider.lastSync}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Test
                </button>
                <button className="p-2 hover:bg-slate-800 rounded-lg transition">
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add New Provider */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-6">Add New Provider</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Provider Name</label>
            <input
              type="text"
              placeholder="e.g., CoinMarketCap"
              value={newProvider.name}
              onChange={(e) => setNewProvider({ ...newProvider, name: e.target.value })}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">API Endpoint</label>
            <input
              type="text"
              placeholder="https://api.example.com"
              value={newProvider.endpoint}
              onChange={(e) => setNewProvider({ ...newProvider, endpoint: e.target.value })}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">API Key</label>
            <input
              type="password"
              placeholder="Enter API key"
              value={newProvider.apiKey}
              onChange={(e) => setNewProvider({ ...newProvider, apiKey: e.target.value })}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition font-semibold">
            <Plus className="w-5 h-5" />
            Add Provider
          </button>
        </div>
      </div>

      {/* Price Update Configuration */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-6">Update Configuration</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Update Interval (seconds)</label>
            <input
              type="number"
              defaultValue="60"
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Timeout (seconds)</label>
            <input
              type="number"
              defaultValue="10"
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Supported Cryptocurrencies</label>
            <input
              type="text"
              defaultValue="BTC, ETH, USDT, USDC"
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:border-blue-500 focus:outline-none"
              placeholder="Comma-separated"
            />
          </div>

          <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition font-semibold">
            <Save className="w-5 h-5" />
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
}
