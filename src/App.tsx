import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useGameStore } from './store/gameStore.js';
import { Header } from './components/Header.js';
import { LandingPage } from './components/LandingPage.js';
import { PlayerLogin } from './components/auth/PlayerLogin.js';
import { GmLogin } from './components/auth/GmLogin.js';
import { PmConsoleViewWithBoundary as PmConsoleView } from './components/views/PmConsoleView.js';
import { MinisterFinanceView } from './components/views/MinisterFinanceView.js';
import { MinisterInfraView } from './components/views/MinisterInfraView.js';
import { MinisterHealthView } from './components/views/MinisterHealthView.js';
import { MlAdvisor } from './components/player/MlAdvisor.js';
import { BrainCircuit } from 'lucide-react';
import { GmConsoleView } from './components/views/GmConsoleView.js';
import { LeaderboardModal } from './components/LeaderboardModal.js';
import { PhaseChangeOverlay } from './components/PhaseChangeOverlay.js';
import { PostGameView } from './components/views/PostGameView.js';

// Protected Route Wrapper
const ProtectedRoute = ({ children, requireRole, requireGm }: { children: React.ReactNode, requireRole?: string[], requireGm?: boolean }) => {
  const { currentUser, adminToken } = useGameStore();

  if (requireGm) {
    if (!adminToken && !currentUser?.isGm) return <Navigate to="/admin/login" replace />;
    return <>{children}</>;
  }

  if (!currentUser) return <Navigate to="/login" replace />;
  if (requireRole && !requireRole.includes(currentUser.role)) return <Navigate to="/" replace />;

  return <>{children}</>;
};

// Layout wrapper for players to include Header and Footer
const PlayerLayout = ({ children }: { children: React.ReactNode }) => {
  const [showAdvisor, setShowAdvisor] = useState(false);
  const { gameState } = useGameStore();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (gameState?.announcement) {
      setToastMessage(gameState.announcement);
      const timer = setTimeout(() => setToastMessage(null), 8000);
      return () => clearTimeout(timer);
    }
  }, [gameState?.announcement, gameState?.lastTickTime]);

  if (gameState?.phase === 'FINAL_SCORING') {
    return <PostGameView />;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] bg-regal-stars text-[#8b93a6] flex flex-col font-sans selection:bg-[#c9a227] selection:text-[#0a0a0f]">
      <Header />
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#12131c] border border-[#c9a227] px-6 py-4 rounded-2xl shadow-[0_10px_40px_rgba(201,162,39,0.3)] animate-in slide-in-from-top-4 fade-in duration-300 max-w-lg w-[90%] text-center flex flex-col items-center gap-2">
          <span className="text-[#c9a227] text-[10px] font-bold font-mono tracking-widest uppercase">Admin Broadcast Directive</span>
          <span className="text-slate-100 font-bold font-serif-heading">{toastMessage}</span>
        </div>
      )}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col relative">
        {children}
      </main>
      <footer className="border-t border-[#1a1c27] py-4 px-4 text-center text-[11px] text-[#555a6d] font-mono">
        ChainQuest • Multi-Role Sovereign State Authority Protocol • Port 3000 Authoritative WebSocket
      </footer>

      {/* Floating Advisor Toggle */}
      <button 
        onClick={() => setShowAdvisor(true)}
        className="fixed bottom-6 right-6 z-40 bg-[#0f1017] border border-[#c9a227]/50 shadow-2xl p-3.5 rounded-full text-[#c9a227] hover:bg-[#1a1c28] hover:scale-105 transition-all group"
      >
        <BrainCircuit className="w-6 h-6 group-hover:animate-pulse" />
      </button>

      {/* Advisor Sidebar */}
      {showAdvisor && <MlAdvisor onClose={() => setShowAdvisor(false)} />}
    </div>
  );
};

export default function App() {
  const {
    isLeaderboardOpen,
    initSocket,
    checkPlayerSession,
    adminToken,
    fetchAdminState,
  } = useGameStore();

  // Initialize socket on mount and check session
  useEffect(() => {
    initSocket();
    checkPlayerSession();
    if (adminToken) {
      fetchAdminState();
    }
  }, [initSocket, checkPlayerSession, adminToken, fetchAdminState]);

  return (
    <>
      <Routes>
        <Route path="/" element={
          <div className="min-h-screen bg-[#0a0a0f] text-[#8b93a6] flex flex-col font-sans selection:bg-[#c9a227] selection:text-[#0a0a0f]">
            <LandingPage />
          </div>
        } />

        <Route path="/login" element={<PlayerLogin />} />
        <Route path="/admin/login" element={<GmLogin />} />

        <Route path="/admin" element={
          <ProtectedRoute requireGm>
            <div className="min-h-screen bg-[#07080d] text-[#8b93a6] flex flex-col font-sans selection:bg-[#c9a227] selection:text-[#0a0a0f]">
              <GmConsoleView />
            </div>
          </ProtectedRoute>
        } />

        <Route path="/pm" element={
          <ProtectedRoute requireRole={['PRIME_MINISTER']}>
            <PlayerLayout>
              <PmConsoleView />
            </PlayerLayout>
          </ProtectedRoute>
        } />

        <Route path="/minister/finance" element={
          <ProtectedRoute requireRole={['FINANCE_MINISTER', 'MINISTER_AGRI']}>
            <PlayerLayout>
              <MinisterFinanceView />
            </PlayerLayout>
          </ProtectedRoute>
        } />

        <Route path="/minister/infra" element={
          <ProtectedRoute requireRole={['INFRASTRUCTURE_TRANSPORT_MINISTER', 'MINISTER_INDUSTRY']}>
            <PlayerLayout>
              <MinisterInfraView />
            </PlayerLayout>
          </ProtectedRoute>
        } />

        <Route path="/minister/health" element={
          <ProtectedRoute requireRole={['HEALTH_ENVIRONMENT_MINISTER', 'MINISTER_TECH']}>
            <PlayerLayout>
              <MinisterHealthView />
            </PlayerLayout>
          </ProtectedRoute>
        } />
        
        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <PhaseChangeOverlay />
      {isLeaderboardOpen && <LeaderboardModal />}
    </>
  );
}
