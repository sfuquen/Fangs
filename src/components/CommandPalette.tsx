import React, { useState, useEffect } from 'react';
import { AppWorkspaceState } from '../types';
import {
  Search,
  LayoutDashboard,
  CreditCard,
  CalendarCheck,
  TrendingUp,
  Music,
  FileText,
  Settings,
  Plus,
  X,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  state: AppWorkspaceState;
  onNavigate: (page: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  state,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else setQuery('');
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelect = (page: string) => {
    onNavigate(page);
    onClose();
  };

  const pages = [
    { id: 'dashboard', name: 'Ir a Vista General (Dashboard)', icon: LayoutDashboard, category: 'Navegación' },
    { id: 'wallet', name: 'Ir a Apple Wallet (Tarjetas & Cupos)', icon: CreditCard, category: 'Navegación' },
    { id: 'debts', name: 'Ir a Deudas & Cuotas Pendientes', icon: CalendarCheck, category: 'Navegación' },
    { id: 'cashflow', name: 'Ir a Calculadora de Presupuesto & Cashflow', icon: TrendingUp, category: 'Navegación' },
    { id: 'fl_studio', name: 'Ir a FL Studio Music Hub', icon: Music, category: 'Navegación' },
    { id: 'notes', name: 'Ir a Notion Workspace (Notas)', icon: FileText, category: 'Navegación' },
    { id: 'settings', name: 'Ir a Configuración & Copia de Seguridad', icon: Settings, category: 'Navegación' },
  ];

  const matchedProjects = state.flProjects.filter((p) =>
    p.title.toLowerCase().includes(query.toLowerCase()) || p.genre.toLowerCase().includes(query.toLowerCase())
  );

  const matchedDebts = state.debts.filter((d) =>
    d.title.toLowerCase().includes(query.toLowerCase())
  );

  const filteredPages = pages.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-slate-200 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden space-y-3 p-4">
        {/* Search input */}
        <div className="relative border-b border-slate-200 pb-3 flex items-center gap-3">
          <Search className="w-5 h-5 text-indigo-600 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Buscar páginas, tarjetas, proyectos FL Studio o cuotas..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto space-y-3 text-xs pr-1">
          {/* Navigation matches */}
          {filteredPages.length > 0 && (
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 px-2 py-1">Vistas y Módulos</div>
              <div className="space-y-1">
                {filteredPages.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item.id)}
                      className="w-full flex items-center justify-between p-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 text-indigo-600" />
                        <span>{item.name}</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* FL Projects matches */}
          {matchedProjects.length > 0 && (
            <div>
              <div className="text-[10px] uppercase font-bold text-purple-600 px-2 py-1">Proyectos FL Studio</div>
              <div className="space-y-1">
                {matchedProjects.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleSelect('fl_studio')}
                    className="w-full flex items-center justify-between p-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition"
                  >
                    <div className="flex items-center gap-2">
                      <Music className="w-4 h-4 text-purple-600" />
                      <span className="font-semibold">{p.title}</span>
                      <span className="text-[10px] text-slate-500 font-mono">({p.bpm} BPM • {p.genre})</span>
                    </div>
                    <span className="text-[10px] text-indigo-600 font-medium capitalize bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">{p.stage}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Debts matches */}
          {matchedDebts.length > 0 && (
            <div>
              <div className="text-[10px] uppercase font-bold text-amber-600 px-2 py-1">Compras & Cuotas</div>
              <div className="space-y-1">
                {matchedDebts.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => handleSelect('debts')}
                    className="w-full flex items-center justify-between p-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition"
                  >
                    <div className="flex items-center gap-2">
                      <CalendarCheck className="w-4 h-4 text-amber-600" />
                      <span className="font-semibold">{d.title}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono bg-slate-100 px-2 py-0.5 rounded">
                      Cuota {d.paidInstallments}/{d.totalInstallments}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span>Presiona <strong className="text-slate-700">ESC</strong> para cerrar</span>
          <span className="font-mono text-[10px]">OmniDesk Tauri Hub</span>
        </div>
      </div>
    </div>
  );
};
