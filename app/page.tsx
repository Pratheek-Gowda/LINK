'use client';

import { useState, useEffect } from 'react';
import { getLinks, createLink, deleteLink, updateLink, LinkData } from './actions';
import { Link as LinkIcon, Plus, Trash2, ExternalLink, Copy, Check, Edit2, LogOut, Lock } from 'lucide-react';

const CREDENTIALS = {
  username: 'pratheek',
  password: 'adminpratheek'
};

export default function AdminDashboard() {
  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // App State
  const [links, setLinks] = useState<LinkData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMode, setEditMode] = useState<LinkData | null>(null);
  const [formData, setFormData] = useState({ url: '', slug: '' });
  const [copied, setCopied] = useState<string | null>(null);

  // --- Auth Logic ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === CREDENTIALS.username && password === CREDENTIALS.password) {
      setIsAuthenticated(true);
      fetchData(); // Load data on login
    } else {
      setError('Invalid credentials');
    }
  };

  // --- Data Logic ---
  async function fetchData() {
    setLoading(true);
    const result = await getLinks();
    if (result.success) {
      setLinks(result.data);
    }
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const data = new FormData();
    data.append('url', formData.url);
    data.append('slug', formData.slug);

    let result;
    if (editMode) {
        result = await updateLink(editMode.id, formData.url, formData.slug);
    } else {
        result = await createLink(data);
    }

    if (result.success) {
      setIsModalOpen(false);
      setFormData({ url: '', slug: '' });
      setEditMode(null);
      fetchData(); // Refresh list
    } else {
      alert(result.error);
    }
  }

  async function handleDelete(id: number) {
    if (confirm('Delete this link permanently?')) {
      await deleteLink(id);
      fetchData();
    }
  }

  function openEdit(link: LinkData) {
      setEditMode(link);
      setFormData({ url: link.url, slug: link.slug });
      setIsModalOpen(true);
  }

  function copyToClipboard(slug: string) {
    navigator.clipboard.writeText(`link.pratheek.shop/${slug}`);
    setCopied(slug);
    setTimeout(() => setCopied(null), 2000);
  }

  // --- Login Screen ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="bg-zinc-900 p-8 rounded-xl border border-zinc-800 w-full max-w-md">
          <div className="flex justify-center mb-6"><Lock className="w-10 h-10 text-indigo-500" /></div>
          <h2 className="text-2xl font-bold text-center text-white mb-6">Pratheek Admin</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-black border border-zinc-700 rounded-lg px-4 py-3 text-white focus:border-indigo-500 outline-none" />
            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-black border border-zinc-700 rounded-lg px-4 py-3 text-white focus:border-indigo-500 outline-none" />
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition">Login</button>
          </form>
        </div>
      </div>
    );
  }

  // --- Dashboard UI ---
  return (
    <div className="min-h-screen bg-black text-zinc-200 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg"><LinkIcon className="text-white w-6 h-6" /></div>
            <h1 className="text-2xl font-bold text-white">Link Manager</h1>
          </div>
          <button onClick={() => { setEditMode(null); setFormData({url:'', slug:''}); setIsModalOpen(true); }} className="bg-white text-black hover:bg-zinc-200 px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 transition">
            <Plus className="w-5 h-5" /> Create Link
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20 text-zinc-500">Loading your links...</div>
        ) : (
          <div className="grid gap-4">
            {links.map((link) => (
              <div key={link.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group hover:border-zinc-700 transition">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-lg font-bold text-indigo-400">/{link.slug}</span>
                    <button onClick={() => copyToClipboard(link.slug)} title="Copy" className="text-zinc-500 hover:text-white transition">
                      {copied === link.slug ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-zinc-500 truncate">
                    <ExternalLink className="w-3 h-3" />
                    <span className="truncate">{link.url}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                    <div className="text-right">
                        <div className="text-xl font-bold text-white">{link.visits}</div>
                        <div className="text-xs text-zinc-600 uppercase tracking-wider">Visits</div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => openEdit(link)} className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition"><Edit2 className="w-5 h-5" /></button>
                        <button onClick={() => handleDelete(link.id)} className="p-2 text-zinc-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition"><Trash2 className="w-5 h-5" /></button>
                    </div>
                </div>
              </div>
            ))}
            {links.length === 0 && <div className="text-center py-20 text-zinc-600">No links found. Create one!</div>}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold text-white mb-6">{editMode ? 'Edit Link' : 'Create New Link'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1 block">Destination URL</label>
                <input required type="url" placeholder="https://..." value={formData.url} onChange={e => setFormData({...formData, url: e.target.value})} className="w-full bg-black border border-zinc-700 rounded-lg px-4 py-3 text-white focus:border-indigo-500 outline-none" />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1 block">Short Slug</label>
                <div className="flex">
                  <span className="bg-zinc-800 border border-zinc-700 border-r-0 rounded-l-lg px-3 py-3 text-zinc-400 text-sm flex items-center">/</span>
                  <input required type="text" placeholder="whatsapp" value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} className="w-full bg-black border border-zinc-700 rounded-r-lg px-4 py-3 text-white focus:border-indigo-500 outline-none" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 rounded-lg transition">Cancel</button>
                <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition">{editMode ? 'Save Changes' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
