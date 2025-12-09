'use client';

import { useState, useEffect } from 'react';
// IMPORTING THE BACKEND LOGIC
import { getLinks, createLink, deleteLink, updateLink, LinkData } from './actions';
// IMPORTING ICONS
import { Link as LinkIcon, Plus, Trash2, Edit2, LogOut, Lock, Search, Copy, Check, X } from 'lucide-react';

const CREDENTIALS = { username: 'pratheek', password: 'adminpratheek' };

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  const [links, setLinks] = useState<LinkData[]>([]);
  const [filteredLinks, setFilteredLinks] = useState<LinkData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMode, setEditMode] = useState<LinkData | null>(null);
  const [formData, setFormData] = useState({ url: '', slug: '' });
  const [copied, setCopied] = useState<string | null>(null);

  // --- LOGIN FUNCTION ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === CREDENTIALS.username && password === CREDENTIALS.password) {
      setIsAuthenticated(true);
      fetchData();
    } else {
      alert('Wrong Password');
    }
  };

  // --- DATABASE FUNCTIONS ---
  async function fetchData() {
    setLoading(true);
    const result = await getLinks();
    if (result.success) {
      setLinks(result.data);
      setFilteredLinks(result.data);
    }
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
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
      fetchData();
    } else {
      alert(result.error);
    }
  }

  async function handleDelete(id: number) {
    if (confirm('Delete this link?')) {
      await deleteLink(id);
      fetchData();
    }
  }

  // --- SEARCH FILTER ---
  useEffect(() => {
    const term = searchQuery.toLowerCase();
    setFilteredLinks(links.filter(l => l.slug.includes(term) || l.url.includes(term)));
  }, [searchQuery, links]);

  // ============================================
  // HTML STARTS HERE
  // ============================================
  
  // 1. LOGIN SCREEN HTML
  if (!isAuthenticated) {
    return (
      <div className="login-container">
        <div className="glass-card login-box">
          <div style={{ marginBottom: 20 }}>
            <Lock size={40} color="#6366f1" />
            <h2 style={{ marginTop: 10 }}>Admin Login</h2>
          </div>
          <form onSubmit={handleLogin}>
            <input 
              type="text" 
              placeholder="Username" 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
            />
            <button type="submit" className="btn btn-primary" style={{width: '100%'}}>
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 2. DASHBOARD HTML
  return (
    <div className="container">
      {/* NAVBAR */}
      <div className="header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20, fontWeight: 'bold' }}>
          <LinkIcon color="#6366f1" /> link.pratheek.shop
        </div>
        <button onClick={() => setIsAuthenticated(false)} className="btn btn-icon">
          <LogOut size={16} /> Logout
        </button>
      </div>

      {/* CONTROLS */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ position: 'relative', width: '60%' }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: 14, color: '#888' }} />
          <input 
            placeholder="Search links..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ paddingLeft: 35, marginBottom: 0 }}
          />
        </div>
        <button 
          onClick={() => { setEditMode(null); setFormData({url:'', slug:''}); setIsModalOpen(true); }}
          className="btn btn-primary"
        >
          <Plus size={16} /> New Link
        </button>
      </div>

      {/* LINKS LIST */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 20, textAlign: 'center', color: '#888' }}>Loading...</div>
        ) : (
          <div>
            {filteredLinks.map(link => (
              <div key={link.id} className="link-item">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="slug">/{link.slug}</span>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(`link.pratheek.shop/${link.slug}`);
                        setCopied(link.slug);
                        setTimeout(() => setCopied(null), 2000);
                      }}
                      className="btn-icon"
                    >
                      {copied === link.slug ? <Check size={14} color="#4ade80" /> : <Copy size={14} />}
                    </button>
                  </div>
                  <div className="url">{link.url}</div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 'bold', fontSize: 18 }}>{link.visits}</div>
                    <div style={{ fontSize: 10, color: '#888' }}>CLICKS</div>
                  </div>
                  <button onClick={() => { setEditMode(link); setFormData({ url: link.url, slug: link.slug }); setIsModalOpen(true); }} className="btn-icon">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => handleDelete(link.id)} className="btn btn-danger" style={{ padding: 8 }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL (POPUP) */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999
        }}>
          <div className="glass-card" style={{ width: '90%', maxWidth: 500, background: '#111' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3>{editMode ? 'Edit Link' : 'Create New Link'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="btn-icon"><X size={20}/></button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <label style={{ fontSize: 12, color: '#888' }}>DESTINATION URL</label>
              <input required type="url" value={formData.url} onChange={e => setFormData({...formData, url: e.target.value})} />
              
              <label style={{ fontSize: 12, color: '#888' }}>SHORT SLUG</label>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
                <span style={{ color: '#666', marginRight: 10 }}>link.pratheek.shop/</span>
                <input 
                  required 
                  style={{ marginBottom: 0 }}
                  value={formData.slug} 
                  onChange={e => setFormData({...formData, slug: e.target.value.replace(/\s+/g, '-')})} 
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-icon">Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
