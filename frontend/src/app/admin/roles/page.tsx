'use client';

import { useState } from 'react';
import { Plus, Shield, Trash2, Edit2 } from 'lucide-react';

const roles = [
  {
    id: 1,
    name: 'Super Admin',
    description: 'Full system authorization & compliance overview',
    users: 2,
    permissions: ['Manage Users', 'Manage Deposits', 'Manage Withdrawals', 'Manage Admins', 'View Analytics', 'Configure API', 'Manage CMS'],
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20'
  },
  {
    id: 2,
    name: 'Admin',
    description: 'Manage deposits, withdrawals, and support staff',
    users: 3,
    permissions: ['Manage Users', 'Manage Deposits', 'Manage Withdrawals', 'View Analytics'],
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20'
  },
  {
    id: 3,
    name: 'Support Manager',
    description: 'Manage support tickets and staff assignments',
    users: 1,
    permissions: ['View Users', 'Support Tickets', 'Manage Support Staff'],
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20'
  },
  {
    id: 4,
    name: 'Support Staff',
    description: 'Handle customer support tickets and live chat',
    users: 5,
    permissions: ['View Users', 'Support Tickets', 'Send Messages'],
    color: 'text-[#00e676]',
    bg: 'bg-[#00e676]/10',
    border: 'border-[#00e676]/20'
  },
];

export default function RoleManagement() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-[#f0f4ff]">Role & Permission Matrix</h1>
          <p className="text-xs text-[#7b8db0] mt-0.5">Manage user authorization groups and system-wide action scopes</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary text-xs py-2 px-4 rounded-xl flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> New Role
        </button>
      </div>

      {/* Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {roles.map((role) => (
          <div key={role.id} className="card-trading p-6 bg-[#0c0f1d] border border-[#1b2234] rounded-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-8 h-8 rounded-lg ${role.bg} flex items-center justify-center border ${role.border}`}>
                      <Shield className={`w-4 h-4 ${role.color}`} />
                    </div>
                    <h3 className="text-sm font-bold text-[#f0f4ff]">{role.name}</h3>
                  </div>
                  <p className="text-xs text-[#7b8db0] leading-relaxed">{role.description}</p>
                </div>
                <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <button className="p-1.5 rounded bg-[#0c0f1d] border border-[#1b2234] text-[#7b8db0] hover:text-[#f0f4ff] transition-all">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button className="p-1.5 rounded bg-[#ff3d4a]/10 border border-[#ff3d4a]/20 text-[#ff3d4a] hover:bg-[#ff3d4a]/20 transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="mb-4 pb-4 border-b border-[#1b2234]">
                <p className="text-[9px] text-[#3d4f6b] font-bold uppercase tracking-wider mb-2">{role.users} USERS WITH THIS ROLE</p>
                <div className="flex -space-x-1.5">
                  {Array.from({ length: Math.min(role.users, 3) }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-7 h-7 rounded-full bg-gradient-to-r from-[#0c0f1d] to-[#141926] border border-[#1b2234] flex items-center justify-center text-[#7b8db0] text-[10px] font-bold font-mono`}
                    >
                      {i + 1}
                    </div>
                  ))}
                  {role.users > 3 && (
                    <div className="w-7 h-7 rounded-full bg-[#1b2234] border border-[#1b2234] flex items-center justify-center text-[#f0f4ff] text-[10px] font-bold font-mono">
                      +{role.users - 3}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div>
              <p className="text-[9px] font-bold text-[#3d4f6b] uppercase tracking-wider mb-3">AUTHORIZED PERMISSIONS</p>
              <div className="flex flex-wrap gap-1.5">
                {role.permissions.map((permission, idx) => (
                  <span key={idx} className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${role.bg} ${role.color} border ${role.border}`}>
                    {permission}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
