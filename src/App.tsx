import React, { useState, useEffect } from 'react';
import { AppWorkspaceState } from './types';
import { loadWorkspaceState, saveWorkspaceState } from './utils/storage';
import { audioEngine } from './utils/audioEngine';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { CommandPalette } from './components/CommandPalette';
import { OverviewDashboard } from './components/dashboard/OverviewDashboard';
import { WalletView } from './components/wallet/WalletView';
import { DebtsManager } from './components/debts/DebtsManager';
import { CashflowCalculator } from './components/cashflow/CashflowCalculator';
import { FLStudioHub } from './components/music/FLStudioHub';
import { NotionNotes } from './components/notes/NotionNotes';
import { SettingsBackup } from './components/settings/SettingsBackup';

export default function App() {
  const [state, setState] = useState<AppWorkspaceState>(() => loadWorkspaceState());
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);

  // Sync to local storage on state update
  useEffect(() => {
    saveWorkspaceState(state);
  }, [state]);

  // Audio playing checker
  useEffect(() => {
    const interval = setInterval(() => {
      setIsAudioPlaying(audioEngine.getIsPlaying());
    }, 300);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateState = (updater: (prev: AppWorkspaceState) => AppWorkspaceState) => {
    setState((prev) => updater(prev));
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <OverviewDashboard
            state={state}
            onNavigate={handleNavigate}
            onUpdateState={handleUpdateState}
          />
        );
      case 'wallet':
        return <WalletView state={state} onUpdateState={handleUpdateState} />;
      case 'debts':
        return <DebtsManager state={state} onUpdateState={handleUpdateState} />;
      case 'cashflow':
        return <CashflowCalculator state={state} onUpdateState={handleUpdateState} />;
      case 'fl_studio':
        return <FLStudioHub state={state} onUpdateState={handleUpdateState} />;
      case 'notes':
        return <NotionNotes state={state} onUpdateState={handleUpdateState} />;
      case 'settings':
        return <SettingsBackup state={state} onUpdateState={handleUpdateState} />;
      default:
        return (
          <OverviewDashboard
            state={state}
            onNavigate={handleNavigate}
            onUpdateState={handleUpdateState}
          />
        );
    }
  };

  return (
    <div id="omnidesk-app" className="flex h-screen w-full bg-slate-50 text-slate-900 overflow-hidden font-sans">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex shrink-0">
        <Sidebar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          state={state}
          isAudioPlaying={isAudioPlaying}
        />
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-slate-900/60 backdrop-blur-sm">
          <div className="w-72 h-full bg-white shadow-2xl">
            <Sidebar
              currentPage={currentPage}
              onNavigate={handleNavigate}
              state={state}
              isAudioPlaying={isAudioPlaying}
            />
          </div>
          <div className="flex-1" onClick={() => setIsMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Header
          currentPage={currentPage}
          state={state}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onNavigate={handleNavigate}
          onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-50/80">
          {renderContent()}
        </main>
      </div>

      {/* Global Cmd+K Command Palette */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        state={state}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
