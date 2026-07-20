'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useRef, useEffect } from 'react';
import { Send, Search, Phone, Video, MoreVertical, ShieldAlert, Clock, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function SupportChat() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // 1. Fetch active tickets (acting as open chat conversations)
  const { data: tickets, isLoading: loadingTickets } = useQuery({
    queryKey: ['active-chats'],
    queryFn: async () => {
      const res = await api.get('/support/admin/tickets');
      // Only show OPEN or IN_PROGRESS tickets in live chat
      return res.data.data.filter((t: any) => t.status === 'OPEN' || t.status === 'IN_PROGRESS');
    },
    refetchInterval: 10000,
  });

  // 2. Fetch messages for the selected chat
  const { data: ticketDetails, isLoading: loadingDetails } = useQuery({
    queryKey: ['active-chat-details', selectedTicketId],
    queryFn: async () => {
      if (!selectedTicketId) return null;
      const res = await api.get(`/support/tickets/${selectedTicketId}`);
      return res.data.data;
    },
    enabled: !!selectedTicketId,
    refetchInterval: selectedTicketId ? 3000 : false, // Poll every 3s for chat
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
      setMessage('');
      queryClient.invalidateQueries({ queryKey: ['active-chat-details', selectedTicketId] });
      queryClient.invalidateQueries({ queryKey: ['active-chats'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to send message');
    }
  });

  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!message.trim() || !selectedTicketId) return;
    sendMessageMutation.mutate(message);
  };

  const filteredTickets = tickets ? tickets.filter((t: any) => 
    t.subject.toLowerCase().includes(search.toLowerCase()) ||
    t.user?.firstName?.toLowerCase().includes(search.toLowerCase()) ||
    t.user?.email?.toLowerCase().includes(search.toLowerCase())
  ) : [];

  const selectedTicket = tickets?.find((t: any) => t.id === selectedTicketId);

  return (
    <div className="flex h-[calc(100vh-130px)] bg-[#06080f] rounded-2xl overflow-hidden card-trading border border-[#1b2234]">
      {/* Chat List Pane */}
      <div className={`w-full md:w-80 bg-[#0c0f1d] border-r border-[#1b2234] flex flex-col ${selectedTicketId ? 'hidden md:flex' : 'flex'}`}>
        {/* Search */}
        <div className="p-4 border-b border-[#1b2234]">
          <h2 className="text-xs font-bold text-[#f0f4ff] uppercase tracking-wider mb-3">Live Active Chats</h2>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3d4f6b]" />
            <input
              type="text"
              placeholder="Search chat users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-trading pl-10 py-2.5 text-xs"
            />
          </div>
        </div>

        {/* List of active chats */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-hide">
          {loadingTickets ? (
            [...Array(3)].map((_, i) => <div key={i} className="h-16 bg-[#06080f] border border-[#1b2234]/50 rounded-xl animate-pulse" />)
          ) : filteredTickets.length > 0 ? (
            filteredTickets.map((t: any) => (
              <div
                key={t.id}
                onClick={() => setSelectedTicketId(t.id)}
                className={`p-3 rounded-xl cursor-pointer transition-all border ${
                  selectedTicketId === t.id 
                    ? 'bg-[#141926] border-[#00d4ff]/30 text-[#f0f4ff]' 
                    : 'bg-transparent border-transparent text-[#7b8db0] hover:bg-[#141926]/40 hover:text-[#f0f4ff]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00d4ff] to-[#2563eb] flex items-center justify-center text-black font-black text-xs shrink-0">
                    {t.user?.firstName?.[0]}{t.user?.lastName?.[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between mb-0.5">
                      <p className="font-bold text-[#f0f4ff] text-xs truncate">{t.user?.firstName} {t.user?.lastName}</p>
                      <span className="text-[8px] text-[#3d4f6b] font-mono shrink-0">
                        {format(new Date(t.createdAt), 'h:mm a')}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#7b8db0] truncate">{t.subject}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10">
              <p className="text-[10px] text-[#3d4f6b]">No active chats found</p>
            </div>
          )}
        </div>
      </div>

      {/* Chat Window Pane */}
      <div className={`flex-1 flex flex-col bg-[#06080f]/40 ${!selectedTicketId ? 'hidden md:flex items-center justify-center text-center p-6' : 'flex'}`}>
        {selectedTicketId && selectedTicket ? (
          <>
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 bg-[#0c0f1d] border-b border-[#1b2234] shrink-0">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setSelectedTicketId(null)} 
                  className="md:hidden p-1.5 bg-[#06080f] rounded-lg text-[#7b8db0] border border-[#1b2234]"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="w-8 h-8 rounded-lg bg-[#00d4ff]/10 border border-[#00d4ff]/20 flex items-center justify-center text-[#00d4ff] font-bold text-xs shrink-0">
                  {selectedTicket.user?.firstName?.[0]}
                </div>
                <div>
                  <p className="font-bold text-xs text-[#f0f4ff]">{selectedTicket.user?.firstName} {selectedTicket.user?.lastName}</p>
                  <p className="text-[9px] text-[#7b8db0]">{selectedTicket.user?.email}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full badge-review">
                  {selectedTicket.status}
                </span>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3.5 min-h-0 bg-[#06080f]/20">
              {/* Initial description */}
              <div className="flex justify-start">
                <div className="max-w-[80%] bg-[#0c0f1d] border border-[#1b2234] rounded-xl rounded-tl-none p-3.5 space-y-1">
                  <p className="text-[9px] font-black uppercase text-[#00d4ff] tracking-wider">Chat Started</p>
                  <p className="text-xs text-[#f0f4ff]">{selectedTicket.description}</p>
                  <p className="text-[8px] text-[#3d4f6b] font-mono text-right mt-1">
                    {format(new Date(selectedTicket.createdAt), 'MMM d, h:mm a')}
                  </p>
                </div>
              </div>

              {/* Messages list */}
              {ticketDetails?.messages?.map((msg: any) => {
                const isSelf = msg.senderId === currentUser?.id;
                return (
                  <div key={msg.id} className={`flex ${isSelf ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] p-3 rounded-xl ${
                      isSelf 
                        ? 'bg-[#00e676]/10 border border-[#00e676]/20 text-[#f0f4ff] rounded-tr-none' 
                        : 'bg-[#1b2234] text-[#f0f4ff] rounded-tl-none'
                    }`}>
                      <p className={`text-[8px] font-bold uppercase tracking-widest mb-1 ${isSelf ? 'text-[#00e676]' : 'text-amber-500'}`}>
                        {isSelf ? 'You (Support)' : 'Customer'}
                      </p>
                      <p className="text-xs whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                      <p className="text-[8px] text-[#3d4f6b] font-mono mt-1 text-right">
                        {format(new Date(msg.createdAt), 'h:mm a')}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            {/* Input Box */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-[#1b2234] bg-[#0c0f1d] shrink-0">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type a message to chat..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="input-trading flex-1"
                />
                <button
                  type="submit"
                  disabled={sendMessageMutation.isPending || !message.trim()}
                  className="btn-primary py-2.5 px-4 rounded-xl shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="space-y-3">
            <MoreVertical className="w-8 h-8 text-[#1b2234] mx-auto opacity-40 rotate-90" />
            <p className="text-xs text-[#7b8db0]">Select an active customer chat to respond</p>
          </div>
        )}
      </div>
    </div>
  );
}
