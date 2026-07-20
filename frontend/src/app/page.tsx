'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Shield, Zap, Globe, ArrowRight, TrendingUp, Lock,
  Wallet, Star, CheckCircle, ArrowUpRight, ArrowDownRight,
  BarChart3, ChevronRight, Activity, Users, DollarSign, Menu, X
} from 'lucide-react';
import { useState, useEffect } from 'react';

const features = [
  { icon: Shield, title: 'Bank-Grade Security', desc: 'AES-256 encrypted keys, 2FA, and multi-layer authentication protect your assets.' },
  { icon: Zap, title: 'Instant Conversion', desc: 'Fiat deposits auto-convert to USDT at best rates, credited after admin review.' },
  { icon: Globe, title: 'Send Globally', desc: 'Transfer USDT to any wallet, anywhere in the world, instantly.' },
  { icon: Lock, title: 'Manual Review', desc: 'Every deposit and withdrawal is manually verified by our compliance team.' },
];

const cryptoPrices = [
  { symbol: 'BTC', price: 67_420.50, change: 2.34, up: true },
  { symbol: 'ETH', price: 3_542.80, change: -1.12, up: false },
  { symbol: 'USDT', price: 1.0001, change: 0.01, up: true },
  { symbol: 'BNB', price: 567.22, change: 1.87, up: true },
  { symbol: 'SOL', price: 182.45, change: -0.54, up: false },
  { symbol: 'XRP', price: 0.6234, change: 3.21, up: true },
];

const stats = [
  { icon: Users, value: '50K+', label: 'Verified Users', color: '#00d4ff' },
  { icon: DollarSign, value: '$120M+', label: 'Volume Processed', color: '#00e676' },
  { icon: Activity, value: '99.9%', label: 'Uptime', color: '#ff9800' },
  { icon: BarChart3, value: '<1hr', label: 'Avg. Review Time', color: '#7c3aed' },
];

