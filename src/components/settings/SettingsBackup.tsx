import React, { useRef, useState } from 'react';
import { AppWorkspaceState, CurrencyCode } from '../../types';
import { DEFAULT_INITIAL_STATE } from '../../utils/storage';
import {
  Settings,
  Download,
  Upload,
  RotateCcw,
  CheckCircle2,
  DollarSign,
  User,
  Shield,
  Layers,
  Sparkles,
  Save,
} from 'lucide-react';

interface SettingsBackupProps {
  state: AppWorkspaceState;
  onUpdateState: (updater: (prev: AppWorkspaceState) => AppWorkspaceState) => void;
}

const CURRENCIES: { code: CurrencyCode; symbol: string; label: string }[] = [
  { code: 'USD', symbol: '$', label: 'USD ($) - Dólar Estadounidense' },
  { code: 'COP', symbol: '$', label: 'COP ($) - Peso Colombiano' },
  { code: 'EUR', symbol: '€', label: 'EUR (€) - Euro' },
  { code: 'MXN', symbol: '$', label: 'MXN ($) - Peso Mexicano' },
  { code: 'ARS', symbol: '$', label: 'ARS ($) - Peso Argentino' },
  { code: 'CLP', symbol: '$', label: 'CLP ($) - Peso Chileno' },
  { code: 'BRL', symbol: 'R$', label: 'BRL (R$) - Real Brasileño' },
];

export const SettingsBackup: React.FC<SettingsBackupProps> = ({ state, onUpdateState }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [nameInput, setNameInput] = useState(state.userName);
  const [savingsTarget, setSavingsTarget] = useState(state.targetSavingsPercentage || 25);

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `omnidesk_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && Array.isArray(parsed.cards) && Array.isArray(parsed.debts)) {
          onUpdateState(() => ({ ...DEFAULT_INITIAL_STATE, ...parsed }));
          alert('¡Copia de seguridad importada con éxito!');
        } else {
          alert('El archivo no tiene el formato válido de OmniDesk.');
        }
      } catch (err) {
        alert('Error al leer el archivo JSON.');
      }
    };
    reader.readAsText(file);
  };

  const handleCurrencyChange = (code: CurrencyCode) => {
    const curr = CURRENCIES.find((c) => c.code === code);
    if (!curr) return;
    onUpdateState((prev) => ({
      ...prev,
      currency: curr.code,
      currencySymbol: curr.symbol,
    }));
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateState((prev) => ({
      ...prev,
      userName: nameInput,
      targetSavingsPercentage: savingsTarget,
    }));
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleResetData = () => {
    if (confirm('¿Restablecer todos los datos a la plantilla inicial de demostración?')) {
      onUpdateState(() => DEFAULT_INITIAL_STATE);
    }
  };

  return (
    <div id="settings-backup-view" className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs tracking-wider uppercase">
            <Settings className="w-4 h-4" />
            <span>Configuración del Sistema & Tauri Desktop Backup</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Preferencias & Exportación
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Personaliza tu moneda, perfil y gestiona copias de seguridad locales (.JSON) para tu entorno Tauri/Electron.
          </p>
        </div>
      </div>

      {/* Profile & Currency Form */}
      <form onSubmit={handleSaveProfile} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-xs">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <User className="w-4 h-4 text-indigo-600" /> Perfil & Moneda
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-700 mb-1 font-semibold">Nombre de Usuario / Productor</label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-indigo-500 shadow-2xs"
            />
          </div>

          <div>
            <label className="block text-slate-700 mb-1 font-semibold">Moneda del Sistema</label>
            <select
              value={state.currency}
              onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
              className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-indigo-500 shadow-2xs"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <label className="text-slate-700 font-semibold">Meta de Ahorro Mensual (% de tus ingresos)</label>
            <span className="font-mono font-bold text-indigo-600">{savingsTarget}%</span>
          </div>
          <input
            type="range"
            min={5}
            max={60}
            step={5}
            value={savingsTarget}
            onChange={(e) => setSavingsTarget(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          {saveSuccess ? (
            <span className="text-xs text-emerald-600 flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="w-4 h-4" /> Cambios guardados correctamente
            </span>
          ) : (
            <span className="text-xs text-slate-500">Los cambios se guardan localmente en tu navegador / app.</span>
          )}

          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition"
          >
            <Save className="w-3.5 h-3.5" /> Guardar Perfil
          </button>
        </div>
      </form>

      {/* Backup and Local Persistence */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-xs">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-600" /> Copias de Seguridad (Tauri / Electron Ready)
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          Exporta tu base de datos completa con tus tarjetas, cuotas pendientes, ingresos fijos, proyectos FL Studio y notas de Notion en formato .JSON para transportarlo entre dispositivos o compilar con Tauri/Electron.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={handleExportJSON}
            className="flex items-center justify-center gap-2 p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 transition group shadow-2xs"
          >
            <Download className="w-4 h-4 text-indigo-600 group-hover:-translate-y-0.5 transition" />
            Descargar Copia de Seguridad (.JSON)
          </button>

          <div>
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 transition group shadow-2xs"
            >
              <Upload className="w-4 h-4 text-emerald-600 group-hover:-translate-y-0.5 transition" />
              Restaurar desde Archivo (.JSON)
            </button>
          </div>
        </div>
      </div>

      {/* Danger Zone: Reset */}
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-rose-800">Restablecer Datos de Demostración</h4>
          <p className="text-xs text-rose-700/80 mt-0.5">
            Vuelve a cargar los datos de ejemplo con tarjetas, cuotas de instrumentos y proyectos musicales.
          </p>
        </div>
        <button
          onClick={handleResetData}
          className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-rose-100 border border-rose-300 text-rose-700 rounded-xl text-xs font-bold transition shadow-2xs"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Restaurar Demo
        </button>
      </div>
    </div>
  );
};
