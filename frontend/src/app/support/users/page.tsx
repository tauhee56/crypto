'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { 
  Search, ShieldAlert, History, Mail, UserMinus, UserPlus, Send, AlertTriangle, X, Loader2
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '@/lib/api';

export default function SupportUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all, frozen, active
  const [selectedUser, setSelectedUser] = useState<any>(null);
  
  // Modals / dialog states
  const [warningMessage, setWarningMessage] = useState('');
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  
  // Broadcast states
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');

  // 1. Fetch Users
  const { data: users, isLoading } = useQuery({
    queryKey: ['support-users', search],
    queryFn: async () => {
      const res = await api.get('/admin/users'); // admins & support share same data list
      return res.data.data.users;
    }
  });

  // 2. Fetch User Activity Log
  const { data: userLogs, isLoading: loadingLogs } = useQuery({
    queryKey: ['user-activity-logs', selectedUser?.id],
    queryFn: async () => {
      if (!selectedUser) return null;
      const res = await api.get(`/support/users/${selectedUser.id}/activity`);
      return res.data.data;
    },
    enabled: !!selectedUser
  });

  // 3. Freeze/Unfreeze Mutation
  const freezeMutation = useMutation({
    mutationFn: async ({ userId, freeze }: { userId: string, freeze: boolean }) => {
      return api.post(`/support/users/${userId}/freeze`, { isFrozen: freeze });
    },
    onSuccess: (res) => {
      toast.success(res.data.message);
      queryClient.invalidateQueries({ queryKey: ['support-users'] });
      // Update selectedUser if open
      if (selectedUser) {
        setSelectedUser({ ...selectedUser, isFrozen: !selectedUser.isFrozen });
      }
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  });

  // 4. Send Warning Mutation
  const warnMutation = useMutation({
    mutationFn: async () => {
      return api.post('/support/warn', {
        userId: selectedUser.id,
        message: warningMessage
      });
    },
    onSuccess: () => {
      toast.success('Warning message delivered to user inbox');
      setWarningMessage('');
      setShowWarningModal(false);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to send warning');
    }
  });

  // 5. Send Broadcast Mutation
  const broadcastMutation = useMutation({
    mutationFn: async () => {
      return api.post('/support/broadcast', {
        title: broadcastTitle,
        message: broadcastMessage
      });
    },
    onSuccess: () => {
      toast.success('Broadcast notification sent to all platform users');
      setBroadcastTitle('');
      setBroadcastMessage('');
      setShowBroadcastModal(false);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to send broadcast');
    }
  });

  const handleSendWarning = (e: React.FormEvent) => {
    e.preventDefault();
    if (!warningMessage.trim()) return;
    warnMutation.mutate();
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) return;
    broadcastMutation.mutate();
  };

  const filteredUsers = users ? users.filter((u: any) => {
    const matchesSearch = 
      u.firstName?.toLowerCase().includes(search.toLowerCase()) || 
      u.lastName?.toLowerCase().includes(search.toLowerCase()) || 
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = 
      filter === 'all' || 
      (filter === 'frozen' && u.isFrozen) || 
      (filter === 'active' && !u.isFrozen);
    return matchesSearch && matchesFilter;
  }) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-[#f0f4ff]">User Auditing & Management</h1>
          <p className="text-xs text-[#7b8db0] mt-0.5">Audit user activities, freeze sessions, send compliance warnings</p>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <button
            onClick={() => setShowBroadcastModal(true)}
            className="btn-ghost text-xs py-2.5 px-4 rounded-xl flex items-center gap-1.5 hover:border-[#00d4ff]/30 text-[#f0f4ff]"
          >
            <Send className="w-3.5 h-3.5" /> Send Broadcast
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3d4f6b]" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-trading pl-10"
          />
        </div>
        <div className="flex bg-[#0c0f1d] p-1 rounded-xl border border-[#1b2234]">
          {['all', 'active', 'frozen'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${
                filter === f ? 'bg-[#00e676] text-black font-bold' : 'text-[#7b8db0] hover:text-[#f0f4ff]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: User List and Activity Logger Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 card-trading rounded-2xl overflow-hidden bg-[#0c0f1d] border border-[#1b2234] max-h-[70vh] overflow-y-auto scrollbar-hide">
          <table className="table-trading">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Status</th>
                <th>Registered</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={4} className="py-5"><div className="h-4 bg-[#141926] rounded w-full" /></td>
                  </tr>
                ))
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((u: any) => (
                  <tr 
                    key={u.id} 
                    onClick={() => setSelectedUser(u)}
                    className={`cursor-pointer transition-colors ${selectedUser?.id === u.id ? 'bg-[#141926]' : ''}`}
                  >
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center text-xs font-black text-black shrink-0">
                          {u.firstName?.[0]}{u.lastName?.[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#f0f4ff] truncate">{u.firstName} {u.lastName}</p>
                          <p className="text-[10px] text-[#3d4f6b] truncate">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        u.isFrozen ? 'badge-rejected' : 'badge-approved'
                      }`}>
                        {u.isFrozen ? 'Frozen' : 'Active'}
                      </span>
                    </td>
                    <td className="text-xs text-[#7b8db0] font-mono">
                      {format(new Date(u.createdAt), 'MMM d, yyyy')}
                    </td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => freezeMutation.mutate({ userId: u.id, freeze: !u.isFrozen })}
                          disabled={freezeMutation.isPending}
                          className={`p-2 rounded-lg border transition-all ${
                            u.isFrozen 
                              ? 'bg-[#00e676]/10 border-[#00e676]/20 text-[#00e676] hover:bg-[#00e676]/20' 
                              : 'bg-[#ff3d4a]/10 border-[#ff3d4a]/20 text-[#ff3d4a] hover:bg-[#ff3d4a]/20'
                          }`}
                        >
                          {u.isFrozen ? <UserPlus className="w-3.5 h-3.5" /> : <UserMinus className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => { setSelectedUser(u); setShowWarningModal(true); }}
                          className="p-2 rounded-lg bg-[#0c0f1d] border border-[#1b2234] text-amber-500 hover:text-amber-400 hover:border-amber-500/30 transition-all"
                          title="Send Warning"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="text-center py-16">
                    <ShieldAlert className="w-8 h-8 text-[#1b2234] mx-auto mb-3" />
                    <p className="text-xs text-[#7b8db0]">No users found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Activity Logs Sidebar */}
        <div className="lg:col-span-1">
          {selectedUser ? (
            <div className="card-trading p-5 space-y-5 bg-[#0c0f1d] border border-[#1b2234] max-h-[70vh] overflow-y-auto scrollbar-hide">
              <div>
                <h3 className="text-xs font-bold text-[#f0f4ff] uppercase tracking-wider">User Audit Trails</h3>
                <p className="text-[10px] text-[#7b8db0] font-mono mt-0.5">{selectedUser.firstName} {selectedUser.lastName}</p>
              </div>

              <div className="space-y-3">
                {loadingLogs ? (
                  <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 text-[#00d4ff] animate-spin" /></div>
                ) : userLogs && userLogs.length > 0 ? (
                  userLogs.map((log: any) => (
                    <div key={log.id} className="p-3 bg-[#06080f] rounded-xl border border-[#1b2234] space-y-1">
                      <div className="flex justify-between items-center text-[9px] font-bold">
                        <span className="text-[#00d4ff] font-mono uppercase">{log.action}</span>
                        <span className="text-[#3d4f6b]">{format(new Date(log.createdAt), 'MMM d, h:mm a')}</span>
                      </div>
                      <p className="text-[10px] text-[#7b8db0] leading-normal">{log.details}</p>
                      {log.ipAddress && (
                        <p className="text-[8px] text-[#3d4f6b] font-mono text-right">IP: {log.ipAddress}</p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-[10px] text-[#3d4f6b] text-center py-6">No logs recorded for this user</p>
                )}
              </div>
            </div>
          ) : (
            <div className="card-trading p-6 h-full flex flex-col items-center justify-center text-center space-y-3 bg-[#0c0f1d] border border-[#1b2234] min-h-[250px]">
              <History className="w-8 h-8 text-[#1b2234]" />
              <div>
                <p className="text-xs font-bold text-[#7b8db0]">Select a user</p>
                <p className="text-[10px] text-[#3d4f6b]">to view audit trails and details</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 1. Custom Warning Message Modal */}
      {showWarningModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="card-trading max-w-md w-full bg-[#0c0f1d] border border-[#1b2234] rounded-2xl p-6 relative">
            <button 
              onClick={() => setShowWarningModal(false)}
              className="absolute top-4 right-4 text-[#3d4f6b] hover:text-[#f0f4ff]"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-sm font-bold text-[#ff3d4a] uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> Send Compliance Warning
            </h3>
            <p className="text-xs text-[#7b8db0] mb-4">
              Send a formal warning to <span className="text-[#f0f4ff] font-bold">{selectedUser.firstName} {selectedUser.lastName}</span>. This will appear as a high-priority warning banner in their dashboard.
            </p>
            <form onSubmit={handleSendWarning} className="space-y-4">
              <textarea
                value={warningMessage}
                onChange={(e) => setWarningMessage(e.target.value)}
                placeholder="Enter formal warning details (e.g. Please verify your manual deposit receipt format to avoid account freeze.)"
                className="input-trading h-28 resize-none text-xs"
                required
              />
              <div className="flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setShowWarningModal(false)}
                  className="btn-ghost flex-1 py-2 text-xs"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={warnMutation.isPending}
                  className="btn-danger flex-1 py-2 text-xs font-black uppercase tracking-wider"
                >
                  {warnMutation.isPending ? 'Sending...' : 'Send Warning'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Broadcast System Announcement Modal */}
      {showBroadcastModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="card-trading max-w-md w-full bg-[#0c0f1d] border border-[#1b2234] rounded-2xl p-6 relative">
            <button 
              onClick={() => setShowBroadcastModal(false)}
              className="absolute top-4 right-4 text-[#3d4f6b] hover:text-[#f0f4ff]"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-sm font-bold text-[#f0f4ff] uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Send className="w-4 h-4 text-[#00d4ff]" /> Broadcast Platform Message
            </h3>
            <p className="text-xs text-[#7b8db0] mb-4">
              This message will be dispatched immediately to the notifications list of all registered platform users.
            </p>
            <form onSubmit={handleSendBroadcast} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#7b8db0]">Broadcast Title</label>
                <input 
                  type="text" 
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  placeholder="e.g. Scheduled Maintenance, New Deposit Rules"
                  className="input-trading text-xs"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#7b8db0]">Broadcast Message</label>
                <textarea
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  placeholder="Enter full announcement details..."
                  className="input-trading h-28 resize-none text-xs"
                  required
                />
              </div>
              <div className="flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setShowBroadcastModal(false)}
                  className="btn-ghost flex-1 py-2.5 text-xs"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={broadcastMutation.isPending}
                  className="btn-primary flex-1 py-2.5 text-xs font-black uppercase"
                >
                  {broadcastMutation.isPending ? 'Sending...' : 'Broadcast Message'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
