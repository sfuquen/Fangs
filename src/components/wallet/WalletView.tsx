import React, { useState } from 'react';
import { Card, Transaction, AppWorkspaceState } from '../../types';
import { CardItem } from './CardItem';
import { formatCurrency } from '../../utils/storage';
import {
  Plus,
  CreditCard,
  Lock,
  Unlock,
  Trash2,
  Edit2,
  CheckCircle2,
  Calendar,
  DollarSign,
  Layers,
  Grid,
  ShieldCheck,
  TrendingUp,
  X,
} from 'lucide-react';

interface WalletViewProps {
  state: AppWorkspaceState;
  onUpdateState: (updater: (prev: AppWorkspaceState) => AppWorkspaceState) => void;
}

export const WalletView: React.FC<WalletViewProps> = ({ state, onUpdateState }) => {
  const [selectedCardId, setSelectedCardId] = useState<string>(state.cards[0]?.id || '');
  const [viewMode, setViewMode] = useState<'stack' | 'grid'>('stack');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Card>>({
    name: '',
    bank: '',
    issuer: 'visa',
    type: 'credit',
    last4: '0000',
    balance: 0,
    creditLimit: 2000,
    cutoffDay: 15,
    paymentDueDay: 28,
    theme: 'apple-dark',
    expiryDate: '12/28',
    isLocked: false,
    notes: '',
  });

  const selectedCard = state.cards.find((c) => c.id === selectedCardId) || state.cards[0];
  const cardTransactions = state.transactions.filter((t) => t.cardId === selectedCard?.id);

  // Calculate Wallet Totals
  const totalCreditLimit = state.cards.filter((c) => c.type === 'credit').reduce((acc, c) => acc + c.creditLimit, 0);
  const totalCreditUsed = state.cards.filter((c) => c.type === 'credit').reduce((acc, c) => acc + c.balance, 0);
  const totalDebitCash = state.cards.filter((c) => c.type === 'debit').reduce((acc, c) => acc + c.balance, 0);
  const overallUtilization = totalCreditLimit > 0 ? Math.round((totalCreditUsed / totalCreditLimit) * 100) : 0;

  const handleOpenAdd = () => {
    setEditingCard(null);
    setFormData({
      name: '',
      bank: '',
      issuer: 'visa',
      type: 'credit',
      last4: Math.floor(1000 + Math.random() * 9000).toString(),
      balance: 0,
      creditLimit: 2000,
      cutoffDay: 15,
      paymentDueDay: 28,
      theme: 'apple-dark',
      expiryDate: '12/28',
      isLocked: false,
      notes: '',
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (card: Card) => {
    setEditingCard(card);
    setFormData(card);
    setIsAddModalOpen(true);
  };

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.bank) return;

    if (editingCard) {
      onUpdateState((prev) => ({
        ...prev,
        cards: prev.cards.map((c) => (c.id === editingCard.id ? ({ ...c, ...formData } as Card) : c)),
      }));
    } else {
      const newCard: Card = {
        id: `card-${Date.now()}`,
        name: formData.name || 'Nueva Tarjeta',
        bank: formData.bank || 'Banco',
        issuer: formData.issuer || 'visa',
        type: formData.type || 'credit',
        last4: formData.last4 || '1234',
        balance: Number(formData.balance) || 0,
        creditLimit: Number(formData.creditLimit) || 0,
        cutoffDay: Number(formData.cutoffDay) || 15,
        paymentDueDay: Number(formData.paymentDueDay) || 28,
        theme: formData.theme || 'titanium',
        expiryDate: formData.expiryDate || '12/29',
        isLocked: !!formData.isLocked,
        notes: formData.notes || '',
      };
      onUpdateState((prev) => ({
        ...prev,
        cards: [...prev.cards, newCard],
      }));
      setSelectedCardId(newCard.id);
    }
    setIsAddModalOpen(false);
  };

  const handleDeleteCard = (cardId: string) => {
    if (state.cards.length <= 1) {
      alert('Debes mantener al menos una tarjeta en tu billetera.');
      return;
    }
    if (confirm('¿Eliminar esta tarjeta de tu Wallet?')) {
      onUpdateState((prev) => ({
        ...prev,
        cards: prev.cards.filter((c) => c.id !== cardId),
      }));
      const remaining = state.cards.filter((c) => c.id !== cardId);
      if (remaining.length > 0) setSelectedCardId(remaining[0].id);
    }
  };

  const handleToggleLock = (cardId: string) => {
    onUpdateState((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => (c.id === cardId ? { ...c, isLocked: !c.isLocked } : c)),
    }));
  };

  const handlePayCardBalance = (cardId: string, amount: number) => {
    if (amount <= 0) return;
    onUpdateState((prev) => {
      const target = prev.cards.find((c) => c.id === cardId);
      if (!target) return prev;
      const newBalance = Math.max(0, target.balance - amount);
      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        title: `Abono / Pago de Tarjeta ${target.name}`,
        amount,
        type: 'debt_payment',
        category: 'Pago Tarjeta',
        cardId: target.id,
        date: new Date().toISOString().split('T')[0],
      };
      return {
        ...prev,
        cards: prev.cards.map((c) => (c.id === cardId ? { ...c, balance: newBalance } : c)),
        transactions: [newTx, ...prev.transactions],
      };
    });
  };

  return (
    <div id="wallet-view" className="space-y-8 max-w-6xl mx-auto">
      {/* Header with Title and Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs tracking-wider uppercase">
            <CreditCard className="w-4 h-4" />
            <span>Apple Wallet & Cards Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Billetera Digital & Tarjetas
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Administra tus líneas de crédito, fechas de corte, límites y consumo en tiempo real.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-100 border border-slate-200 p-1 rounded-xl flex items-center gap-1">
            <button
              id="wallet-view-stack-btn"
              onClick={() => setViewMode('stack')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                viewMode === 'stack' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> Stack 3D
            </button>
            <button
              id="wallet-view-grid-btn"
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Grid className="w-3.5 h-3.5" /> Cuadrícula
            </button>
          </div>

          <button
            id="wallet-add-card-btn"
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition active:scale-95"
          >
            <Plus className="w-4 h-4" /> Nueva Tarjeta
          </button>
        </div>
      </div>

      {/* KPI Cards summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <span className="text-slate-500 text-xs font-medium uppercase tracking-wider block">Crédito Utilizado</span>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
            {formatCurrency(totalCreditUsed, state.currencySymbol, state.currency)}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  overallUtilization > 75 ? 'bg-red-500' : overallUtilization > 40 ? 'bg-amber-400' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, overallUtilization)}%` }}
              />
            </div>
            <span className="text-xs font-mono text-slate-600 font-semibold">{overallUtilization}% de límite</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <span className="text-slate-500 text-xs font-medium uppercase tracking-wider block">Límite Total Disponible</span>
          <div className="text-2xl font-bold font-mono text-emerald-600 mt-1">
            {formatCurrency(Math.max(0, totalCreditLimit - totalCreditUsed), state.currencySymbol, state.currency)}
          </div>
          <span className="text-xs text-slate-500 mt-2 block">
            De {formatCurrency(totalCreditLimit, state.currencySymbol, state.currency)} de cupo global
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <span className="text-slate-500 text-xs font-medium uppercase tracking-wider block">Liquidez en Débito / Cash</span>
          <div className="text-2xl font-bold font-mono text-indigo-600 mt-1">
            {formatCurrency(totalDebitCash, state.currencySymbol, state.currency)}
          </div>
          <span className="text-xs text-slate-500 mt-2 block">
            Cuentas para pagos inmediatos
          </span>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cards presentation */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Tus Tarjetas ({state.cards.length})</h2>
            <span className="text-xs text-slate-500">Selecciona una tarjeta para ver acciones</span>
          </div>

          {viewMode === 'stack' ? (
            <div className="relative pb-40 pt-4 flex flex-col items-center">
              {state.cards.map((card, idx) => (
                <div key={card.id} className="w-full max-w-[380px]">
                  <CardItem
                    card={card}
                    currencySymbol={state.currencySymbol}
                    currency={state.currency}
                    isSelected={card.id === selectedCard?.id}
                    onClick={() => setSelectedCardId(card.id)}
                    stacked={true}
                    stackIndex={idx}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 justify-items-center">
              {state.cards.map((card) => (
                <CardItem
                  key={card.id}
                  card={card}
                  currencySymbol={state.currencySymbol}
                  currency={state.currency}
                  isSelected={card.id === selectedCard?.id}
                  onClick={() => setSelectedCardId(card.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Selected Card Details & Actions Panel */}
        {selectedCard && (
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-xs">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  {selectedCard.bank}
                </span>
                <h3 className="text-xl font-bold text-slate-900">{selectedCard.name}</h3>
                <span className="text-xs font-mono text-slate-500">•••• {selectedCard.last4}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  id={`card-lock-btn-${selectedCard.id}`}
                  onClick={() => handleToggleLock(selectedCard.id)}
                  title={selectedCard.isLocked ? 'Desbloquear tarjeta' : 'Bloquear tarjeta'}
                  className={`p-2 rounded-xl border text-xs font-medium transition ${
                    selectedCard.isLocked
                      ? 'bg-red-50 text-red-600 border-red-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  {selectedCard.isLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                </button>
                <button
                  id={`card-edit-btn-${selectedCard.id}`}
                  onClick={() => handleOpenEdit(selectedCard)}
                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl transition"
                  title="Editar tarjeta"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  id={`card-delete-btn-${selectedCard.id}`}
                  onClick={() => handleDeleteCard(selectedCard.id)}
                  className="p-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl transition"
                  title="Eliminar tarjeta"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Metrics & Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium mb-1">
                  <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Día de Corte</span>
                </div>
                <div className="text-base font-bold text-slate-900">
                  Día {selectedCard.cutoffDay} de cada mes
                </div>
                <span className="text-[11px] text-slate-500">Cierre de facturación mensual</span>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium mb-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-600" />
                  <span>Fecha Límite de Pago</span>
                </div>
                <div className="text-base font-bold text-amber-700">
                  Día {selectedCard.paymentDueDay} de cada mes
                </div>
                <span className="text-[11px] text-slate-500">Evita intereses por mora</span>
              </div>
            </div>

            {/* Fast Pay / Balance Adjustment */}
            {selectedCard.type === 'credit' && (
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Abonar a esta Tarjeta</span>
                  <span className="text-xs font-mono text-indigo-700 font-bold">
                    Deuda actual: {formatCurrency(selectedCard.balance, state.currencySymbol, state.currency)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePayCardBalance(selectedCard.id, selectedCard.balance)}
                    className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs transition"
                  >
                    Pagar Saldo Total
                  </button>
                  <button
                    onClick={() => handlePayCardBalance(selectedCard.id, Math.round(selectedCard.balance * 0.5))}
                    className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 shadow-2xs transition"
                  >
                    50%
                  </button>
                  <button
                    onClick={() => handlePayCardBalance(selectedCard.id, 100)}
                    className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 shadow-2xs transition"
                  >
                    +{state.currencySymbol}100
                  </button>
                </div>
              </div>
            )}

            {/* Card Notes / Info */}
            {selectedCard.notes && (
              <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3 italic">
                "{selectedCard.notes}"
              </div>
            )}

            {/* Transactions related to this card */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Movimientos Recientes ({cardTransactions.length})
                </span>
              </div>
              {cardTransactions.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
                  No hay movimientos registrados para esta tarjeta.
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {cardTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-800">{tx.title}</div>
                        <div className="text-[10px] text-slate-500">{tx.date} • {tx.category}</div>
                      </div>
                      <div
                        className={`font-mono font-bold ${
                          tx.type === 'income' ? 'text-emerald-600' : 'text-slate-800'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCurrency(tx.amount, state.currencySymbol, state.currency)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Card Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl p-6 space-y-5 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {editingCard ? 'Editar Tarjeta' : 'Registrar Nueva Tarjeta'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCard} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Nombre de la Tarjeta</label>
                  <input
                    type="text"
                    required
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ej. Apple Titanium, Nu Black"
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Entidad / Banco</label>
                  <input
                    type="text"
                    required
                    value={formData.bank || ''}
                    onChange={(e) => setFormData({ ...formData, bank: e.target.value })}
                    placeholder="Ej. Goldman Sachs, Nubank, Chase"
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Tipo</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as Card['type'] })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="credit">Crédito</option>
                    <option value="debit">Débito / Nómina</option>
                    <option value="virtual">Virtual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Franquicia</label>
                  <select
                    value={formData.issuer}
                    onChange={(e) => setFormData({ ...formData, issuer: e.target.value as Card['issuer'] })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="visa">Visa</option>
                    <option value="mastercard">Mastercard</option>
                    <option value="amex">Amex</option>
                    <option value="apple">Apple Card</option>
                    <option value="other">Otra</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Últimos 4 Dígitos</label>
                  <input
                    type="text"
                    maxLength={4}
                    value={formData.last4 || ''}
                    onChange={(e) => setFormData({ ...formData, last4: e.target.value })}
                    placeholder="4821"
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">
                    {formData.type === 'credit' ? 'Saldo Consumido' : 'Saldo Disponible'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={formData.balance ?? 0}
                    onChange={(e) => setFormData({ ...formData, balance: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">
                    {formData.type === 'credit' ? 'Límite de Crédito (Cupo)' : 'Saldo Meta / Techo'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={formData.creditLimit ?? 2000}
                    onChange={(e) => setFormData({ ...formData, creditLimit: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Día de Corte</label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={formData.cutoffDay ?? 15}
                    onChange={(e) => setFormData({ ...formData, cutoffDay: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Día Límite de Pago</label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={formData.paymentDueDay ?? 28}
                    onChange={(e) => setFormData({ ...formData, paymentDueDay: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Vencimiento</label>
                  <input
                    type="text"
                    placeholder="MM/AA"
                    value={formData.expiryDate || '12/28'}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Acabado Visual / Tema</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['titanium', 'apple-dark', 'gold', 'neon-purple', 'emerald', 'sunset', 'midnight-blue', 'rose-gold'] as Card['theme'][]).map(
                    (themeOption) => (
                      <button
                        key={themeOption}
                        type="button"
                        onClick={() => setFormData({ ...formData, theme: themeOption })}
                        className={`py-2 px-2 rounded-xl text-[11px] font-medium capitalize border transition ${
                          formData.theme === themeOption
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold ring-1 ring-indigo-600'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {themeOption.replace('-', ' ')}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Notas / Propósito</label>
                <textarea
                  rows={2}
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Ej. Usar solo para compras a 1 cuota y acumulación de puntos..."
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
                  {editingCard ? 'Guardar Cambios' : 'Crear Tarjeta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
