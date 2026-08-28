import React from 'react';
import { Card } from '../../types';
import { CreditCard, Lock, Unlock, Calendar, ShieldCheck, Zap } from 'lucide-react';
import { formatCurrency } from '../../utils/storage';

interface CardItemProps {
  card: Card;
  currencySymbol: string;
  currency: string;
  isSelected?: boolean;
  onClick?: () => void;
  onToggleLock?: (e: React.MouseEvent) => void;
  onEdit?: (e: React.MouseEvent) => void;
  stacked?: boolean;
  stackIndex?: number;
}

const themeStyles: Record<Card['theme'], { bg: string; text: string; border: string; glow: string; chip: string }> = {
  titanium: {
    bg: 'bg-gradient-to-br from-zinc-200 via-zinc-400 to-zinc-600 text-zinc-900',
    text: 'text-zinc-900',
    border: 'border-zinc-300/40 shadow-xl shadow-zinc-900/40',
    glow: 'from-white/40 via-transparent to-black/20',
    chip: 'bg-amber-300/80 border-amber-500/50',
  },
  'apple-dark': {
    bg: 'bg-gradient-to-br from-zinc-900 via-zinc-950 to-black text-zinc-100',
    text: 'text-zinc-100',
    border: 'border-zinc-700/50 shadow-2xl shadow-black/80',
    glow: 'from-zinc-500/20 via-transparent to-indigo-900/20',
    chip: 'bg-amber-400/70 border-amber-600/40',
  },
  gold: {
    bg: 'bg-gradient-to-br from-amber-200 via-yellow-400 to-amber-600 text-amber-950',
    text: 'text-amber-950',
    border: 'border-amber-300/60 shadow-xl shadow-amber-950/30',
    glow: 'from-white/60 via-transparent to-amber-900/30',
    chip: 'bg-amber-100 border-amber-600/60',
  },
  'neon-purple': {
    bg: 'bg-gradient-to-br from-purple-700 via-indigo-800 to-violet-950 text-white',
    text: 'text-white',
    border: 'border-purple-500/40 shadow-xl shadow-purple-950/50',
    glow: 'from-pink-500/30 via-transparent to-purple-950/50',
    chip: 'bg-yellow-300/90 border-yellow-500/50',
  },
  emerald: {
    bg: 'bg-gradient-to-br from-emerald-600 via-teal-800 to-emerald-950 text-emerald-50',
    text: 'text-emerald-50',
    border: 'border-emerald-400/40 shadow-xl shadow-emerald-950/40',
    glow: 'from-emerald-300/30 via-transparent to-emerald-950/40',
    chip: 'bg-amber-300/80 border-amber-500/50',
  },
  sunset: {
    bg: 'bg-gradient-to-br from-rose-500 via-orange-600 to-amber-600 text-white',
    text: 'text-white',
    border: 'border-orange-400/40 shadow-xl shadow-orange-950/40',
    glow: 'from-white/30 via-transparent to-rose-950/40',
    chip: 'bg-amber-200 border-amber-400/60',
  },
  'midnight-blue': {
    bg: 'bg-gradient-to-br from-blue-700 via-slate-900 to-indigo-950 text-blue-50',
    text: 'text-blue-50',
    border: 'border-blue-500/30 shadow-xl shadow-blue-950/50',
    glow: 'from-cyan-400/20 via-transparent to-blue-950/40',
    chip: 'bg-amber-300/80 border-amber-500/50',
  },
  'rose-gold': {
    bg: 'bg-gradient-to-br from-rose-300 via-pink-400 to-rose-600 text-zinc-900',
    text: 'text-zinc-900',
    border: 'border-rose-300/60 shadow-xl shadow-rose-950/30',
    glow: 'from-white/50 via-transparent to-rose-900/30',
    chip: 'bg-amber-200 border-amber-500/50',
  },
};

