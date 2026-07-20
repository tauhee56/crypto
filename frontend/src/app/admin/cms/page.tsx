'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Edit2, Plus, Save, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';

interface CMSItem {
  id?: string;
  key: string;
  title: string;
  content: string;
  type: string;
}

export default function CMSPage() {
  const queryClient = useQueryClient();
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState<CMSItem>({ key: '', title: '', content: '', type: 'text' });

  const { data: cmsItems, isPending } = useQuery<CMSItem[]>({
    queryKey: ['admin-cms'],
    queryFn: async () => {
      const res = await api.get('/admin/cms');
      return res.data.data;
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (item: CMSItem) => {
      return api.post('/admin/cms', item);
    },
    onSuccess: () => {
      toast.success('CMS content saved successfully!');
      setEditingKey(null);
      setIsCreating(false);
      setForm({ key: '', title: '', content: '', type: 'text' });
      queryClient.invalidateQueries({ queryKey: ['admin-cms'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to save content');
    }
  });

  const handleEdit = (item: CMSItem) => {
    setEditingKey(item.key);
    setForm(item);
  };

  const handleSave = () => {
    if (!form.key || !form.title || !form.content) {
      toast.error('All fields are required');
      return;
    }
    saveMutation.mutate(form);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-[#f0f4ff]">CMS Management</h1>
          <p className="text-xs text-[#7b8db0] mt-0.5">Manage dynamic homepage text, banners, and policy pages</p>
        </div>
        {!isCreating && (
          <button
            onClick={() => {
              setIsCreating(true);
              setEditingKey(null);
              setForm({ key: '', title: '', content: '', type: 'text' });
            }}
            className="btn-primary text-xs py-2 px-4 rounded-xl flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> New Key
          </button>
        )}
      </div>

      {isCreating && (
        <div className="card-trading bg-[#0c0f1d] border border-[#1b2234] rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-sm text-[#f0f4ff]">Create New CMS Content</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] text-[#7b8db0] uppercase font-bold block">Key Name (e.g. hero_title)</label>
              <input
                type="text"
                placeholder="hero_title"
                value={form.key}
                onChange={(e) => setForm({ ...form, key: e.target.value })}
                className="input-trading font-mono text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] text-[#7b8db0] uppercase font-bold block">Title (Friendly Name)</label>
              <input
                type="text"
                placeholder="Hero Headline"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-trading text-xs"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] text-[#7b8db0] uppercase font-bold block">Content Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="bg-[#0c0f1d] border border-[#1b2234] text-xs font-bold py-2 px-3 rounded-lg text-[#f0f4ff] focus:outline-none"
            >
              <option value="text">Plain Text</option>
              <option value="image">Image URL</option>
              <option value="rich-text">HTML / Paragraph</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] text-[#7b8db0] uppercase font-bold block">Value Content</label>
            <textarea
              placeholder="Content value"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              rows={4}
              className="input-trading text-xs font-mono h-24 resize-none"
            />
          </div>
          <div className="flex gap-2.5">
            <button
              onClick={handleSave}
              disabled={saveMutation.isPending}
              className="btn-primary flex-1 py-3 text-xs"
            >
              {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save New Content
            </button>
            <button
              onClick={() => setIsCreating(false)}
              className="btn-ghost px-5 py-3 text-xs"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Content List */}
      <div className="space-y-4">
        {isPending ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-6 h-6 text-amber-500 animate-spin" />
          </div>
        ) : cmsItems && cmsItems.length > 0 ? (
          cmsItems.map((item) => (
            <div
              key={item.key}
              className="card-trading bg-[#0c0f1d] border border-[#1b2234] rounded-2xl p-5 hover:border-[#1b2234]/80 transition"
            >
              {editingKey === item.key ? (
                // Edit Mode
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#1b2234] pb-2 mb-2">
                    <span className="font-mono text-xs text-amber-400">{item.key} ({item.type})</span>
                    <span className="text-xs font-bold text-[#f0f4ff]">{item.title}</span>
                  </div>
                  <textarea
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    rows={5}
                    className="input-trading text-xs font-mono h-28 resize-none"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleSave}
                      disabled={saveMutation.isPending}
                      className="btn-primary flex-1 py-2.5 text-xs font-bold"
                    >
                      {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      Save Updates
                    </button>
                    <button
                      onClick={() => setEditingKey(null)}
                      className="btn-ghost px-5 py-2.5 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                // View Mode
                <>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <h3 className="font-bold text-[#f0f4ff] text-sm truncate">{item.title}</h3>
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono">
                          {item.type}
                        </span>
                      </div>
                      <p className="text-[10px] font-mono text-[#3d4f6b]">{item.key}</p>
                    </div>
                    <button
                      onClick={() => handleEdit(item)}
                      className="p-2 bg-[#0c0f1d] border border-[#1b2234] text-[#7b8db0] hover:text-[#f0f4ff] hover:border-[#00d4ff]/30 transition rounded-lg"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-[#7b8db0] text-xs font-mono bg-[#06080f] p-3 rounded-xl line-clamp-3 border border-[#1b2234]/50 leading-relaxed">
                    {item.content}
                  </div>
                </>
              )}
            </div>
          ))
        ) : (
          <p className="text-[#3d4f6b] text-xs text-center py-10 font-bold">No CMS items found. Add some keys to get started.</p>
        )}
      </div>
    </div>
  );
}
