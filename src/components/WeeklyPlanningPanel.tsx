import React, { useState } from 'react';
import { EbdDatabase, WeeklyPlanning } from '../types';
import { ClipboardList, Plus, Trash2, Edit2, Smile, ArrowLeft, ArrowRight, Calendar, Sparkles } from 'lucide-react';
import Modal from './Modal';

interface WeeklyPlanningPanelProps {
  db: EbdDatabase;
  onUpdateWeeklyPlannings: (updatedPlannings: WeeklyPlanning[]) => void;
}

export default function WeeklyPlanningPanel({ db, onUpdateWeeklyPlannings }: WeeklyPlanningPanelProps) {
  const weeklyPlannings = db.weeklyPlannings || [];

  const [activePlanId, setActivePlanId] = useState<string | null>(
    weeklyPlannings.length > 0 ? weeklyPlannings[0].id : null
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(null);

  // Form states for creating a new weekly plan
  const [weekNumber, setWeekNumber] = useState(weeklyPlannings.length + 1);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [theme, setTheme] = useState('');
  const [mondayText, setMondayText] = useState('');
  const [tuesdayText, setTuesdayText] = useState('');
  const [wednesdayText, setWednesdayText] = useState('');
  const [thursdayText, setThursdayText] = useState('');
  const [fridayText, setFridayText] = useState('');
  const [feelingEmoji, setFeelingEmoji] = useState('smile');
  const [specialMoment, setSpecialMoment] = useState('');

  // Editing mode states for the currently selected week
  const [isEditingActive, setIsEditingActive] = useState(false);

  const activePlan = weeklyPlannings.find(p => p.id === activePlanId) || weeklyPlannings[0] || null;

  const handleOpenCreateModal = () => {
    setWeekNumber(weeklyPlannings.length + 1);
    setStartDate('');
    setEndDate('');
    setTheme('');
    setMondayText('');
    setTuesdayText('');
    setWednesdayText('');
    setThursdayText('');
    setFridayText('');
    setFeelingEmoji('smile');
    setSpecialMoment('');
    setIsModalOpen(true);
  };

  const handleCreateNew = (e: React.FormEvent) => {
    e.preventDefault();
    const newPlan: WeeklyPlanning = {
      id: `weekplan-${Date.now()}`,
      weekNumber,
      startDate,
      endDate,
      theme,
      mondayText,
      tuesdayText,
      wednesdayText,
      thursdayText,
      fridayText,
      feelingEmoji,
      specialMoment
    };

    const newList = [...weeklyPlannings, newPlan];
    newList.sort((a, b) => a.weekNumber - b.weekNumber);

    onUpdateWeeklyPlannings(newList);
    setActivePlanId(newPlan.id);
    setIsModalOpen(false);
  };

  const handleSaveActiveEdits = () => {
    if (!activePlan) return;
    const newList = weeklyPlannings.map(p => 
      p.id === activePlan.id ? activePlan : p
    );
    onUpdateWeeklyPlannings(newList);
    setIsEditingActive(false);
  };

  const handleDeletePlan = (id: string) => {
    const newList = weeklyPlannings.filter(p => p.id !== id);
    onUpdateWeeklyPlannings(newList);
    if (activePlanId === id) {
      setActivePlanId(newList.length > 0 ? newList[0].id : null);
    }
    setDeleteConfirmation(null);
  };

  const updateActivePlanField = (field: keyof WeeklyPlanning, value: any) => {
    if (!activePlan) return;
    const newList = weeklyPlannings.map(p => {
      if (p.id === activePlan.id) {
        return { ...p, [field]: value };
      }
      return p;
    });
    onUpdateWeeklyPlannings(newList);
  };

  // Feeling Emoji rendering dictionary
  const emojiDict: { [key: string]: { label: string; icon: string } } = {
    smile: { label: 'Feliz / Realizado(a)', icon: '😊' },
    excited: { label: 'Inspirado(a) / Radiante', icon: '✨' },
    neutral: { label: 'Focado(a) / Neutro(a)', icon: '😐' },
    tired: { label: 'Cansado(a) / Exausto(a)', icon: '😴' },
    sad: { label: 'Desafiando / Preocupado(a)', icon: '😕' }
  };

  return (
    <div id="weekly-planning-panel" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs font-sans animate-fadeIn select-none">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-slate-100 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <ClipboardList className="w-5.5 h-5.5 text-amber-500" />
            Planejamento Semanal Pedagógico
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Planeje o percurso letivo semanal detalhado, avalie a resposta emocional e registre os destaques das suas turmas.
          </p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer self-stretch md:self-auto justify-center"
        >
          <Plus className="w-4.5 h-4.5" />
          Nova Plano Semanal
        </button>
      </div>

      {/* Week Selector Tab Bar */}
      {weeklyPlannings.length > 0 ? (
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Navigation bar containing Weeks */}
          <div className="w-full lg:w-64 shrink-0 flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible gap-2 pb-4 lg:pb-0 lg:border-r lg:border-slate-100 lg:pr-4">
            {weeklyPlannings.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setActivePlanId(p.id);
                  setIsEditingActive(false);
                }}
                className={`flex items-center justify-between gap-3 px-4 py-3 text-left rounded-xl border text-xs font-bold transition-all shrink-0 cursor-pointer w-44 lg:w-full ${
                  (activePlanId === p.id || (!activePlanId && weeklyPlannings[0].id === p.id))
                    ? 'bg-amber-50 border-amber-300 text-amber-900 ring-1 ring-amber-100'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                <div className="space-y-0.5">
                  <p className="font-extrabold text-[12px]">Semana {p.weekNumber}</p>
                  <p className="text-[10px] font-medium text-slate-400 font-mono">
                    {p.startDate ? p.startDate.split('-').reverse().slice(0, 2).join('/') : '__/__'} a {p.endDate ? p.endDate.split('-').reverse().slice(0, 2).join('/') : '__/__'}
                  </p>
                </div>
                <span className="text-base">{emojiDict[p.feelingEmoji]?.icon || '😊'}</span>
              </button>
            ))}
          </div>

          {/* Right Area: Interactive Editor / Visualizer */}
          {activePlan && (
            <div className="flex-1 space-y-6">
              {/* Plan Metadata Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 relative">
                <div className="absolute top-4 right-4 flex items-center gap-1.5">
                  <button
                    onClick={() => setIsEditingActive(!isEditingActive)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                      isEditingActive 
                        ? 'bg-emerald-600 border-emerald-500 text-white hover:bg-emerald-700'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    {isEditingActive ? 'Concluir Edição' : 'Editar Planejamento'}
                  </button>

                  <button
                    onClick={() => setDeleteConfirmation(activePlan.id)}
                    className="p-1.5 bg-white text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                    title="Excluir Plano"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-3 max-w-[calc(100%-140px)]">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-md">
                      SEMANA {activePlan.weekNumber}
                    </span>
                    <span className="text-[11px] text-slate-500 font-extrabold font-mono flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {activePlan.startDate?.split('-').reverse().join('/')} até {activePlan.endDate?.split('-').reverse().join('/')}
                    </span>
                  </div>

                  {isEditingActive ? (
                    <div className="space-y-1.5 pt-2">
                      <label className="text-[11px] font-black text-slate-500 uppercase">Tema ou Projeto Geral:</label>
                      <input
                        type="text"
                        value={activePlan.theme}
                        onChange={(e) => updateActivePlanField('theme', e.target.value)}
                        className="w-full text-xs font-bold p-2 bg-white border border-slate-250 rounded-lg outline-none focus:border-amber-500 text-slate-850"
                      />
                    </div>
                  ) : (
                    <h3 className="text-base font-extrabold text-slate-800">
                      Tema/Foco: {activePlan.theme || <span className="text-slate-400 italic">Sem foco programado</span>}
                    </h3>
                  )}
                </div>
              </div>

              {/* Day-by-Day Grid */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {[
                  { key: 'mondayText' as keyof WeeklyPlanning, label: 'Segunda-feira' },
                  { key: 'tuesdayText' as keyof WeeklyPlanning, label: 'Terça-feira' },
                  { key: 'wednesdayText' as keyof WeeklyPlanning, label: 'Quarta-feira' },
                  { key: 'thursdayText' as keyof WeeklyPlanning, label: 'Quinta-feira' },
                  { key: 'fridayText' as keyof WeeklyPlanning, label: 'Sexta-feira' }
                ].map((day) => (
                  <div key={day.key} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col hover:border-slate-300 transition-colors">
                    <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-wider mb-2.5 font-mono">
                      {day.label}
                    </h4>
                    {isEditingActive ? (
                      <textarea
                        value={activePlan[day.key] as string}
                        onChange={(e) => updateActivePlanField(day.key, e.target.value)}
                        rows={6}
                        className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-amber-500 text-slate-700 resize-none flex-1 font-semibold"
                        placeholder="Conteúdo planejado..."
                      />
                    ) : (
                      <p className="text-xs font-semibold text-slate-700 leading-relaxed whitespace-pre-line flex-1">
                        {activePlan[day.key] as string || <span className="text-slate-350 italic font-mono font-medium">Livre / Sem Aula</span>}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Emotion and Moment Reflection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                {/* How I felt this week */}
                <div className="bg-slate-50 border border-slate-205 rounded-xl p-5">
                  <h4 className="text-xs font-black text-slate-650 mb-3 flex items-center gap-1.5">
                    <Smile className="w-4 h-4 text-amber-500" />
                    Como o docente se sentiu esta semana?
                  </h4>

                  {isEditingActive ? (
                    <div className="flex flex-wrap gap-2">
                      {Object.keys(emojiDict).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => updateActivePlanField('feelingEmoji', key)}
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-extrabold transition-all cursor-pointer ${
                            activePlan.feelingEmoji === key
                              ? 'bg-amber-100 border-amber-300 text-amber-900 ring-2 ring-amber-50'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <span className="text-base">{emojiDict[key].icon}</span>
                          <span className="text-[10px]">{emojiDict[key].label.split(' / ')[0]}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <span className="text-3xl bg-white border border-slate-200 p-2.5 rounded-xl shadow-3xs">
                        {emojiDict[activePlan.feelingEmoji]?.icon || '😊'}
                      </span>
                      <div>
                        <p className="text-xs font-black text-slate-805">
                          {emojiDict[activePlan.feelingEmoji]?.label || 'Sem feedback'}
                        </p>
                        <p className="text-[10px] text-slate-400 font-semibold leading-relaxed mt-0.5">
                          Registrado na autoavaliação contínua da saúde emocional do educador.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Reflection box */}
                <div className="bg-amber-50/20 border border-amber-205 rounded-xl p-5">
                  <h4 className="text-xs font-black text-amber-800 mb-3 flex items-center gap-1.5 font-sans">
                    <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                    Destaque / Momento memorável da semana:
                  </h4>
                  {isEditingActive ? (
                    <textarea
                      value={activePlan.specialMoment}
                      onChange={(e) => updateActivePlanField('specialMoment', e.target.value)}
                      rows={3}
                      className="w-full text-xs p-2.5 bg-white border border-amber-250 rounded-lg outline-none focus:border-amber-500 text-slate-700 resize-none font-semibold shadow-3xs"
                      placeholder="Anote aqui aquela descoberta, pergunta incrível, ou avanço marcante de algum grupo..."
                    />
                  ) : (
                    <p className="text-xs font-bold text-amber-900 leading-relaxed italic bg-white/70 border border-amber-100 p-3.5 rounded-lg shadow-4xs">
                      {activePlan.specialMoment || 'Nenhum destaque anotado ainda. Edite o plano para registrar!'}
                    </p>
                  )}
                </div>
              </div>

              {/* Global Save Indicator for current week plan if open edits */}
              {isEditingActive && (
                <div className="flex items-center justify-end">
                  <button
                    onClick={handleSaveActiveEdits}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Salvar Alterações da Semana {activePlan.weekNumber}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12 bg-slate-50 border border-dashed border-slate-205 rounded-xl">
          <ClipboardList className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="text-xs font-bold text-slate-500">Nenhum planejamento semanal elaborado ainda nesta base.</p>
          <button
            onClick={handleOpenCreateModal}
            className="mt-3 text-xs font-bold text-amber-600 hover:text-amber-700"
          >
            Começar Semana 1 agora
          </button>
        </div>
      )}

      {/* Creation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Novo Planejamento Semanal"
      >
        <form onSubmit={handleCreateNew} className="space-y-4 font-sans text-left">
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase">Nº Semana:</label>
              <input
                type="number"
                required
                min={1}
                value={weekNumber}
                onChange={(e) => setWeekNumber(parseInt(e.target.value) || 1)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase">De:</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase">Até:</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-500 uppercase">Tema ou Projeto Geral do Plano:</label>
            <input
              type="text"
              required
              placeholder="Ex: Introdução ao átomo e substâncias essenciais"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-semibold"
            />
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-3">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Cronograma Segunda a Sexta:</p>
            
            <div className="space-y-2.5">
              {[
                { state: mondayText, set: setMondayText, label: 'Segunda-feira' },
                { state: tuesdayText, set: setTuesdayText, label: 'Terça-feira' },
                { state: wednesdayText, set: setWednesdayText, label: 'Quarta-feira' },
                { state: thursdayText, set: setThursdayText, label: 'Quinta-feira' },
                { state: fridayText, set: setFridayText, label: 'Sexta-feira' }
              ].map((day, dIdx) => (
                <div key={dIdx} className="grid grid-cols-5 items-start gap-2">
                  <span className="col-span-1 text-[11px] font-bold text-slate-500 pt-2.5">{day.label}:</span>
                  <input
                    type="text"
                    value={day.state}
                    onChange={(e) => day.set(e.target.value)}
                    placeholder="Conteúdo básico ou 'Planejamento de aula de laboratório'..."
                    className="col-span-4 text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 border-t border-slate-100 pt-3">
            <label className="text-[11px] font-bold text-slate-500 uppercase">Destaque de Sucesso / Memorável:</label>
            <textarea
              value={specialMoment}
              onChange={(e) => setSpecialMoment(e.target.value)}
              rows={2}
              placeholder="Ex: A turma adorou desenhar as ligações moleculares de forma livre no quadro negro."
              className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg resize-none"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3XY">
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
              Salvar Planejamento
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={!!deleteConfirmation}
        onClose={() => setDeleteConfirmation(null)}
        title="Excluir Planejamento"
      >
        <div className="space-y-4">
          <p className="text-xs font-semibold text-slate-600 leading-relaxed">
            Deseja apagar totalmente o planejamento desta semana? Os cronogramas e registros de momentos marcantes inseridos serão perdidos.
          </p>
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              onClick={() => setDeleteConfirmation(null)}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              onClick={() => deleteConfirmation && handleDeletePlan(deleteConfirmation)}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg shadow-2xs transition-colors cursor-pointer"
            >
              Excluir Definitivamente
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
