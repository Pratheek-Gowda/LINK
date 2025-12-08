'use client';

import { useState, useEffect } from 'react';
import { getLinks, createLink, deleteLink, updateLink, LinkData } from './actions';
import { 
  Link as LinkIcon, Plus, Trash2, ExternalLink, Copy, Check, 
  Edit2, LogOut, Lock, Search, BarChart3, Globe, ArrowRight, X, Loader2
} from 'lucide-react';

const CREDENTIALS = { username: 'pratheek', password: 'adminpratheek' };

// --- Toast Component ---
function Toast({ message, type, onClose }: { message: string, type: 'success' | 'error', onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-lg border shadow-2xl animate-in slide-in-from-bottom-5 fade-in duration-300 ${
      type === 'success' ? 'bg-zinc-900 border-indigo-500/50 text-indigo-200' : 'bg-red-950/50 border-red-500/50 text-red-200'
    }`}>
      {type === 'success' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
}

// --- Skeleton Component ---
function SkeletonRow() {
  return (
    <div className="flex items-center justify-between p-4 border-b border-white/5 animate-pulse">
      <div className="space-y-2">
        <div className="h-4 w-32 bg-zinc-800 rounded"></div>
        <div className="h-3 w-48 bg-zinc-900 rounded"></div>
      </div>
      <div className="h-8 w-8 bg-zinc-800 rounded"></div>
    </div>
  );
}

export default function AdminDashboard() {
  // --- State ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  const [links, setLinks] = useState<LinkData[]>([]);
  const [filteredLinks, setFilteredLinks] = useState<LinkData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMode, setEditMode] = useState<LinkData | null>(null);
  const [formData, setFormData] = useState({ url: '', slug: '' });
  
  const [toast, setToast] = useState<{msg: string, type: 'success' | 'error'} | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const totalVisits = links.reduce((sum, link) => sum + link.visits, 0);

  // --- Functions ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === CREDENTIALS.username && password === CREDENTIALS.password) {
      setIsAuthenticated(true);
      fetchData();
    } else {
      setToast({ msg: 'Invalid Credentials', type: 'error' });
    }
  };

  async function fetchData() {
    setLoading(true);
    const result = await getLinks();
    if (result.success) {
      setLinks(result.data);
      setFilteredLinks(result.data);
    }
    setLoading(false);
  }

  useEffect(() => {
    const lowerQuery = searchQuery.toLowerCase();
    setFilteredLinks(links.filter(link => 
      link.slug.toLowerCase().includes(lowerQuery) || 
      link.url.toLowerCase().includes(lowerQuery)
    ));
  }, [searchQuery, links]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setActionLoading(true);
    const data = new FormData();
    data.append('url', formData.url);
    data.append('slug', formData.slug);

    const result = editMode 
      ? await updateLink(editMode.id, formData.url, formData.slug)
      : await createLink(data);

    if (result.success) {
      setIsModalOpen(false);
      setFormData({ url: '', slug: '' });
      setEditMode(null);
      await fetchData();
      setToast({ msg: editMode ? 'Link updated' : 'Link created', type: 'success' });
    } else {
      setToast({ msg: result.error || 'Operation failed', type: 'error' });
    }
    setActionLoading(false);
  }

  async function handleDelete(id: number) {
    if (confirm('Delete this link permanently?')) {
      await deleteLink(id);
      setLinks(links.filter(l => l.id !== id));
      setFilteredLinks(filteredLinks.filter(l => l.id !== id));
      setToast({ msg: 'Link deleted', type: 'success' });
    }
  }

  function copyToClipboard(slug: string) {
    navigator.clipboard.writeText(`link.pratheek.shop/${slug}`);
    setCopied(slug);
    setToast({ msg: 'Copied to clipboard', type: 'success' });
    setTimeout(() => setCopied(null), 2000);
  }

  // --- Render Login ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
        {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
        
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="w-full max-w-md glass-panel p-8 rounded-2xl relative z-10 shadow-2xl">
          <div className="flex flex-col items-center mb-8">
            <div className="p-3 bg-white/5 rounded-2xl border border-white/10 mb-4 shadow-inner">
              <Lock className="w-6 h-6 text-indigo-400" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Admin Access</h1>
            <p className="text-zinc-500 text-sm mt-2">link.pratheek.shop</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider ml-1">Username</label>
              <input type="text" value={username} onChange={e => setUsername(e.target.value)} className="input-field" placeholder="Enter ID" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider ml-1">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="input-field" placeholder="••••••••" />
            </div>
            <button type="submit" className="w-full bg-white text-black font-semibold py-3 rounded-lg hover:bg-zinc-200 transition-all mt-2 shadow-lg shadow-white/5">
              Enter Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- Render Dashboard ---
  return (
    <div className="min-h-screen text-zinc-200 selection:bg-indigo-500/30 pb-20">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <nav className="border-b border-white/5 bg-black/50 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <LinkIcon className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white tracking-tight">link.pratheek.shop</span>
          </div>
          <button onClick={() => setIsAuthenticated(false)} className="text-xs font-medium text-zinc-500 hover:text-white transition-colors">
            Sign Out
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 pt-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
            <div className="flex items-center gap-6 text-sm text-zinc-500">
              <span className="flex items-center gap-2"><Globe className="w-4 h-4" /> {links.length} Active Links</span>
              <span className="flex items-center gap-2"><BarChart3 className="w-4 h-4" /> {totalVisits} Total Clicks</span>
            </div>
          </div>
          <button 
            onClick={() => { setEditMode(null); setFormData({url:'', slug:''}); setIsModalOpen(true); }}
            className="btn-primary shadow-xl shadow-white/5"
          >
            <Plus className="w-4 h-4" /> Create Link
          </button>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input 
            type="text" 
            placeholder="Search by slug or URL..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900/30 border border-white/5 rounded-xl pl-11 pr-4 py-3.5 text-sm text-white focus:border-indigo-500/40 focus:bg-zinc-900/60 outline-none transition-all"
          />
        </div>

        <div className="bg-zinc-900/20 border border-white/5 rounded-xl overflow-hidden backdrop-blur-sm min-h-[300px]">
          {loading ? (
            <>
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </>
          ) : filteredLinks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-zinc-600">
              <Search className="w-10 h-10 mb-4 opacity-20" />
              <p>No links found</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {filteredLinks.map((link) => (
                <div key={link.id} className="p-4 hover:bg-white/[0.02] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-mono text-indigo-400 font-medium">/{link.slug}</span>
                      <button onClick={() => copyToClipboard(link.slug)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded">
                        {copied === link.slug ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3 text-zinc-500" />}
                      </button>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500 truncate">
                      <ArrowRight className="w-3 h-3" />
                      <span className="truncate">{link.url}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6">
                    <div className="text-right min-w-[60px]">
                      <span className="block text-white font-semibold">{link.visits}</span>
                      <span className="text-[10px] text-zinc-600 uppercase tracking-wider">Visits</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => { setEditMode(link); setFormData({ url: link.url, slug: link.slug }); setIsModalOpen(true); }} className="p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition-all">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(link.id)} className="p-2 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setIsModalOpen(false)}></div>
          
          <div className="relative w-full max-w-lg glass-panel p-0 rounded-xl shadow-2xl animate-in zoom-in-95 duration-200 border-zinc-800">
            <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center">
              <h3 className="text-white font-semibold">{editMode ? 'Edit Link' : 'Create New Link'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-500 uppercase">Destination URL</label>
                <input required type="url" placeholder="https://..." value={formData.url} onChange={e => setFormData({...formData, url: e.target.value})} className="input-field" />
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-500 uppercase">Short Slug</label>
                <div className="flex rounded-lg overflow-hidden border border-white/10 focus-within:border-indigo-500/50 transition-colors">
                  <div className="bg-white/5 px-4 flex items-center text-sm text-zinc-500 border-r border-white/5">link.pratheek.shop/</div>
                  <input required type="text" placeholder="twitter" value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value.replace(/\s+/g, '-')})} className="flex-1 bg-black/40 px-4 py-3 text-sm text-white outline-none placeholder-zinc-700" />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-ghost">Cancel</button>
                <button type="submit" disabled={actionLoading} className="btn-primary disabled:opacity-50">
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (editMode ? 'Save Changes' : 'Create Link')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
