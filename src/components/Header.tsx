import React from 'react';
import { AppWorkspaceState } from '../types';
import {
  Search,
  Plus,
  Command,
  CreditCard,
  Music,
  CalendarCheck,
  Download,
  Menu,
} from 'lucide-react';

interface HeaderProps {
  currentPage: string;
  state: AppWorkspaceState;
  onOpenCommandPalette: () => void;
  onNavigate: (page: string) => void;
  onToggleMobileMenu?: () => void;
}

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  dashboard: { title: 'Dashboard', subtitle: 'Vista General & Métricas' },
  wallet: { title: 'Billetera Digital', subtitle: 'Apple Wallet & Tarjetas' },
  debts: { title: 'Deudas & Cuotas', subtitle: 'Amortización & Pagos Fijos' },
  cashflow: { title: 'Presupuesto', subtitle: 'Ingresos vs Gastos & Ahorro' },
  fl_studio: { title: 'FL Studio Hub', subtitle: 'Repertorio de Proyectos .FLP' },
  notes: { title: 'Notion Workspace', subtitle: 'Notas & Documentación' },
  settings: { title: 'Configuración', subtitle: 'Preferencias & Exportación' },
};

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  state,
  onOpenCommandPalette,
  onNavigate,
  onToggleMobileMenu,
}) => {
  const currentInfo = pageTitles[currentPage] || pageTitles.dashboard;

  return (
    <header className="h-16 border-b border-slate-200 bg-white/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between shrink-0 select-none z-20">
      <div className="flex items-center gap-3">
        {onToggleMobileMenu && (
          <button
            onClick={onToggleMobileMenu}
            className="md:hidden p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {/* Notion-style Breadcrumb */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium hover:text-slate-800 cursor-pointer" onClick={() => onNavigate('dashboard')}>
            OmniDesk
          </span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-bold">{currentInfo.title}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Spotlight Command Search Trigger (Cmd/Ctrl + K) */}
        <button
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 text-xs transition shadow-xs"
        >
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden sm:inline">Buscar o ejecutar acción...</span>
          <span className="hidden sm:inline-flex items-center text-[10px] font-mono bg-white text-slate-600 px-1.5 py-0.5 rounded border border-slate-200 shadow-2xs font-semibold">
            ⌘K
          </span>
        </button>

        {/* Quick Add Menu */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onNavigate('debts')}
            title="Registrar Cuota / Deuda"
            className="p-2 bg-white hover:bg-slate-50 text-amber-600 border border-slate-200 rounded-xl transition shadow-xs"
          >
            <CalendarCheck className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigate('wallet')}
            title="Nueva Tarjeta"
            className="p-2 bg-white hover:bg-slate-50 text-indigo-600 border border-slate-200 rounded-xl transition shadow-xs"
          >
            <CreditCard className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigate('fl_studio')}
            title="Nuevo Track FL Studio"
            className="p-2 bg-white hover:bg-slate-50 text-purple-600 border border-slate-200 rounded-xl transition shadow-xs"
          >
            <Music className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
