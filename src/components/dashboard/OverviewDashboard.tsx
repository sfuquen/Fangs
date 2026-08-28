import React from 'react';
import { AppWorkspaceState } from '../../types';
import { formatCurrency, calculateFinancialSummary } from '../../utils/storage';
import { CardItem } from '../wallet/CardItem';
import { audioEngine } from '../../utils/audioEngine';
import confetti from 'canvas-confetti';
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  Music,
  Play,
  Pause,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Zap,
  Clock,
  Pin,
} from 'lucide-react';

interface OverviewDashboardProps {
  state: AppWorkspaceState;
  onNavigate: (page: string) => void;
  onUpdateState: (updater: (prev: AppWorkspaceState) => AppWorkspaceState) => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  state,
  onNavigate,
  onUpdateState,
}) => {
  const summary = calculateFinancialSummary(state);
  const activeDebts = state.debts.filter((d) => !d.isCompleted && d.remainingAmount > 0);
  const recentProjects = state.flProjects.slice(0, 3);
  const pinnedNote = state.notes.find((n) => n.pinned) || state.notes[0];

  const handleQuickPayCuota = (debtId: string) => {
    const debt = state.debts.find((d) => d.id === debtId);
    if (!debt) return;

    const nextInstallmentNum = debt.paidInstallments + 1;
    const paymentAmount = debt.installmentAmount;
    const newRemaining = Math.max(0, debt.remainingAmount - paymentAmount);
    const isFinished = nextInstallmentNum >= debt.totalInstallments || newRemaining <= 0;

    confetti({
      particleCount: isFinished ? 100 : 40,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#6366f1', '#10b981', '#f59e0b'],
    });

    onUpdateState((prev) => ({
      ...prev,
      debts: prev.debts.map((d) =>
        d.id === debtId
          ? {
              ...d,
              paidInstallments: nextInstallmentNum,
              remainingAmount: newRemaining,
              isCompleted: isFinished,
              paymentHistory: [
                {
                  installmentNumber: nextInstallmentNum,
                  paidDate: new Date().toISOString().split('T')[0],
                  amount: paymentAmount,
                },
                ...d.paymentHistory,
              ],
            }
          : d
      ),
      transactions: [
        {
          id: `tx-${Date.now()}`,
          title: `Pago Cuota ${nextInstallmentNum}/${debt.totalInstallments} - ${debt.title}`,
          amount: paymentAmount,
          type: 'debt_payment',
          category: 'Cuotas / Deuda',
          debtId: debt.id,
          date: new Date().toISOString().split('T')[0],
        },
        ...prev.transactions,
      ],
    }));
  };

  return (
    <div id="overview-dashboard" className="space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs tracking-wider uppercase">
            <Sparkles className="w-4 h-4" />
            <span>Workspace Personal • Notion + Wallet + FL Studio</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Hola, {state.userName}. Tu centro de mando está activo.
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Tienes <span className="text-indigo-600 font-semibold">{summary.activeDebtsCount} cuotas activas</span> este mes y <span className="text-emerald-600 font-semibold">{state.flProjects.length} proyectos FL Studio</span> en tu repertorio.
          </p>
        </div>

        {/* Floating Health Score Badge */}
        <div className="hidden sm:flex absolute right-8 top-1/2 -translate-y-1/2 bg-slate-50 border border-slate-200 rounded-2xl p-4 flex-col items-center justify-center text-center shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Salud Financiera</span>
          <div className="text-3xl font-black font-mono text-emerald-600 mt-0.5">{summary.healthScore}/100</div>
          <span className="text-[10px] text-slate-500 font-medium">Control de cuotas estable</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => onNavigate('cashflow')}
          className="bg-white border border-slate-200 hover:border-emerald-500/60 rounded-2xl p-5 cursor-pointer transition shadow-xs hover:shadow-md group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Flujo Libre Mensual</span>
            <TrendingUp className="w-4 h-4 text-emerald-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-600 mt-2">
            {formatCurrency(summary.netMonthlyCashflow, state.currencySymbol, state.currency)}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Ingresos fijos menos gastos y cuotas
          </span>
        </div>

        <div
          onClick={() => onNavigate('debts')}
          className="bg-white border border-slate-200 hover:border-amber-500/60 rounded-2xl p-5 cursor-pointer transition shadow-xs hover:shadow-md group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Cuotas del Mes</span>
            <Calendar className="w-4 h-4 text-amber-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-600 mt-2">
            {formatCurrency(summary.totalMonthlyDebtCuotas, state.currencySymbol, state.currency)}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {activeDebts.length} compromisos a plazos
          </span>
        </div>

        <div
          onClick={() => onNavigate('wallet')}
          className="bg-white border border-slate-200 hover:border-indigo-500/60 rounded-2xl p-5 cursor-pointer transition shadow-xs hover:shadow-md group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tarjetas & Crédito</span>
            <CreditCard className="w-4 h-4 text-indigo-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-2">
            {formatCurrency(summary.totalCreditUsed, state.currencySymbol, state.currency)}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            De {formatCurrency(summary.totalCreditLimit, state.currencySymbol, state.currency)} límite total
          </span>
        </div>

        <div
          onClick={() => onNavigate('fl_studio')}
          className="bg-white border border-slate-200 hover:border-purple-500/60 rounded-2xl p-5 cursor-pointer transition shadow-xs hover:shadow-md group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Repertorio FL Studio</span>
            <Music className="w-4 h-4 text-purple-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
          </div>
          <div className="text-2xl font-bold font-mono text-purple-600 mt-2">
            {state.flProjects.length} Tracks
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Archivos .FLP y stems sincronizados
          </span>
        </div>
      </div>

      {/* Main Grid: Wallet Stack vs Upcoming Cuotas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: iOS Wallet Mini Stack */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-indigo-600" />
              Apple Wallet Stack ({state.cards.length})
            </h2>
            <button
              onClick={() => onNavigate('wallet')}
              className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-semibold"
            >
              Ver todas <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="relative pb-36 pt-2 flex flex-col items-center">
            {state.cards.slice(0, 3).map((card, idx) => (
              <div key={card.id} className="w-full max-w-[360px]">
                <CardItem
                  card={card}
                  currencySymbol={state.currencySymbol}
                  currency={state.currency}
                  onClick={() => onNavigate('wallet')}
                  stacked={true}
                  stackIndex={idx}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Urgent Cuotas & Payments */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              Próximos Pagos de Cuotas
            </h2>
            <button
              onClick={() => onNavigate('debts')}
              className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-semibold"
            >
              Gestor de Cuotas <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {activeDebts.length === 0 ? (
              <div className="text-center py-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <p className="text-xs text-slate-700 font-semibold">¡Estás al día! No tienes cuotas pendientes.</p>
              </div>
            ) : (
              activeDebts.slice(0, 3).map((debt) => (
                <div
                  key={debt.id}
                  className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition shadow-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">{debt.title}</h4>
                      <span className="text-[10px] font-mono bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full font-semibold">
                        Cuota {debt.paidInstallments + 1}/{debt.totalInstallments}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Vence el {debt.nextPaymentDate}</span>
                      <span>•</span>
                      <span className="text-slate-800 font-semibold">
                        Resta {formatCurrency(debt.remainingAmount, state.currencySymbol, state.currency)}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleQuickPayCuota(debt.id)}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition active:scale-95 whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Pagar Cuota (
                    {formatCurrency(debt.installmentAmount, state.currencySymbol, state.currency)})
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Quick Cashflow Summary Strip */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between text-xs shadow-xs">
            <div>
              <span className="text-slate-500 block">Capacidad de Endeudamiento Restante:</span>
              <span className="font-bold text-slate-800 text-sm font-mono">
                {Math.max(0, 40 - summary.debtToIncomeRatio)}% de margen seguro
              </span>
            </div>
            <button
              onClick={() => onNavigate('cashflow')}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition font-medium border border-slate-200"
            >
              Simular Flujo Libre
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent FL Studio Tracks & Notion Pinned Note */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* FL Studio Tracks */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Music className="w-4 h-4 text-purple-600" />
              Proyectos FL Studio Recientes
            </h2>
            <button
              onClick={() => onNavigate('fl_studio')}
              className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-semibold"
            >
              Abrir Repertorio <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {recentProjects.map((project) => (
              <div
                key={project.id}
                onClick={() => onNavigate('fl_studio')}
                className="bg-white border border-slate-200 hover:border-indigo-500/60 rounded-2xl p-4 space-y-3 cursor-pointer transition shadow-xs hover:shadow-md group"
              >
                <div className="flex items-start justify-between">
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-full font-bold">
                    {project.genre}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">{project.bpm} BPM</span>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition">
                    {project.title}
                  </h4>
                  <span className="text-[10px] text-slate-500 block mt-0.5 capitalize">{project.stage}</span>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                  <span>{project.stemsChecklist.filter((s) => s.isReady).length} stems listos</span>
                  <Play className="w-3 h-3 text-indigo-600" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notion Quick Note Widget */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Pin className="w-4 h-4 text-indigo-600" />
              Notion Scratchpad Fijado
            </h2>
            <button
              onClick={() => onNavigate('notes')}
              className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-semibold"
            >
              Todas las notas <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {pinnedNote && (
            <div
              onClick={() => onNavigate('notes')}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 space-y-3 cursor-pointer transition shadow-xs hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">{pinnedNote.title}</h3>
                <span className="text-[10px] font-mono text-slate-400">{pinnedNote.updatedAt}</span>
              </div>
              <p className="text-xs text-slate-600 line-clamp-4 leading-relaxed whitespace-pre-wrap">
                {pinnedNote.content}
              </p>
              <div className="text-[11px] text-indigo-600 font-semibold pt-1">
                Haz clic para editar en Notion →
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
