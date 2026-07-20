'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, ChevronRight, MessageSquare, Clock, AlertCircle, CheckCircle, ArrowLeft, Send } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  OPEN: { label: 'Open', className: 'badge-pending' },
  IN_PROGRESS: { label: 'In Progress', className: 'badge-review' },
  RESOLVED: { label: 'Resolved', className: 'badge-approved' },
  CLOSED: { label: 'Closed', className: 'badge-rejected' },
};

export default function SupportTickets() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all, OPEN, IN_PROGRESS, RESOLVED, CLOSED
  const [replyText, setReplyText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // 1. Fetch all tickets for support staff
  const { data: tickets, isLoading: loadingTickets } = useQuery({
    queryKey: ['admin-tickets'],
    queryFn: async () => {
      const res = await api.get('/support/admin/tickets');
      return res.data.data;
    },
    refetchInterval: 15000,
  });

  // 2. Fetch specific ticket details and messages
  const { data: ticketDetails, isLoading: loadingDetails } = useQuery({
    queryKey: ['admin-ticket-details', selectedTicketId],
    queryFn: async () => {
      if (!selectedTicketId) return null;
      const res = await api.get(`/support/tickets/${selectedTicketId}`);
      return res.data.data;
    },
    enabled: !!selectedTicketId,
    refetchInterval: selectedTicketId ? 3000 : false, // Poll every 3 seconds for active chats
  });

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [ticketDetails?.messages]);

  // 3. Send Message Mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (text: string) => {
      return api.post(`/support/tickets/${selectedTicketId}/messages`, {
        message: text
      });
    },
    onSuccess: () => {
      setReplyText('');
      queryClient.invalidateQueries({ queryKey: ['admin-ticket-details', selectedTicketId] });
      queryClient.invalidateQueries({ queryKey: ['admin-tickets'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to send message');
    }
  });

  // 4. Update Ticket Status Mutation
  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      return api.patch(`/support/admin/tickets/${selectedTicketId}`, { status });
    },
    onSuccess: () => {
      toast.success('Ticket status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-ticket-details', selectedTicketId] });
      queryClient.invalidateQueries({ queryKey: ['admin-tickets'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  });

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    sendMessageMutation.mutate(replyText);
  };

  const filteredTickets = tickets ? tickets.filter((ticket: any) => {
    const matchesSearch = 
      ticket.subject.toLowerCase().includes(search.toLowerCase()) || 
      ticket.user?.firstName?.toLowerCase().includes(search.toLowerCase()) || 
      ticket.user?.email?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || ticket.status === filter;
    return matchesSearch && matchesFilter;
  }) : [];

  const getPriorityColor = (priority: string): string => {
    const colors: Record<string, string> = {
      URGENT: 'bg-[#ff3d4a]/15 text-[#ff3d4a] border border-[#ff3d4a]/20',
      HIGH: 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
      MEDIUM: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
      LOW: 'bg-green-500/10 text-green-400 border border-green-500/20',
    };
    return colors[priority] || colors.LOW;
  };

  const getStatusIcon = (status: string) => {
    if (status === 'OPEN') return <AlertCircle className="w-4 h-4 text-[#ff3d4a]" />;
    if (status === 'IN_PROGRESS') return <Clock className="w-4 h-4 text-blue-400" />;
    return <CheckCircle className="w-4 h-4 text-[#00e676]" />;
  };

  return (
    <div className="space-y-6 h-[calc(100vh-130px)] flex flex-col">
      {selectedTicketId ? (
        /* Ticket Details & Chat Panel */
        <div className="flex-1 flex flex-col card-trading bg-[#0c0f1d] border border-[#1b2234] rounded-2xl overflow-hidden min-h-0">
          <div className="px-5 py-4 border-b border-[#1b2234] bg-[#0c0f1d]/50 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setSelectedTicketId(null)} 
                className="p-1.5 bg-[#06080f] rounded-lg text-[#7b8db0] hover:text-[#f0f4ff] border border-[#1b2234]"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h3 className="text-xs font-bold text-[#f0f4ff]">{ticketDetails?.subject}</h3>
                <p className="text-[9px] text-[#7b8db0] font-mono mt-0.5">
                  User: {ticketDetails?.user?.firstName} {ticketDetails?.user?.lastName} ({ticketDetails?.user?.email})
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <select 
                value={ticketDetails?.status || 'OPEN'} 
                onChange={(e) => updateStatusMutation.mutate(e.target.value)}
                className="bg-[#0c0f1d] border border-[#1b2234] text-[10px] font-bold py-1.5 px-2.5 rounded-lg text-[#f0f4ff] focus:outline-none"
              >
                <option value="OPEN">OPEN</option>
                <option value="IN_PROGRESS">IN PROGRESS</option>
                <option value="RESOLVED">RESOLVED</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-3.5 min-h-0 bg-[#06080f]/40">
            {/* Description */}
            <div className="flex justify-start">
              <div className="max-w-[80%] bg-[#0c0f1d] border border-[#1b2234] rounded-xl rounded-tl-none p-3.5 space-y-1">
                <p className="text-[9px] font-black uppercase text-[#00e676] tracking-wider">Ticket Description</p>
                <p className="text-xs text-[#f0f4ff] whitespace-pre-wrap">{ticketDetails?.description}</p>
                {ticketDetails && (
                  <p className="text-[8px] text-[#3d4f6b] font-mono mt-1 text-right">
                    {format(new Date(ticketDetails.createdAt), 'MMM d, h:mm a')}
                  </p>
                )}
              </div>
            </div>

            {/* Messages */}
            {ticketDetails?.messages?.map((msg: any) => {
              const isUser = msg.senderId === ticketDetails.userId;
              return (
                <div key={msg.id} className={`flex ${!isUser ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] p-3 rounded-xl ${
                    !isUser 
                      ? 'bg-[#00e676]/10 border border-[#00e676]/20 text-[#f0f4ff] rounded-tr-none' 
                      : 'bg-[#1b2234] text-[#f0f4ff] rounded-tl-none'
                  }`}>
                    <p className={`text-[8px] font-bold uppercase tracking-widest mb-1 ${!isUser ? 'text-[#00e676]' : 'text-[#00d4ff]'}`}>
                      {!isUser ? 'You (Support)' : 'Customer'}
                    </p>
                    <p className="text-xs whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                    <p className="text-[8px] text-[#3d4f6b] font-mono mt-1.5 text-right">
                      {format(new Date(msg.createdAt), 'h:mm a')}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSendReply} className="p-4 border-t border-[#1b2234] bg-[#0c0f1d] shrink-0">
            <div className="flex gap-2">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Type your response to the user..."
                className="input-trading flex-1"
              />
              <button
                type="submit"
                disabled={sendMessageMutation.isPending || !replyText.trim()}
                className="btn-primary py-2.5 px-4 rounded-xl shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Ticket Queue Overview */
        <>
          <div className="shrink-0">
            <h1 className="text-xl font-black text-[#f0f4ff]">Support Ticket Queue</h1>
            <p className="text-xs text-[#7b8db0] mt-0.5">Manage and respond to user assistance tickets</p>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4 shrink-0">
            <div className="flex-1 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3d4f6b]" />
              <input
                type="text"
                placeholder="Search by subject, name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-trading pl-10"
              />
            </div>
            <div className="flex bg-[#0c0f1d] p-1 rounded-xl border border-[#1b2234] overflow-x-auto scrollbar-hide">
              {['all', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                    filter === status
                      ? 'bg-[#00e676] text-black font-bold'
                      : 'text-[#7b8db0] hover:text-[#f0f4ff]'
                  }`}
                >
                  {status === 'all' ? 'All' : status.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Tickets Table */}
          <div className="card-trading rounded-2xl overflow-hidden bg-[#0c0f1d] border border-[#1b2234] flex-1 min-h-0 flex flex-col">
            <div className="overflow-y-auto flex-1 scrollbar-hide">
              <table className="table-trading">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Subject</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th className="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingTickets ? (
                    [...Array(4)].map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan={7} className="py-5"><div className="h-4 bg-[#141926] rounded w-full" /></td>
                      </tr>
                    ))
                  ) : filteredTickets.length > 0 ? (
                    filteredTickets.map((ticket: any) => {
                      const s = STATUS_MAP[ticket.status] || { label: ticket.status, className: 'badge-pending' };
                      return (
                        <tr key={ticket.id}>
                          <td>
                            <div className="font-bold text-[#f0f4ff] text-xs">{ticket.user?.firstName} {ticket.user?.lastName}</div>
                            <div className="text-[10px] text-[#3d4f6b]">{ticket.user?.email}</div>
                          </td>
                          <td className="text-xs font-semibold text-[#f0f4ff] max-w-[200px] truncate">{ticket.subject}</td>
                          <td className="text-xs text-[#7b8db0]">{ticket.category || 'Support'}</td>
                          <td>
                            <span className={`text-[8px] font-bold px-2 py-0.5 rounded ${getPriorityColor(ticket.priority)}`}>
                              {ticket.priority}
                            </span>
                          </td>
                          <td>
                            <div className="flex items-center gap-1.5">
                              {getStatusIcon(ticket.status)}
                              <span className="text-[10px] text-[#f0f4ff] capitalize">{ticket.status.toLowerCase().replace('_', ' ')}</span>
                            </div>
                          </td>
                          <td className="text-[10px] text-[#3d4f6b] font-mono">{format(new Date(ticket.createdAt), 'MMM d, h:mm a')}</td>
                          <td className="text-right">
                            <button 
                              onClick={() => setSelectedTicketId(ticket.id)}
                              className="btn-ghost text-[10px] py-1.5 px-3 rounded-lg"
                            >
                              Review / Chat
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="text-center py-16">
                        <MessageSquare className="w-8 h-8 text-[#1b2234] mx-auto mb-3" />
                        <p className="text-xs text-[#7b8db0]">No support tickets found in this queue</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
