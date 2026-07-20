'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  MessageSquare, Settings, LogOut, Users, LayoutDashboard,
  Menu, X, Headphones, TicketCheck, Wallet
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

const supportNav = [
  { href: '/support', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/support/tickets', label: 'Support Tickets', icon: TicketCheck },
  { href: '/support/users', label: 'Users', icon: Users },
  { href: '/support/chat', label: 'Live Chat', icon: MessageSquare },
  { href: '/support/settings', label: 'Settings', icon: Settings },
];

export default function SupportLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    router.push('/auth/login');
  };

  const pageTitle = supportNav.find(n => n.exact ? pathname === n.href : pathname.startsWith(n.href))?.label || 'Support';

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-[#1b2234]">
        <div className="w-8 h-8 rounded-xl bg-[#00e676]/10 border border-[#00e676]/20 flex items-center justify-center">
          <Headphones className="w-4 h-4 text-[#00e676]" />
        </div>
        <div>
          <span className="text-sm font-black text-[#00e676] tracking-tight">Support</span>
          <div className="text-[9px] text-[#3d4f6b] uppercase tracking-wider font-bold">CryptoVault Staff</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 mt-2 space-y-0.5">
        {supportNav.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
              <div className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
                active
                  ? 'bg-[#00e676]/10 text-[#00e676] border-[#00e676]/20'
                  : 'text-[#7b8db0] hover:text-[#f0f4ff] hover:bg-[#141926] border-transparent'
              }`}>
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-[#1b2234] space-y-1">
        <button
          id="support-logout"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-[#3d4f6b] hover:text-[#ff3d4a] hover:bg-[#ff3d4a]/5 transition-all border border-transparent hover:border-[#ff3d4a]/20"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
        <div className="flex items-center gap-2 px-3 pt-2">
          <div className="w-7 h-7 rounded-lg bg-[#00e676]/10 flex items-center justify-center text-xs font-black text-[#00e676]">
            {user?.firstName?.[0]}
          </div>
          <div className="overflow-hidden">
            <p className="text-[10px] font-bold text-[#f0f4ff] truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-[9px] text-[#00e676] font-bold">Support Agent</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#06080f] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-52 bg-[#0f1422] border-r border-[#1b2234] fixed h-full z-40">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-52 bg-[#0f1422] border-r border-[#1b2234] z-10">
            <Sidebar />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 md:ml-52 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-5 py-3 bg-[#0f1422]/95 backdrop-blur-xl border-b border-[#1b2234]">
          <div className="flex items-center gap-3">
            <button className="md:hidden text-[#7b8db0]" onClick={() => setOpen(!open)}>
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#3d4f6b]">Support</span>
              <span className="text-[#3d4f6b]">/</span>
              <span className="font-bold text-[#00e676]">{pageTitle}</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#00e676]/20 bg-[#00e676]/5 text-[#00e676] text-[10px] font-bold">
            <div className="w-1.5 h-1.5 rounded-full bg-[#00e676] animate-pulse" />
            Support Online
          </div>
        </header>

        <main className="flex-1 p-5">
          {children}
        </main>
      </div>
    </div>
  );
}
