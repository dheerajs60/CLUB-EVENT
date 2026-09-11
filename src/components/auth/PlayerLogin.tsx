import React, { useState } from 'react';
import { ArrowRight, User, Lock, ArrowLeft } from 'lucide-react';
import { useGameStore } from '../../store/gameStore.js';
import { useNavigate, Link } from 'react-router-dom';

export const PlayerLogin: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, isAdmin: false })
      });
      
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('jwt', data.token);
        localStorage.setItem('ggc_user', JSON.stringify(data.user));
        useGameStore.setState({ currentUser: data.user });
        useGameStore.getState().initSocket();
        
        // Navigate based on role
        if (data.user.role === 'PRIME_MINISTER') navigate('/pm');
        else if (['FINANCE_MINISTER', 'MINISTER_AGRI'].includes(data.user.role)) navigate('/minister/finance');
        else if (['INFRASTRUCTURE_TRANSPORT_MINISTER', 'MINISTER_INDUSTRY'].includes(data.user.role)) navigate('/minister/infra');
        else if (['HEALTH_ENVIRONMENT_MINISTER', 'MINISTER_TECH'].includes(data.user.role)) navigate('/minister/health');
        else navigate('/pm');
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Connection failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0a0a0f] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#c9a227]/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-slate-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-md w-full bg-[#12131c] border border-[#232533] rounded-2xl p-8 relative z-10 shadow-2xl">
        <div className="mb-8">
          <h2 className="text-2xl font-serif-heading font-bold text-slate-100 mb-2">Player Portal</h2>
          <p className="text-sm text-[#8b93a6]">Access your sovereign state dashboard</p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-[#8b93a6] uppercase tracking-wider">Username</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-4 w-4 text-[#555a6d]" />
              </div>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full bg-[#0a0a0f] border border-[#232533] rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-[#c9a227] focus:ring-1 focus:ring-[#c9a227]"
                placeholder="Enter your username"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-[#8b93a6] uppercase tracking-wider">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-4 w-4 text-[#555a6d]" />
              </div>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-[#0a0a0f] border border-[#232533] rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-[#c9a227] focus:ring-1 focus:ring-[#c9a227]"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#c9a227] hover:bg-[#d4af37] text-[#0a0a0f] font-bold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 mt-4"
          >
            <span>Access Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-[#232533] text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#8b93a6] hover:text-slate-300 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Landing Page
          </Link>
        </div>
      </div>
    </div>
  );
};
