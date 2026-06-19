import React, { useState } from 'react';
import { EbdDatabase, Student, EbdClass } from '../types';
import { 
  Users, 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  Filter, 
  CalendarDays, 
  Phone, 
  Notebook, 
  PlusCircle, 
  Eye, 
  AlertCircle,
  FileCheck,
  CheckCircle,
  XCircle,
  Bookmark,
  Award,
  GraduationCap,
  Upload,
  Download,
  FileText,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import Modal from './Modal';

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-slate-200 shadow-xs rounded-lg text-[11px] space-y-1">
        <p className="font-bold text-slate-800">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex justify-between items-center space-x-4">
            <span style={{ color: entry.color }} className="font-semibold">{entry.name}:</span>
            <span className="font-mono font-bold text-slate-700">
              {entry.value !== null && entry.value !== undefined ? Number(entry.value).toFixed(1) : '-'}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

interface StudentsPanelProps {
  db: EbdDatabase;
  onUpdateStudents: (updatedStudents: Student[]) => void;
}

export default function StudentsPanel({ db, onUpdateStudents }: StudentsPanelProps) {
  const { students, classes, attendance, grades = [] } = db;

  const criteriaLabels = {
    exam: db.criteriaLabels?.exam || 'Prova',
    homework: db.criteriaLabels?.homework || 'Atividades',
    participation: db.criteriaLabels?.participation || 'Qualitativa FPC',
    examMax: db.criteriaLabels?.examMax !== undefined ? db.criteriaLabels.examMax : 4.0,
    homeworkMax: db.criteriaLabels?.homeworkMax !== undefined ? db.criteriaLabels.homeworkMax : 4.0,
    participationMax: db.criteriaLabels?.participationMax !== undefined ? db.criteriaLabels.participationMax : 2.0
  };
  const maxGradeSum = criteriaLabels.examMax + criteriaLabels.homeworkMax + criteriaLabels.participationMax;

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ id: string; name: string } | null>(null);
  const [detailedStudent, setDetailedStudent] = useState<Student | null>(null);

  // States for deleting all students
  const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState(false);
  const [deleteAllConfirmText, setDeleteAllConfirmText] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');
  const [classId, setClassId] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [notes, setNotes] = useState('');
  const [averageGrade, setAverageGrade] = useState<number>(7.5);

  // Filtering / Search
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('active'); // active, inactive, all

  // Bulk import and export states
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkClassId, setBulkClassId] = useState(classes[0]?.id || '');
  const [bulkText, setBulkText] = useState('');
  const [bulkImportSuccessMsg, setBulkImportSuccessMsg] = useState('');
  const [bulkImportErrorMsg, setBulkImportErrorMsg] = useState('');

  // Form triggers
  const handleCreateNew = () => {
    setEditingStudent(null);
    setName('');
    setBirthDate('');
    setPhone('');
    setClassId(classes[0]?.id || '');
    setIsActive(true);
    setNotes('');
    setAverageGrade(7.5);
    setIsFormModalOpen(true);
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setName(student.name);
    setBirthDate(student.birthDate);
    setPhone(student.phone);
    setClassId(student.classId);
    setIsActive(student.isActive);
    setNotes(student.notes || '');
    setAverageGrade(student.averageGrade !== undefined ? student.averageGrade : 7.0);
    setIsFormModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingStudent) {
      // update
      const updated = students.map(s => 
        s.id === editingStudent.id 
          ? { 
              ...s, 
              name, 
              birthDate, 
              phone, 
              classId, 
              isActive, 
              notes,
              averageGrade: Number(averageGrade)
            } 
          : s
      );
      onUpdateStudents(updated);
    } else {
      // create
      const newStudent: Student = {
        id: `student-${Date.now()}`,
        name,
        birthDate,
        phone,
        classId,
        isActive,
        registrationDate: new Date().toISOString().split('T')[0],
        notes,
        averageGrade: Number(averageGrade)
      };
      onUpdateStudents([...students, newStudent]);
    }
    setIsFormModalOpen(false);
  };

  const handleDelete = (id: string, studentName: string) => {
    setDeleteConfirmation({ id, name: studentName });
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmation) {
      const filtered = students.filter(s => s.id !== deleteConfirmation.id);
      onUpdateStudents(filtered);
      setDeleteConfirmation(null);
    }
  };

  const handleDeleteAllStudents = () => {
    if (deleteAllConfirmText.trim().toUpperCase() === 'EXCLUIR') {
      onUpdateStudents([]);
      setIsDeleteAllModalOpen(false);
      setDeleteAllConfirmText('');
    }
  };

  // Student profile detailed look
  const handleOpenDetail = (student: Student) => {
    setDetailedStudent(student);
    setIsDetailModalOpen(true);
  };

  // Mass entry CSV structure parser
  const handleCSVFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setBulkText(text);
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadTemplate = () => {
    const headers = ['nome', 'data_nascimento', 'telefone', 'nota_média', 'observações'];
    const sampleRows = [
      ['Lucas Silva', '2008-05-14', '(11) 98765-4301', '8.5', 'Excelente participação nas dinâmicas de química'],
      ['Mariana Santos', '2007-09-22', '(21) 97711-2233', '9.0', 'Aluna bastante atenciosa nas aulas práticas']
    ];
    
    const csvContent = [
      headers.join(';'),
      ...sampleRows.map(r => r.map(v => `"${v}"`).join(';'))
    ].join('\n');

    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'modelo_importacao_alunos.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBulkImport = (e: React.FormEvent) => {
    e.preventDefault();
    setBulkImportErrorMsg('');
    setBulkImportSuccessMsg('');

    if (!bulkText.trim() || !bulkClassId) {
      setBulkImportErrorMsg('Por favor, digite a lista de nomes ou envie um arquivo .CSV válido.');
      return;
    }

    const lines = bulkText.split('\n');
    const newStudentsList: Student[] = [];
    let seedTime = Date.now();

    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      if (!trimmedLine) return;

      // Detect separator (semicolon or comma)
      const delimiter = trimmedLine.includes(';') ? ';' : ',';
      const parts = trimmedLine.split(delimiter).map(p => {
        // Strip out enclosing standard quotes
        let clean = p.trim();
        if (clean.startsWith('"') && clean.endsWith('"')) {
          clean = clean.slice(1, -1);
        }
        if (clean.startsWith("'") && clean.endsWith("'")) {
          clean = clean.slice(1, -1);
        }
        return clean.trim();
      });

      if (parts.length === 0 || !parts[0]) return;

      // Detect and ignore table/spreadsheet headers
      const lowerHeader = parts[0].toLowerCase();
      if (lowerHeader === 'nome' || lowerHeader === 'name' || lowerHeader === 'student' || lowerHeader === 'aluno') {
        return;
      }

      let parsedName = parts[0];
      let parsedBirthDate = parts[1] || '';
      let parsedPhone = parts[2] || '';
      let parsedGrade = 7.5;
      let parsedNotes = '';

      if (parts[3]) {
        const tempGrade = parseFloat(parts[3].replace(',', '.'));
        if (!isNaN(tempGrade)) {
          parsedGrade = tempGrade;
        } else {
          parsedNotes = parts[3];
        }
      }

      if (parts[4]) {
        parsedNotes = parts[4];
      }

      newStudentsList.push({
        id: `student-bulk-${seedTime}-${index}`,
        classId: bulkClassId,
        name: parsedName,
        birthDate: parsedBirthDate,
        phone: parsedPhone,
        isActive: true,
        registrationDate: new Date().toISOString().split('T')[0],
        notes: parsedNotes ? `Entrada em massa: ${parsedNotes}` : 'Cadastrado individualmente via lote',
        averageGrade: parsedGrade
      });
    });

    if (newStudentsList.length === 0) {
      setBulkImportErrorMsg('Nenhum dado válido pôde ser extraído da lista. Por favor revise e tente novamente.');
      return;
    }

    onUpdateStudents([...students, ...newStudentsList]);
    setBulkImportSuccessMsg(`Excelente! ${newStudentsList.length} alunos cadastrados em lote para a turma correspondente.`);
    setBulkText('');
    
    setTimeout(() => {
      setBulkImportSuccessMsg('');
      setIsBulkModalOpen(false);
    }, 2000);
  };

  const handleExportCSV = () => {
    // Determine target class
    const targetClassId = classFilter || bulkClassId || (classes[0] ? classes[0].id : '');
    const matchedClass = classes.find(c => c.id === targetClassId);
    if (!targetClassId) {
      alert('Selecione primeiro uma turma na listagem para poder exportar seus alunos.');
      return;
    }

    const studentsToExport = students.filter(s => s.classId === targetClassId);
    if (studentsToExport.length === 0) {
      alert(`Nenhum aluno matriculado na turma "${matchedClass ? matchedClass.name : 'selecionada'}" para ser exportado.`);
      return;
    }

    // Header matching our template
    const headers = ['nome', 'data_nascimento', 'telefone', 'nota_média', 'observações'];
    const rows = studentsToExport.map(s => [
      s.name.replace(/"/g, '""'),
      s.birthDate || '',
      s.phone || '',
      s.averageGrade !== undefined ? s.averageGrade.toString() : '7.5',
      (s.notes || '').replace(/"/g, '""')
    ]);

    const csvContent = [
      headers.join(';'),
      ...rows.map(r => r.map(val => `"${val}"`).join(';'))
    ].join('\n');

    // Download attachment trigger
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const cleanClassName = matchedClass ? matchedClass.name.toLowerCase().replace(/[^a-z0-9]+/g, '_') : 'turma';
    link.setAttribute('download', `alunos_turma_${cleanClassName}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Compute individual student statistics
  const getStudentStats = (studentId: string) => {
    const studentRecords = attendance.filter(record => 
      record.entries.some(entry => entry.studentId === studentId)
    );
    
    const logsCount = studentRecords.length;
    let presentsCount = 0;
    let participatedCount = 0;
    let homeworkCount = 0;

    const detailedHistory = studentRecords.map(record => {
      const entry = record.entries.find(e => e.studentId === studentId);
      if (entry?.present) presentsCount++;
      if (entry?.participated) participatedCount++;
      if (entry?.homeworkCompleted) homeworkCount++;
      const matchedClass = classes.find(c => c.id === record.classId);

      return {
        date: record.date,
        className: matchedClass ? matchedClass.name : 'Classe Desconhecida',
        present: entry?.present || false,
        participated: entry?.participated || false,
        homeworkCompleted: entry?.homeworkCompleted || false,
      };
    }).sort((a, b) => b.date.localeCompare(a.date));

    const attendanceRate = logsCount > 0 ? Math.round((presentsCount / logsCount) * 100) : 0;
    const participativeRate = logsCount > 0 ? Math.round((participatedCount / logsCount) * 100) : 0;
    const homeworkRate = logsCount > 0 ? Math.round((homeworkCount / logsCount) * 100) : 0;

    return {
      logsCount,
      presentsCount,
      attendanceRate,
      participativeRate,
      homeworkRate,
      history: detailedHistory
    };
  };

  // Filter students
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          student.phone.includes(searchTerm);
    const matchesClass = classFilter === '' || student.classId === classFilter;
    let matchesStatus = true;
    if (statusFilter === 'active') matchesStatus = student.isActive;
    else if (statusFilter === 'inactive') matchesStatus = !student.isActive;

    return matchesSearch && matchesClass && matchesStatus;
  });

  return (
    <div id="students-tab" className="space-y-6 animate-fadeIn">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Secretaria Escolar: Alunos Matriculados</h2>
          <p className="text-slate-500 text-xs mt-1">Gerenciamento de fichas acadêmicas, rendimento parcial no bimestre, contatos e pautas de frequência.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-add-student"
            onClick={handleCreateNew}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-lg flex items-center space-x-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-slate-950 stroke-[3]" />
            <span>Cadastrar Aluno</span>
          </button>

          <button
            id="btn-bulk-import-modal"
            onClick={() => setIsBulkModalOpen(true)}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 hover:text-slate-900 font-bold text-xs rounded-lg flex items-center space-x-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 text-slate-500" />
            <span>Importação em Lote</span>
          </button>

          <button
            id="btn-export-csv"
            onClick={handleExportCSV}
            className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 hover:text-emerald-950 font-bold text-xs rounded-lg flex items-center space-x-1.5 shadow-xs transition-colors cursor-pointer text-left"
            title="Exporta alunos da turma selecionada no filtro (ou a primeira turma padrão)"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Exportar Turma (CSV)</span>
          </button>

          <button
            id="btn-delete-all-students"
            type="button"
            onClick={() => setIsDeleteAllModalOpen(true)}
            className="px-4 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 hover:text-rose-950 font-bold text-xs rounded-lg flex items-center space-x-1.5 shadow-xs transition-colors cursor-pointer text-left"
            title="Excluir de forma definitiva todos os alunos cadastrados no sistema"
          >
            <Trash2 className="w-4 h-4 text-rose-650" />
            <span>Excluir Todos os Alunos</span>
          </button>
        </div>
      </div>

      {/* Filtering and Query Tools */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
          <input
            id="search-students"
            type="text"
            placeholder="Buscar aluno por nome ou telefone do responsável..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 font-medium font-sans text-slate-700"
          />
        </div>

        <select
          id="filter-student-class"
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="w-full md:w-56 text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 font-medium text-slate-700"
        >
          <option value="">Todas as Turmas</option>
          {classes.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <select
          id="filter-student-status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full md:w-40 text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 font-medium text-slate-700"
        >
          <option value="active">Alunos Ativos</option>
          <option value="inactive">Alunos Inativos / Retidos</option>
          <option value="all">Ficha Completa (Todos)</option>
        </select>
      </div>

      {/* Main Students List */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table id="students-table" className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 tracking-wider uppercase select-none">
                <th className="px-6 py-4">Nome do Aluno</th>
                <th className="px-6 py-4">Turma / Período</th>
                <th className="px-6 py-4 mr-2">Média Geral Bimestral</th>
                <th className="px-6 py-4">Frequência Escolar</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Ficha & Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 text-xs">
              {filteredStudents.map((student) => {
                const matchedClass = classes.find(c => c.id === student.classId);
                const stats = getStudentStats(student.id);
                const stdGrade = student.averageGrade !== undefined ? student.averageGrade : 7.0;

                return (
                  <tr id={`student-row-${student.id}`} key={student.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-800">
                      <div>
                        <span>{student.name}</span>
                        {student.phone ? (
                          <span className="text-[10px] font-normal text-slate-500 font-mono block mt-0.5">
                            Tel: {student.phone}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {matchedClass ? (
                        <div className="flex flex-col">
                          <span className="text-slate-700 font-bold">
                            {matchedClass.name}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium mt-0.5 font-mono">
                            {matchedClass.period} • {matchedClass.room}
                          </span>
                        </div>
                      ) : (
                        <span className="text-rose-500 italic">Sem turma vinculada</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-1.5">
                        <span className={`inline-block px-2.5 py-1 rounded font-bold font-mono text-xs ${
                          stdGrade >= 8.5 ? 'bg-emerald-50 text-emerald-800 border border-emerald-150' :
                          stdGrade >= 6.0 ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                          'bg-rose-50 text-rose-800 border border-rose-150'
                        }`}>
                          {stdGrade.toFixed(1)} / 10
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <span className={`font-mono font-black ${
                          stats.attendanceRate >= 85 ? 'text-emerald-600' :
                          stats.attendanceRate >= 65 ? 'text-amber-500' :
                          'text-rose-650'
                        }`}>
                          {stats.attendanceRate}%
                        </span>
                        <span className="text-[10px] text-slate-400">({stats.presentsCount}/{stats.logsCount} aulas)</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center space-x-1.5 px-2 py-1 rounded-full text-[10px] font-bold ${
                        student.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${student.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                        <span>{student.isActive ? 'Ativo' : 'Retido/Inativo'}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center space-x-2.5">
                        <button
                          id={`btn-view-student-${student.id}`}
                          onClick={() => handleOpenDetail(student)}
                          className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors cursor-pointer"
                          title="Ficha do Estudante e Rendimento"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          id={`btn-edit-student-${student.id}`}
                          onClick={() => handleEdit(student)}
                          className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                          title="Editar Ficha"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          id={`btn-delete-student-${student.id}`}
                          onClick={() => handleDelete(student.id, student.name)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50/70 rounded-md transition-colors cursor-pointer"
                          title="Remover Cadastro"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-slate-400">
                    <Users className="w-12 h-12 mx-auto stroke-1 mb-2 text-slate-300" />
                    <p className="text-xs">Nenhum estudante atende aos parâmetros ou filtros especificados.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student Form Modal (Add / Edit) */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingStudent ? 'Atualizar Ficha do Aluno' : 'Efetuar Nova Matrícula de Aluno'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-bold text-slate-600 block">Nome Completo do Aluno *</label>
              <input
                id="form-student-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex strategy: João Pedro da Silva Costa"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-medium text-slate-800"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 block">Data de Nascimento *</label>
              <input
                id="form-student-birthdate"
                type="date"
                required
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-medium text-slate-850"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 block">Telefone de Contato (Responsável)</label>
              <input
                id="form-student-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ex: (11) 98111-2233"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-medium text-slate-805"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 block">Média Escolar Geral Bimestral (0 a 10) *</label>
              <input
                id="form-student-grade"
                type="number"
                step="0.1"
                min="0"
                max="10"
                required
                value={averageGrade}
                onChange={(e) => setAverageGrade(Number(e.target.value))}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-bold text-slate-800 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 block">Turma Escolar de Vínculo *</label>
              <select
                id="form-student-class"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-semibold text-slate-800"
              >
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.period})</option>
                ))}
              </select>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-bold text-slate-600 block flex items-center">
                <span>Status de Matrícula</span>
              </label>
              <div className="flex items-center space-x-2 py-2">
                <input
                  id="form-student-active"
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-amber-500 border-slate-300 rounded focus:ring-amber-500"
                />
                <span className="text-xs font-semibold text-slate-700">Aluno Frequentador Ativo</span>
              </div>
            </div>
          </div>

          <div className="space-y-1 border-t border-slate-100 pt-3">
            <label className="text-xs font-bold text-slate-600 block">Observações Pedagógicas / Histórico de Rendimento</label>
            <textarea
              id="form-student-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Descreva aqui necessidades educacionais especiais, atestados, ocorrências ou observações do comportamento do estudante..."
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-medium text-slate-800"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
            <button
              id="btn-cancel-student"
              type="button"
              onClick={() => setIsFormModalOpen(false)}
              className="px-4 py-2 bg-slate-105 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded transition-all cursor-pointer"
            >
              Cancelar
            </button>
            <button
              id="btn-submit-student"
              type="submit"
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded shadow-xs transition-all cursor-pointer"
            >
              {editingStudent ? 'Gravar Alterações' : 'Concluir Matrícula'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Student Profile Detail Modal (BI) */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="Dossiê de Desempenho e Histórico do Aluno"
        maxWidth="max-w-2xl"
      >
        {detailedStudent && (
          <div className="space-y-6">
            {/* Header info */}
            <div className="flex items-center space-x-4 bg-slate-50 p-4 rounded-xl border border-slate-150">
              <div className="w-12 h-12 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-black text-sm select-none">
                {detailedStudent.name.split(' ').map(n=>n[0]).slice(0, 2).join('').toUpperCase()}
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-slate-800 text-sm">{detailedStudent.name}</h4>
                <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-500 mt-1 font-mono">
                  <span className="bg-slate-100 px-1.5 py-0.5 rounded-sm text-slate-600">
                    Nasc.: {detailedStudent.birthDate.split('-').reverse().join('/')}
                  </span>
                  <span className="bg-slate-100 px-1.5 py-0.5 rounded-sm flex items-center space-x-1 text-slate-600">
                    <Phone className="w-3 h-3 text-slate-400" />
                    <span>{detailedStudent.phone || 'Sem Telefone'}</span>
                  </span>
                  <span className="bg-slate-100 px-1.5 py-0.5 rounded-sm text-slate-600">
                    Matrícula: {detailedStudent.registrationDate.split('-').reverse().join('/')}
                  </span>
                </div>
              </div>
            </div>

            {/* General High School metrics for this student */}
            {(() => {
              const sStats = getStudentStats(detailedStudent.id);
              const curGrade = detailedStudent.averageGrade !== undefined ? detailedStudent.averageGrade : 7.0;

              return (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="bg-amber-50/50 p-3 rounded-lg border border-amber-100 text-center">
                      <span className="text-[10px] text-amber-800 block font-bold uppercase">MÉDIA NOTA</span>
                      <span className="text-xl font-black text-amber-600 font-mono mt-1 block">{curGrade.toFixed(1)} / 10</span>
                      <span className="text-[9px] text-slate-400 block mt-1 font-semibold">Exames & Testes</span>
                    </div>

                    <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-100 text-center">
                      <span className="text-[10px] text-emerald-800 block font-bold uppercase">PRESENÇA</span>
                      <span className="text-xl font-black text-emerald-600 font-mono mt-1 block">{sStats.attendanceRate}%</span>
                      <span className="text-[9px] text-slate-400 block mt-1">Pres. em {sStats.presentsCount}/{sStats.logsCount} dias</span>
                    </div>

                    <div className="bg-teal-50/50 p-3 rounded-lg border border-teal-100 text-center">
                      <span className="text-[10px] text-teal-850 block font-bold uppercase">PARTICIPAÇÃO</span>
                      <span className="text-xl font-black text-teal-600 font-mono mt-1 block">{sStats.participativeRate}%</span>
                      <span className="text-[9px] text-slate-400 block mt-1">Engajamento em aula</span>
                    </div>

                    <div className="bg-rose-50/50 p-3 rounded-lg border border-rose-105 text-center">
                      <span className="text-[10px] text-rose-800 block font-bold uppercase">DEVERES</span>
                      <span className="text-xl font-black text-rose-600 font-mono mt-1 block">{sStats.homeworkRate}%</span>
                      <span className="text-[9px] text-slate-400 block mt-1">Tareas entregadas</span>
                    </div>
                  </div>

                  {/* Bimonthly Grades Historial board */}
                  <div className="space-y-3">
                    <h5 className="font-bold text-slate-705 text-xs flex items-center space-x-1.5">
                      <GraduationCap className="w-4 h-4 text-amber-500" />
                      <span>Boletim Escolar por Bimestre (Lançamentos CRM)</span>
                    </h5>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                      {[1, 2, 3, 4].map(b => {
                        const bg = grades.find(g => g.studentId === detailedStudent.id && g.bimester === b);
                        return (
                          <div key={b} className={`p-2.5 rounded-lg border flex flex-col justify-between text-xs transition-all ${
                            bg 
                              ? 'bg-white border-amber-200 text-slate-800 shadow-3xs' 
                              : 'bg-slate-50/40 border-slate-100 text-slate-400'
                          }`}>
                            <div className="flex justify-between items-center font-bold">
                              <span>{b}º Bim.</span>
                              {bg && (
                                <span className="text-[9px] bg-amber-500 text-slate-950 px-1 py-0.2 rounded font-mono font-black select-none">
                                  {bg.finalGrade.toFixed(1)}
                                </span>
                              )}
                            </div>
                            
                            {bg ? (
                              <div className="mt-2 space-y-0.5 text-[9px] text-slate-550 font-mono">
                                <div className="flex justify-between text-slate-400">
                                  <span>Prova:</span>
                                  <span className="font-bold text-slate-600">{bg.examGrade.toFixed(1)}</span>
                                </div>
                                <div className="flex justify-between text-slate-400">
                                  <span>Dever:</span>
                                  <span className="font-bold text-slate-600">{bg.homeworkGrade.toFixed(1)}</span>
                                </div>
                                <div className="flex justify-between text-slate-400">
                                  <span>Foco:</span>
                                  <span className="font-bold text-slate-600">{bg.participationGrade.toFixed(1)}</span>
                                </div>
                              </div>
                            ) : (
                              <p className="text-[9px] text-slate-350 italic mt-3 select-none">Não lançado</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Gráfico de Evolução Acadêmica (Recharts) */}
                  {(() => {
                    const hasGradesData = grades.some(g => g.studentId === detailedStudent.id);
                    const chartData = [1, 2, 3, 4].map(b => {
                      const bg = grades.find(g => g.studentId === detailedStudent.id && g.bimester === b);
                      return {
                        bimester: `${b}º Bim`,
                        'Média Geral': bg ? bg.finalGrade : null,
                        [criteriaLabels.exam]: bg ? bg.examGrade : null,
                        [criteriaLabels.homework]: bg ? bg.homeworkGrade : null,
                        [criteriaLabels.participation]: bg ? bg.participationGrade : null,
                      };
                    });

                    return (
                      <div className="space-y-3">
                        <h5 className="font-bold text-slate-705 text-xs flex items-center space-x-1.5">
                          <TrendingUp className="w-4 h-4 text-emerald-500" />
                          <span>Evolução do Desempenho e Tendências</span>
                        </h5>
                        
                        {hasGradesData ? (
                          <div className="bg-white p-4 rounded-xl border border-slate-150 shadow-3xs">
                            <div className="w-full h-56 text-[10px]">
                              <ResponsiveContainer width="100%" height="100%">
                                <LineChart
                                  data={chartData}
                                  margin={{ top: 10, right: 15, left: -25, bottom: 0 }}
                                >
                                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                  <XAxis 
                                    dataKey="bimester" 
                                    stroke="#94a3b8" 
                                    dy={10}
                                    tickLine={false}
                                    className="font-bold text-slate-400"
                                  />
                                  <YAxis 
                                    stroke="#94a3b8" 
                                    domain={[0, maxGradeSum]} 
                                    tickCount={6}
                                    axisLine={false}
                                    tickLine={false}
                                    className="font-mono text-slate-400 font-bold"
                                  />
                                  <Tooltip content={<CustomTooltip />} />
                                  <Legend 
                                    verticalAlign="top" 
                                    height={36} 
                                    iconType="circle"
                                    iconSize={8}
                                    wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }}
                                  />
                                  <Line 
                                    name={criteriaLabels.exam} 
                                    type="monotone" 
                                    dataKey={criteriaLabels.exam} 
                                    stroke="#f59e0b" 
                                    strokeWidth={2}
                                    activeDot={{ r: 6 }}
                                    connectNulls
                                  />
                                  <Line 
                                    name={criteriaLabels.homework} 
                                    type="monotone" 
                                    dataKey={criteriaLabels.homework} 
                                    stroke="#0d9488" 
                                    strokeWidth={2}
                                    activeDot={{ r: 6 }}
                                    connectNulls
                                  />
                                  <Line 
                                    name={criteriaLabels.participation} 
                                    type="monotone" 
                                    dataKey={criteriaLabels.participation} 
                                    stroke="#e11d48" 
                                    strokeWidth={2}
                                    activeDot={{ r: 6 }}
                                    connectNulls
                                  />
                                  <Line 
                                    name={`Média Geral (máx ${maxGradeSum.toFixed(1)})`} 
                                    type="monotone" 
                                    dataKey="Média Geral" 
                                    stroke="#4f46e5" 
                                    strokeWidth={3}
                                    activeDot={{ r: 8 }}
                                    connectNulls
                                  />
                                </LineChart>
                              </ResponsiveContainer>
                            </div>
                            <p className="text-[10px] text-slate-400 italic text-center mt-3">
                              * Linhas exibem o progresso bimestral de cada subnota e o somatório consolidado.
                            </p>
                          </div>
                        ) : (
                          <div className="text-center py-8 text-slate-400 italic text-xs bg-slate-50 border border-slate-100 rounded-xl flex flex-col items-center justify-center space-y-1">
                            <span>Nenhum boletim bimestral foi lançado para este aluno até o momento.</span>
                            <span className="text-[10px] text-slate-350">Lançamentos de notas no quadro aparecerão automaticamente como gráfico de progresso aqui.</span>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* History timeline log */}
                  <div>
                    <h5 className="font-bold text-slate-700 text-xs mb-3 flex items-center space-x-1.5">
                      <FileCheck className="w-4 h-4 text-slate-400" />
                      <span>Histórico Detalhado por Dia Letivo</span>
                    </h5>

                    {sStats.history.length > 0 ? (
                      <div className="space-y-2 max-h-[160px] overflow-y-auto pr-2">
                        {sStats.history.map((hist, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100/60 rounded border border-slate-100 text-xs">
                            <span className="font-bold text-slate-600 font-mono">{hist.date.split('-').reverse().slice(0,2).join('/')}</span>
                            <span className="font-semibold text-slate-700 truncate max-w-[150px]">{hist.className}</span>
                            
                            <div className="flex items-center space-x-3 text-[10px]">
                              {/* Participed indicator */}
                              <span className={`px-2 py-0.5 rounded-sm font-semibold select-none ${
                                hist.participated ? 'bg-teal-100 text-teal-800 border border-teal-200' : 'bg-slate-100 text-slate-400'
                              }`} title="Teve participação em classe">
                                Participou
                              </span>

                              {/* Homework completed indicator */}
                              <span className={`px-2 py-0.5 rounded-sm font-semibold select-none ${
                                hist.homeworkCompleted ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-slate-100 text-slate-400'
                              }`} title="Dever de casa entregue">
                                Dever
                              </span>

                              {/* Presence sign */}
                              {hist.present ? (
                                <span className="flex items-center space-x-0.5 text-emerald-600 font-bold">
                                  <CheckCircle className="w-3.5 h-3.5" />
                                  <span>PRESENTE</span>
                                </span>
                              ) : (
                                <span className="flex items-center space-x-0.5 text-slate-400 font-bold">
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>FALTA</span>
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-6 text-slate-400 italic text-xs bg-slate-50 rounded-lg">
                        Nenhum registro diário lançado para este aluno ainda.
                      </div>
                    )}
                  </div>
                </>
              );
            })()}

            {/* Notes Section */}
            {detailedStudent.notes && (
              <div className="bg-amber-100/20 p-3 rounded border border-amber-200/50">
                <span className="text-[10px] text-amber-800 font-extrabold block uppercase tracking-wider">Anotações Pedagógica & Comportamento</span>
                <p className="text-xs text-slate-600 mt-1 leading-normal font-normal">{detailedStudent.notes}</p>
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-slate-100 font-mono">
              <button
                id="btn-close-st-detail"
                type="button"
                onClick={() => setIsDetailModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded transition-all cursor-pointer"
              >
                Fechar Dossiê
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal de Importação em Lote */}
      <Modal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        title="Cadastrar Alunos em Lote (Importação Rápida / CSV)"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleBulkImport} className="space-y-4 font-sans text-left">
          <div className="bg-amber-100/25 p-4 rounded-xl border border-amber-250/50 flex items-start space-x-2.5 text-xs text-slate-700">
            <Sparkles className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-800">Dica Prática para Economizar Tempo:</p>
              <p className="mt-1 leading-relaxed text-[11px] text-slate-600">
                Você pode cadastrar vários alunos colando uma lista de nomes simples (um nome por linha) ou importando uma planilha formatada ou arquivo <strong className="text-slate-800">.CSV</strong> (delimitado por ponto e vírgula <code>;</code> ou vírgula <code>,</code>).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-650 block">Turma de Destino *</label>
              <select
                id="bulk-form-class"
                value={bulkClassId}
                onChange={(e) => setBulkClassId(e.target.value)}
                required
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-semibold text-slate-800 font-sans"
              >
                <option value="" disabled>Selecione a turma correta...</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.period})</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col justify-end">
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="w-full text-xs py-2.5 px-4 border border-teal-200 bg-teal-50 hover:bg-teal-100/80 text-teal-800 font-bold rounded-lg transition-all inline-flex items-center justify-center space-x-2 cursor-pointer shadow-3xs font-sans"
              >
                <Download className="w-4 h-4 text-teal-600" />
                <span>Baixar Modelo CSV de Exemplo</span>
              </button>
            </div>
          </div>

          {/* Upload and Paste options */}
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1">
              <label className="text-xs font-semibold text-slate-655 font-sans">Copie e cole os nomes OU envie o arquivo .CSV</label>
              
              <div className="relative inline-block">
                <input
                  type="file"
                  id="csv-file-upload"
                  accept=".csv,.txt"
                  onChange={handleCSVFileUpload}
                  className="hidden"
                />
                <label
                  htmlFor="csv-file-upload"
                  className="text-[11px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 p-1.5 px-3 rounded-md border border-slate-300 inline-flex items-center space-x-1 cursor-pointer transition-colors font-sans"
                >
                  <Upload className="w-3 h-3 text-slate-500" />
                  <span>Carregar arquivo CSV</span>
                </label>
              </div>
            </div>

            <textarea
              id="bulk-text-field"
              rows={8}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder="Exemplo de nomes simples (um por linha):&#10;Alice Santos&#10;Bruno Lima Costa&#10;Carla Oliveira&#10;&#10;Ou formato completo de planilha (separado por ponto-e-vírgula):&#10;nome;data_nascimento;telefone;nota_média;observações&#10;Carlos Souza;2008-11-23;(21) 98888-7711;8.5;Excelente participação&#10;Julia Ramos;2007-04-10;(21) 99911-2233;9.0;Aluna muito dedicada"
              className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-mono text-slate-800 focus:ring-1 focus:ring-amber-500"
            />
          </div>

          <div className="text-[10px] text-slate-400 font-medium font-sans">
            * Se colar do Excel ou Planilha Google, as colunas correspondentes serão importadas automaticamente (separadas por tabulação ou ponto-e-vírgula).
          </div>

          {bulkImportErrorMsg && (
            <div className="p-3 bg-rose-50 text-rose-800 rounded-lg border border-rose-250 text-xs font-semibold flex items-center space-x-2 font-sans">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{bulkImportErrorMsg}</span>
            </div>
          )}

          {bulkImportSuccessMsg && (
            <div className="p-3 bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-250 text-xs font-semibold flex items-center space-x-2 font-sans">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{bulkImportSuccessMsg}</span>
            </div>
          )}

          <div className="flex justify-end space-x-2.5 pt-4 border-t border-slate-100 font-mono">
            <button
              type="button"
              id="btn-cancel-bulk-import"
              onClick={() => {
                setBulkText('');
                setBulkImportErrorMsg('');
                setBulkImportSuccessMsg('');
                setIsBulkModalOpen(false);
              }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded transition-all cursor-pointer font-sans"
            >
              Cancelar
            </button>
            <button
              type="submit"
              id="btn-submit-bulk-import"
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs rounded shadow-3xs transition-all cursor-pointer font-sans"
            >
              Importar Alunos
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal de Confirmação de Exclusão do Aluno */}
      <Modal
        isOpen={!!deleteConfirmation}
        onClose={() => setDeleteConfirmation(null)}
        title="Confirmar Exclusão de Aluno"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-center font-sans">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-rose-50 border border-rose-205">
            <AlertCircle className="h-6 w-6 text-rose-600" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-850">Você tem certeza absoluta?</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              O cadastro de <strong className="text-slate-800">"{deleteConfirmation?.name}"</strong> será removido permanentemente, incluindo todos os seus dados internos no CRM. Esta operação é irreversível.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2 font-mono">
            <button
              id="btn-cancel-delete"
              type="button"
              onClick={() => setDeleteConfirmation(null)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded transition-all cursor-pointer font-sans"
            >
              Cancelar
            </button>
            <button
              id="btn-confirm-delete"
              type="button"
              onClick={handleConfirmDelete}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded shadow-xs transition-all cursor-pointer font-sans"
            >
              Confirmar Exclusão
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal de Confirmação de Exclusão de Todos os Alunos */}
      <Modal
        isOpen={isDeleteAllModalOpen}
        onClose={() => {
          setIsDeleteAllModalOpen(false);
          setDeleteAllConfirmText('');
        }}
        title="Excluir Todos os Alunos Registrados"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-center font-sans">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-rose-50 border border-rose-205">
            <Trash2 className="h-6 w-6 text-rose-650" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-850">Remover TODOS os alunos?</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Esta ação removerá <strong className="text-rose-650 font-extrabold">TODOS os {students.length} alunos</strong> cadastrados no sistema, incluindo suas fichas acadêmicas do diário. Esta operação é final e irreversível.
            </p>
            <p className="text-[11px] text-amber-700 font-semibold bg-amber-50 p-2.5 rounded-lg border border-amber-150 leading-relaxed">
              Aviso: pautas de frequências e notas parciais no boletim serão preservadas, mas perderão as referências aos dados pessoais dos alunos.
            </p>
            <p className="text-xs text-slate-650 font-bold mt-3">
              Para prosseguir, digite <span className="font-mono bg-rose-50 px-1.5 py-0.5 rounded text-rose-700 font-black">EXCLUIR</span> abaixo:
            </p>
          </div>
          <input
            id="input-delete-all-confirm"
            type="text"
            placeholder="Digite EXCLUIR para confirmar"
            value={deleteAllConfirmText}
            onChange={(e) => setDeleteAllConfirmText(e.target.value)}
            className="w-full text-center text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-rose-500 focus:bg-white focus:ring-1 focus:ring-rose-550 transition-all uppercase font-black tracking-widest text-rose-800"
          />
          <div className="flex items-center justify-center gap-3 pt-2 font-mono">
            <button
              id="btn-cancel-delete-all"
              type="button"
              onClick={() => {
                setIsDeleteAllModalOpen(false);
                setDeleteAllConfirmText('');
              }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded transition-all cursor-pointer font-sans"
            >
              Cancelar
            </button>
            <button
              id="btn-confirm-delete-all"
              type="button"
              disabled={deleteAllConfirmText.toUpperCase() !== 'EXCLUIR'}
              onClick={handleDeleteAllStudents}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:hover:bg-rose-600 text-white font-bold text-xs rounded shadow-xs transition-all cursor-pointer font-sans"
            >
              Confirmar Exclusão Geral
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
