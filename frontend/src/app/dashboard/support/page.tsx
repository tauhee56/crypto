'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, Send, Plus, Clock, AlertCircle, 
  CheckCircle2, ChevronRight, HelpCircle, ArrowLeft, Loader2
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

const CATEGORIES = ['Deposits', 'Withdrawals', 'Account', 'Technical', 'Other'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  OPEN: { label: 'Open', className: 'badge-pending' },
  IN_PROGRESS: { label: 'In Progress', className: 'badge-review' },
  RESOLVED: { label: 'Resolved', className: 'badge-approved' },
  CLOSED: { label: 'Closed', className: 'badge-rejected' },
};

export default function CustomerSupportPage() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  
  // Create ticket states
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Deposits');
  const [priority, setPriority] = useState('MEDIUM');

  // Message input state
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. Fetch user's tickets
  const { data: tickets, isLoading: loadingTickets } = useQuery({
    queryKey: ['customer-tickets'],
    queryFn: async () => {
      const res = await api.get('/support/tickets');
      return res.data.data;
    },
    refetchInterval: 15000,
  });

  // 2. Fetch selected ticket messages
  const { data: ticketDetails, isLoading: loadingDetails } = useQuery({
    queryKey: ['customer-ticket-details', selectedTicketId],
    queryFn: async () => {
      if (!selectedTicketId) return null;
      const res = await api.get(`/support/tickets/${selectedTicketId}`);
      return res.data.data;
    },
    enabled: !!selectedTicketId,
    refetchInterval: selectedTicketId ? 3000 : false, // Poll every 3 seconds for live chat feel
  });

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [ticketDetails?.messages]);

  // 3. Create Ticket Mutation
  const createTicketMutation = useMutation({
    mutationFn: async () => {
      return api.post('/support/tickets', {
        subject,
        description,
        category,
        priority,
      });
    },
    onSuccess: () => {
      toast.success('Support ticket created successfully');
      setSubject('');
      setDescription('');
      setShowCreateForm(false);
      queryClient.invalidateQueries({ queryKey: ['customer-tickets'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to create ticket');
    }
  });

  // 4. Send Message Mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (text: string) => {
      return api.post(`/support/tickets/${selectedTicketId}/messages`, {
        message: text
      });
    },
    onSuccess: () => {
      setMessageText('');
      queryClient.invalidateQueries({ queryKey: ['customer-ticket-details', selectedTicketId] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to send message');
    }
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      toast.error('Subject and description are required');
      return;
    }
    createTicketMutation.mutate();
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    sendMessageMutation.mutate(messageText);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto h-[calc(100vh-130px)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-black text-[#f0f4ff]">Help & Support</h1>
          <p className="text-xs text-[#7b8db0] mt-0.5">Submit verification requests, ask questions, or chat with support</p>
        </div>
        {!selectedTicketId && !showCreateForm && (
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn-primary text-xs py-2 px-4 rounded-xl flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Create Ticket
          </button>
        )}
      </div>

      {/* Main Grid View */}
      <div className="flex-1 flex gap-5 min-h-0 relative">
        <AnimatePresence mode="wait">
          {/* Create Form Screen */}
          {showCreateForm ? (
            <motion.div
              key="create-form"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full card-trading bg-[#0c0f1d] border border-[#1b2234] rounded-2xl p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-5">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setShowCreateForm(false)} 
                    className="p-1.5 bg-[#06080f] rounded-lg text-[#7b8db0] hover:text-[#f0f4ff] border border-[#1b2234]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <h2 className="text-sm font-bold text-[#f0f4ff] uppercase tracking-wider">New Support Ticket</h2>
                </div>

                <form onSubmit={handleCreateSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-[#7b8db0]">Category</label>
                      <select 
                        value={category} 
                        onChange={(e) => setCategory(e.target.value)}
                        className="bg-[#0c0f1d] border border-[#1b2234] text-xs font-bold py-2.5 px-3 rounded-lg text-[#f0f4ff] w-full focus:outline-none focus:border-[#00d4ff]"
                      >
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-[#7b8db0]">Priority</label>
                      <select 
                        value={priority} 
                        onChange={(e) => setPriority(e.target.value)}
                        className="bg-[#0c0f1d] border border-[#1b2234] text-xs font-bold py-2.5 px-3 rounded-lg text-[#f0f4ff] w-full focus:outline-none focus:border-[#00d4ff]"
                      >
                        {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#7b8db0]">Subject</label>
                    <input 
                      type="text" 
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Deposit proof for review"
                      className="input-trading"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#7b8db0]">Description & Details</label>
                    <textarea 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe your issue or request in detail. Provide TXIDs if relevant..."
                      className="input-trading h-32 resize-none text-xs"
                      required
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button 
                      type="button" 
                      onClick={() => setShowCreateForm(false)}
                      className="btn-ghost flex-1 py-3 text-xs"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      disabled={createTicketMutation.isPending}
                      className="btn-primary flex-1 py-3 text-xs"
                    >
                      {createTicketMutation.isPending ? 'Creating...' : 'Submit Ticket'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          ) : selectedTicketId ? (
            /* Selected Ticket Chat Thread */
            <motion.div
              key="chat-thread"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full flex flex-col card-trading bg-[#0c0f1d] border border-[#1b2234] rounded-2xl overflow-hidden"
            >
              {/* Header */}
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
                    <p className="text-[9px] text-[#7b8db0] font-mono mt-0.5">ID: {ticketDetails?.id.slice(0, 8)} • Cat: {ticketDetails?.category}</p>
                  </div>
                </div>
                {ticketDetails && (
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${STATUS_MAP[ticketDetails.status]?.className}`}>
                    {STATUS_MAP[ticketDetails.status]?.label}
                  </span>
                )}
              </div>

              {/* Message History */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3.5 min-h-0 bg-[#06080f]/40">
                {/* Initial Description */}
                <div className="flex justify-start">
                  <div className="max-w-[80%] bg-[#0c0f1d] border border-[#1b2234] rounded-xl rounded-tl-none p-3.5 space-y-1">
                    <p className="text-[9px] font-black uppercase text-[#00d4ff] tracking-wider">Ticket Created</p>
                    <p className="text-xs text-[#f0f4ff] whitespace-pre-wrap">{ticketDetails?.description}</p>
                    {ticketDetails && (
                      <p className="text-[8px] text-[#3d4f6b] font-mono mt-1 text-right">
                        {format(new Date(ticketDetails.createdAt), 'MMM d, h:mm a')}
                      </p>
                    )}
                  </div>
                </div>

                {/* Replies list */}
                {ticketDetails?.messages?.map((msg: any) => {
                  const isSelf = msg.senderId === user?.id;
                  return (
                    <div key={msg.id} className={`flex ${isSelf ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] p-3 rounded-xl ${
                        isSelf 
                          ? 'bg-[#00d4ff]/10 border border-[#00d4ff]/20 text-[#f0f4ff] rounded-tr-none' 
                          : 'bg-[#1b2234] text-[#f0f4ff] rounded-tl-none'
                      }`}>
                        <p className={`text-[8px] font-bold uppercase tracking-widest mb-1 ${isSelf ? 'text-[#00d4ff]' : 'text-amber-500'}`}>
                          {isSelf ? 'You' : 'Support Agent'}
                        </p>
                        <p className="text-xs whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                        <p className="text-[8px] text-[#3d4f6b] font-mono mt-1.5 text-right">
                          {format(new Date(msg.createdAt), 'h:mm a')}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input Box */}
              {ticketDetails?.status !== 'CLOSED' && ticketDetails?.status !== 'RESOLVED' ? (
                <form onSubmit={handleSendMessage} className="p-4 border-t border-[#1b2234] bg-[#0c0f1d] shrink-0">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Type a message or proof update..."
                      className="input-trading flex-1"
                    />
                    <button
                      type="submit"
                      disabled={sendMessageMutation.isPending || !messageText.trim()}
                      className="btn-primary py-2.5 px-4 rounded-xl shrink-0"
                    >
                      {sendMessageMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-4 border-t border-[#1b2234] bg-[#0c0f1d] text-center shrink-0 text-xs text-[#7b8db0] font-bold">
                  This ticket has been resolved or closed. If you need further help, please create a new ticket.
                </div>
              )}
            </motion.div>
          ) : (
            /* Ticket List Overview */
            <motion.div
              key="ticket-list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex flex-col md:flex-row gap-5 min-h-0"
            >
              {/* Tickets Column */}
              <div className="flex-1 card-trading bg-[#0c0f1d] border border-[#1b2234] rounded-2xl flex flex-col overflow-hidden min-w-0">
                <div className="p-4 border-b border-[#1b2234] shrink-0">
                  <h3 className="text-xs font-bold text-[#f0f4ff] uppercase tracking-wider">Active Tickets</h3>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2 min-h-0 scrollbar-hide">
                  {loadingTickets ? (
                    [...Array(3)].map((_, i) => <div key={i} className="h-16 bg-[#06080f]/40 rounded-xl animate-pulse border border-[#1b2234]/50" />)
                  ) : tickets && tickets.length > 0 ? (
                    tickets.map((t: any) => {
                      const s = STATUS_MAP[t.status] || { label: t.status, className: 'badge-pending' };
                      return (
                        <div
                          key={t.id}
                          onClick={() => setSelectedTicketId(t.id)}
                          className="p-3.5 bg-[#06080f]/60 hover:bg-[#141926] border border-[#1b2234] rounded-xl cursor-pointer transition-all flex items-center justify-between"
                        >
                          <div className="min-w-0 flex-1 pr-3">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${s.className}`}>
                                {s.label}
                              </span>
                              <span className="text-[9px] text-[#3d4f6b] font-mono">ID: {t.id.slice(0, 8)}</span>
                            </div>
                            <h4 className="text-xs font-bold text-[#f0f4ff] truncate">{t.subject}</h4>
                            <p className="text-[10px] text-[#7b8db0] font-mono mt-0.5 flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {format(new Date(t.createdAt), 'MMM d, h:mm a')}
                            </p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#3d4f6b] shrink-0" />
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-16">
                      <MessageSquare className="w-10 h-10 text-[#1b2234] mx-auto mb-3" />
                      <p className="text-xs text-[#7b8db0]">No support tickets found</p>
                      <button 
                        onClick={() => setShowCreateForm(true)}
                        className="mt-3 text-xs text-[#00d4ff] font-bold hover:underline"
                      >
                        Create your first ticket
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Help FAQ Column */}
              <div className="w-full md:w-80 shrink-0 card-trading bg-[#0c0f1d] border border-[#1b2234] rounded-2xl p-5 flex flex-col justify-between">
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-[#f0f4ff] uppercase tracking-wider pb-2 border-b border-[#1b2234]">Frequently Asked Questions</h3>
                  <div className="space-y-3 text-xs">
                    <div>
                      <p className="font-bold text-[#f0f4ff] mb-1">How long do deposits take?</p>
                      <p className="text-[#7b8db0] text-[11px] leading-normal">Deposits require manual receipt verification. Typical credit time is between 15 minutes to 2 hours.</p>
                    </div>
                    <div>
                      <p className="font-bold text-[#f0f4ff] mb-1">Can I cancel a withdrawal?</p>
                      <p className="text-[#7b8db0] text-[11px] leading-normal">Once requested, withdrawals are locked for compliance review. Contact support immediately to request a cancellation.</p>
                    </div>
                    <div>
                      <p className="font-bold text-[#f0f4ff] mb-1">What is Sepolia network?</p>
                      <p className="text-[#7b8db0] text-[11px] leading-normal">This platform currently runs on Sepolia Ethereum testnet. Address receipts require Sepolia tokens.</p>
                    </div>
                  </div>
                </div>

                <div className="bg-[#06080f] p-3 rounded-xl border border-[#1b2234] flex gap-2.5 items-start mt-4">
                  <HelpCircle className="w-4 h-4 text-[#00d4ff] shrink-0 mt-0.5" />
                  <p className="text-[10px] text-[#7b8db0] leading-relaxed">
                    If you suspect unauthorized activity on your wallet, lock your account immediately in settings or request session termination here.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