export const CardItem: React.FC<CardItemProps> = ({
  card,
  currencySymbol,
  currency,
  isSelected = false,
  onClick,
  onToggleLock,
  onEdit,
  stacked = false,
  stackIndex = 0,
}) => {
  const theme = themeStyles[card.theme] || themeStyles['apple-dark'];
  const isLight = card.theme === 'titanium' || card.theme === 'gold' || card.theme === 'rose-gold';

  const usedPercentage = card.creditLimit > 0 ? Math.min(100, Math.round((card.balance / card.creditLimit) * 100)) : 0;
  const availableCredit = Math.max(0, card.creditLimit - card.balance);

  const getIssuerBadge = () => {
    switch (card.issuer) {
      case 'apple':
        return <span className="font-semibold tracking-tight text-xs uppercase opacity-90"> Apple Card</span>;
      case 'mastercard':
        return (
          <div className="flex -space-x-1.5 items-center">
            <div className="w-4 h-4 rounded-full bg-red-500/90 shadow-sm" />
            <div className="w-4 h-4 rounded-full bg-amber-500/90 shadow-sm" />
          </div>
        );
      case 'visa':
        return <span className="font-extrabold italic text-sm tracking-wider">VISA</span>;
      case 'amex':
        return <span className="font-black text-xs tracking-tighter uppercase px-1 py-0.5 border border-current rounded">AMEX</span>;
      default:
        return <CreditCard className="w-4 h-4 opacity-80" />;
    }
  };

  return (
    <div
      id={`card-${card.id}`}
      onClick={onClick}
      style={{
        transform: stacked ? `translateY(${stackIndex * 38}px) scale(${1 - stackIndex * 0.03})` : undefined,
        zIndex: stacked ? 30 - stackIndex : 1,
      }}
      className={`relative w-full aspect-[1.586/1] max-w-[380px] rounded-2xl p-5 cursor-pointer transition-all duration-300 select-none overflow-hidden border ${
        theme.bg
      } ${theme.border} ${
        isSelected ? 'ring-2 ring-indigo-600 ring-offset-2 ring-offset-slate-50 scale-[1.02]' : 'hover:-translate-y-1 hover:shadow-xl'
      } ${card.isLocked ? 'opacity-70 saturate-50' : ''}`}
    >
      {/* Background metallic sheen overlay */}
      <div className={`absolute inset-0 bg-gradient-to-tr ${theme.glow} pointer-events-none`} />

      {/* Top row: Bank name + Issuer */}
      <div className="relative z-10 flex items-start justify-between">
        <div>
          <div className={`text-xs font-semibold tracking-wide uppercase opacity-75 ${isLight ? 'text-zinc-700' : 'text-zinc-300'}`}>
            {card.bank}
          </div>
          <div className={`font-bold text-base tracking-tight leading-tight ${theme.text}`}>
            {card.name}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {card.isLocked && (
            <span className="flex items-center gap-1 text-[10px] font-semibold bg-red-500/80 text-white px-2 py-0.5 rounded-full">
              <Lock className="w-2.5 h-2.5" /> Bloqueada
            </span>
          )}
          <div className={theme.text}>{getIssuerBadge()}</div>
        </div>
      </div>

      {/* Center: Smart EMV Chip + Contactless */}
      <div className="relative z-10 my-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className={`w-9 h-6 rounded-md border ${theme.chip} relative overflow-hidden flex items-center justify-center shadow-inner`}>
            <div className="w-full h-[1px] bg-amber-700/40 absolute top-2" />
            <div className="w-full h-[1px] bg-amber-700/40 absolute bottom-2" />
            <div className="h-full w-[1px] bg-amber-700/40 absolute left-3" />
            <div className="h-full w-[1px] bg-amber-700/40 absolute right-3" />
            <Zap className="w-3 h-3 text-amber-900/60" />
          </div>
          <span className="text-[10px] tracking-widest font-mono opacity-80">•••• {card.last4}</span>
        </div>

        {card.type === 'credit' && (
          <div className="text-right">
            <span className={`text-[10px] uppercase font-medium tracking-wider opacity-75 block ${isLight ? 'text-zinc-700' : 'text-zinc-300'}`}>
              Uso ({usedPercentage}%)
            </span>
            <div className={`w-24 h-1.5 rounded-full overflow-hidden mt-0.5 ${isLight ? 'bg-zinc-800/20' : 'bg-white/20'}`}>
              <div
                className={`h-full rounded-full transition-all ${
                  usedPercentage > 85 ? 'bg-red-500' : usedPercentage > 50 ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
                style={{ width: `${usedPercentage}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom row: Balances and Due Dates */}
      <div className="relative z-10 flex items-end justify-between pt-1">
        <div>
          <span className={`text-[10px] uppercase font-semibold tracking-wider opacity-75 block ${isLight ? 'text-zinc-700' : 'text-zinc-300'}`}>
            {card.type === 'credit' ? 'Saldo Utilizado' : 'Saldo Disponible'}
          </span>
          <div className={`text-xl font-extrabold tracking-tight font-mono ${theme.text}`}>
            {formatCurrency(card.balance, currencySymbol, currency)}
          </div>
          {card.type === 'credit' && (
            <span className={`text-[10px] opacity-70 block ${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}>
              Disp: {formatCurrency(availableCredit, currencySymbol, currency)} / Lím: {formatCurrency(card.creditLimit, currencySymbol, currency)}
            </span>
          )}
        </div>

        <div className="text-right">
          <div className="flex items-center gap-1 justify-end opacity-80 text-[10px]">
            <Calendar className="w-3 h-3" />
            <span>Corte día {card.cutoffDay} • Pago día {card.paymentDueDay}</span>
          </div>
          <span className={`text-[10px] font-mono opacity-60 block mt-0.5 ${isLight ? 'text-zinc-700' : 'text-zinc-300'}`}>
            Vence {card.expiryDate}
          </span>
        </div>
      </div>
    </div>
  );
};
