'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  BarChart3, Users, Landmark, Receipt, ShieldCheck,
  LogOut, LayoutDashboard, Menu, X, Settings, MessageSquare,
  ChevronDown, FileText, Wallet
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

const adminNav = [
  { href: '/admin', icon: BarChart3, label: 'Analytics', exact: true },
  { href: '/admin/users', icon: Users, label: 'Users' },
  { href: '/admin/deposits', icon: Landmark, label: 'Deposits' },
  { href: '/admin/withdrawals', icon: Wallet, label: 'Withdrawals' },
  { href: '/admin/transactions', icon: Receipt, label: 'Transactions' },
  { href: '/admin/roles', icon: ShieldCheck, label: 'Roles & Staff' },
  { href: '/admin/cms', icon: FileText, label: 'CMS / Content' },
  { href: '/admin/settings', icon: Settings, label: 'Settings' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, logout, isAdmin } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/auth/login');
    } else if (!isAdmin()) {
      toast.error('Access denied. Admin only.');
      router.push('/dashboard');
    }
  }, [isAuthenticated, isAdmin, router]);

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    router.push('/');
  };

  if (!isAuthenticated() || !isAdmin()) return null;

  const pageTitle = adminNav.find(n => n.exact ? pathname === n.href : pathname.startsWith(n.href))?.label || 'Administration';

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-[#1b2234]">
        <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
        </div>
        <div>
          <span className="text-sm font-black text-amber-400 tracking-tight">SuperAdmin</span>
          <div className="text-[9px] text-[#3d4f6b] uppercase tracking-wider font-bold">CryptoVault Control</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 mt-2 space-y-0.5">
        <p className="text-[9px] text-[#3d4f6b] font-black uppercase tracking-widest px-3 mb-3">Management</p>
        {adminNav.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)}>
              <div className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
                active
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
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
        <Link href="/dashboard" onClick={() => setSidebarOpen(false)}>
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-[#7b8db0] hover:text-[#f0f4ff] hover:bg-[#141926] transition-all cursor-pointer">
            <LayoutDashboard className="w-4 h-4" /> User Dashboard
          </div>
        </Link>
        <button
          id="admin-logout"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-[#3d4f6b] hover:text-[#ff3d4a] hover:bg-[#ff3d4a]/5 transition-all border border-transparent hover:border-[#ff3d4a]/20"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
        {/* Admin Info */}
        <div className="flex items-center gap-2 px-3 pt-2">
          <div className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center text-xs font-black text-amber-400">
            {user?.firstName?.[0]}
          </div>
          <div className="overflow-hidden">
            <p className="text-[10px] font-bold text-[#f0f4ff] truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-[9px] text-amber-400 font-bold">Super Admin</p>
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
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-52 bg-[#0f1422] border-r border-[#1b2234] z-10">
            <Sidebar />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 md:ml-52 flex flex-col min-h-screen">
        {/* Admin Header Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-5 py-3 bg-[#0f1422]/95 backdrop-blur-xl border-b border-[#1b2234]">
          <div className="flex items-center gap-3">
            <button className="md:hidden text-[#7b8db0]" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#3d4f6b]">Admin</span>
              <span className="text-[#3d4f6b]">/</span>
              <span className="font-bold text-amber-400">{pageTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#00e676]/20 bg-[#00e676]/5 text-[#00e676] text-[10px] font-bold">
              <div className="w-1.5 h-1.5 rounded-full bg-[#00e676] animate-pulse" />
              System Online
            </div>
            <div className="w-7 h-7 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-center justify-center text-amber-400 text-xs font-black">
              {user?.firstName?.[0]}
            </div>
          </div>
        </header>

        <div className="flex-1 p-5">
          {children}
        </div>
      </main>
    </div>
  );
}
