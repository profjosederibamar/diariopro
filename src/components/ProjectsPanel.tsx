import React, { useState } from 'react';
import { EbdDatabase, ClassProject, EbdClass } from '../types';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Calendar, 
  Search, 
  Award, 
  Sparkles, 
  Layers, 
  Wrench, 
  CheckCircle, 
  Clock, 
  Compass, 
  GraduationCap, 
  Trophy,
  AlertCircle
} from 'lucide-react';
import Modal from './Modal';

interface ProjectsPanelProps {
  db: EbdDatabase;
  onUpdateProjects: (updatedProjects: ClassProject[]) => void;
}

export default function ProjectsPanel({ db, onUpdateProjects }: ProjectsPanelProps) {
  const { classes } = db;
  const projects = db.projects || [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ClassProject | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ id: string; title: string } | null>(null);

  // Form states matching ClassProject structure
  const [classId, setClassId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState<ClassProject['status']>('Planejado');
  const [materialsUsed, setMaterialsUsed] = useState('');
  const [outcomes, setOutcomes] = useState('');
  const [gradeWeight, setGradeWeight] = useState<number>(0);

  // Filtering / Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('');

  const handleCreateNew = () => {
    setEditingProject(null);
    setClassId(classes[0]?.id || '');
    setTitle('');
    setDescription('');
    setStartDate(new Date().toISOString().split('T')[0]);
    setEndDate('');
    setStatus('Planejado');
    setMaterialsUsed('');
    setOutcomes('');
    setGradeWeight(1.0);
    setIsModalOpen(true);
  };

  const handleEdit = (proj: ClassProject) => {
    setEditingProject(proj);
    setClassId(proj.classId);
    setTitle(proj.title);
    setDescription(proj.description);
    setStartDate(proj.startDate);
    setEndDate(proj.endDate || '');
    setStatus(proj.status);
    setMaterialsUsed(proj.materialsUsed || '');
    setOutcomes(proj.outcomes || '');
    setGradeWeight(proj.gradeWeight || 0);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !classId) return;

    if (editingProject) {
      // Edit/Update
      const updated = projects.map(p => 
        p.id === editingProject.id 
          ? { 
              ...p, 
              classId, 
              title, 
              description, 
              startDate, 
              endDate: endDate || undefined, 
              status, 
              materialsUsed, 
              outcomes, 
              gradeWeight: Number(gradeWeight) 
            } 
          : p
      );
      onUpdateProjects(updated);
    } else {
      // Create new
      const newProj: ClassProject = {
        id: `proj-${Date.now()}`,
        classId,
        title,
        description,
        startDate,
        endDate: endDate || undefined,
        status,
        materialsUsed,
        outcomes,
        gradeWeight: Number(gradeWeight)
      };
      onUpdateProjects([...projects, newProj]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string, projTitle: string) => {
    setDeleteConfirmation({ id, title: projTitle });
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmation) {
      const filtered = projects.filter(p => p.id !== deleteConfirmation.id);
      onUpdateProjects(filtered);
      setDeleteConfirmation(null);
    }
  };

  // Filter projects
  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (p.materialsUsed && p.materialsUsed.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          (p.outcomes && p.outcomes.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesClass = classFilter === '' || p.classId === classFilter;
    return matchesSearch && matchesClass;
  });

  return (
    <div id="projects-tab" className="space-y-6 animate-fadeIn">
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
            <Trophy className="w-5.5 h-5.5 text-amber-500" />
            <span>Projetos das Turmas (Atividades Práticas)</span>
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            Planeje, documente e avalie os projetos complementares, oficinas ou feiras de ciência desenvolvidos com as turmas.
          </p>
        </div>

        <button
          id="btn-add-project"
          onClick={handleCreateNew}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs rounded-lg flex items-center space-x-2 shadow-sm transition-colors cursor-pointer font-sans"
        >
          <Plus className="w-4 h-4 text-slate-950 stroke-[3]" />
          <span>Cadastrar Novo Projeto</span>
        </button>
      </div>

      {/* Query Filters */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col md:flex-row gap-3 shadow-2xs">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
          <input
            id="search-projects"
            type="text"
            placeholder="Pesquisar por tema do projeto, materiais, resultados ou descrição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 font-medium font-sans text-slate-705"
          />
        </div>

        <select
          id="filter-projects-class"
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

      {/* Quick advice */}
      <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-slate-700 text-xs flex items-start space-x-3">
        <Sparkles className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <div className="text-[11px] leading-relaxed text-slate-600">
          <strong className="text-slate-800">Oficinas Pedagógicas e Aprendizagem Baseada em Projetos (PBL):</strong> A criação de projetos estimula a cooperação em grupo e propõe problemas práticos tangíveis aos alunos do Ensino Médio. Você pode associar um peso de nota de avaliação complementar no bimestre (Ex: de 0.0 até 2.0 pontos extras) para premiar o esforço de representação científica.
        </div>
      </div>

      {/* Projects List Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {filteredProjects.map((proj) => {
          const matchedClass = classes.find(c => c.id === proj.classId);
          
          return (
            <div 
              id={`project-card-${proj.id}`}
              key={proj.id}
              className="bg-white rounded-lg border border-slate-200 shadow-sm p-5 hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4 font-sans"
            >
              <div className="space-y-4 text-left">
                {/* Visual Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[9px] font-black text-slate-800 bg-slate-100 rounded px-2.5 py-1 border border-slate-200 uppercase tracking-wider font-mono">
                      {matchedClass ? matchedClass.name : 'Turma'}
                    </span>
                    <h3 className="text-sm font-bold text-slate-800 mt-2 leading-tight">{proj.title}</h3>
                  </div>

                  <span className={`text-[9px] font-mono font-black border px-2.5 py-1 rounded-lg shrink-0 select-none uppercase ${
                    proj.status === 'Concluído' 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                      : proj.status === 'Em Execução' 
                      ? 'bg-amber-50 text-amber-805 border-amber-200 animate-pulse' 
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}>
                    {proj.status === 'Concluído' ? 'Concluído' : proj.status === 'Em Execução' ? 'Em Andamento' : 'Planejado'}
                  </span>
                </div>

                {/* Main description */}
                <p className="text-xs text-slate-600 font-normal leading-relaxed">{proj.description}</p>

                {/* Score badge in line */}
                {proj.gradeWeight > 0 && (
                  <div className="inline-flex items-center space-x-1.5 bg-amber-50 border border-amber-250 py-1 px-2 rounded-md">
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    <span className="text-[10px] font-black text-amber-900 font-mono">
                      Média: +{proj.gradeWeight.toFixed(1)} pts extra
                    </span>
                  </div>
                )}

                {/* Details list */}
                <div className="text-xs space-y-3.5 pt-1.5 border-t border-slate-100">
                  {proj.materialsUsed && (
                    <div>
                      <span className="text-[9px] text-slate-400 block font-bold tracking-wider uppercase flex items-center space-x-1.5">
                        <Wrench className="w-3.5 h-3.5 text-slate-400" />
                        <span>Materiais, Tecnologias ou Reagentes</span>
                      </span>
                      <p className="text-slate-600 font-medium leading-relaxed mt-1 text-[11px]">{proj.materialsUsed}</p>
                    </div>
                  )}

                  {proj.outcomes && (
                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-[9px] text-slate-400 block font-bold tracking-wider uppercase flex items-center space-x-1.5">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Resultados Alcançados & Entregas</span>
                      </span>
                      <p className="text-emerald-900 font-medium leading-relaxed mt-1 text-[11px] bg-emerald-50/20 px-3 py-2 rounded-lg border border-emerald-100">
                        {proj.outcomes}
                      </p>
                    </div>
                  )}

                  {/* Dates indicator */}
                  <div className="flex flex-wrap items-center gap-4 text-slate-400 font-mono text-[10px] pt-2">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>Início: {proj.startDate.split('-').reverse().join('/')}</span>
                    </div>
                    {proj.endDate && (
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Fim: {proj.endDate.split('-').reverse().join('/')}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Card actions */}
              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  id={`btn-edit-project-${proj.id}`}
                  onClick={() => handleEdit(proj)}
                  className="px-3 py-1.5 hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-900 rounded transition-colors cursor-pointer text-[11px] font-bold inline-flex items-center space-x-1 font-sans"
                >
                  <Edit2 className="w-3 h-3 text-slate-400" />
                  <span>Editar Projeto</span>
                </button>
                <button
                  id={`btn-delete-project-${proj.id}`}
                  onClick={() => handleDelete(proj.id, proj.title)}
                  className="px-3 py-1.5 hover:bg-rose-50 border border-slate-205 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer text-[11px] font-bold inline-flex items-center space-x-1 font-sans"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remover</span>
                </button>
              </div>
            </div>
          );
        })}

        {filteredProjects.length === 0 && (
          <div className="xl:col-span-2 py-20 bg-white rounded-lg border border-slate-200 text-center text-slate-400 shadow-2xs">
            <Compass className="w-12 h-12 mx-auto stroke-1 text-slate-350 mb-2" />
            <h3 className="font-bold text-slate-700 text-sm">Nenhum projeto cadastrado nesta listagem</h3>
            <p className="text-xs text-slate-450 mt-1">Estimule a criatividade criando novos projetos ou experimentos e vinculando-os às turmas.</p>
          </div>
        )}
      </div>

      {/* CRUD Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProject ? 'Editar Detalhes do Projeto de Turma' : 'Cadastrar Novo Projeto nas Turmas'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4 font-sans text-left">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-650 block">Turma / Componente Prático *</label>
              <select
                id="form-project-class"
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
              <label className="text-xs font-bold text-slate-650 block">Status de Execution *</label>
              <select
                id="form-project-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ClassProject['status'])}
                required
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-semibold text-slate-800"
              >
                <option value="Planejado">Planejado</option>
                <option value="Em Execução">Em Execução (Ativo)</option>
                <option value="Concluído">Concluído / Apresentado</option>
              </select>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-bold text-slate-650 block">Título do Projeto *</label>
              <input
                id="form-project-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Exemplo: Filtro de Água com Carvão Ativo e Areia Seca"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-semibold text-slate-800"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-bold text-slate-650 block">Descrição dos Objetivos Gerais e Escopo do Projeto *</label>
              <textarea
                id="form-project-description"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Escreva os objetivos cognitivos do projeto, o desafio que propõe aos estudantes e as diretrizes principais..."
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-medium text-slate-800"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-650 block">Data de Início *</label>
              <input
                id="form-project-start"
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-semibold text-slate-800 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-650 block">Data Prevista de Conclusão / Fechamento</label>
              <input
                id="form-project-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-semibold text-slate-800 font-mono"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-650 block">Pontuação Complementar Extra (Se houver)</label>
                <span className="text-[10px] text-slate-400 font-mono">Incrementa na Média Geral (Ex: 0.0 até 3.0 pts)</span>
              </div>
              <input
                id="form-project-weight"
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={gradeWeight}
                onChange={(e) => setGradeWeight(parseFloat(e.target.value) || 0)}
                placeholder="Exemplo: 1.5"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-bold text-slate-800 font-mono"
              />
            </div>

            <div className="space-y-1 sm:col-span-2 pt-2 border-t border-slate-100">
              <label className="text-xs font-bold text-slate-650 block">Materiais e Infraestrutura Requeridos</label>
              <input
                id="form-project-materials"
                type="text"
                value={materialsUsed}
                onChange={(e) => setMaterialsUsed(e.target.value)}
                placeholder="Ex: Garrafas pet limpas, carvão triturado, areia fina, algodão, água barrenta."
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-medium text-slate-800"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-bold text-slate-650 block">Entregas do Projeto & Resultados Finais</label>
              <textarea
                id="form-project-outcomes"
                rows={2}
                value={outcomes}
                onChange={(e) => setOutcomes(e.target.value)}
                placeholder="Ex: Entrega do filtro funcional por equipe e preenchimento da ficha de observações físico-químicas de turbidez..."
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-medium text-slate-800"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100 font-mono">
            <button
              id="btn-cancel-project-form"
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded transition-all cursor-pointer font-sans"
            >
              Cancelar
            </button>
            <button
              id="btn-submit-project-form"
              type="submit"
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs rounded shadow-2xs transition-all cursor-pointer font-sans"
            >
              {editingProject ? 'Gravar Alterações' : 'Criar Projeto Prático'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal de Confirmação de Exclusão de Projeto */}
      <Modal
        isOpen={!!deleteConfirmation}
        onClose={() => setDeleteConfirmation(null)}
        title="Confirmar Exclusão de Projeto"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-center font-sans">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-rose-50 border border-rose-205">
            <AlertCircle className="h-6 w-6 text-rose-600" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-850">Deseja excluir este projeto?</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              O projeto <strong className="text-slate-800">"{deleteConfirmation?.title}"</strong> será removido permanentemente de todas as fichas de avaliação. Esta ação de descarte é final.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2 font-mono">
            <button
              id="btn-cancel-project-delete"
              type="button"
              onClick={() => setDeleteConfirmation(null)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded transition-all cursor-pointer font-sans"
            >
              Cancelar
            </button>
            <button
              id="btn-confirm-project-delete"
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
