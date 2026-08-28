import React, { useState, useEffect } from 'react';
import { FLProject, FLProjectStage, AppWorkspaceState } from '../../types';
import { audioEngine } from '../../utils/audioEngine';
import {
  Music,
  Play,
  Pause,
  Sliders,
  Plus,
  Radio,
  Clock,
  Sparkles,
  Volume2,
  VolumeX,
  Tag,
  CheckCircle2,
  Circle,
  FileCode,
  FolderOpen,
  Star,
  Search,
  Filter,
  Layers,
  Activity,
  Edit2,
  Trash2,
  X,
  UploadCloud,
  Headphones,
  Check,
} from 'lucide-react';

interface FLStudioHubProps {
  state: AppWorkspaceState;
  onUpdateState: (updater: (prev: AppWorkspaceState) => AppWorkspaceState) => void;
}

const STAGES: { key: FLProjectStage; label: string; color: string }[] = [
  { key: 'idea', label: '1. Idea / Beat Loop', color: 'border-amber-200 bg-amber-50 text-amber-800' },
  { key: 'arrangement', label: '2. Arreglo & Estructura', color: 'border-blue-200 bg-blue-50 text-blue-800' },
  { key: 'recording', label: '3. Voces / Tracking', color: 'border-purple-200 bg-purple-50 text-purple-800' },
  { key: 'mixing', label: '4. Mezcla & EQ', color: 'border-indigo-200 bg-indigo-50 text-indigo-800' },
  { key: 'mastering', label: '5. Mastering Final', color: 'border-pink-200 bg-pink-50 text-pink-800' },
  { key: 'ready', label: '6. Listo / Publicado', color: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
];

export const FLStudioHub: React.FC<FLStudioHubProps> = ({ state, onUpdateState }) => {
  const [activeTab, setActiveTab] = useState<'board' | 'table'>('board');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(state.flProjects[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [genreFilter, setGenreFilter] = useState<string>('all');

  // Audio Player State
  const [playingProjectId, setPlayingProjectId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [stemsState, setStemsState] = useState({ kick: true, drums: true, bass: true, synth: true });

  // Modal / Drawer state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<FLProject | null>(null);

  // Form State
  const [projectForm, setProjectForm] = useState<Partial<FLProject>>({
    title: '',
    artist: state.userName || 'Simon',
    bpm: 140,
    musicalKey: 'C Minor (Cm)',
    genre: 'Trap',
    stage: 'idea',
    color: '#6366f1',
    flpFileName: 'New_Track_v1.flp',
    fileSizeMb: 85.0,
    synthAudioPreset: 'trap_808',
    pluginsUsed: ['Serum', 'FabFilter Pro-Q 3'],
    collaborators: [],
    stemsChecklist: [
      { id: '1', name: 'Kick & 808 Sub', isReady: true },
      { id: '2', name: 'Melody Leads / Synths', isReady: true },
      { id: '3', name: 'Drums / Snares / Hi-Hats', isReady: false },
      { id: '4', name: 'Vocals', isReady: false },
    ],
    versions: [{ version: 'v1.0', date: new Date().toISOString().split('T')[0], notes: 'Creación de proyecto en FL Studio' }],
    notes: '',
    rating: 4,
    timeSpentHours: 2.0,
    isFavorite: false,
    tags: ['Nuevo', 'Beat'],
  });

  // Audio callback registration
  useEffect(() => {
    audioEngine.setOnStepCallback((step) => {
      setCurrentStep(step);
    });
    return () => {
      audioEngine.stop();
    };
  }, []);

  const selectedProject = state.flProjects.find((p) => p.id === selectedProjectId) || state.flProjects[0];

  const handlePlayToggle = (project: FLProject) => {
    if (playingProjectId === project.id) {
      audioEngine.stop();
      setPlayingProjectId(null);
    } else {
      audioEngine.play(project.synthAudioPreset, project.bpm);
      setPlayingProjectId(project.id);
    }
  };

  const handleToggleStem = (stem: 'kick' | 'drums' | 'bass' | 'synth') => {
    const nextVal = !stemsState[stem];
    audioEngine.setStem(stem, nextVal);
    setStemsState((prev) => ({ ...prev, [stem]: nextVal }));
  };

  const handleOpenAdd = () => {
    setEditingProject(null);
    setProjectForm({
      title: '',
      artist: state.userName || 'Simon',
      bpm: 140,
      musicalKey: 'C Minor (Cm)',
      genre: 'Trap',
      stage: 'idea',
      color: '#6366f1',
      flpFileName: 'Project_FL_v1.flp',
      fileSizeMb: 75.0,
      synthAudioPreset: 'trap_808',
      pluginsUsed: ['Serum', 'FabFilter Pro-Q 3'],
      collaborators: [],
      stemsChecklist: [
        { id: '1', name: 'Kick & 808 Sub', isReady: true },
        { id: '2', name: 'Melody Leads / Plucks', isReady: false },
        { id: '3', name: 'Drums / Snares / Hi-Hats', isReady: false },
      ],
      versions: [{ version: 'v1.0', date: new Date().toISOString().split('T')[0], notes: 'Inicio' }],
      notes: '',
      rating: 4,
      timeSpentHours: 2.0,
      isFavorite: false,
      tags: ['Beat', '2026'],
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (project: FLProject) => {
    setEditingProject(project);
    setProjectForm(project);
    setIsAddModalOpen(true);
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.title) return;

    if (editingProject) {
      onUpdateState((prev) => ({
        ...prev,
        flProjects: prev.flProjects.map((p) => (p.id === editingProject.id ? ({ ...p, ...projectForm, updatedAt: new Date().toISOString().split('T')[0] } as FLProject) : p)),
      }));
    } else {
      const newProj: FLProject = {
        id: `flp-${Date.now()}`,
        title: projectForm.title || 'Untitled FLP',
        artist: projectForm.artist || 'Simon',
        bpm: Number(projectForm.bpm) || 140,
        musicalKey: projectForm.musicalKey || 'C Minor (Cm)',
        genre: (projectForm.genre as FLProject['genre']) || 'Trap',
        stage: (projectForm.stage as FLProjectStage) || 'idea',
        color: projectForm.color || '#6366f1',
        flpFileName: projectForm.flpFileName || `${projectForm.title?.replace(/\s+/g, '_')}_v1.flp`,
        fileSizeMb: Number(projectForm.fileSizeMb) || 50,
        synthAudioPreset: projectForm.synthAudioPreset || 'trap_808',
        pluginsUsed: projectForm.pluginsUsed || ['Serum'],
        collaborators: projectForm.collaborators || [],
        stemsChecklist: projectForm.stemsChecklist || [],
        versions: projectForm.versions || [{ version: 'v1.0', date: new Date().toISOString().split('T')[0], notes: 'Inicio' }],
        notes: projectForm.notes || '',
        rating: Number(projectForm.rating) || 4,
        timeSpentHours: Number(projectForm.timeSpentHours) || 1,
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        isFavorite: !!projectForm.isFavorite,
        tags: projectForm.tags || ['FL Studio'],
      };
      onUpdateState((prev) => ({
        ...prev,
        flProjects: [newProj, ...prev.flProjects],
      }));
      setSelectedProjectId(newProj.id);
    }
    setIsAddModalOpen(false);
  };

  const handleDeleteProject = (id: string) => {
    if (confirm('¿Eliminar este proyecto del repertorio FL Studio?')) {
      if (playingProjectId === id) {
        audioEngine.stop();
        setPlayingProjectId(null);
      }
      onUpdateState((prev) => ({
        ...prev,
        flProjects: prev.flProjects.filter((p) => p.id !== id),
      }));
    }
  };

  const handleToggleStemItem = (projectId: string, stemId: string) => {
    onUpdateState((prev) => ({
      ...prev,
      flProjects: prev.flProjects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          stemsChecklist: p.stemsChecklist.map((st) => (st.id === stemId ? { ...st, isReady: !st.isReady } : st)),
        };
      }),
    }));
  };

  const handleAddStemItem = (projectId: string, stemName: string) => {
    if (!stemName.trim()) return;
    onUpdateState((prev) => ({
      ...prev,
      flProjects: prev.flProjects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          stemsChecklist: [...p.stemsChecklist, { id: `st-${Date.now()}`, name: stemName, isReady: false }],
        };
      }),
    }));
  };

  const handleUpdateStage = (projectId: string, newStage: FLProjectStage) => {
    onUpdateState((prev) => ({
      ...prev,
      flProjects: prev.flProjects.map((p) => (p.id === projectId ? { ...p, stage: newStage } : p)),
    }));
  };

  const handleToggleFavorite = (projectId: string) => {
    onUpdateState((prev) => ({
      ...prev,
      flProjects: prev.flProjects.map((p) => (p.id === projectId ? { ...p, isFavorite: !p.isFavorite } : p)),
    }));
  };

  // Mock .flp File Drag and Drop Parser
  const handleDropFLP = (e: React.DragEvent) => {
    e.preventDefault();
    const files: File[] = Array.from(e.dataTransfer.files);
    const flpFile = files.find((f: File) => f.name.endsWith('.flp') || f.name.endsWith('.wav') || f.name.endsWith('.mp3'));
    if (flpFile) {
      const cleanTitle = flpFile.name.replace(/\.(flp|wav|mp3)$/i, '').replace(/_/g, ' ');
      const newProj: FLProject = {
        id: `flp-${Date.now()}`,
        title: cleanTitle,
        artist: state.userName,
        bpm: 140,
        musicalKey: 'C Minor (Cm)',
        genre: 'Trap',
        stage: 'idea',
        color: '#6366f1',
        flpFileName: flpFile.name,
        fileSizeMb: Math.round((flpFile.size / (1024 * 1024)) * 10) / 10 || 45.2,
        synthAudioPreset: 'trap_808',
        pluginsUsed: ['Serum', 'FabFilter Pro-Q 3'],
        collaborators: [],
        stemsChecklist: [
          { id: '1', name: 'Kick & 808 Sub', isReady: true },
          { id: '2', name: 'Melody Chords', isReady: true },
        ],
        versions: [{ version: 'v1.0', date: new Date().toISOString().split('T')[0], notes: 'Importado de Electron / Local' }],
        notes: 'Archivo importado desde tu carpeta de proyectos FL Studio.',
        rating: 4,
        timeSpentHours: 1.0,
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        isFavorite: false,
        tags: ['Importado', 'FL Studio'],
      };
      onUpdateState((prev) => ({
        ...prev,
        flProjects: [newProj, ...prev.flProjects],
      }));
      setSelectedProjectId(newProj.id);
    }
  };

  const filteredProjects = state.flProjects.filter((p) => {
    const matchQuery = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchGenre = genreFilter === 'all' || p.genre === genreFilter;
    return matchQuery && matchGenre;
  });

  return (
    <div id="fl-studio-hub-view" className="space-y-8 max-w-7xl mx-auto" onDragOver={(e) => e.preventDefault()} onDrop={handleDropFLP}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs tracking-wider uppercase">
            <Music className="w-4 h-4" />
            <span>Repertorio de Producción & FL Studio Hub</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Proyectos FL Studio & Canciones
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Organiza tus archivos .flp, stems de mezcla, BPM, plugins y previsualiza sintetizadores en tiempo real.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-100 border border-slate-200 p-1 rounded-xl flex items-center gap-1">
            <button
              onClick={() => setActiveTab('board')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'board' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> Tablero Notion
            </button>
            <button
              onClick={() => setActiveTab('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" /> Lista & Stems
            </button>
          </div>

          <button
            id="flp-add-project-btn"
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition active:scale-95"
          >
            <Plus className="w-4 h-4" /> Nuevo Track .FLP
          </button>
        </div>
      </div>

      {/* Floating Audio Sequencer & Stem Control Bar if playing */}
      {playingProjectId && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4 animate-fade-in text-white">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => {
                audioEngine.stop();
                setPlayingProjectId(null);
              }}
              className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-md shadow-indigo-600/40"
            >
              <Pause className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-bold text-white">
                  {state.flProjects.find((p) => p.id === playingProjectId)?.title}
                </span>
              </div>
              <span className="text-[10px] font-mono text-indigo-300">
                {state.flProjects.find((p) => p.id === playingProjectId)?.bpm} BPM • {state.flProjects.find((p) => p.id === playingProjectId)?.musicalKey} • Procedural Synth Engine
              </span>
            </div>
          </div>

          {/* 16-Step Audio Visualizer Grid */}
          <div className="flex items-center gap-1 bg-slate-950 p-2 rounded-xl border border-slate-800">
            {Array.from({ length: 16 }).map((_, i) => (
              <div
                key={i}
                className={`w-2 sm:w-3.5 h-6 rounded-sm transition-all duration-75 ${
                  currentStep === i
                    ? 'bg-indigo-400 scale-y-125 shadow-md shadow-indigo-400/80'
                    : i % 4 === 0
                    ? 'bg-slate-700'
                    : 'bg-slate-800'
                }`}
              />
            ))}
          </div>

          {/* Stem Toggles (Kick, Drums, Bass, Synth) */}
          <div className="flex items-center gap-1.5 text-xs bg-slate-950/80 p-1 rounded-xl border border-slate-800">
            {(['kick', 'drums', 'bass', 'synth'] as const).map((stem) => (
              <button
                key={stem}
                onClick={() => handleToggleStem(stem)}
                className={`px-2.5 py-1 rounded-lg font-mono text-[10px] font-bold uppercase transition ${
                  stemsState[stem]
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-900 text-slate-500 hover:text-slate-300'
                }`}
              >
                {stem}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por título, tag o artista..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 shadow-2xs"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto text-xs pb-1 sm:pb-0">
          <span className="text-slate-500 font-medium">Género:</span>
          {['all', 'Trap', 'Synthwave', 'Lo-Fi', 'Reggaeton', 'House'].map((g) => (
            <button
              key={g}
              onClick={() => setGenreFilter(g)}
              className={`px-3 py-1.5 rounded-lg font-medium transition whitespace-nowrap ${
                genreFilter === g
                  ? 'bg-indigo-600 text-white shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
              }`}
            >
              {g === 'all' ? 'Todos' : g}
            </button>
          ))}
        </div>
      </div>

      {/* Main View: Board Mode (Notion Kanban) */}
      {activeTab === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 items-start">
          {STAGES.map((stage) => {
            const stageProjects = filteredProjects.filter((p) => p.stage === stage.key);
            return (
              <div
                key={stage.key}
                className="bg-slate-100/70 border border-slate-200/90 rounded-2xl p-3 space-y-3 min-h-[500px]"
              >
                <div className={`p-2 rounded-xl border text-xs font-bold text-center ${stage.color}`}>
                  {stage.label} ({stageProjects.length})
                </div>

                <div className="space-y-3">
                  {stageProjects.map((project) => {
                    const isPlaying = playingProjectId === project.id;
                    const readyStemsCount = project.stemsChecklist.filter((st) => st.isReady).length;
                    const totalStems = project.stemsChecklist.length;

                    return (
                      <div
                        key={project.id}
                        onClick={() => setSelectedProjectId(project.id)}
                        className={`bg-white border rounded-xl p-3.5 space-y-2.5 cursor-pointer transition shadow-2xs group ${
                          selectedProjectId === project.id
                            ? 'border-indigo-600 ring-2 ring-indigo-600/20'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{project.title}</h4>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleFavorite(project.id);
                            }}
                            className={`p-0.5 transition ${
                              project.isFavorite ? 'text-amber-500' : 'text-slate-300 hover:text-slate-500'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                          <span className="text-indigo-600 font-semibold">{project.bpm} BPM</span>
                          <span>{project.musicalKey}</span>
                        </div>

                        {/* Stems status & Play preview */}
                        <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                          <div className="flex items-center gap-1 text-[10px] text-slate-500">
                            <span className="font-semibold text-slate-700">{readyStemsCount}/{totalStems}</span>
                            <span>stems</span>
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePlayToggle(project);
                            }}
                            className={`p-1.5 rounded-lg transition ${
                              isPlaying
                                ? 'bg-indigo-600 text-white animate-pulse'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                            title="Previsualizar Beat procedural"
                          >
                            {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table / Stems View */
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="p-3.5">Título / Archivo .FLP</th>
                  <th className="p-3.5">Género</th>
                  <th className="p-3.5">BPM / Escala</th>
                  <th className="p-3.5">Etapa (Stage)</th>
                  <th className="p-3.5">Stems Listos</th>
                  <th className="p-3.5">Plugins Clave</th>
                  <th className="p-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredProjects.map((p) => {
                  const isPlaying = playingProjectId === p.id;
                  const readyStems = p.stemsChecklist.filter((st) => st.isReady).length;

                  return (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedProjectId(p.id)}
                      className={`hover:bg-slate-50 cursor-pointer transition ${
                        selectedProjectId === p.id ? 'bg-indigo-50/50' : ''
                      }`}
                    >
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{p.title}</div>
                        <div className="text-[10px] font-mono text-slate-500">{p.flpFileName} ({p.fileSizeMb}MB)</div>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 rounded text-[10px] font-medium">
                          {p.genre}
                        </span>
                      </td>
                      <td className="p-3.5 font-mono text-slate-700">
                        {p.bpm} BPM • {p.musicalKey}
                      </td>
                      <td className="p-3.5">
                        <select
                          value={p.stage}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleUpdateStage(p.id, e.target.value as FLProjectStage)}
                          className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-[11px] text-slate-800 focus:outline-none focus:border-indigo-500"
                        >
                          {STAGES.map((s) => (
                            <option key={s.key} value={s.key}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3.5">
                        <span className="font-mono font-semibold text-emerald-600">
                          {readyStems}/{p.stemsChecklist.length}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="flex gap-1 flex-wrap max-w-xs">
                          {p.pluginsUsed.slice(0, 2).map((plug, i) => (
                            <span key={i} className="text-[10px] bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-slate-600">
                              {plug}
                            </span>
                          ))}
                          {p.pluginsUsed.length > 2 && (
                            <span className="text-[10px] text-slate-400">+{p.pluginsUsed.length - 2}</span>
                          )}
                        </div>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePlayToggle(p);
                          }}
                          className={`p-2 rounded-xl transition mr-2 ${
                            isPlaying ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Selected Project Inspector & Stems Checklist Drawer */}
      {selectedProject && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-indigo-600 uppercase tracking-wide">
                  FL STUDIO PROJECT INSPECTOR
                </span>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-mono border border-slate-200">
                  {selectedProject.flpFileName}
                </span>
              </div>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{selectedProject.title}</h3>
              <p className="text-xs text-slate-500">
                Artista: {selectedProject.artist} • Creado el {selectedProject.createdAt} • {selectedProject.timeSpentHours} hrs de producción
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePlayToggle(selectedProject)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs transition ${
                  playingProjectId === selectedProject.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200'
                }`}
              >
                {playingProjectId === selectedProject.id ? (
                  <>
                    <Pause className="w-4 h-4" /> Detener Audio
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" /> Previsualizar Beat
                  </>
                )}
              </button>
              <button
                onClick={() => handleOpenEdit(selectedProject)}
                className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl border border-slate-200 transition"
                title="Editar Proyecto"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDeleteProject(selectedProject.id)}
                className="p-2 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 rounded-xl border border-slate-200 transition"
                title="Eliminar Proyecto"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Left: Stems Checklist */}
            <div className="md:col-span-6 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Checklist de Stems de Audio & Mezcla
                </h4>
              </div>

              <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                {selectedProject.stemsChecklist.map((st) => (
                  <div
                    key={st.id}
                    onClick={() => handleToggleStemItem(selectedProject.id, st.id)}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200 hover:border-slate-300 cursor-pointer transition select-none shadow-2xs"
                  >
                    <div className="flex items-center gap-2 text-xs">
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center border transition ${
                          st.isReady
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {st.isReady && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className={st.isReady ? 'line-through text-slate-400 font-medium' : 'text-slate-800 font-medium'}>
                        {st.name}
                      </span>
                    </div>
                    <span className={`text-[10px] font-mono font-semibold ${st.isReady ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {st.isReady ? 'Listo' : 'Pendiente'}
                    </span>
                  </div>
                ))}

                {/* Add Stem Input */}
                <div className="pt-2 border-t border-slate-200">
                  <input
                    type="text"
                    placeholder="+ Agregar nuevo stem (ej. Vocal FX, Sub Bass)..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleAddStemItem(selectedProject.id, (e.target as HTMLInputElement).value);
                        (e.target as HTMLInputElement).value = '';
                      }
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 shadow-2xs"
                  />
                </div>
              </div>
            </div>

            {/* Right: VST Plugins & Version History */}
            <div className="md:col-span-6 space-y-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Plugins VST Utilizados
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.pluginsUsed.map((plug, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-indigo-700 font-medium"
                    >
                      🎛️ {plug}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Historial de Versiones (.flp)
                </h4>
                <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200 max-h-36 overflow-y-auto">
                  {selectedProject.versions.map((ver, i) => (
                    <div key={i} className="text-xs text-slate-600 border-b border-slate-200/80 pb-1.5 last:border-0">
                      <div className="flex items-center justify-between font-mono">
                        <span className="font-bold text-slate-900">{ver.version}</span>
                        <span className="text-[10px] text-slate-400">{ver.date}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">{ver.notes}</p>
                    </div>
                  ))}
                </div>
              </div>

              {selectedProject.notes && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-600 italic">
                  "{selectedProject.notes}"
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit FL Project Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl p-6 space-y-4 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingProject ? 'Editar Track FL Studio' : 'Registrar Nuevo Proyecto .FLP'}
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Título del Track</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Midnight Trap 808"
                  value={projectForm.title || ''}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Tempo (BPM)</label>
                  <input
                    type="number"
                    min={40}
                    max={240}
                    required
                    value={projectForm.bpm ?? 140}
                    onChange={(e) => setProjectForm({ ...projectForm, bpm: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Escala / Tonalidad</label>
                  <input
                    type="text"
                    placeholder="Cm, D# Major, etc."
                    value={projectForm.musicalKey || ''}
                    onChange={(e) => setProjectForm({ ...projectForm, musicalKey: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Género</label>
                  <select
                    value={projectForm.genre}
                    onChange={(e) => setProjectForm({ ...projectForm, genre: e.target.value as FLProject['genre'] })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Trap">Trap</option>
                    <option value="House">House</option>
                    <option value="Lo-Fi">Lo-Fi</option>
                    <option value="Reggaeton">Reggaeton</option>
                    <option value="Drill">Drill</option>
                    <option value="Synthwave">Synthwave</option>
                    <option value="Hyperpop">Hyperpop</option>
                    <option value="Other">Otro</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Etapa de Producción</label>
                  <select
                    value={projectForm.stage}
                    onChange={(e) => setProjectForm({ ...projectForm, stage: e.target.value as FLProjectStage })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  >
                    {STAGES.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Preset de Audio WebAudio</label>
                  <select
                    value={projectForm.synthAudioPreset}
                    onChange={(e) =>
                      setProjectForm({
                        ...projectForm,
                        synthAudioPreset: e.target.value as FLProject['synthAudioPreset'],
                      })
                    }
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="trap_808">Trap 808 Beats</option>
                    <option value="house_groove">House 4x4 Groove</option>
                    <option value="lofi_chill">Lo-Fi Jazz Rhodes</option>
                    <option value="synthwave_retro">Synthwave 80s Arp</option>
                    <option value="reggaeton_beat">Reggaeton Dembow</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Nombre de Archivo .FLP</label>
                <input
                  type="text"
                  placeholder="Midnight_Mix_v1.flp"
                  value={projectForm.flpFileName || ''}
                  onChange={(e) => setProjectForm({ ...projectForm, flpFileName: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Notas de Mezcla / Ideas</label>
                <textarea
                  rows={2}
                  placeholder="Detalles sobre sidechain, ecualización, ideas de vocalistas..."
                  value={projectForm.notes || ''}
                  onChange={(e) => setProjectForm({ ...projectForm, notes: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium"
                >
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-xs">
                  {editingProject ? 'Guardar Cambios' : 'Crear Track'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
