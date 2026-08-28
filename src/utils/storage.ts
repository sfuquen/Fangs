import { AppWorkspaceState, Card, DebtInstallment, FixedIncome, FixedExpense, Transaction, FLProject, QuickNote } from '../types';

export const INITIAL_STORAGE_KEY = 'omnidesk_workspace_data_v1';

export const DEFAULT_INITIAL_STATE: AppWorkspaceState = {
  currency: 'USD',
  currencySymbol: '$',
  userName: 'Simon',
  targetSavingsPercentage: 25,
  cards: [
    {
      id: 'card-apple-titanium',
      name: 'Apple Titanium Card',
      bank: 'Apple / Goldman Sachs',
      issuer: 'apple',
      type: 'credit',
      last4: '8842',
      balance: 1420,
      creditLimit: 5000,
      cutoffDay: 15,
      paymentDueDay: 28,
      theme: 'titanium',
      expiryDate: '09/29',
      isLocked: false,
      notes: 'Tarjeta principal para compras de estudio y suscripciones.',
    },
    {
      id: 'card-black-metal',
      name: 'Nu Black Mastercard',
      bank: 'Nubank',
      issuer: 'mastercard',
      type: 'credit',
      last4: '4190',
      balance: 850,
      creditLimit: 3200,
      cutoffDay: 5,
      paymentDueDay: 18,
      theme: 'apple-dark',
      expiryDate: '11/28',
      isLocked: false,
      notes: 'Cuotas sin interés y tecnología.',
    },
    {
      id: 'card-gold-rewards',
      name: 'Amex Gold Preferred',
      bank: 'American Express',
      issuer: 'amex',
      type: 'credit',
      last4: '3007',
      balance: 310,
      creditLimit: 4500,
      cutoffDay: 10,
      paymentDueDay: 24,
      theme: 'gold',
      expiryDate: '04/27',
      isLocked: false,
      notes: 'Viajes y compras de audio.',
    },
    {
      id: 'card-debit-main',
      name: 'Cuenta Principal Nómina',
      bank: 'Banco Local / Débito',
      issuer: 'visa',
      type: 'debit',
      last4: '9211',
      balance: 3450,
      creditLimit: 3450,
      cutoffDay: 1,
      paymentDueDay: 1,
      theme: 'midnight-blue',
      expiryDate: '12/30',
      isLocked: false,
      notes: 'Cuenta de ingresos y débito diario.',
    },
  ],
  debts: [
    {
      id: 'debt-macbook-m3',
      title: 'MacBook Pro M3 Max 36GB (Audio Workstation)',
      creditorOrCardId: 'card-black-metal',
      totalAmount: 2400,
      remainingAmount: 1200,
      totalInstallments: 12,
      paidInstallments: 6,
      installmentAmount: 200,
      interestRatePercent: 0,
      category: 'tech',
      startDate: '2026-02-15',
      nextPaymentDate: '2026-09-18',
      notes: 'Compra a 12 cuotas fijas sin interés para producción musical.',
      isCompleted: false,
      paymentHistory: [
        { installmentNumber: 1, paidDate: '2026-03-18', amount: 200 },
        { installmentNumber: 2, paidDate: '2026-04-18', amount: 200 },
        { installmentNumber: 3, paidDate: '2026-05-18', amount: 200 },
        { installmentNumber: 4, paidDate: '2026-06-18', amount: 200 },
        { installmentNumber: 5, paidDate: '2026-07-18', amount: 200 },
        { installmentNumber: 6, paidDate: '2026-08-18', amount: 200 },
      ],
    },
    {
      id: 'debt-apollo-twin',
      title: 'Interfaz Universal Audio Apollo Twin X Duo',
      creditorOrCardId: 'card-apple-titanium',
      totalAmount: 900,
      remainingAmount: 450,
      totalInstallments: 6,
      paidInstallments: 3,
      installmentAmount: 150,
      interestRatePercent: 0,
      category: 'music_gear',
      startDate: '2026-05-20',
      nextPaymentDate: '2026-09-28',
      notes: 'Preamps y DSP para mezclas en FL Studio.',
      isCompleted: false,
      paymentHistory: [
        { installmentNumber: 1, paidDate: '2026-06-28', amount: 150 },
        { installmentNumber: 2, paidDate: '2026-07-28', amount: 150 },
        { installmentNumber: 3, paidDate: '2026-08-28', amount: 150 },
      ],
    },
    {
      id: 'debt-neumann-mic',
      title: 'Micrófono Neumann TLM 102 + Shockmount',
      creditorOrCardId: 'card-gold-rewards',
      totalAmount: 640,
      remainingAmount: 480,
      totalInstallments: 4,
      paidInstallments: 1,
      installmentAmount: 160,
      interestRatePercent: 1.2,
      category: 'music_gear',
      startDate: '2026-07-10',
      nextPaymentDate: '2026-09-24',
      notes: 'Grabación de voces para el nuevo EP.',
      isCompleted: false,
      paymentHistory: [
        { installmentNumber: 1, paidDate: '2026-08-24', amount: 160 },
      ],
    },
  ],
  incomes: [
    {
      id: 'inc-salary',
      title: 'Ingreso Fijo / Salario Base',
      amount: 2800,
      frequency: 'monthly',
      payDay: 30,
      category: 'salary',
      isActive: true,
    },
    {
      id: 'inc-music-beats',
      title: 'Venta de Beats & Producción Musical',
      amount: 650,
      frequency: 'monthly',
      payDay: 15,
      category: 'music_royalties',
      isActive: true,
    },
    {
      id: 'inc-freelance',
      title: 'Freelance Mix & Mastering',
      amount: 400,
      frequency: 'monthly',
      payDay: 20,
      category: 'freelance',
      isActive: true,
    },
  ],
  fixedExpenses: [
    {
      id: 'exp-rent',
      title: 'Alquiler Estudio / Habitación',
      amount: 850,
      category: 'rent',
      dueDay: 5,
      isAutoPay: true,
      isActive: true,
    },
    {
      id: 'exp-services',
      title: 'Fibra Óptica 1Gbps + Luz',
      amount: 110,
      category: 'utilities',
      dueDay: 12,
      isAutoPay: true,
      isActive: true,
    },
    {
      id: 'exp-splice-plugins',
      title: 'Splice Sounds + Plugin Alliance Sub',
      amount: 35,
      category: 'music_plugins',
      dueDay: 18,
      isAutoPay: true,
      isActive: true,
    },
    {
      id: 'exp-spotify-icloud',
      title: 'Apple One / iCloud 2TB + Spotify',
      amount: 25,
      category: 'software_subscriptions',
      dueDay: 22,
      isAutoPay: true,
      isActive: true,
    },
    {
      id: 'exp-food-groceries',
      title: 'Mercado y Alimentación Base',
      amount: 420,
      category: 'food',
      dueDay: 1,
      isAutoPay: false,
      isActive: true,
    },
  ],
  transactions: [
    {
      id: 'tx-1',
      title: 'Pago Cuota 6/12 - MacBook Pro M3',
      amount: 200,
      type: 'debt_payment',
      category: 'Deuda / Cuotas',
      cardId: 'card-black-metal',
      debtId: 'debt-macbook-m3',
      date: '2026-08-18',
    },
    {
      id: 'tx-2',
      title: 'Pago Cuota 1/4 - Micrófono Neumann',
      amount: 160,
      type: 'debt_payment',
      category: 'Deuda / Cuotas',
      cardId: 'card-gold-rewards',
      debtId: 'debt-neumann-mic',
      date: '2026-08-24',
    },
    {
      id: 'tx-3',
      title: 'Depósito Cliente - Beat Trap Exclusivo',
      amount: 350,
      type: 'income',
      category: 'Música / Beats',
      date: '2026-08-22',
    },
    {
      id: 'tx-4',
      title: 'Plugin FabFilter Pro-Q 3 Update',
      amount: 89,
      type: 'expense',
      category: 'Plugins',
      cardId: 'card-apple-titanium',
      date: '2026-08-14',
    },
  ],
  flProjects: [
    {
      id: 'flp-midnight-memories',
      title: 'Midnight 808 Trap (Single)',
      artist: 'Simon feat. Vex',
      bpm: 140,
      musicalKey: 'C Minor (Cm)',
      genre: 'Trap',
      stage: 'mixing',
      color: '#6366f1',
      flpFileName: 'Midnight_Trap_v4_FINAL_MIX.flp',
      fileSizeMb: 148.5,
      synthAudioPreset: 'trap_808',
      pluginsUsed: ['Serum', 'FabFilter Pro-Q 3', 'RC-20 Retro Color', 'Ozone 11', 'Spire', 'Halftime'],
      collaborators: ['@vex_vocalist', 'Mastering Lab'],
      stemsChecklist: [
        { id: 'st-1', name: '808 Sub & Kick (Sidechain OK)', isReady: true },
        { id: 'st-2', name: 'Main Synth & Bells Melodic Stem', isReady: true },
        { id: 'st-3', name: 'Hi-Hats, Snares & Percs', isReady: true },
        { id: 'st-4', name: 'Lead Vocals & Adlibs', isReady: false },
        { id: 'st-5', name: 'Risers & FX Transitions', isReady: true },
      ],
      versions: [
        { version: 'v1.0', date: '2026-08-01', notes: 'Idea inicial, acordes de piano y 808.' },
        { version: 'v2.3', date: '2026-08-12', notes: 'Estructura completada con drops y puente.' },
        { version: 'v4.0', date: '2026-08-26', notes: 'Mezcla estéreo y ecualización dinámica.' },
      ],
      notes: 'Revisar la compresión sidechain del 808 contra el kick en 50Hz. El drop en compás 32 suena potente.',
      rating: 5,
      timeSpentHours: 18.5,
      createdAt: '2026-08-01',
      updatedAt: '2026-08-27',
      isFavorite: true,
      tags: ['Trap', 'Dark', 'Heavy 808', 'EP 2026'],
    },
    {
      id: 'flp-neon-nights',
      title: 'Neon Nights (Synthwave / Cyberpunk)',
      artist: 'Simon Solo',
      bpm: 120,
      musicalKey: 'D Minor (Dm)',
      genre: 'Synthwave',
      stage: 'mastering',
      color: '#ec4899',
      flpFileName: 'Neon_Nights_Master_Ozone.flp',
      fileSizeMb: 92.4,
      synthAudioPreset: 'synthwave_retro',
      pluginsUsed: ['Diva', 'Serum', 'Valhalla VintageVerb', 'Soundtoys Decapitator', 'Ozone 11 Imager'],
      collaborators: [],
      stemsChecklist: [
        { id: 'st-1', name: 'Analog Arp Stems', isReady: true },
        { id: 'st-2', name: '80s Gated Snare & LinnDrum Kick', isReady: true },
        { id: 'st-3', name: 'Retro Bassline', isReady: true },
        { id: 'st-4', name: 'Stereo Synth Brass', isReady: true },
      ],
      versions: [
        { version: 'v1.0', date: '2026-07-15', notes: 'Sketch de sintetizadores.' },
        { version: 'v3.2', date: '2026-08-20', notes: 'Mastering a -14 LUFS para Spotify.' },
      ],
      notes: 'Listo para distribución en plataformas digitales. Portada terminada.',
      rating: 5,
      timeSpentHours: 24,
      createdAt: '2026-07-15',
      updatedAt: '2026-08-25',
      isFavorite: true,
      tags: ['Synthwave', 'Retro', 'Spotify Ready', 'Single'],
    },
    {
      id: 'flp-coffee-lofi',
      title: 'Rainy Coffee Shop (Lo-Fi Study Beat)',
      artist: 'Simon Beats',
      bpm: 82,
      musicalKey: 'F Major (F)',
      genre: 'Lo-Fi',
      stage: 'ready',
      color: '#f59e0b',
      flpFileName: 'Lofi_Coffee_Chill_v2.flp',
      fileSizeMb: 65.0,
      synthAudioPreset: 'lofi_chill',
      pluginsUsed: ['Keyscape', 'iZotope Vinyl', 'Goodhertz Wow Control', 'FabFilter Pro-C 2'],
      collaborators: [],
      stemsChecklist: [
        { id: 'st-1', name: 'Rhodes Electric Piano Vinyl', isReady: true },
        { id: 'st-2', name: 'Dusty BoomBap Drums', isReady: true },
        { id: 'st-3', name: 'Upright Acoustic Bass', isReady: true },
        { id: 'st-4', name: 'Rain & Coffee Ambience FX', isReady: true },
      ],
      versions: [
        { version: 'v1.0', date: '2026-08-10', notes: 'Improvisación de piano.' },
        { version: 'v2.0', date: '2026-08-22', notes: 'Listo para subir a Beatstars y YouTube.' },
      ],
      notes: 'Vender con licencia ilimitada en el pack de Lo-Fi Chill.',
      rating: 4,
      timeSpentHours: 9.0,
      createdAt: '2026-08-10',
      updatedAt: '2026-08-23',
      isFavorite: false,
      tags: ['Lo-Fi', 'Relax', 'Beatstars', 'Chillhop'],
    },
    {
      id: 'flp-dembow-fuego',
      title: 'Perreo Cósmico (Reggaeton Moderno)',
      artist: 'Simon x Prod. Leo',
      bpm: 96,
      musicalKey: 'A Minor (Am)',
      genre: 'Reggaeton',
      stage: 'arrangement',
      color: '#ef4444',
      flpFileName: 'Dembow_Cosmico_Arrangement_v1.flp',
      fileSizeMb: 110.2,
      synthAudioPreset: 'reggaeton_beat',
      pluginsUsed: ['Serum', 'Nexus 4', 'Soothe 2', 'Kickstart 2', 'OTT'],
      collaborators: ['@prod_leo'],
      stemsChecklist: [
        { id: 'st-1', name: 'Dembow Drum Loop (Punchy)', isReady: true },
        { id: 'st-2', name: 'Lead Synth Pluck', isReady: true },
        { id: 'st-3', name: 'Sub-bass 808 glide', isReady: false },
        { id: 'st-4', name: 'Intro Voice Chops', isReady: false },
      ],
      versions: [
        { version: 'v1.0', date: '2026-08-25', notes: 'Estructurando el verso y coro.' },
      ],
      notes: 'Falta cuadrar el beat drop en el segundo estribillo con un snare roll más dinámico.',
      rating: 4,
      timeSpentHours: 6.5,
      createdAt: '2026-08-25',
      updatedAt: '2026-08-28',
      isFavorite: true,
      tags: ['Reggaeton', 'Club', 'Urban', 'Dembow'],
    },
    {
      id: 'flp-house-groove-summer',
      title: 'Deep Terrace Grooves (Tech House)',
      artist: 'Simon Club Mix',
      bpm: 126,
      musicalKey: 'G Minor (Gm)',
      genre: 'House',
      stage: 'idea',
      color: '#10b981',
      flpFileName: 'TechHouse_Groove_Idea.flp',
      fileSizeMb: 45.8,
      synthAudioPreset: 'house_groove',
      pluginsUsed: ['Serum', 'ShaperBox 3', 'Kilohearts Pitch Shifter', 'Endless Smile'],
      collaborators: [],
      stemsChecklist: [
        { id: 'st-1', name: '4x4 Punch Kick & Open Hat', isReady: true },
        { id: 'st-2', name: 'Donk Bassline FM', isReady: false },
      ],
      versions: [
        { version: 'v0.1', date: '2026-08-27', notes: 'Loop de 8 compases.' },
      ],
      notes: 'Buscar una vocal acapella corta para el build up.',
      rating: 3,
      timeSpentHours: 3.0,
      createdAt: '2026-08-27',
      updatedAt: '2026-08-28',
      isFavorite: false,
      tags: ['House', 'Club', 'Tech House', 'Loop'],
    },
  ],
  notes: [
    {
      id: 'note-1',
      title: '🎯 Metas de Deuda y Ahorro Q3-Q4',
      content: `# Plan Financiero Personal
- Liquidar cuota de Apollo Twin en 3 meses ($450 restante).
- Evitar nuevas deudas en tarjetas con interés superior al 0%.
- Mantener fondo de emergencia en al menos 3 meses de gastos fijos ($4,000 objetivo).
- Destinar el 50% de las regalías de beats a reinversión en equipo.`,
      category: 'finance',
      pinned: true,
      updatedAt: '2026-08-28',
    },
    {
      id: 'note-2',
      title: '🎹 Setup de Producción FL Studio 2026',
      content: `# Checklist de Mezcla para Nuevos Tracks:
1. Low-end clean: Cortar en 30Hz con pendiente de 24dB/oct en pads e instrumentos melódicos.
2. Sidechain 808 con Kick (usar Fruity Peak Controller o FabFilter Pro-MB en 50-80Hz).
3. Monitorear en mono para verificar compatibilidad de fase.
4. Reference Tracks: Usar Metro Boomin / Mike Dean para comparar balance tonal.
5. Exportar stems a 24-bit / 44.1kHz WAV.`,
      category: 'music_ideas',
      pinned: true,
      updatedAt: '2026-08-27',
    },
  ],
};

