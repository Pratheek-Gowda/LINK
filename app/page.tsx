'use client';

import { useState, useEffect } from 'react';
import { getLinks, createLink, deleteLink, updateLink, LinkData } from './actions';
import { 
  Link as LinkIcon, Plus, Trash2, ExternalLink, Copy, Check, 
  Edit2, LogOut, Lock, Search, BarChart3, Globe, ArrowRight, X, Loader2
} from 'lucide-react';

const CREDENTIALS = { username: 'pratheek', password: 'adminpratheek' };

// --- Toast Component (Notification Popup) ---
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

// --- Skeleton Component (Loading State) ---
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
  // --- State Management ---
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
  
  // Feedback UI State
  const [toast, setToast] = useState<{msg: string, type: 'success' | 'error'} | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  // Computed Stats
  const totalVisits = links.reduce((sum, link) => sum + link.visits, 0);

  // --- Auth & Initial Data ---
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

  // --- Search Logic ---
  useEffect(() => {
    const lowerQuery = searchQuery.toLowerCase();
    setFilteredLinks(links.filter(link => 
      link.slug.toLowerCase().includes(lowerQuery) || 
      link.url.toLowerCase().includes(lowerQuery)
    ));
  }, [searchQuery, links]);

  // --- CRUD Actions ---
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
      setToast({ msg: editMode ? 'Link updated successfully' : 'Link created successfully', type: 'success' });
    } else {
      setToast({ msg: result.error || 'Operation failed', type: 'error' });
    }
    setActionLoading(false);
  }

  async function handleDelete(id: number) {
    if (confirm('Delete this link permanently?')) {
      await deleteLink(id);
      setLinks(links.filter(l => l.id !== id)); // Immediate UI update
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

  // --- VIEW 1: Login Screen ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
        {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
        
        {/* Background Gradients */}
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-indigo-600/20 rounded-
