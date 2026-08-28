import React from 'react';
import { AppWorkspaceState } from '../types';
import { calculateFinancialSummary, formatCurrency } from '../utils/storage';
import {
  LayoutDashboard,
  CreditCard,
  CalendarCheck,
  TrendingUp,
  Music,
  FileText,
  Settings,
  Sparkles,
  ChevronRight,
  Shield,
  Layers,
  Activity,
  Disc,
} from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  state: AppWorkspaceState;
  isAudioPlaying?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  state,
  isAudioPlaying,
}) => {
  const summary = calculateFinancialSummary(state);
  const activeDebtsCount = state.debts.filter((d) => !d.isCompleted && d.remainingAmount > 0).length;

  const navItems = [
    {
      id: 'dashboard',
      label: 'Vista General',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'wallet',
      label: 'Apple Wallet',
      icon: CreditCard,
      badge: `${state.cards.length} tarjetas`,
    },
    {
      id: 'debts',
      label: 'Deudas & Cuotas',
      icon: CalendarCheck,
      badge: activeDebtsCount > 0 ? `${activeDebtsCount} activas` : null,
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    },
    {
      id: 'cashflow',
      label: 'Presupuesto & Ahorro',
      icon: TrendingUp,
      badge: null,
    },
    {
      id: 'fl_studio',
      label: 'Repertorio FL Studio',
      icon: Music,
      badge: `${state.flProjects.length} tracks`,
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    },
    {
      id: 'notes',
      label: 'Notion Workspace',
      icon: FileText,
      badge: `${state.notes.length}`,
    },
    {
      id: 'settings',
      label: 'Configuración & Backup',
      icon: Settings,
      badge: null,
    },
  ];

  return (
    <aside
      id="app-sidebar"
      className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 select-none"
    >
      {/* Top Section: App Brand & Window Controls Header */}
      <div>
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-600/20 text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="font-extrabold text-sm text-slate-900 tracking-tight flex items-center gap-1.5">
                OmniDesk <span className="text-[10px] font-mono px-1.5 py-0.2 bg-slate-100 text-indigo-700 font-semibold rounded border border-slate-200">v1.0</span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono">Tauri • Notion • Wallet • FL Studio</div>
            </div>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="p-3 space-y-1">
          <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Espacio de Trabajo
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;

            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 shadow-xs border border-indigo-100 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-mono border ${
                      item.badgeColor || 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Floating Status Widget */}
      <div className="p-3 space-y-2 border-t border-slate-200 bg-slate-50/50">
        {/* Live Audio Sequencer Status Indicator */}
        {isAudioPlaying && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-2.5 flex items-center justify-between text-xs animate-pulse">
            <div className="flex items-center gap-2">
              <Disc className="w-4 h-4 text-indigo-600 animate-spin" />
              <span className="text-[11px] font-bold text-indigo-900">Audio Preview Activo</span>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
        )}

        {/* Financial Mini Badge */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1 text-xs shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-medium">
            <span>Flujo Libre Mensual</span>
            <span className="text-emerald-600 font-mono font-bold">
              {formatCurrency(summary.netMonthlyCashflow, state.currencySymbol, state.currency)}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-500 text-[10px]">
            <span>Cuotas comprometidas:</span>
            <span className="font-mono text-slate-700 font-semibold">
              {formatCurrency(summary.totalMonthlyDebtCuotas, state.currencySymbol, state.currency)}
            </span>
          </div>
        </div>

        {/* User Mini Bar */}
        <div className="flex items-center justify-between px-2 py-1 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] font-bold text-white uppercase shadow-xs">
              {state.userName.charAt(0)}
            </div>
            <span className="font-medium text-slate-800 truncate max-w-[100px]">{state.userName}</span>
          </div>
          <span className="text-[10px] font-mono text-slate-500 font-semibold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">{state.currency}</span>
        </div>
      </div>
    </aside>
  );
};
