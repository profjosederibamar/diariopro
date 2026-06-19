import React, { useState } from 'react';
import { EbdDatabase, ImportantDate } from '../types';
import { Calendar, Plus, Edit2, Trash2, Clock, AlertCircle, FileText, Search } from 'lucide-react';
import Modal from './Modal';

interface CalendarPanelProps {
  db: EbdDatabase;
  onUpdateImportantDates: (updatedDates: ImportantDate[]) => void;
}

export default function CalendarPanel({ db, onUpdateImportantDates }: CalendarPanelProps) {
  const importantDates = db.importantDates || [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDate, setEditingDate] = useState<ImportantDate | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ id: string; event: string } | null>(null);

  // Form states
  const [dateStr, setDateStr] = useState('');
  const [event, setEvent] = useState('');
  const [notes, setNotes] = useState('');

  // Filter and search
  const [searchQuery, setSearchQuery] = useState('');
  const [upcomingOnly, setUpcomingOnly] = useState(false);

  const handleCreateNew = () => {
    setEditingDate(null);
    setDateStr(new Date().toISOString().split('T')[0]);
    setEvent('');
    setNotes('');
    setIsModalOpen(true);
  };

  const handleEdit = (d: ImportantDate) => {
    setEditingDate(d);
    setDateStr(d.date);
    setEvent(d.event);
    setNotes(d.notes || '');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateStr || !event.trim()) return;

    let updatedList: ImportantDate[];

    if (editingDate) {
      updatedList = importantDates.map(item => 
        item.id === editingDate.id ? { ...item, date: dateStr, event: event.trim(), notes: notes.trim() } : item
      );
    } else {
      const newDate: ImportantDate = {
        id: `date-${Date.now()}`,
        date: dateStr,
        event: event.trim(),
        notes: notes.trim()
      };
      updatedList = [...importantDates, newDate];
    }

    // Sort by date ascending
    updatedList.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    onUpdateImportantDates(updatedList);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    const updatedList = importantDates.filter(item => item.id !== id);
    onUpdateImportantDates(updatedList);
    setDeleteConfirmation(null);
  };

  // Helper to calculate days remaining
  const getDaysDiff = (dateString: string) => {
    const target = new Date(dateString + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Filtered list
  const filteredDates = importantDates.filter(item => {
    const matchesSearch = item.event.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (item.notes && item.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (upcomingOnly) {
      const remainingDays = getDaysDiff(item.date);
      return matchesSearch && remainingDays >= 0;
    }
    return matchesSearch;
  });

  return (
    <div id="calendar-panel" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs font-sans select-none animate-fadeIn">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-slate-100 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Calendar className="w-5.5 h-5.5 text-amber-500" />
            Datas Importantes do Calendário Escolar
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Planejamento cronológico do ano letivo de Ensino Médio, reuniões, conselhos e eventos especiais.
          </p>
        </div>
        <button
          onClick={handleCreateNew}
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer self-stretch md:self-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          Adicionar Data Importante
        </button>
      </div>

      {/* Search and control bar */}
      <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Pesquisar eventos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-amber-500 outline-none font-semibold text-slate-700"
          />
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 select-none">
          <label className="inline-flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={upcomingOnly}
              onChange={(e) => setUpcomingOnly(e.target.checked)}
              className="w-4 h-4 text-amber-500 focus:ring-amber-400 border-slate-300 rounded-md"
            />
            <span className="text-xs font-semibold text-slate-600">Apenas eventos futuros</span>
          </label>
        </div>
      </div>

      {/* Grid count summary or empty state */}
      {filteredDates.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 border border-dashed border-slate-205 rounded-xl">
          <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="text-xs font-bold text-slate-500">Nenhuma data importante cadastrada para os filtros selecionados.</p>
          <button
            onClick={handleCreateNew}
            className="mt-3 text-xs font-bold text-amber-600 hover:text-amber-700"
          >
            Cadastrar primeira data letiva
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDates.map((item) => {
            const daysRemaining = getDaysDiff(item.date);
            let statusText = '';
            let badgeStyle = '';

            if (daysRemaining < 0) {
              statusText = 'Concluido';
              badgeStyle = 'bg-slate-100 text-slate-505 border-slate-200';
            } else if (daysRemaining === 0) {
              statusText = 'HOJE';
              badgeStyle = 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse font-extrabold';
            } else if (daysRemaining <= 7) {
              statusText = `Faltam ${daysRemaining} ${daysRemaining === 1 ? 'dia' : 'dias'}`;
              badgeStyle = 'bg-amber-55/10 text-amber-700 border-amber-200';
            } else {
              statusText = `Faltam ${daysRemaining} dias`;
              badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200';
            }

            return (
              <div 
                key={item.id} 
                className={`flex flex-col justify-between p-5 bg-white border rounded-xl hover:shadow-2xs hover:border-slate-300 transition-all ${daysRemaining === 0 ? 'border-rose-300 ring-1 ring-rose-200 bg-rose-50/10' : 'border-slate-200'}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-black font-mono text-slate-700 bg-slate-100 border border-slate-200 rounded-lg px-2 py-0.5">
                      {item.date.split('-').reverse().join('/')}
                    </span>
                    <span className={`text-[9px] font-black uppercase font-mono px-2 py-0.5 rounded border ${badgeStyle}`}>
                      {statusText}
                    </span>
                  </div>

                  <h3 className="text-sm font-extrabold text-slate-800 line-clamp-1">{item.event}</h3>
                  {item.notes ? (
                    <p className="text-[11px] text-slate-500 font-medium mt-2 leading-relaxed line-clamp-2">
                      {item.notes}
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-400 italic font-medium mt-2">
                      Sem observações adicionais.
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-1.5 pt-4 mt-4 border-t border-slate-100">
                  <button
                    onClick={() => handleEdit(item)}
                    title="Editar data"
                    className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-slate-50 rounded-lg transition-all cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirmation({ id: item.id, event: item.event })}
                    title="Remover data"
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Creation/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingDate ? 'Editar Data do Calendário' : 'Nova Data do Calendário'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-605 block">Data do Evento:</label>
            <input
              type="date"
              required
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-amber-500 outline-none font-semibold text-slate-700"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-605 block">Descrição do Evento / Nome:</label>
            <input
              type="text"
              required
              placeholder="Ex: Reunião de Pais e Mestres do 1º Bimestre"
              value={event}
              onChange={(e) => setEvent(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-amber-500 outline-none font-semibold text-slate-700"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-605 block">Observações / Detalhes:</label>
            <textarea
              placeholder="Ex: Pauta sobre fechamento de notas e cronograma de recuperação paralela básica."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-amber-500 outline-none font-semibold text-slate-705"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-lg shadow-2xs transition-colors cursor-pointer"
            >
              Salvar Alteração
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirmation}
        onClose={() => setDeleteConfirmation(null)}
        title="Confirmar Exclusão"
      >
        <div className="space-y-4">
          <p className="text-xs font-semibold text-slate-600 leading-relaxed">
            Tem certeza que deseja excluir permanentemente o evento letivo <strong>"{deleteConfirmation?.event}"</strong>? Esta ação é irreversível.
          </p>
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              onClick={() => setDeleteConfirmation(null)}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              onClick={() => deleteConfirmation && handleDelete(deleteConfirmation.id)}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg shadow-2xs transition-colors cursor-pointer"
            >
              Excluir Registro
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
