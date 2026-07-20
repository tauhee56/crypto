'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, Lock, Bell, Shield, Globe, 
  ChevronRight, Mail, Moon,
  Smartphone, Eye, EyeOff
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      toast.success('Password updated successfully');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-black text-[#f0f4ff]">Account Settings</h1>
        <p className="text-xs text-[#7b8db0] mt-0.5">Manage your personal profile and security configurations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Left Nav */}
        <div className="space-y-2">
          {[
            { id: 'profile', icon: User, label: 'Profile Information' },
            { id: 'security', icon: Lock, label: 'Security' },
            { id: 'notifications', icon: Bell, label: 'Notifications' },
            { id: 'preferences', icon: Globe, label: 'Preferences' }
          ].map((item, i) => (
            <button
              key={item.id}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl transition-all border ${
                i === 0 
                  ? 'bg-[#00d4ff]/10 text-[#00d4ff] border-[#00d4ff]/20 font-bold' 
                  : 'bg-[#0c0f1d] border-[#1b2234] text-[#7b8db0] hover:text-[#f0f4ff]'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-4 h-4" />
                <span className="text-xs font-bold">{item.label}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="md:col-span-2 space-y-5">
          {/* Profile Section */}
          <section className="card-trading rounded-2xl p-6 space-y-6 bg-[#0c0f1d] border border-[#1b2234]">
            <h2 className="text-sm font-bold text-[#f0f4ff] uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-[#00d4ff]" /> Profile Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#7b8db0]">First Name</label>
                <input 
                  disabled
                  value={user?.firstName}
                  className="input-trading bg-[#06080f] text-[#7b8db0] cursor-not-allowed border-[#1b2234]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#7b8db0]">Last Name</label>
                <input 
                  disabled
                  value={user?.lastName}
                  className="input-trading bg-[#06080f] text-[#7b8db0] cursor-not-allowed border-[#1b2234]"
                />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#7b8db0]">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3d4f6b]" />
                  <input 
                    disabled
                    value={user?.email}
                    className="input-trading pl-10 bg-[#06080f] text-[#7b8db0] cursor-not-allowed border-[#1b2234]"
                  />
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    <span className="bg-[#00e676]/10 text-[#00e676] text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-[#00e676]/20">
                      Verified
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-[#06080f] p-4 rounded-xl border border-[#1b2234] flex gap-2">
              <Shield className="w-4 h-4 text-[#00d4ff] shrink-0 mt-0.5" />
              <p className="text-[10px] text-[#7b8db0] leading-relaxed">
                To update your KYC profile, name, or registered email, please open a compliance support ticket and attach a government-issued photo ID.
              </p>
            </div>
          </section>

          {/* Security Section */}
          <section className="card-trading rounded-2xl p-6 space-y-6 bg-[#0c0f1d] border border-[#1b2234]">
            <h2 className="text-sm font-bold text-[#f0f4ff] uppercase tracking-wider flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#00d4ff]" /> Security & Password
            </h2>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#7b8db0]">Current Password</label>
                  <div className="relative">
                    <input 
                      type={showCurrentPass ? 'text' : 'password'}
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                      className="input-trading"
                      placeholder="••••••••"
                      required
                    />
                    <button 
                      type="button"
                      onClick={() => setShowCurrentPass(!showCurrentPass)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#3d4f6b] hover:text-[#7b8db0]"
                    >
                      {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#7b8db0]">New Password</label>
                    <div className="relative">
                      <input 
                        type={showNewPass ? 'text' : 'password'}
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                        className="input-trading"
                        placeholder="••••••••"
                        required
                      />
                      <button 
                        type="button"
                        onClick={() => setShowNewPass(!showNewPass)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#3d4f6b] hover:text-[#7b8db0]"
                      >
                        {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#7b8db0]">Confirm New Password</label>
                    <input 
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                      className="input-trading"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="btn-primary py-2.5 px-5 text-xs rounded-lg"
              >
                {loading ? 'Changing Password...' : 'Update Password'}
              </button>
            </form>

            <div className="pt-5 border-t border-[#1b2234] space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#f0f4ff]">Active Sessions</h3>
              <div className="flex items-center justify-between p-3.5 bg-[#06080f] rounded-xl border border-[#1b2234]">
                <div className="flex items-center gap-3">
                  <Smartphone className="w-4 h-4 text-[#7b8db0]" />
                  <div>
                    <p className="text-xs font-bold text-[#f0f4ff]">Active Session</p>
                    <p className="text-[9px] text-[#3d4f6b] font-mono">Windows • Chrome • Live Now</p>
                  </div>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#00e676] bg-[#00e676]/10 px-2 py-0.5 rounded border border-[#00e676]/20">Active</span>
              </div>
            </div>
          </section>

          {/* Preferences Section */}
          <section className="card-trading rounded-2xl p-6 space-y-4 bg-[#0c0f1d] border border-[#1b2234]">
             <h2 className="text-sm font-bold text-[#f0f4ff] uppercase tracking-wider flex items-center gap-2">
               <Globe className="w-4 h-4 text-[#00d4ff]" /> System Preferences
             </h2>

             <div className="space-y-3">
               <div className="flex items-center justify-between p-3.5 bg-[#06080f] border border-[#1b2234] rounded-xl">
                 <div className="flex items-center gap-3">
                   <Moon className="w-4 h-4 text-[#7b8db0]" />
                   <p className="text-xs font-bold text-[#f0f4ff]">Dark Theme</p>
                 </div>
                 <div className="w-9 h-5 bg-[#00d4ff] rounded-full relative p-0.5 cursor-not-allowed">
                   <div className="w-4 h-4 bg-black rounded-full absolute right-0.5" />
                 </div>
               </div>
               
               <div className="flex items-center justify-between p-3.5 bg-[#06080f] border border-[#1b2234] rounded-xl">
                 <div className="flex items-center gap-3">
                   <Globe className="w-4 h-4 text-[#7b8db0]" />
                   <p className="text-xs font-bold text-[#f0f4ff]">Default Currency</p>
                 </div>
                 <select className="bg-[#0c0f1d] border border-[#1b2234] text-xs font-bold py-1 px-2.5 rounded-lg text-[#f0f4ff] focus:outline-none focus:border-[#00d4ff]">
                   <option>USD ($)</option>
                   <option>EUR (€)</option>
                   <option>GBP (£)</option>
                 </select>
               </div>
             </div>
          </section>
        </div>
      </div>
    </div>
  );
}
