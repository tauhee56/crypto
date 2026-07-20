'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Wallet, Mail, Lock, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token, user, wallet } = res.data.data;
      setAuth(token, user, wallet);
      toast.success(`Welcome back, ${user.firstName}!`);
      router.push(user.role === 'ADMIN' ? '/admin' : user.role === 'SUPPORT' ? '/support' : '/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#06080f] flex items-center justify-center px-4">
      {/* Background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-15%] left-[-5%] w-[500px] h-[500px] bg-[#00d4ff]/6 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[400px] h-[400px] bg-[#2563eb]/5 rounded-full blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-[0_0_20px_rgba(0,212,255,0.4)]">
              <Wallet className="w-5 h-5 text-black" />
            </div>
            <span className="text-lg font-black text-gradient">CryptoVault</span>
          </Link>
          <h1 className="text-2xl font-black text-[#f0f4ff]">Welcome Back</h1>
          <p className="text-sm text-[#7b8db0] mt-1.5">Sign in to your trading account</p>
        </div>

        {/* Card */}
        <div className="card-trading rounded-2xl p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#7b8db0] mb-2 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3d4f6b]" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="input-trading pl-10"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-[#7b8db0] uppercase tracking-wider">Password</label>
                <Link href="/auth/forgot-password" className="text-xs text-[#00d4ff] hover:text-[#00d4ff]/80 transition-colors">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3d4f6b]" />
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="input-trading pl-10 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#3d4f6b] hover:text-[#7b8db0] transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <motion.button
              id="login-submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 rounded-xl text-sm mt-2"
            >
              {loading ? 'Signing in...' : 'Sign In →'}
            </motion.button>
          </form>

          <div className="mt-5 text-center">
            <p className="text-xs text-[#7b8db0]">
              Don&apos;t have an account?{' '}
              <Link href="/auth/register" className="text-[#00d4ff] hover:text-[#00d4ff]/80 font-bold transition-colors">
                Create account
              </Link>
            </p>
          </div>

          {/* Demo credentials */}
          <div className="mt-4 p-3 rounded-xl bg-[#00d4ff]/5 border border-[#00d4ff]/10">
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-3 h-3 text-[#00d4ff]" />
              <p className="text-[10px] font-bold text-[#00d4ff] uppercase tracking-wider">Demo Credentials</p>
            </div>
            <p className="text-[10px] text-[#7b8db0]">
              Email: <span className="text-[#f0f4ff] font-mono">demo@cryptovault.com</span>
            </p>
            <p className="text-[10px] text-[#7b8db0]">
              Password: <span className="text-[#f0f4ff] font-mono">Demo@123456</span>
            </p>
          </div>
        </div>

        {/* Security note */}
        <p className="text-center text-[10px] text-[#3d4f6b] mt-5">
          🔒 256-bit SSL encrypted • Your data is safe
        </p>
      </motion.div>
    </div>
  );
}
