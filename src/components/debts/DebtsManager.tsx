import React, { useState } from 'react';
import { DebtInstallment, AppWorkspaceState, Transaction } from '../../types';
import { formatCurrency } from '../../utils/storage';
import confetti from 'canvas-confetti';
import {
  DollarSign,
  Plus,
  CheckCircle2,
  AlertCircle,
  Calendar,
  CreditCard,
  TrendingDown,
  Sparkles,
  Edit2,
  Trash2,
  X,
  Clock,
  ArrowRight,
  ShieldAlert,
  Percent,
  Check,
} from 'lucide-react';

interface DebtsManagerProps {
  state: AppWorkspaceState;
  onUpdateState: (updater: (prev: AppWorkspaceState) => AppWorkspaceState) => void;
}

export const DebtsManager: React.FC<DebtsManagerProps> = ({ state, onUpdateState }) => {
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showCompleted, setShowCompleted] = useState<boolean>(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [editingDebt, setEditingDebt] = useState<DebtInstallment | null>(null);

  // Simulator Extra Payment State
  const [simulatedExtraMonthly, setSimulatedExtraMonthly] = useState<number>(100);

  // Form State
  const [formData, setFormData] = useState<Partial<DebtInstallment>>({
    title: '',
    creditorOrCardId: state.cards[0]?.id || '',
    totalAmount: 600,
    remainingAmount: 600,
    totalInstallments: 6,
    paidInstallments: 0,
    installmentAmount: 100,
    interestRatePercent: 0,
    category: 'tech',
    startDate: new Date().toISOString().split('T')[0],
    nextPaymentDate: new Date(Date.now() + 25 * 86400000).toISOString().split('T')[0],
    notes: '',
    isCompleted: false,
  });

  const activeDebts = state.debts.filter((d) => (showCompleted ? true : !d.isCompleted));
  const filteredDebts = filterCategory === 'all' ? activeDebts : activeDebts.filter((d) => d.category === filterCategory);

  const totalOutstanding = state.debts
    .filter((d) => !d.isCompleted)
    .reduce((sum, d) => sum + d.remainingAmount, 0);

  const totalMonthlyCuotas = state.debts
    .filter((d) => !d.isCompleted)
    .reduce((sum, d) => sum + d.installmentAmount, 0);

  const totalCompletedDebtsCount = state.debts.filter((d) => d.isCompleted).length;

  const handleOpenAdd = () => {
    setEditingDebt(null);
    setFormData({
      title: '',
      creditorOrCardId: state.cards[0]?.id || '',
      totalAmount: 600,
      remainingAmount: 600,
      totalInstallments: 6,
      paidInstallments: 0,
      installmentAmount: 100,
      interestRatePercent: 0,
      category: 'tech',
      startDate: new Date().toISOString().split('T')[0],
      nextPaymentDate: new Date(Date.now() + 20 * 86400000).toISOString().split('T')[0],
      notes: '',
      isCompleted: false,
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (debt: DebtInstallment) => {
    setEditingDebt(debt);
    setFormData(debt);
    setIsAddModalOpen(true);
  };

  const handleSaveDebt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.totalAmount) return;

    const totalAmt = Number(formData.totalAmount) || 0;
    const totalInst = Math.max(1, Number(formData.totalInstallments) || 1);
    const paidInst = Math.min(totalInst, Number(formData.paidInstallments) || 0);
    const instAmt = Number(formData.installmentAmount) || Math.round((totalAmt / totalInst) * 100) / 100;
    const remainingAmt = Math.max(0, totalAmt - paidInst * instAmt);
    const isDone = paidInst >= totalInst || remainingAmt <= 0;

    if (editingDebt) {
      onUpdateState((prev) => ({
        ...prev,
        debts: prev.debts.map((d) =>
          d.id === editingDebt.id
            ? ({
                ...d,
                ...formData,
                totalAmount: totalAmt,
                totalInstallments: totalInst,
                paidInstallments: paidInst,
                installmentAmount: instAmt,
                remainingAmount: remainingAmt,
                isCompleted: isDone,
              } as DebtInstallment)
            : d
        ),
      }));
    } else {
      const newDebt: DebtInstallment = {
        id: `debt-${Date.now()}`,
        title: formData.title || 'Nueva Deuda / Compra a Cuotas',
        creditorOrCardId: formData.creditorOrCardId || '',
        totalAmount: totalAmt,
        remainingAmount: remainingAmt,
        totalInstallments: totalInst,
        paidInstallments: paidInst,
        installmentAmount: instAmt,
        interestRatePercent: Number(formData.interestRatePercent) || 0,
        category: formData.category || 'tech',
        startDate: formData.startDate || new Date().toISOString().split('T')[0],
        nextPaymentDate: formData.nextPaymentDate || new Date().toISOString().split('T')[0],
        notes: formData.notes || '',
        isCompleted: isDone,
        paymentHistory: [],
      };

      onUpdateState((prev) => ({
        ...prev,
        debts: [newDebt, ...prev.debts],
      }));
    }
    setIsAddModalOpen(false);
  };

  const handlePayInstallment = (debt: DebtInstallment) => {
    const nextInstallmentNum = debt.paidInstallments + 1;
    const newPaidCount = nextInstallmentNum;
    const paymentAmount = debt.installmentAmount;
    const newRemaining = Math.max(0, debt.remainingAmount - paymentAmount);
    const isFinished = newPaidCount >= debt.totalInstallments || newRemaining <= 0;

    // Trigger celebratory confetti
    confetti({
      particleCount: isFinished ? 120 : 50,
      spread: isFinished ? 80 : 50,
      origin: { y: 0.7 },
      colors: ['#6366f1', '#10b981', '#f59e0b', '#38bdf8'],
    });

    const newHistoryEntry = {
      installmentNumber: nextInstallmentNum,
      paidDate: new Date().toISOString().split('T')[0],
      amount: paymentAmount,
    };

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      title: `Pago Cuota ${nextInstallmentNum}/${debt.totalInstallments} - ${debt.title}`,
      amount: paymentAmount,
      type: 'debt_payment',
      category: 'Cuotas / Deuda',
      debtId: debt.id,
      cardId: debt.creditorOrCardId,
      date: new Date().toISOString().split('T')[0],
    };

    onUpdateState((prev) => ({
      ...prev,
      debts: prev.debts.map((d) =>
        d.id === debt.id
          ? {
              ...d,
              paidInstallments: newPaidCount,
              remainingAmount: newRemaining,
              isCompleted: isFinished,
              paymentHistory: [newHistoryEntry, ...d.paymentHistory],
            }
          : d
      ),
      transactions: [newTx, ...prev.transactions],
    }));
  };

  const handleDeleteDebt = (debtId: string) => {
    if (confirm('¿Estás seguro de eliminar este registro de deuda?')) {
      onUpdateState((prev) => ({
        ...prev,
        debts: prev.debts.filter((d) => d.id !== debtId),
      }));
    }
  };

  // Payoff calculations for simulator
  const monthsToPayoffNormal = totalMonthlyCuotas > 0 ? Math.ceil(totalOutstanding / totalMonthlyCuotas) : 0;
  const acceleratedMonthly = totalMonthlyCuotas + simulatedExtraMonthly;
  const monthsToPayoffAccelerated = acceleratedMonthly > 0 ? Math.ceil(totalOutstanding / acceleratedMonthly) : 0;
  const monthsSaved = Math.max(0, monthsToPayoffNormal - monthsToPayoffAccelerated);

  const getCardName = (cardOrCreditorId?: string) => {
    if (!cardOrCreditorId) return 'Efectivo / Prestamista';
    const card = state.cards.find((c) => c.id === cardOrCreditorId);
    return card ? `${card.bank} (${card.name})` : cardOrCreditorId;
  };

  return (
    <div id="debts-manager-view" className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs tracking-wider uppercase">
            <DollarSign className="w-4 h-4" />
            <span>Infraestructura de Cuotas & Pasivos</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Gestor de Deudas & Cuotas Fijas
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Monitorea el progreso de pago de tus tarjetas, compras a plazos y proyecta tu libertad financiera.
          </p>
        </div>

        <button
          id="add-debt-btn"
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition active:scale-95"
        >
          <Plus className="w-4 h-4" /> Nueva Deuda / Compra en Cuotas
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Deuda Total Pendiente</span>
            <AlertCircle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
            {formatCurrency(totalOutstanding, state.currencySymbol, state.currency)}
          </div>
          <span className="text-xs text-slate-500 mt-1.5 block">
            Repartido en {activeDebts.filter((d) => !d.isCompleted).length} compras activas
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Cuota Mensual Comprometida</span>
            <Calendar className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-indigo-600 mt-1">
            {formatCurrency(totalMonthlyCuotas, state.currencySymbol, state.currency)}
            <span className="text-xs text-slate-500 font-normal"> / mes</span>
          </div>
          <span className="text-xs text-slate-500 mt-1.5 block">
            Impacto directo en tu flujo de caja fijo
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Meses para Liquidación Total</span>
            <Sparkles className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-600 mt-1">
            {monthsToPayoffNormal} Meses
          </div>
          <span className="text-xs text-slate-500 mt-1.5 block">
            {totalCompletedDebtsCount} compras ya liquidadas al 100%
          </span>
        </div>
      </div>

      {/* Simulator: Accelerated Payoff Calculator */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <h2 className="text-base font-bold text-slate-900">Simulador de Aceleración de Deuda (Bola de Nieve / Extra)</h2>
        </div>
        <p className="text-xs text-slate-600">
          Descubre cuántos meses de interés y tiempo te ahorras si aportas un extra mensual a tus cuotas:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center pt-2">
          <div className="sm:col-span-6 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-700 font-medium">Abono mensual adicional:</span>
              <span className="font-mono font-bold text-indigo-600">
                +{formatCurrency(simulatedExtraMonthly, state.currencySymbol, state.currency)} / mes
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1000}
              step={25}
              value={simulatedExtraMonthly}
              onChange={(e) => setSimulatedExtraMonthly(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>$0</span>
              <span>+$500</span>
              <span>+$1,000</span>
            </div>
          </div>

          <div className="sm:col-span-6 grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-[10px] uppercase text-slate-500 font-bold block">Tiempo Acelerado</span>
              <div className="text-lg font-bold font-mono text-emerald-600">
                {monthsToPayoffAccelerated} meses
              </div>
              <span className="text-[11px] text-slate-500 font-mono">Vs {monthsToPayoffNormal} regulares</span>
            </div>
            <div>
              <span className="text-[10px] uppercase text-slate-500 font-bold block">Tiempo Ahorrado</span>
              <div className="text-lg font-bold font-mono text-indigo-600">
                {monthsSaved > 0 ? `⚡ -${monthsSaved} meses` : 'Mismo ritmo'}
              </div>
              <span className="text-[11px] text-emerald-600 font-medium">Libertad más rápida</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Display Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-500 font-medium mr-1">Filtrar:</span>
          {['all', 'music_gear', 'tech', 'personal', 'services'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-lg font-medium transition whitespace-nowrap capitalize ${
                filterCategory === cat
                  ? 'bg-white text-indigo-600 font-bold border border-slate-300 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 bg-slate-100'
              }`}
            >
              {cat === 'all' ? 'Todas' : cat === 'music_gear' ? 'Audio & FL Gear' : cat}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showCompleted}
            onChange={(e) => setShowCompleted(e.target.checked)}
            className="rounded bg-white border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span>Mostrar cuotas 100% liquidadas ({totalCompletedDebtsCount})</span>
        </label>
      </div>

      {/* Debts List */}
      <div className="space-y-4">
        {filteredDebts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2 opacity-80" />
            <h3 className="text-slate-900 font-bold text-base">¡No hay deudas pendientes en esta categoría!</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              Excelente control financiero. Puedes registrar nuevas compras a cuotas cuando adquieras instrumentos, software o tecnología.
            </p>
          </div>
        ) : (
          filteredDebts.map((debt) => {
            const progressPercent = Math.min(
              100,
              Math.round((debt.paidInstallments / debt.totalInstallments) * 100)
            );
            const isFinished = debt.isCompleted || debt.remainingAmount <= 0;

            return (
              <div
                key={debt.id}
                id={`debt-card-${debt.id}`}
                className={`bg-white border rounded-2xl p-5 sm:p-6 transition shadow-xs ${
                  isFinished
                    ? 'border-emerald-200 bg-emerald-50/30 opacity-80'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{debt.title}</h3>
                      {isFinished ? (
                        <span className="flex items-center gap-1 text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full">
                          <Check className="w-3 h-3" /> Liquidada
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full capitalize">
                          {debt.category.replace('_', ' ')}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                      <span className="flex items-center gap-1">
                        <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                        {getCardName(debt.creditorOrCardId)}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Próx. pago: {debt.nextPaymentDate}
                      </span>
                      {debt.interestRatePercent !== undefined && debt.interestRatePercent > 0 && (
                        <>
                          <span>•</span>
                          <span className="text-amber-700 font-semibold flex items-center gap-0.5">
                            <Percent className="w-3 h-3" /> {debt.interestRatePercent}% interés
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      id={`edit-debt-btn-${debt.id}`}
                      onClick={() => handleOpenEdit(debt)}
                      className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl transition"
                      title="Editar Deuda"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      id={`delete-debt-btn-${debt.id}`}
                      onClick={() => handleDeleteDebt(debt.id)}
                      className="p-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl transition"
                      title="Eliminar Deuda"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress bar and Cuotas Pills */}
                <div className="py-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800">
                        Cuota {debt.paidInstallments} de {debt.totalInstallments}
                      </span>
                      <span className="text-slate-500">({progressPercent}% pagado)</span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-slate-900">
                        {formatCurrency(debt.remainingAmount, state.currencySymbol, state.currency)}
                      </span>
                      <span className="text-slate-500 text-[11px]"> restantes</span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isFinished ? 'bg-emerald-500' : 'bg-gradient-to-r from-indigo-500 to-emerald-500'
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>

                  {/* Cuotas visual dots / pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {Array.from({ length: debt.totalInstallments }).map((_, i) => {
                      const isPaid = i < debt.paidInstallments;
                      return (
                        <div
                          key={i}
                          title={`Cuota #${i + 1} (${formatCurrency(debt.installmentAmount, state.currencySymbol, state.currency)})`}
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold transition ${
                            isPaid
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-50 text-slate-500 border border-slate-200'
                          }`}
                        >
                          {i + 1}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <div className="text-xs text-slate-600">
                    Valor por cuota:{' '}
                    <span className="font-mono font-bold text-indigo-600 text-sm">
                      {formatCurrency(debt.installmentAmount, state.currencySymbol, state.currency)}
                    </span>
                    <span className="text-[11px] text-slate-500 ml-2">
                      (Total original: {formatCurrency(debt.totalAmount, state.currencySymbol, state.currency)})
                    </span>
                  </div>

                  {!isFinished && (
                    <button
                      id={`pay-cuota-btn-${debt.id}`}
                      onClick={() => handlePayInstallment(debt)}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition active:scale-95"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Pagar Cuota #{debt.paidInstallments + 1} (
                      {formatCurrency(debt.installmentAmount, state.currencySymbol, state.currency)})
                    </button>
                  )}
                </div>

                {debt.notes && (
                  <div className="mt-3 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200 italic">
                    "{debt.notes}"
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Debt Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl p-6 space-y-5 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {editingDebt ? 'Editar Registro de Cuotas' : 'Registrar Nueva Deuda / Compra en Cuotas'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDebt} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Concepto / Nombre del Bien</label>
                <input
                  type="text"
                  required
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ej. MacBook Pro, Interfaz Apollo Twin, Curso de Audio..."
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Tarjeta o Entidad Asociada</label>
                  <select
                    value={formData.creditorOrCardId || ''}
                    onChange={(e) => setFormData({ ...formData, creditorOrCardId: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">Efectivo / Prestamista</option>
                    {state.cards.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.bank} - {c.name} (•••• {c.last4})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Categoría</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as DebtInstallment['category'] })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="music_gear">Equipos de Música / Audio</option>
                    <option value="tech">Tecnología / Computadores</option>
                    <option value="personal">Personal / Ropa / Salidas</option>
                    <option value="education">Educación / Cursos</option>
                    <option value="services">Servicios</option>
                    <option value="vehicle">Vehículo / Transporte</option>
                    <option value="home">Hogar / Estudio</option>
                    <option value="other">Otro</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Monto Total de la Compra</label>
                  <input
                    type="number"
                    min={1}
                    step="any"
                    required
                    value={formData.totalAmount ?? 600}
                    onChange={(e) => {
                      const total = Number(e.target.value);
                      const cuotas = formData.totalInstallments || 6;
                      setFormData({
                        ...formData,
                        totalAmount: total,
                        installmentAmount: cuotas > 0 ? Math.round((total / cuotas) * 100) / 100 : 0,
                      });
                    }}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Tasa de Interés (% Mensual)</label>
                  <input
                    type="number"
                    min={0}
                    step="0.1"
                    value={formData.interestRatePercent ?? 0}
                    onChange={(e) => setFormData({ ...formData, interestRatePercent: Number(e.target.value) })}
                    placeholder="0% si es sin interés"
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Cuotas Totales</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    required
                    value={formData.totalInstallments ?? 6}
                    onChange={(e) => {
                      const cuotas = Number(e.target.value);
                      const total = formData.totalAmount || 600;
                      setFormData({
                        ...formData,
                        totalInstallments: cuotas,
                        installmentAmount: cuotas > 0 ? Math.round((total / cuotas) * 100) / 100 : 0,
                      });
                    }}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Cuotas Ya Pagadas</label>
                  <input
                    type="number"
                    min={0}
                    max={formData.totalInstallments || 60}
                    value={formData.paidInstallments ?? 0}
                    onChange={(e) => setFormData({ ...formData, paidInstallments: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Valor por Cuota</label>
                  <input
                    type="number"
                    step="any"
                    value={formData.installmentAmount ?? 100}
                    onChange={(e) => setFormData({ ...formData, installmentAmount: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Fecha de Compra</label>
                  <input
                    type="date"
                    value={formData.startDate || ''}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Próximo Pago Límite</label>
                  <input
                    type="date"
                    value={formData.nextPaymentDate || ''}
                    onChange={(e) => setFormData({ ...formData, nextPaymentDate: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Notas / Observaciones</label>
                <textarea
                  rows={2}
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Ej. Promoción a 12 cuotas con tarjeta Nu sin intereses..."
                  className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-xs transition"
                >
                  {editingDebt ? 'Guardar Cambios' : 'Registrar Deuda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
