import React, { useState } from 'react';
import { EbdDatabase, EbdClass } from '../types';
import { BookOpen, Plus, Edit2, Trash2, ShieldAlert, Users, Layers, MapPin, Clock } from 'lucide-react';
import Modal from './Modal';

interface ClassesPanelProps {
  db: EbdDatabase;
  onUpdateClasses: (updatedClasses: EbdClass[]) => void;
}

export default function ClassesPanel({ db, onUpdateClasses }: ClassesPanelProps) {
  const { classes, students } = db;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<EbdClass | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ id: string; name: string } | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [period, setPeriod] = useState<'Matutino' | 'Vespertino' | 'Noturno'>('Matutino');
  const [room, setRoom] = useState('');

  // Search/Filters
  const [searchTerm, setSearchTerm] = useState('');

  // Open modal for creating new class
  const handleCreateNew = () => {
    setEditingClass(null);
    setName('');
    setDescription('');
    setPeriod('Matutino');
    setRoom('');
    setIsModalOpen(true);
  };

  // Open modal for editing existing class
  const handleEdit = (cls: EbdClass) => {
    setEditingClass(cls);
    setName(cls.name);
    setDescription(cls.description);
    setPeriod(cls.period || 'Matutino');
    setRoom(cls.room || '');
    setIsModalOpen(true);
  };

  // Handle save (create or update)
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingClass) {
      // Update
      const updated = classes.map(c => 
        c.id === editingClass.id 
          ? { ...c, name, description, period, room } 
          : c
      );
      onUpdateClasses(updated);
    } else {
      // Create
      const newClass: EbdClass = {
        id: `class-${Date.now()}`,
        name,
        description,
        period,
        room
      };
      onUpdateClasses([...classes, newClass]);
    }
    setIsModalOpen(false);
  };

  // Delete class (only allow or warn if students are assigned)
  const handleDelete = (id: string, className: string) => {
    const assignedStudentsCount = students.filter(s => s.classId === id && s.isActive).length;
    
    if (assignedStudentsCount > 0) {
      setAlertMessage(`Não é possível excluir a turma "${className}" porque há ${assignedStudentsCount} aluno(s) ativo(s) matriculado(s) nela. Por favor, remaneje ou arquive os alunos correspondentes antes de remover a turma.`);
      return;
    }

    setDeleteConfirmation({ id, name: className });
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmation) {
      const filtered = classes.filter(c => c.id !== deleteConfirmation.id);
      onUpdateClasses(filtered);
      setDeleteConfirmation(null);
    }
  };

  const filteredClasses = classes.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.room && c.room.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div id="classes-tab" className="space-y-6 animate-fadeIn">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Minhas Turmas Cadastradas</h2>
          <p className="text-slate-500 text-xs mt-1">Configure suas turmas, defina laboratórios/salas e especifique os turnos das pautas.</p>
        </div>

        <button
          id="btn-add-class"
          onClick={handleCreateNew}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-extrabold text-xs rounded-lg flex items-center space-x-2 shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 text-slate-900 stroke-[3]" />
          <span>Cadastrar Nova Turma</span>
        </button>
      </div>

      {/* Filter bar */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 flex items-center">
        <input
          id="search-classes"
          type="text"
          placeholder="Pesquisar turmas por nome, sala de aula, laboratório ou turno..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 font-medium font-sans text-slate-700"
        />
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredClasses.map((cls) => {
          const studentCount = students.filter(s => s.classId === cls.id && s.isActive).length;

          return (
            <div 
              id={`class-card-${cls.id}`}
              key={cls.id} 
              className="bg-white p-5 border border-slate-200 rounded-lg shadow-sm hover:shadow-md hover:border-amber-400 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 bg-amber-50 border border-amber-200 text-amber-600 rounded-lg">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm leading-tight">{cls.name}</h3>
                      <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-100 font-semibold px-2 py-0.5 rounded-sm inline-block mt-1 uppercase font-mono">
                        {cls.period}
                      </span>
                    </div>
                  </div>

                  <span className="text-xs bg-slate-50 border border-slate-200 text-slate-700 font-bold px-2.5 py-1 rounded flex items-center space-x-1 font-mono">
                    <Users className="w-3.5 h-3.5 text-slate-500" />
                    <span>{studentCount} aluno{studentCount !== 1 ? 's' : ''}</span>
                  </span>
                </div>

                <p className="text-slate-500 text-xs mt-4 leading-relaxed font-normal">
                  {cls.description || 'Nenhum plano temático resumo ou conteúdo cadastrado para esta turma.'}
                </p>

                {/* Assigned Room bar */}
                <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-150 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 tracking-wider block flex items-center space-x-1 uppercase">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>SALA / BLOCADO</span>
                    </span>
                    <span className="font-bold text-slate-700 mt-0.5 block truncate">
                      {cls.room || 'Sem local associado'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 tracking-wider block flex items-center space-x-1 uppercase">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>TURNO REGULAR</span>
                    </span>
                    <span className="font-bold text-slate-705 mt-0.5 block">
                      {cls.period}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-2 border-t border-slate-100 pt-4 mt-6">
                <button
                  id={`btn-edit-class-${cls.id}`}
                  onClick={() => handleEdit(cls)}
                  className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded transition-colors cursor-pointer"
                  title="Editar Turma"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  id={`btn-delete-class-${cls.id}`}
                  onClick={() => handleDelete(cls.id, cls.name)}
                  className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-650 rounded transition-colors cursor-pointer"
                  title="Excluir Turma"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {filteredClasses.length === 0 && (
          <div className="md:col-span-2 py-16 bg-white rounded-lg border border-slate-205 text-center text-slate-400">
            <BookOpen className="w-12 h-12 mx-auto stroke-1 mb-2 text-slate-350" />
            <p className="text-xs">Nenhuma turma registrada ou encontrada para os termos digitados.</p>
          </div>
        )}
      </div>

      {/* Modal form */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingClass ? 'Editar Configuração da Turma' : 'Cadastrar Nova Turma de Ensino Médio'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 block">Identificação / Nome da Turma *</label>
            <input
              id="form-class-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: 1º Ano A - Química Geral"
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-medium text-slate-800"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 block">Turno Escolar *</label>
              <select
                id="form-class-period"
                value={period}
                onChange={(e) => setPeriod(e.target.value as any)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-medium text-slate-800"
              >
                <option value="Matutino">Matutino</option>
                <option value="Vespertino">Vespertino</option>
                <option value="Noturno">Noturno</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 block">Sala de Aula / Laboratório *</label>
              <input
                id="form-class-room"
                type="text"
                required
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="Ex: Laboratório de Ciências, Sala 14"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-medium text-slate-800"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 block">Conteúdo Programático principal / Descrição Curricular</label>
            <textarea
              id="form-class-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva brevemente as diretrizes programáticas propostas para esta turma de Ensino Médio no ano letivo..."
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-medium text-slate-800"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
            <button
              id="btn-cancel-class"
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded transition-all cursor-pointer"
            >
              Cancelar
            </button>
            <button
              id="btn-submit-class"
              type="submit"
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded shadow-2xs transition-all cursor-pointer"
            >
              {editingClass ? 'Gravar Alterações' : 'Salvar Turma'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal de Alerta de Turma Impedida de Excluir */}
      <Modal
        isOpen={!!alertMessage}
        onClose={() => setAlertMessage(null)}
        title="Ação Recusada: Alunos Matriculados"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-center font-sans">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-rose-50 border border-rose-200">
            <ShieldAlert className="h-6 w-6 text-rose-600" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-805">Não é possível excluir esta turma</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {alertMessage}
            </p>
          </div>
          <div className="pt-2">
            <button
              id="btn-close-class-alert"
              type="button"
              onClick={() => setAlertMessage(null)}
              className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded transition-all cursor-pointer font-sans"
            >
              Entendido
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal de Confirmação de Exclusão de Turma */}
      <Modal
        isOpen={!!deleteConfirmation}
        onClose={() => setDeleteConfirmation(null)}
        title="Confirmar Exclusão de Turma"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-center font-sans">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-rose-50 border border-rose-205">
            <ShieldAlert className="h-6 w-6 text-rose-600" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-850">Deseja excluir esta turma?</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tem certeza de que deseja remover permanentemente a turma <strong className="text-slate-850">"{deleteConfirmation?.name}"</strong>? Todo o histórico de controle será arquivado. Esta etapa é definitiva.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2 font-mono">
            <button
              id="btn-cancel-class-delete"
              type="button"
              onClick={() => setDeleteConfirmation(null)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded transition-all cursor-pointer font-sans"
            >
              Cancelar
            </button>
            <button
              id="btn-confirm-class-delete"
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
