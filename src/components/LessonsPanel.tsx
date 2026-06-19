import React, { useState } from 'react';
import { EbdDatabase, DidacticSequence, EbdClass } from '../types';
import { 
  BookOpen, 
  Plus, 
  Edit2, 
  Trash2, 
  Calendar, 
  Compass, 
  FileText, 
  Sparkles, 
  ClipboardList, 
  Target, 
  Search, 
  BookMarked,
  Sliders,
  Layers,
  Wrench,
  GraduationCap,
  AlertCircle
} from 'lucide-react';
import Modal from './Modal';

interface LessonsPanelProps {
  db: EbdDatabase;
  onUpdateDidacticSequences: (updatedSequences: DidacticSequence[]) => void;
}

export default function LessonsPanel({ db, onUpdateDidacticSequences }: LessonsPanelProps) {
  const { classes } = db;
  const didacticSequences = db.didacticSequences || db.lessonPlans || [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSequence, setEditingSequence] = useState<DidacticSequence | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ id: string; title: string } | null>(null);

  // Form states aligned with BNCC Sequência Didática structure
  const [classId, setClassId] = useState('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('1º Bimestre - 4 Aulas');
  const [bnccSkills, setBnccSkills] = useState(''); // EM13CNT301, EM13CNT302...
  const [objective, setObjective] = useState(''); // Objetivos de Aprendizagem
  const [methodologySteps, setMethodologySteps] = useState(''); // Etapas: Sensibilização, Desenvolvimento, Prática e Fechamento
  const [resources, setResources] = useState(''); // Materiais e tecnologias
  const [evaluation, setEvaluation] = useState(''); // Avaliação formativa e entregas

  // Filtering / Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('');

  // Pre-filled quick BNCC templates for High School Chemistry/Science/Math to help the user!
  const bnccTemplates = [
    {
      code: 'EM13CNT301',
      desc: 'Construir questões, elaborar hipóteses, previsões e estimativas, empregar instrumentos de medição e representar e interpretar dados físico-químicos.'
    },
    {
      code: 'EM13CNT302',
      desc: 'Comunicar descobertas, urgências e discussões científicas em linguagem multimodal, avaliando fontes de informação e divulgando em meios confiáveis.'
    },
    {
      code: 'EM13CNT304',
      desc: 'Analisar o funcionamento de equipamentos, motores, processos industriais e reações biogeoquímicas por meio dos conceitos de energia latente e cinética.'
    },
    {
      code: 'EM13CNT104',
      desc: 'Avaliar os impactos das tecnologias e das soluções propostas na sociedade e no meio ambiente, considerando ciclos de vida de materiais e rejeitos.'
    }
  ];

  // Open modal config
  const handleCreateNew = () => {
    setEditingSequence(null);
    setClassId(classes[0]?.id || '');
    setTitle('');
    setDate('1º Bimestre - 4 Aulas');
    setBnccSkills('');
    setObjective('');
    setMethodologySteps(
      '1. Sensibilização / Introdução:\n- \n\n2. Desenvolvimento / Aprofundamento Teórico:\n- \n\n3. Aplicação Prática / Atividades:\n- \n\n4. Sistematização / Fechamento:\n- '
    );
    setResources('Livro didático oficial, projetor multimídia, slides digitais.');
    setEvaluation('Entrega de relatório da prática experimental e correção coletiva.');
    setIsModalOpen(true);
  };

  const handleEdit = (seq: DidacticSequence) => {
    setEditingSequence(seq);
    setClassId(seq.classId);
    setTitle(seq.title);
    setDate(seq.date);
    setBnccSkills(seq.bnccSkills || '');
    setObjective(seq.objective);
    setMethodologySteps(seq.methodologySteps);
    setResources(seq.resources || '');
    setEvaluation(seq.evaluation || '');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !classId) return;

    if (editingSequence) {
      // Edit/Update
      const updated = didacticSequences.map(ds => 
        ds.id === editingSequence.id 
          ? { 
              ...ds, 
              classId, 
              title, 
              date, 
              bnccSkills, 
              objective, 
              methodologySteps, 
              resources, 
              evaluation 
            } 
          : ds
      );
      onUpdateDidacticSequences(updated);
    } else {
      // Create new
      const newSeq: DidacticSequence = {
        id: `seq-${Date.now()}`,
        classId,
        title,
        date,
        bnccSkills,
        objective,
        methodologySteps,
        resources,
        evaluation
      };
      onUpdateDidacticSequences([...didacticSequences, newSeq]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string, seqTitle: string) => {
    setDeleteConfirmation({ id, title: seqTitle });
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmation) {
      const filtered = didacticSequences.filter(ds => ds.id !== deleteConfirmation.id);
      onUpdateDidacticSequences(filtered);
      setDeleteConfirmation(null);
    }
  };

  const handleApplyBncTemplate = (templateCode: string) => {
    if (bnccSkills.includes(templateCode)) return;
    const separator = bnccSkills.trim() ? ', ' : '';
    setBnccSkills(prev => prev + separator + templateCode);

    // Append objective description as aid if empty
    const template = bnccTemplates.find(t => t.code === templateCode);
    if (template && (!objective.trim() || objective.includes('Habilitar'))) {
      setObjective(prev => prev ? prev + '\n' + template.desc : template.desc);
    }
  };

  // Filter sequences
  const filteredSequences = didacticSequences.filter(ds => {
    const matchesSearch = ds.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (ds.bnccSkills && ds.bnccSkills.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          ds.objective.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (ds.methodologySteps && ds.methodologySteps.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesClass = classFilter === '' || ds.classId === classFilter;
    return matchesSearch && matchesClass;
  });

  return (
    <div id="didactic-sequence-tab" className="space-y-6 animate-fadeIn">
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
            <ClipboardList className="w-5.5 h-5.5 text-amber-500" />
            <span>Sequências Didáticas (Critérios BNCC)</span>
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            Mapeie e gerencie seus roteiros de aprendizagem de acordo com as habilidades oficiais da Base Nacional Comum Curricular (MEC).
          </p>
        </div>

        <button
          id="btn-add-sequence"
          onClick={handleCreateNew}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs rounded-lg flex items-center space-x-2 shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 text-slate-950 stroke-[3]" />
          <span>Nova Sequência Didática</span>
        </button>
      </div>

      {/* Query Filters */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col md:flex-row gap-3 shadow-2xs">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
          <input
            id="search-sequences"
            type="text"
            placeholder="Pesquisar por tema, código da BNCC, recursos, metodologia ou objetivos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 font-medium font-sans text-slate-705"
          />
        </div>

        <select
          id="filter-sequence-class"
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="w-full md:w-56 text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 font-medium text-slate-700 font-sans"
        >
          <option value="">Todas as Turmas / Componentes</option>
          {classes.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* BNCC Info Helper Panel */}
      <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-slate-700 text-xs">
        <div className="flex items-center space-x-2 mb-2 font-bold text-slate-800">
          <BookMarked className="w-4 h-4 text-amber-500" />
          <span>Estrutura Regulamentar da Sequência Didática BNCC (Ensino Médio)</span>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          As Sequências Didáticas substituem o plano de aula isolado por um encadeamento lógico de aulas visando a consolidação de <strong className="text-slate-700">Habilidades Cognitivas específicas</strong>. Devem detalhar: 
          (1) O Código de Habilidade da BNCC, (2) Objetivos de Desenvolvimento Geral, (3) Metodologia dividida em Etapas (Sensibilização, Prática, etc.), (4) Apoios Didáticos e (5) Sistemáticas de Avaliação Formativa Regulares.
        </p>
      </div>

      {/* Plans List Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {filteredSequences.map((seq) => {
          const matchedClass = classes.find(c => c.id === seq.classId);
          return (
            <div 
              id={`sequence-card-${seq.id}`}
              key={seq.id}
              className="bg-white rounded-lg border border-slate-200 shadow-sm p-5 hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4 font-sans"
            >
              <div className="space-y-4">
                {/* Visual Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[9px] font-black text-slate-855 bg-slate-100 rounded px-2.5 py-1 border border-slate-200 uppercase tracking-wider font-mono">
                      {matchedClass ? matchedClass.name : 'Componente Curricular'}
                    </span>
                    <h3 className="text-sm font-bold text-slate-800 mt-2 leading-tight">{seq.title}</h3>
                  </div>

                  <span className="text-[9px] text-amber-800 font-mono font-black bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg shrink-0 select-none uppercase">
                    {seq.date}
                  </span>
                </div>

                {/* BNCC Skills Codes */}
                <div className="flex items-center space-x-2 text-xs bg-slate-50 border border-slate-150 p-2.5 rounded-lg">
                  <span className="p-1 px-1.5 bg-slate-200 text-slate-800 rounded font-bold font-mono text-[9px] border border-slate-300">
                    MEC / BNCC
                  </span>
                  <div className="overflow-hidden truncate w-full flex items-center space-x-1">
                    <span className="font-extrabold text-[11px] text-slate-800 font-mono italic">
                      {seq.bnccSkills || 'Não associada'}
                    </span>
                  </div>
                </div>

                {/* Scope points */}
                <div className="text-xs space-y-3.5 pt-1">
                  <div>
                    <span className="text-[9px] text-slate-400 block font-bold tracking-wider uppercase flex items-center space-x-1.5">
                      <Target className="w-3.5 h-3.5 text-amber-500" />
                      <span>Objetivos de Aprendizagem</span>
                    </span>
                    <p className="text-slate-600 font-medium leading-relaxed mt-1 text-[11px]">{seq.objective}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <span className="text-[9px] text-slate-400 block font-bold tracking-wider uppercase flex items-center space-x-1.5">
                      <Layers className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Etapas Metodológicas (Sensibilização & Prática)</span>
                    </span>
                    <pre className="text-slate-600 font-medium leading-relaxed mt-1.5 font-sans whitespace-pre-line text-[11px] bg-indigo-50/20 px-3 py-2.5 rounded border border-indigo-100">
                      {seq.methodologySteps}
                    </pre>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-[11px]">
                    <div className="bg-slate-50 p-2 rounded border border-slate-150">
                      <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block flex items-center space-x-1">
                        <Wrench className="w-3 h-3 text-slate-400" />
                        <span>Tecnologias & Recursos</span>
                      </span>
                      <p className="text-slate-600 mt-1 leading-normal font-medium">{seq.resources}</p>
                    </div>

                    <div className="bg-emerald-50/50 p-2 rounded border border-emerald-150 text-emerald-950">
                      <span className="text-[9px] text-emerald-800 font-extrabold uppercase tracking-wider block flex items-center space-x-1">
                        <GraduationCap className="w-3 h-3 text-emerald-600" />
                        <span>Avaliação Formativa</span>
                      </span>
                      <p className="text-emerald-900 mt-1 leading-normal font-medium italic">
                        {seq.evaluation || 'Avaliação por observação ativa continuada.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card actions */}
              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  id={`btn-edit-sequence-${seq.id}`}
                  onClick={() => handleEdit(seq)}
                  className="px-3 py-1.5 hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-900 rounded transition-colors cursor-pointer text-[11px] font-bold inline-flex items-center space-x-1"
                >
                  <Edit2 className="w-3 h-3 text-slate-400" />
                  <span>Editar Sequência</span>
                </button>
                <button
                  id={`btn-delete-sequence-${seq.id}`}
                  onClick={() => handleDelete(seq.id, seq.title)}
                  className="px-3 py-1.5 hover:bg-rose-50 border border-slate-205 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer text-[11px] font-bold inline-flex items-center space-x-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remover</span>
                </button>
              </div>
            </div>
          );
        })}

        {filteredSequences.length === 0 && (
          <div className="xl:col-span-2 py-20 bg-white rounded-lg border border-slate-200 text-center text-slate-400 shadow-2xs">
            <Compass className="w-12 h-12 mx-auto stroke-1 text-slate-350 mb-2" />
            <h3 className="font-bold text-slate-700 text-sm">Nenhuma sequência didática encontrada</h3>
            <p className="text-xs text-slate-450 mt-1">Clique no botão "Nova Sequência Didática" acima para elaborar sob os critérios da BNCC.</p>
          </div>
        )}
      </div>

      {/* CRUD Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSequence ? 'Editar Sequência Didática BNCC' : 'Elaborar Nova Sequência Didática (Ensino Médio)'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4 font-sans text-left">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 block">Turma / Componente Curricular *</label>
              <select
                id="form-sequence-class"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                required
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-semibold text-slate-800"
              >
                <option value="" disabled>Selecione uma turma...</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.period})</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 block">Cronograma / Duração Estimada *</label>
              <input
                id="form-sequence-date"
                type="text"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="Ex: 1º Bimestre - 4 Aulas"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-semibold text-slate-800 font-mono"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-bold text-slate-600 block">Título Geral ou Tema da Sequência Didática *</label>
              <input
                id="form-sequence-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Exemplo: Reações de Oxirredução e Estequiometria Básica"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-semibold text-slate-800"
              />
            </div>

            <div className="space-y-2 sm:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-700 block">Habilidades da BNCC Mapeadas (Separadas por vírgula) *</label>
                <span className="text-[10px] text-slate-400 font-semibold uppercase font-mono">Ajuda Rápida (Clique para incluir)</span>
              </div>
              
              <input
                id="form-sequence-skills"
                type="text"
                required
                value={bnccSkills}
                onChange={(e) => setBnccSkills(e.target.value)}
                placeholder="Ex: EM13CNT301, EM13CNT302"
                className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 transition-all font-bold text-slate-800 font-mono"
              />

              {/* Quick Template Chips */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {bnccTemplates.map(t => (
                  <button
                    key={t.code}
                    type="button"
                    onClick={() => handleApplyBncTemplate(t.code)}
                    className="p-1.5 px-2 bg-white hover:bg-amber-100 hover:border-amber-400 border border-slate-250 rounded text-[9.5px] font-black text-slate-700 transition-all cursor-pointer font-mono"
                    title={t.desc}
                  >
                    + {t.code}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-bold text-slate-600 block">Objetivos de Aprendizagem e Competências *</label>
              <textarea
                id="form-sequence-objective"
                rows={3}
                required
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="Escreva quais habilidades da BNCC e conteúdos práticos o aluno irá dominar nesta sequência..."
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-medium text-slate-800"
              />
            </div>

            <div className="space-y-1 sm:col-span-2 pt-2 border-t border-slate-100">
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-600 block">Etapas Metodológicas Detalhadas *</label>
                <span className="text-[9.5px] text-indigo-700 font-bold bg-indigo-50 px-2 py-0.5 rounded uppercase font-mono">Sensibilização, Prática & Fechamento</span>
              </div>
              <textarea
                id="form-sequence-points"
                rows={5}
                required
                value={methodologySteps}
                onChange={(e) => setMethodologySteps(e.target.value)}
                placeholder="1. Sensibilização: Como introduzir o tema...&#10;2. Aprofundamento Teórico / Exploração: Temas detalhados...&#10;3. Atividade / Prática: Exercícios ou experimentos...&#10;4. Sistematização / Fechamento: Conclusão e correção coletiva..."
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-mono text-slate-800"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-bold text-slate-600 block">Recursos Pedagógicos & Materiais Requeridos *</label>
              <input
                id="form-sequence-resources"
                type="text"
                required
                value={resources}
                onChange={(e) => setResources(e.target.value)}
                placeholder="Ex: Kits moleculares 3D, Projetor de Slides, Livro Didático pgs 40-50, Reagentes do lab..."
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-medium text-slate-800"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-bold text-slate-600 block">Procedimento de Avaliação Formativa e Critérios de Sucesso</label>
              <textarea
                id="form-sequence-evaluation"
                rows={2}
                value={evaluation}
                onChange={(e) => setEvaluation(e.target.value)}
                placeholder="Exemplo: Autoavaliação com base nas entregas do relatório científico prático e ficha de autoavaliação bimestral."
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-medium text-slate-800"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100 font-mono">
            <button
              id="btn-cancel-sequence-form"
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded transition-all cursor-pointer"
            >
              Cancelar
            </button>
            <button
              id="btn-submit-sequence-form"
              type="submit"
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs rounded shadow-2xs transition-all cursor-pointer"
            >
              {editingSequence ? 'Gravar Alterações' : 'Salvar Sequência Didática'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal de Confirmação de Exclusão de Sequência Didática */}
      <Modal
        isOpen={!!deleteConfirmation}
        onClose={() => setDeleteConfirmation(null)}
        title="Confirmar Exclusão de Sequência Didática"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-center font-sans">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-rose-50 border border-rose-205">
            <AlertCircle className="h-6 w-6 text-rose-600" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-850">Você tem certeza absoluta?</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              A Sequência Didática <strong className="text-slate-800">"{deleteConfirmation?.title}"</strong> será excluída permanentemente. Todos os objetivos e metodologias configurados serão apagados do CRM. Esta ação não poderá ser desfeita.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2 font-mono">
            <button
              id="btn-cancel-lesson-delete"
              type="button"
              onClick={() => setDeleteConfirmation(null)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded transition-all cursor-pointer font-sans"
            >
              Cancelar
            </button>
            <button
              id="btn-confirm-lesson-delete"
              type="button"
              onClick={handleConfirmDelete}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded shadow-xs transition-all cursor-pointer font-sans"
            >
              Confirmar Exclusão
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