export function loadWorkspaceState(): AppWorkspaceState {
  try {
    const raw = localStorage.getItem(INITIAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_INITIAL_STATE, ...parsed };
    }
  } catch (err) {
    console.error('Failed to load workspace state from localStorage', err);
  }
  return DEFAULT_INITIAL_STATE;
}

export function saveWorkspaceState(state: AppWorkspaceState) {
  try {
    localStorage.setItem(INITIAL_STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save workspace state to localStorage', err);
  }
}

// Financial Calculation Helpers
export function formatCurrency(amount: number, symbol = '$', currency = 'USD'): string {
  const rounded = Math.round(amount * 100) / 100;
  const formatted = new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: rounded % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rounded);
  return `${symbol}${formatted} ${currency !== 'USD' ? currency : ''}`.trim();
}

export function calculateFinancialSummary(state: AppWorkspaceState) {
  // 1. Total Monthly Fixed Incomes
  const totalMonthlyIncome = state.incomes
    .filter((i) => i.isActive)
    .reduce((sum, i) => {
      let multiplier = 1;
      if (i.frequency === 'biweekly') multiplier = 2;
      if (i.frequency === 'weekly') multiplier = 4.33;
      return sum + i.amount * multiplier;
    }, 0);

  // 2. Total Monthly Fixed Expenses
  const totalMonthlyFixedExpenses = state.fixedExpenses
    .filter((e) => e.isActive)
    .reduce((sum, e) => sum + e.amount, 0);

  // 3. Total Monthly Debt Quota (Cuotas del mes)
  const activeDebts = state.debts.filter((d) => !d.isCompleted && d.remainingAmount > 0);
  const totalMonthlyDebtCuotas = activeDebts.reduce((sum, d) => sum + d.installmentAmount, 0);

  // 4. Total Outstanding Debt Principle
  const totalOutstandingDebt = activeDebts.reduce((sum, d) => sum + d.remainingAmount, 0);

  // 5. Total Available Liquidity / Debit Cash
  const totalDebitCash = state.cards
    .filter((c) => c.type === 'debit')
    .reduce((sum, c) => sum + c.balance, 0);

  // 6. Total Credit Card Limit & Used Balance
  const creditCards = state.cards.filter((c) => c.type === 'credit');
  const totalCreditLimit = creditCards.reduce((sum, c) => sum + c.creditLimit, 0);
  const totalCreditUsed = creditCards.reduce((sum, c) => sum + c.balance, 0);
  const totalCreditAvailable = Math.max(0, totalCreditLimit - totalCreditUsed);

  // 7. Net Monthly Free Cashflow (Ingreso - Gastos Fijos - Cuotas)
  const netMonthlyCashflow = totalMonthlyIncome - totalMonthlyFixedExpenses - totalMonthlyDebtCuotas;

  // 8. Projected Monthly Savings (based on target percentage or net)
  const targetSavingsAmount = (totalMonthlyIncome * (state.targetSavingsPercentage || 20)) / 100;
  const actualSavingsCapacity = Math.max(0, netMonthlyCashflow);

  // 9. Debt to Income Ratio (DTI) = (Monthly Debt Cuotas / Total Monthly Income) * 100
  const debtToIncomeRatio = totalMonthlyIncome > 0 ? (totalMonthlyDebtCuotas / totalMonthlyIncome) * 100 : 0;

  // 10. Total Monthly Commitment (Gastos fijos + Cuotas)
  const totalMonthlyCommitted = totalMonthlyFixedExpenses + totalMonthlyDebtCuotas;
  const commitmentRatio = totalMonthlyIncome > 0 ? (totalMonthlyCommitted / totalMonthlyIncome) * 100 : 0;

  // 11. Health score (0 to 100)
  let healthScore = 85;
  if (debtToIncomeRatio > 40) healthScore -= 30;
  else if (debtToIncomeRatio > 25) healthScore -= 15;
  if (commitmentRatio > 80) healthScore -= 20;
  else if (commitmentRatio > 65) healthScore -= 10;
  if (netMonthlyCashflow <= 0) healthScore -= 30;
  healthScore = Math.max(10, Math.min(100, Math.round(healthScore)));

  return {
    totalMonthlyIncome,
    totalMonthlyFixedExpenses,
    totalMonthlyDebtCuotas,
    totalOutstandingDebt,
    totalDebitCash,
    totalCreditLimit,
    totalCreditUsed,
    totalCreditAvailable,
    netMonthlyCashflow,
    targetSavingsAmount,
    actualSavingsCapacity,
    debtToIncomeRatio: Math.round(debtToIncomeRatio * 10) / 10,
    commitmentRatio: Math.round(commitmentRatio * 10) / 10,
    healthScore,
    activeDebtsCount: activeDebts.length,
  };
}
