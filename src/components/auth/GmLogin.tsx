import React, { useState } from 'react';
import { Shield, KeyRound, ArrowRight, ArrowLeft } from 'lucide-react';
import { useGameStore } from '../../store/gameStore.js';
import { useNavigate, Link } from 'react-router-dom';

export const GmLogin: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, isAdmin: true })
      });
      
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('jwt', data.token);
        localStorage.setItem('ggc_user', JSON.stringify(data.user));
        useGameStore.setState({ 
          currentUser: data.user,
          adminToken: data.token
        });
        navigate('/admin');
      } else {
        setError(data.error || 'Invalid Game Master credentials');
      }
    } catch (err) {
      setError('Connection to server failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#07080d] relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#c9a227]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-md w-full bg-[#12131c] border border-[#c9a227]/30 rounded-2xl p-8 relative z-10 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#1a180f] rounded-2xl border border-[#c9a227]/50 flex items-center justify-center mx-auto mb-4 shadow-[0_0_30px_rgba(201,162,39,0.15)]">
            <Shield className="w-8 h-8 text-[#c9a227]" />
          </div>
          <h2 className="text-2xl font-serif-heading font-bold text-slate-100 uppercase tracking-wider mb-2">Event Controller</h2>
          <p className="text-sm text-[#8b93a6]">Secure Game Master authorization portal.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-950/50 border border-rose-500/30 text-rose-400 text-sm flex items-start gap-3">
            <Shield className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-[#8b93a6] uppercase tracking-wider">GM Username</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Shield className="h-4 w-4 text-[#555a6d]" />
              </div>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full bg-[#0a0a0f] border border-[#232533] rounded-xl pl-11 pr-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-[#c9a227] focus:ring-1 focus:ring-[#c9a227]"
                placeholder="Game Master ID"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-[#8b93a6] uppercase tracking-wider">GM Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <KeyRound className="h-4 w-4 text-[#555a6d]" />
              </div>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-[#0a0a0f] border border-[#232533] rounded-xl pl-11 pr-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-[#c9a227] focus:ring-1 focus:ring-[#c9a227]"
                placeholder="••••••••••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#c9a227] hover:bg-[#d4af37] text-[#0a0a0f] font-bold py-3.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 mt-6 disabled:opacity-70 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(201,162,39,0.2)] hover:shadow-[0_0_30px_rgba(201,162,39,0.4)]"
          >
            <span>{isLoading ? 'Verifying...' : 'Verify GM Credentials'}</span>
            {!isLoading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-[#232533] text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#555a6d] hover:text-[#8b93a6] transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Return to Public Gateway
          </Link>
        </div>
      </div>
    </div>
  );
};
