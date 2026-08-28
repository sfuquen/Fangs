import React, { useState } from 'react';
import { QuickNote, AppWorkspaceState } from '../../types';
import {
  FileText,
  Plus,
  Pin,
  Trash2,
  Edit3,
  CheckSquare,
  Sparkles,
  Tag,
  Check,
  X,
  Search,
} from 'lucide-react';

interface NotionNotesProps {
  state: AppWorkspaceState;
  onUpdateState: (updater: (prev: AppWorkspaceState) => AppWorkspaceState) => void;
}

export const NotionNotes: React.FC<NotionNotesProps> = ({ state, onUpdateState }) => {
  const [selectedNoteId, setSelectedNoteId] = useState<string>(state.notes[0]?.id || '');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const selectedNote = state.notes.find((n) => n.id === selectedNoteId) || state.notes[0];

  const handleCreateNote = () => {
    const newNote: QuickNote = {
      id: `note-${Date.now()}`,
      title: 'Nueva Página de Notas',
      content: `# Nueva Página Notion\n\n- [ ] Tarea 1\n- [ ] Tarea 2\n\nEscribe aquí tus ideas de producción, finanzas o proyectos personales...`,
      category: 'general',
      pinned: false,
      updatedAt: new Date().toISOString().split('T')[0],
    };
    onUpdateState((prev) => ({
      ...prev,
      notes: [newNote, ...prev.notes],
    }));
    setSelectedNoteId(newNote.id);
    setIsEditing(true);
  };

  const handleUpdateNote = (id: string, updates: Partial<QuickNote>) => {
    onUpdateState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString().split('T')[0] } : n)),
    }));
  };

  const handleDeleteNote = (id: string) => {
    if (confirm('¿Eliminar esta página de notas?')) {
      onUpdateState((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== id),
      }));
      const remaining = state.notes.filter((n) => n.id !== id);
      if (remaining.length > 0) setSelectedNoteId(remaining[0].id);
    }
  };

  const handleTogglePin = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)),
    }));
  };

  const filteredNotes = state.notes.filter((n) => {
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || n.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div id="notion-notes-view" className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs tracking-wider uppercase">
            <FileText className="w-4 h-4" />
            <span>Notion Workspace & Scratchpad</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Páginas & Notas de Organización
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Documentación rápida, checklists de mezcla, objetivos trimestrales y apuntes personales.
          </p>
        </div>

        <button
          onClick={handleCreateNote}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition active:scale-95"
        >
          <Plus className="w-4 h-4" /> Nueva Página Notion
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Notes List Sidebar */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar notas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[11px]">
            {['all', 'finance', 'music_ideas', 'general'].map((c) => (
              <button
                key={c}
                onClick={() => setCategoryFilter(c)}
                className={`px-2.5 py-1 rounded-lg capitalize whitespace-nowrap font-medium transition ${
                  categoryFilter === c ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900 bg-slate-100'
                }`}
              >
                {c === 'all' ? 'Todas' : c.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="space-y-2 max-h-[550px] overflow-y-auto pr-1">
            {filteredNotes.map((note) => {
              const isSelected = selectedNote?.id === note.id;
              return (
                <div
                  key={note.id}
                  onClick={() => {
                    setSelectedNoteId(note.id);
                    setIsEditing(false);
                  }}
                  className={`p-3 rounded-xl border transition cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'bg-indigo-50/70 border-indigo-300 shadow-2xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{note.title}</h4>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTogglePin(note.id);
                      }}
                      className={`p-0.5 transition ${note.pinned ? 'text-indigo-600' : 'text-slate-300 hover:text-slate-500'}`}
                    >
                      <Pin className="w-3 h-3 fill-current" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                    {note.content.replace(/^#+\s+/gm, '')}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 font-mono">
                    <span className="capitalize">{note.category.replace('_', ' ')}</span>
                    <span>{note.updatedAt}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Note Detail / Editor */}
        {selectedNote ? (
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <select
                  value={selectedNote.category}
                  onChange={(e) => handleUpdateNote(selectedNote.id, { category: e.target.value as QuickNote['category'] })}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-indigo-700 font-semibold capitalize focus:outline-none focus:border-indigo-500"
                >
                  <option value="general">General</option>
                  <option value="finance">Finanzas & Cuotas</option>
                  <option value="music_ideas">Ideas FL Studio</option>
                  <option value="todo">Tareas Pendientes</option>
                </select>
                <span className="text-xs text-slate-400 font-mono">Actualizado: {selectedNote.updatedAt}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    isEditing ? 'bg-indigo-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" /> {isEditing ? 'Vista Previa' : 'Editar'}
                </button>
                <button
                  onClick={() => handleDeleteNote(selectedNote.id)}
                  className="p-1.5 bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 rounded-xl transition"
                  title="Eliminar Página"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {isEditing ? (
              <div className="space-y-4">
                <input
                  type="text"
                  value={selectedNote.title}
                  onChange={(e) => handleUpdateNote(selectedNote.id, { title: e.target.value })}
                  placeholder="Título de la página..."
                  className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-base font-bold text-slate-900 focus:outline-none focus:border-indigo-500 shadow-2xs"
                />
                <textarea
                  rows={14}
                  value={selectedNote.content}
                  onChange={(e) => handleUpdateNote(selectedNote.id, { content: e.target.value })}
                  placeholder="Escribe en formato Markdown (# Título, - [ ] Tareas, etc.)..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-4 text-xs font-mono text-slate-800 leading-relaxed focus:outline-none focus:border-indigo-500 shadow-2xs"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">{selectedNote.title}</h2>
                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-sans">
                  {selectedNote.content}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="lg:col-span-8 text-center py-20 bg-slate-50 rounded-2xl border border-slate-200 p-6">
            <p className="text-xs text-slate-500">Selecciona o crea una nota para comenzar.</p>
          </div>
        )}
      </div>
    </div>
  );
};
