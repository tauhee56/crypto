'use client';

import { useState } from 'react';
import { Save, AlertCircle, CheckCircle } from 'lucide-react';

export default function SupportSettings() {
  const [settings, setSettings] = useState({
    ticketAutoClose: 7,
    responseTimeout: 24,
    maxPriorityTickets: 10,
    maxMediumTickets: 30,
    maxLowTickets: 100,
    notificationEmail: true,
    slackNotification: false,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Support Settings</h1>
        <p className="text-gray-400">Configure support panel settings</p>
      </div>

      {/* Auto Close Setting */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <h2 className="text-lg font-bold text-white mb-4">Auto Close Settings</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Auto close tickets after (days)</label>
            <input
              type="number"
              value={settings.ticketAutoClose}
              onChange={(e) => setSettings({ ...settings, ticketAutoClose: parseInt(e.target.value) })}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:border-blue-500 focus:outline-none"
            />
            <p className="text-xs text-gray-400 mt-1">Tickets will automatically close after specified days of inactivity</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Response timeout (hours)</label>
            <input
              type="number"
              value={settings.responseTimeout}
              onChange={(e) => setSettings({ ...settings, responseTimeout: parseInt(e.target.value) })}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:border-blue-500 focus:outline-none"
            />
            <p className="text-xs text-gray-400 mt-1">Alert if no response within specified hours</p>
          </div>
        </div>
      </div>

      {/* Queue Management */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <h2 className="text-lg font-bold text-white mb-4">Queue Management</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Max URGENT tickets per staff</label>
            <input
              type="number"
              value={settings.maxPriorityTickets}
              onChange={(e) => setSettings({ ...settings, maxPriorityTickets: parseInt(e.target.value) })}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Max MEDIUM tickets per staff</label>
            <input
              type="number"
              value={settings.maxMediumTickets}
              onChange={(e) => setSettings({ ...settings, maxMediumTickets: parseInt(e.target.value) })}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Max LOW tickets per staff</label>
            <input
              type="number"
              value={settings.maxLowTickets}
              onChange={(e) => setSettings({ ...settings, maxLowTickets: parseInt(e.target.value) })}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <h2 className="text-lg font-bold text-white mb-4">Notification Settings</h2>
        <div className="space-y-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.notificationEmail}
              onChange={(e) => setSettings({ ...settings, notificationEmail: e.target.checked })}
              className="w-4 h-4"
            />
            <span className="text-gray-300">Email notifications for new tickets</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.slackNotification}
              onChange={(e) => setSettings({ ...settings, slackNotification: e.target.checked })}
              className="w-4 h-4"
            />
            <span className="text-gray-300">Slack notifications for urgent tickets</span>
          </label>
        </div>
      </div>

      {/* Save Button */}
      <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition font-semibold">
        <Save className="w-5 h-5" />
        Save Settings
      </button>

      {/* Success Message */}
      <div className="flex items-center gap-3 p-4 bg-green-500/20 border border-green-500/50 rounded-lg">
        <CheckCircle className="w-5 h-5 text-green-400" />
        <span className="text-green-400">Settings saved successfully!</span>
      </div>
    </div>
  );
}
