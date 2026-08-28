import React, { useState } from 'react';
import { AppWorkspaceState, FixedIncome, FixedExpense } from '../../types';
import { formatCurrency, calculateFinancialSummary } from '../../utils/storage';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  ShieldCheck,
  Zap,
  PieChart,
  PiggyBank,
  CheckCircle2,
  X,
  Target,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

interface CashflowCalculatorProps {
  state: AppWorkspaceState;
  onUpdateState: (updater: (prev: AppWorkspaceState) => AppWorkspaceState) => void;
}

export const CashflowCalculator: React.FC<CashflowCalculatorProps> = ({ state, onUpdateState }) => {
  const summary = calculateFinancialSummary(state);

  // Income Modal State
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<FixedIncome | null>(null);
  const [incomeForm, setIncomeForm] = useState<Partial<FixedIncome>>({
    title: '',
    amount: 1000,
    frequency: 'monthly',
    payDay: 30,
    category: 'salary',
    isActive: true,
  });

  // Expense Modal State
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<FixedExpense | null>(null);
  const [expenseForm, setExpenseForm] = useState<Partial<FixedExpense>>({
    title: '',
    amount: 100,
    category: 'software_subscriptions',
    dueDay: 15,
    isAutoPay: true,
    isActive: true,
  });

  // Emergency Fund target months (default 3 or 6)
  const [emergencyMonths, setEmergencyMonths] = useState<number>(3);
  const emergencyFundTarget = (summary.totalMonthlyFixedExpenses + summary.totalMonthlyDebtCuotas) * emergencyMonths;

  // Handlers for Incomes
  const handleOpenAddIncome = () => {
    setEditingIncome(null);
    setIncomeForm({
      title: '',
      amount: 1000,
      frequency: 'monthly',
      payDay: 30,
      category: 'salary',
      isActive: true,
    });
    setIsIncomeModalOpen(true);
  };

  const handleSaveIncome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incomeForm.title || !incomeForm.amount) return;

    if (editingIncome) {
      onUpdateState((prev) => ({
        ...prev,
        incomes: prev.incomes.map((inc) => (inc.id === editingIncome.id ? ({ ...inc, ...incomeForm } as FixedIncome) : inc)),
      }));
    } else {
      const newInc: FixedIncome = {
        id: `inc-${Date.now()}`,
        title: incomeForm.title || 'Ingreso',
        amount: Number(incomeForm.amount) || 0,
        frequency: incomeForm.frequency || 'monthly',
        payDay: Number(incomeForm.payDay) || 30,
        category: incomeForm.category || 'salary',
        isActive: true,
      };
      onUpdateState((prev) => ({
        ...prev,
        incomes: [...prev.incomes, newInc],
      }));
    }
    setIsIncomeModalOpen(false);
  };

  const handleDeleteIncome = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      incomes: prev.incomes.filter((i) => i.id !== id),
    }));
  };

  // Handlers for Expenses
  const handleOpenAddExpense = () => {
    setEditingExpense(null);
    setExpenseForm({
      title: '',
      amount: 100,
      category: 'software_subscriptions',
      dueDay: 15,
      isAutoPay: true,
      isActive: true,
    });
    setIsExpenseModalOpen(true);
  };

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseForm.title || !expenseForm.amount) return;

    if (editingExpense) {
      onUpdateState((prev) => ({
        ...prev,
        fixedExpenses: prev.fixedExpenses.map((exp) => (exp.id === editingExpense.id ? ({ ...exp, ...expenseForm } as FixedExpense) : exp)),
      }));
    } else {
      const newExp: FixedExpense = {
        id: `exp-${Date.now()}`,
        title: expenseForm.title || 'Gasto Fijo',
        amount: Number(expenseForm.amount) || 0,
        category: expenseForm.category || 'software_subscriptions',
        dueDay: Number(expenseForm.dueDay) || 15,
        isAutoPay: !!expenseForm.isAutoPay,
        isActive: true,
      };
      onUpdateState((prev) => ({
        ...prev,
        fixedExpenses: [...prev.fixedExpenses, newExp],
      }));
    }
    setIsExpenseModalOpen(false);
  };

  const handleDeleteExpense = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      fixedExpenses: prev.fixedExpenses.filter((e) => e.id !== id),
    }));
  };

  // 12 Month Cashflow projection data
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const currentMonthIdx = new Date().getMonth();
  const projectedMonths = Array.from({ length: 12 }).map((_, i) => {
    const monthName = months[(currentMonthIdx + i) % 12];
    const monthNumber = i + 1;
    // Debts gradually reduce over time
    const remainingActiveDebtQuota = Math.max(0, summary.totalMonthlyDebtCuotas * (1 - (i * 0.08)));
    const netSaving = summary.totalMonthlyIncome - summary.totalMonthlyFixedExpenses - remainingActiveDebtQuota;
    const accumulatedSavings = Math.max(0, netSaving) * monthNumber;

    return {
      monthName,
      income: summary.totalMonthlyIncome,
      expenses: summary.totalMonthlyFixedExpenses,
      debtQuota: remainingActiveDebtQuota,
      netSaving,
      accumulatedSavings,
    };
  });

  return (
    <div id="cashflow-calculator-view" className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs tracking-wider uppercase">
            <TrendingUp className="w-4 h-4" />
            <span>Presupuesto & Cashflow Inteligente</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Calculadora de Ingresos, Gastos y Ahorro
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Estructura tus ingresos fijos, suscripciones recurrentes y calcula tu capacidad de ahorro libre de deudas.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenAddIncome}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition"
          >
            <Plus className="w-3.5 h-3.5" /> Agregar Ingreso
          </button>
          <button
            onClick={handleOpenAddExpense}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-xl border border-slate-200 transition"
          >
            <Plus className="w-3.5 h-3.5" /> Agregar Gasto Fijo
          </button>
        </div>
      </div>

      {/* Main Breakdown Waterfall Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-emerald-200 rounded-2xl p-5 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              1. Ingresos Fijos (+ )
            </span>
            <ArrowUpRight className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-600 mt-2">
            {formatCurrency(summary.totalMonthlyIncome, state.currencySymbol, state.currency)}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {state.incomes.filter((i) => i.isActive).length} fuentes registradas
          </span>
        </div>

        <div className="bg-white border border-rose-200 rounded-2xl p-5 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700">
              2. Gastos Fijos (- )
            </span>
            <ArrowDownRight className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-600 mt-2">
            {formatCurrency(summary.totalMonthlyFixedExpenses, state.currencySymbol, state.currency)}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Vivienda, comida, suscripciones
          </span>
        </div>

        <div className="bg-white border border-amber-200 rounded-2xl p-5 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              3. Cuotas de Deuda (- )
            </span>
            <ArrowDownRight className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-600 mt-2">
            {formatCurrency(summary.totalMonthlyDebtCuotas, state.currencySymbol, state.currency)}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Tarjetas de crédito y equipos
          </span>
        </div>

        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
              = Flujo Libre Neto
            </span>
            <PiggyBank className="w-4 h-4 text-indigo-600" />
          </div>
          <div className={`text-2xl font-black font-mono mt-2 ${summary.netMonthlyCashflow >= 0 ? 'text-indigo-900' : 'text-rose-600'}`}>
            {formatCurrency(summary.netMonthlyCashflow, state.currencySymbol, state.currency)}
          </div>
          <span className="text-[11px] text-indigo-700/80 mt-1 block font-medium">
            Capacidad de ahorro / reinversión mensual
          </span>
        </div>
      </div>

      {/* Financial Health & Debt-to-Income (DTI) Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* DTI & Debt Capacity */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Ratio Deuda / Ingreso (DTI)</h2>
              <p className="text-xs text-slate-500">Porcentaje de tu ingreso que se va a pagar cuotas</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-mono font-bold text-slate-900">{summary.debtToIncomeRatio}%</span>
              <span className={`text-[10px] font-bold block ${
                summary.debtToIncomeRatio > 40 ? 'text-rose-600' : summary.debtToIncomeRatio > 25 ? 'text-amber-600' : 'text-emerald-600'
              }`}>
                {summary.debtToIncomeRatio > 40 ? 'Riesgo Alto' : summary.debtToIncomeRatio > 25 ? 'Moderado' : 'Saludable (<30%)'}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex border border-slate-200">
              <div
                className="bg-emerald-500 h-full transition-all"
                style={{ width: `${Math.min(100, Math.max(0, 100 - summary.commitmentRatio))}%` }}
                title="Libre para ahorro y ocio"
              />
              <div
                className="bg-rose-500 h-full transition-all"
                style={{ width: `${Math.min(100, (summary.totalMonthlyFixedExpenses / (summary.totalMonthlyIncome || 1)) * 100)}%` }}
                title="Gastos fijos"
              />
              <div
                className="bg-amber-400 h-full transition-all"
                style={{ width: `${Math.min(100, summary.debtToIncomeRatio)}%` }}
                title="Cuotas de deuda"
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Libre ({Math.round(100 - summary.commitmentRatio)}%)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> Gastos Fijos ({Math.round((summary.totalMonthlyFixedExpenses / (summary.totalMonthlyIncome || 1)) * 100)}%)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-400" /> Cuotas ({summary.debtToIncomeRatio}%)
              </span>
            </div>
          </div>
        </div>

        {/* Emergency Fund Calculator */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Fondo de Emergencia Objetivo</h2>
              <p className="text-xs text-slate-500">Meses de supervivencia ante cualquier imprevisto</p>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
              {[3, 6, 12].map((m) => (
                <button
                  key={m}
                  onClick={() => setEmergencyMonths(m)}
                  className={`px-2.5 py-1 rounded-lg font-bold transition ${
                    emergencyMonths === m ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m}M
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Objetivo {emergencyMonths} Meses</span>
              <span className="text-xl font-bold font-mono text-indigo-600">
                {formatCurrency(emergencyFundTarget, state.currencySymbol, state.currency)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Ahorrando Flujo Libre</span>
              <span className="text-sm font-mono font-bold text-emerald-600">
                {summary.netMonthlyCashflow > 0
                  ? `Meta alcanzable en ${Math.ceil(emergencyFundTarget / summary.netMonthlyCashflow)} meses`
                  : 'Sin excedente libre'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 12-Month Projection Bar Chart */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Proyección de Ahorro Acumulado (Próximos 12 Meses)</h2>
            <p className="text-xs text-slate-500">Crecimiento estimado asumiendo cumplimiento de cuotas</p>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg">
            +{formatCurrency(projectedMonths[11].accumulatedSavings, state.currencySymbol, state.currency)} en 1 año
          </span>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 pt-4 items-end h-44">
          {projectedMonths.map((pm, idx) => {
            const maxVal = projectedMonths[11].accumulatedSavings || 1;
            const heightPercent = Math.min(100, Math.max(15, Math.round((pm.accumulatedSavings / maxVal) * 100)));

            return (
              <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end group">
                <div className="text-[10px] font-mono text-slate-500 opacity-0 group-hover:opacity-100 transition whitespace-nowrap -translate-y-1">
                  {state.currencySymbol}{Math.round(pm.accumulatedSavings / 1000)}k
                </div>
                <div className="w-full bg-slate-50 rounded-t-lg p-0.5 border border-slate-200 flex items-end h-32">
                  <div
                    className="w-full bg-gradient-to-t from-indigo-600 to-teal-500 rounded-t-md transition-all duration-300 group-hover:brightness-110"
                    style={{ height: `${heightPercent}%` }}
                  />
                </div>
                <span className="text-[11px] font-medium text-slate-500">{pm.monthName}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two columns: Incomes list vs Fixed Expenses list */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Incomes Column */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Tus Fuentes de Ingreso ({state.incomes.length})
            </h3>
            <button
              onClick={handleOpenAddIncome}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Agregar
            </button>
          </div>

          <div className="space-y-3">
            {state.incomes.map((inc) => (
              <div
                key={inc.id}
                className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl hover:border-slate-300 transition"
              >
                <div>
                  <div className="font-semibold text-xs text-slate-900">{inc.title}</div>
                  <div className="text-[10px] text-slate-500">
                    Día de pago {inc.payDay} • {inc.frequency === 'monthly' ? 'Mensual' : inc.frequency}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-emerald-600 text-sm">
                    +{formatCurrency(inc.amount, state.currencySymbol, state.currency)}
                  </span>
                  <button
                    onClick={() => handleDeleteIncome(inc.id)}
                    className="text-slate-400 hover:text-red-600 p-1 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Fixed Expenses Column */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Gastos Fijos & Suscripciones ({state.fixedExpenses.length})
            </h3>
            <button
              onClick={handleOpenAddExpense}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Agregar
            </button>
          </div>

          <div className="space-y-3">
            {state.fixedExpenses.map((exp) => (
              <div
                key={exp.id}
                className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl hover:border-slate-300 transition"
              >
                <div>
                  <div className="font-semibold text-xs text-slate-900">{exp.title}</div>
                  <div className="text-[10px] text-slate-500">
                    Vence día {exp.dueDay} • {exp.isAutoPay ? 'Débito Automático' : 'Manual'}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-rose-600 text-sm">
                    -{formatCurrency(exp.amount, state.currencySymbol, state.currency)}
                  </span>
                  <button
                    onClick={() => handleDeleteExpense(exp.id)}
                    className="text-slate-400 hover:text-red-600 p-1 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Income Modal */}
      {isIncomeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">Registrar Ingreso Fijo</h3>
              <button onClick={() => setIsIncomeModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveIncome} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Nombre / Fuente</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Salario, Venta Beats, Regalías Spotify"
                  value={incomeForm.title || ''}
                  onChange={(e) => setIncomeForm({ ...incomeForm, title: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Monto</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={incomeForm.amount ?? 1000}
                    onChange={(e) => setIncomeForm({ ...incomeForm, amount: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Día del Mes</label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={incomeForm.payDay ?? 30}
                    onChange={(e) => setIncomeForm({ ...incomeForm, payDay: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsIncomeModalOpen(false)}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium"
                >
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-xs">
                  Guardar Ingreso
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">Registrar Gasto Fijo / Subscripción</h3>
              <button onClick={() => setIsExpenseModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveExpense} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Concepto / Servicio</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Alquiler, Splice, Internet, Netflix"
                  value={expenseForm.title || ''}
                  onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Monto Mensual</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={expenseForm.amount ?? 100}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Día de Pago / Vencimiento</label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={expenseForm.dueDay ?? 15}
                    onChange={(e) => setExpenseForm({ ...expenseForm, dueDay: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="autopay"
                  checked={expenseForm.isAutoPay}
                  onChange={(e) => setExpenseForm({ ...expenseForm, isAutoPay: e.target.checked })}
                  className="rounded bg-white border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="autopay" className="text-slate-700 text-xs cursor-pointer font-medium">
                  Débito automático bancario
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsExpenseModalOpen(false)}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium"
                >
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-xs">
                  Guardar Gasto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