function PriceTicker() {
  const [prices, setPrices] = useState(cryptoPrices);
  useEffect(() => {
    const interval = setInterval(() => {
      setPrices(prev => prev.map(p => ({
        ...p,
        price: p.price * (1 + (Math.random() - 0.5) * 0.002),
      })));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full overflow-hidden border-b border-[#1b2234] bg-[#0c0f1d]/80">
      <div className="flex animate-none">
        {[...prices, ...prices].map((c, i) => (
          <div key={i} className="ticker-item whitespace-nowrap">
            <span className="font-bold text-[#f0f4ff] text-xs">{c.symbol}/USDT</span>
            <span className="font-mono text-xs font-semibold text-[#f0f4ff]">
              ${c.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
            </span>
            <span className={`text-[10px] font-bold flex items-center gap-0.5 ${c.up ? 'text-[#00e676]' : 'text-[#ff3d4a]'}`}>
              {c.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {Math.abs(c.change).toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#06080f] text-[#f0f4ff] overflow-x-hidden">
      {/* Background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="hero-glow hero-glow-1" />
        <div className="hero-glow hero-glow-2" />
        <div className="hero-glow hero-glow-3" />
      </div>

      {/* Ticker bar */}
      <PriceTicker />

      {/* Navbar */}
      <nav className="relative z-50 flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-[0_0_20px_rgba(0,212,255,0.4)]">
            <Wallet className="w-4.5 h-4.5 text-black" />
          </div>
          <span className="text-xl font-black text-gradient tracking-tight">CryptoVault</span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm text-[#7b8db0]">
          <a href="#features" className="hover:text-[#f0f4ff] transition-colors">Features</a>
          <a href="#security" className="hover:text-[#f0f4ff] transition-colors">Security</a>
          <a href="#how-it-works" className="hover:text-[#f0f4ff] transition-colors">How It Works</a>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/auth/login" className="hidden md:block text-sm text-[#7b8db0] hover:text-[#f0f4ff] transition-colors px-4 py-2">
            Sign In
          </Link>
          <Link href="/auth/register">
            <button id="hero-nav-register" className="btn-primary text-sm px-5 py-2.5 font-bold">
              Open Account <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
          <button className="md:hidden text-[#7b8db0]" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-[#06080f]/95 flex flex-col items-center justify-center gap-8 text-xl font-semibold">
          <a href="#features" onClick={() => setMobileOpen(false)} className="text-[#7b8db0] hover:text-white">Features</a>
          <a href="#security" onClick={() => setMobileOpen(false)} className="text-[#7b8db0] hover:text-white">Security</a>
          <a href="#how-it-works" onClick={() => setMobileOpen(false)} className="text-[#7b8db0] hover:text-white">How It Works</a>
          <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="text-[#7b8db0] hover:text-white">Sign In</Link>
          <Link href="/auth/register" onClick={() => setMobileOpen(false)}>
            <button className="btn-primary text-base px-8 py-3">Open Account</button>
          </Link>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative z-10 text-center px-6 pt-16 pb-24 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00d4ff]/20 bg-[#00d4ff]/5 text-sm text-[#00d4ff] mb-8">
            <Star className="w-3.5 h-3.5 fill-[#00d4ff]" />
            Trusted by 50,000+ verified users worldwide
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-black mb-6 leading-[1.05] tracking-tight">
            Institutional-Grade<br/>
            <span className="text-gradient">Crypto Trading</span><br/>
            <span className="text-[#7b8db0] text-3xl sm:text-4xl md:text-5xl font-bold">For Everyone</span>
          </h1>

          <p className="text-lg text-[#7b8db0] max-w-2xl mx-auto mb-10 leading-relaxed">
            Deposit fiat, convert to USDT instantly, and send to any wallet globally. 
            All transactions manually reviewed by our compliance team.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register">
              <motion.button
                whileHover={{ scale: 1.03, boxShadow: '0 0 30px rgba(0,212,255,0.4)' }}
                whileTap={{ scale: 0.97 }}
                id="hero-cta-register"
                className="btn-primary px-8 py-4 text-base rounded-xl"
              >
                Start Trading <ArrowRight className="w-5 h-5" />
              </motion.button>
            </Link>
            <Link href="/auth/login">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                id="hero-cta-login"
                className="btn-ghost px-8 py-4 text-base rounded-xl"
              >
                Sign In to Account
              </motion.button>
            </Link>
          </div>
        </motion.div>

        {/* Trading Dashboard Preview - hidden on mobile */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3 }}
          className="mt-16 relative hidden sm:block"
        >
          <div className="card-trading rounded-2xl p-5 max-w-3xl mx-auto glow">
            {/* Window chrome */}
            <div className="flex items-center gap-2 mb-4 border-b border-[#1b2234] pb-4">
              <div className="w-3 h-3 rounded-full bg-[#ff3d4a]" />
              <div className="w-3 h-3 rounded-full bg-[#ff9800]" />
              <div className="w-3 h-3 rounded-full bg-[#00e676]" />
              <span className="text-[10px] font-mono text-[#3d4f6b] ml-2">CryptoVault — Dashboard</span>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="col-span-2 bg-[#0c0f1d] rounded-xl p-4 border border-[#1b2234]">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] uppercase tracking-widest text-[#3d4f6b] font-bold">Portfolio Value</p>
                  <span className="price-up-bg text-[10px] px-2 py-0.5 rounded-full font-bold">+12.4%</span>
                </div>
                <p className="text-3xl font-black text-[#f0f4ff] font-mono">$12,847.50</p>
                <p className="text-xs text-[#7b8db0] mt-1">≈ 12,847.50 USDT</p>
              </div>
              <div className="space-y-2">
                <div className="bg-[#0c0f1d] rounded-xl p-3 border border-[#1b2234]">
                  <p className="text-[10px] text-[#3d4f6b] mb-1">BTC Price</p>
                  <p className="text-sm font-black font-mono text-[#f0f4ff]">$67,420</p>
                  <p className="text-[10px] text-[#00e676]">↑ 2.34%</p>
                </div>
                <div className="bg-[#0c0f1d] rounded-xl p-3 border border-[#1b2234]">
                  <p className="text-[10px] text-[#3d4f6b] mb-1">ETH Price</p>
                  <p className="text-sm font-black font-mono text-[#f0f4ff]">$3,542</p>
                  <p className="text-[10px] text-[#ff3d4a]">↓ 1.12%</p>
                </div>
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="space-y-2">
              {[
                { label: '✅ Deposit Approved', sub: 'Bank transfer • USDT credited', amount: '+$2,000', color: 'text-[#00e676]' },
                { label: '💸 Withdrawal Pending', sub: 'Under review by team', amount: '-$500', color: 'text-[#ff9800]' },
                { label: '✅ Deposit Approved', sub: 'Manual verification • Complete', amount: '+$1,200', color: 'text-[#00e676]' },
              ].map((tx, i) => (
                <div key={i} className="flex items-center justify-between bg-[#0c0f1d] rounded-xl px-4 py-2.5 border border-[#1b2234]">
                  <div>
                    <p className="text-xs font-semibold text-[#f0f4ff]">{tx.label}</p>
                    <p className="text-[10px] text-[#3d4f6b]">{tx.sub}</p>
                  </div>
                  <span className={`text-sm font-black font-mono ${tx.color}`}>{tx.amount}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats Row */}
      <section className="relative z-10 border-y border-[#1b2234] bg-[#0c0f1d]/60 py-12">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3" style={{ background: `${s.color}15`, border: `1px solid ${s.color}30` }}>
                <s.icon className="w-5 h-5" style={{ color: s.color }} />
              </div>
              <p className="text-3xl font-black text-[#f0f4ff] font-mono mb-1">{s.value}</p>
              <p className="text-xs text-[#7b8db0] uppercase tracking-wider">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-block text-xs uppercase font-bold tracking-widest text-[#00d4ff] border border-[#00d4ff]/20 bg-[#00d4ff]/5 px-4 py-1.5 rounded-full mb-4">Platform Features</div>
          <h2 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
            Built for Serious<br/><span className="text-gradient">Crypto Traders</span>
          </h2>
          <p className="text-[#7b8db0] max-w-xl mx-auto">Enterprise-grade infrastructure with the simplicity of a modern app.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="card-trading p-6 group cursor-default"
            >
              <div className="w-11 h-11 rounded-xl bg-[#00d4ff]/10 border border-[#00d4ff]/20 flex items-center justify-center mb-4 group-hover:bg-[#00d4ff]/15 transition-colors">
                <f.icon className="w-5 h-5 text-[#00d4ff]" />
              </div>
              <h3 className="font-bold text-base mb-2 text-[#f0f4ff]">{f.title}</h3>
              <p className="text-[#7b8db0] text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="relative z-10 py-20 px-6 max-w-4xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-4xl font-black mb-4">How It <span className="text-gradient">Works</span></h2>
          <p className="text-[#7b8db0]">Simple. Secure. Compliant.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { step: '01', title: 'Create Account', desc: 'Register and complete identity verification to unlock all features.', icon: Users },
            { step: '02', title: 'Deposit Fiat', desc: 'Transfer funds via bank and upload your payment receipt for review.', icon: DollarSign },
            { step: '03', title: 'Trade & Withdraw', desc: 'Once approved, send USDT globally or withdraw to your bank.', icon: ArrowRight },
          ].map((s, i) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
              className="card-trading p-8 text-center relative overflow-hidden"
            >
              <div className="text-[80px] font-black text-[#1b2234] absolute -top-4 -right-2 leading-none select-none pointer-events-none">{s.step}</div>
              <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 relative z-10">
                <s.icon className="w-5 h-5 text-black" />
              </div>
              <h3 className="font-bold text-lg mb-2 relative z-10">{s.title}</h3>
              <p className="text-[#7b8db0] text-sm leading-relaxed relative z-10">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="relative z-10 py-20 px-6 bg-[#0c0f1d]/40 border-y border-[#1b2234]">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-4xl font-black mb-4">Enterprise <span className="text-gradient">Security</span></h2>
          <p className="text-[#7b8db0] mb-12 max-w-xl mx-auto">Every layer of our infrastructure is designed to protect your assets.</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { label: 'AES-256 Encryption', desc: 'Private keys encrypted at rest' },
              { label: 'JWT Authentication', desc: 'Secure API access control' },
              { label: 'Rate Limiting', desc: '100 req/15min per IP' },
              { label: 'Manual KYC Review', desc: 'All deposits human-verified' },
              { label: 'Account Freezing', desc: 'Admin can freeze suspicious accounts' },
              { label: 'Audit Logging', desc: 'All admin actions logged' },
            ].map((item) => (
              <div key={item.label} className="card-trading p-5 text-left">
                <CheckCircle className="w-5 h-5 text-[#00e676] mb-3" />
                <p className="font-bold text-sm text-[#f0f4ff] mb-1">{item.label}</p>
                <p className="text-xs text-[#7b8db0]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-24 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto card-trading p-12 rounded-3xl glow"
        >
          <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-6">
            <TrendingUp className="w-7 h-7 text-black" />
          </div>
          <h2 className="text-4xl font-black mb-4">Ready to Start?</h2>
          <p className="text-[#7b8db0] mb-8 leading-relaxed">Open your account today and experience institutional-grade crypto trading with personal service.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/auth/register">
              <button id="cta-open-account" className="btn-primary px-8 py-4 text-base rounded-xl">
                Open Free Account <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
            <Link href="/auth/login">
              <button className="btn-ghost px-8 py-4 text-base rounded-xl">
                Sign In
              </button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#1b2234] py-10 px-6 bg-[#0c0f1d]/50">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
              <Wallet className="w-4 h-4 text-black" />
            </div>
            <span className="font-black text-gradient">CryptoVault</span>
          </div>
          <p className="text-[#3d4f6b] text-xs">© 2026 CryptoVault. All rights reserved. Not financial advice.</p>
          <div className="flex gap-6 text-xs text-[#7b8db0]">
            <a href="#" className="hover:text-[#f0f4ff] transition">Privacy Policy</a>
            <a href="#" className="hover:text-[#f0f4ff] transition">Terms of Service</a>
            <a href="#" className="hover:text-[#f0f4ff] transition">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
