'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard, Send, ArrowDownToLine, History, Settings,
  LogOut, Wallet, Bell, Menu, X, TrendingUp, MessageSquare,
  Gift, ArrowUpRight, ArrowDownRight, ChevronDown, Search, User
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/dashboard/deposit', icon: ArrowDownToLine, label: 'Deposit' },
  { href: '/dashboard/withdraw', icon: Send, label: 'Withdraw' },
  { href: '/dashboard/history', icon: History, label: 'History' },
  { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
  { href: '/dashboard/support', icon: MessageSquare, label: 'Support' },
];

const CRYPTOS = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
  { id: 'tether', symbol: 'USDT', name: 'Tether' },
  { id: 'binancecoin', symbol: 'BNB', name: 'BNB' },
  { id: 'solana', symbol: 'SOL', name: 'Solana' },
];

function TickerBar() {
  const { data: prices } = useQuery({
    queryKey: ['live-prices'],
    queryFn: async () => {
      try {
        const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${CRYPTOS.map(c => c.id).join(',')}&vs_currencies=usd&include_24hr_change=true`);
        if (!res.ok) throw new Error();
        return await res.json();
      } catch {
        // Return mock data if API fails
        return {
          bitcoin: { usd: 67420, usd_24h_change: 2.34 },
          ethereum: { usd: 3542, usd_24h_change: -1.12 },
          tether: { usd: 1.0001, usd_24h_change: 0.01 },
          binancecoin: { usd: 567, usd_24h_change: 1.87 },
          solana: { usd: 182, usd_24h_change: -0.54 },
        };
      }
    },
    refetchInterval: 30000,
    staleTime: 15000,
  });

  return (
    <div className="overflow-hidden border-b border-[#1b2234] bg-[#0c0f1d]">
      <div className="flex items-stretch">
        {CRYPTOS.map((c, i) => {
          const d = prices?.[c.id];
          const price = d?.usd ?? 0;
          const change = d?.usd_24h_change ?? 0;
          const up = change >= 0;
          return (
            <div key={i} className="ticker-item flex-shrink-0">
              <span className="font-bold text-[#f0f4ff] text-[11px]">{c.symbol}</span>
              <span className="font-mono text-[11px] text-[#f0f4ff]">
                ${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
              </span>
              <span className={`text-[10px] font-bold flex items-center gap-0.5 ${up ? 'text-[#00e676]' : 'text-[#ff3d4a]'}`}>
                {up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {Math.abs(change).toFixed(2)}%
              </span>
            </div>
          );
        })}
        <div className="ml-auto flex items-center px-4 text-[10px] text-[#3d4f6b] border-l border-[#1b2234] whitespace-nowrap">
          <div className="w-1.5 h-1.5 rounded-full bg-[#00e676] animate-pulse mr-1.5" /> Live Prices
        </div>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, wallet, isAuthenticated, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, router]);

  const { data: notifData } = useQuery({
    queryKey: ['notifications-unread'],
    queryFn: async () => {
      const res = await api.get('/notifications?isRead=false');
      return res.data.data;
    },
    refetchInterval: 15000,
    enabled: isAuthenticated(),
  });

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    router.push('/');
  };

  if (!isAuthenticated()) return null;

  const unreadCount = notifData?.length ?? 0;

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-[#1b2234]">
        <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center shadow-[0_0_15px_rgba(0,212,255,0.4)]">
          <Wallet className="w-4 h-4 text-black" />
        </div>
        <div>
          <span className="text-sm font-black text-gradient tracking-tight">CryptoVault</span>
          <div className="text-[9px] text-[#3d4f6b] uppercase tracking-wider font-bold">Pro Trading</div>
        </div>
      </div>

      {/* Wallet Balance Widget */}
      <div className="mx-3 mt-3 rounded-xl bg-[#0c0f1d] border border-[#1b2234] p-4">
        <p className="text-[10px] uppercase tracking-widest text-[#3d4f6b] font-bold mb-1">USDT Balance</p>
        <p className="text-xl font-black text-[#f0f4ff] font-mono">
          {(wallet?.usdtBalance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          <span className="text-xs text-[#7b8db0] font-normal ml-1">USDT</span>
        </p>
        <div className="flex gap-2 mt-3">
          <Link href="/dashboard/deposit" className="flex-1" onClick={() => setSidebarOpen(false)}>
            <button id="sidebar-deposit" className="w-full text-[10px] font-bold uppercase tracking-wider py-2 rounded-lg bg-[#00d4ff]/10 text-[#00d4ff] border border-[#00d4ff]/20 hover:bg-[#00d4ff]/15 transition-colors">
              + Deposit
            </button>
          </Link>
          <Link href="/dashboard/withdraw" className="flex-1" onClick={() => setSidebarOpen(false)}>
            <button id="sidebar-withdraw" className="w-full text-[10px] font-bold uppercase tracking-wider py-2 rounded-lg bg-[#1b2234] text-[#7b8db0] hover:bg-[#1b2234]/80 border border-[#1b2234] transition-colors">
              Withdraw
            </button>
          </Link>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 mt-2">
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)}>
              <div className={`nav-item ${active ? 'active' : ''}`}>
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
                {item.label === 'Support' && unreadCount > 0 && (
                  <span className="ml-auto text-[10px] bg-[#ff3d4a] text-white rounded-full w-4 h-4 flex items-center justify-center font-bold">{unreadCount}</span>
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="p-3 border-t border-[#1b2234]">
        <div className="flex items-center gap-3 px-2 py-3 rounded-xl hover:bg-[#141926] transition-colors cursor-default">
          <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center text-xs font-black text-black">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-xs font-bold text-[#f0f4ff] truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-[10px] text-[#3d4f6b] truncate">{user?.email}</p>
          </div>
          <ChevronDown className="w-3 h-3 text-[#3d4f6b]" />
        </div>
        <button
          id="nav-logout"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2.5 mt-1 rounded-xl text-[#3d4f6b] hover:text-[#ff3d4a] hover:bg-[#ff3d4a]/5 transition-all text-xs font-medium"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#06080f] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-[#0f1422] border-r border-[#1b2234] fixed h-full z-40">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-56 bg-[#0f1422] border-r border-[#1b2234] z-10">
            <Sidebar />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 md:ml-56 flex flex-col min-h-screen">
        {/* Live Ticker Bar */}
        <TickerBar />

        {/* Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-5 py-3 bg-[#0f1422]/95 backdrop-blur-xl border-b border-[#1b2234]">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden text-[#7b8db0] hover:text-white"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden md:flex items-center gap-2">
              <span className="text-xs text-[#3d4f6b]">/</span>
              <span className="text-sm font-semibold text-[#f0f4ff]">
                {navItems.find((n) => n.href === pathname || (n.href !== '/dashboard' && pathname.startsWith(n.href)))?.label ?? 'Dashboard'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="hidden md:flex items-center gap-2 bg-[#0c0f1d] border border-[#1b2234] rounded-xl px-3 py-2 text-[#3d4f6b] text-xs">
              <Search className="w-3.5 h-3.5" />
              <span>Quick search...</span>
            </div>

            {/* Notifications */}
            <Link href="/dashboard/settings">
              <button className="relative w-8 h-8 rounded-xl bg-[#0c0f1d] border border-[#1b2234] flex items-center justify-center text-[#7b8db0] hover:text-[#f0f4ff] hover:border-[#00d4ff]/30 transition-colors">
                <Bell className="w-3.5 h-3.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#ff3d4a] text-white text-[8px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            </Link>

            {/* User avatar */}
            <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center text-xs font-black text-black">
              {user?.firstName?.[0]}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-5">
          {children}
        </div>
      </main>
    </div>
  );
}
