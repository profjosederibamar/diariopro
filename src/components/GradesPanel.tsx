import React, { useState } from 'react';
import { EbdDatabase, Student, EbdClass, StudentGrade, CriteriaLabels } from '../types';
import { 
  GraduationCap, 
  Award, 
  Plus, 
  Edit2, 
  Trash2, 
  Calculator, 
  Save, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle, 
  Info,
  Sliders,
  Sparkles,
  ClipboardList,
  Flame,
  Frown,
  Meh,
  Smile,
  Settings
} from 'lucide-react';
import Modal from './Modal';

interface GradesPanelProps {
  db: EbdDatabase;
  onUpdateGrades: (updatedGrades: StudentGrade[]) => void;
  onUpdateCriteriaLabels: (updatedLabels: CriteriaLabels) => void;
}

export default function GradesPanel({ db, onUpdateGrades, onUpdateCriteriaLabels }: GradesPanelProps) {
  const { classes, students, grades = [] } = db;

  // Selected filters
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || '');
  const [selectedBimester, setSelectedBimester] = useState<number>(2); // Default to current 2º Bimestre
  const [calculationMethod, setCalculationMethod] = useState<'weighted' | 'summative'>('summative');

  // Custom criteria labels state with default values matching Prova (4.0) + Qualitativa FPC (2.0) + Atividades (4.0)
  const criteriaLabels = {
    exam: db.criteriaLabels?.exam || 'Prova',
    homework: db.criteriaLabels?.homework || 'Atividades',
    participation: db.criteriaLabels?.participation || 'Qualitativa FPC',
    examMax: db.criteriaLabels?.examMax !== undefined ? db.criteriaLabels.examMax : 4.0,
    homeworkMax: db.criteriaLabels?.homeworkMax !== undefined ? db.criteriaLabels.homeworkMax : 4.0,
    participationMax: db.criteriaLabels?.participationMax !== undefined ? db.criteriaLabels.participationMax : 2.0
  };

  const [isLabelsModalOpen, setIsLabelsModalOpen] = useState(false);
  const [examLabelInput, setExamLabelInput] = useState(criteriaLabels.exam);
  const [homeworkLabelInput, setHomeworkLabelInput] = useState(criteriaLabels.homework);
  const [participationLabelInput, setParticipationLabelInput] = useState(criteriaLabels.participation);
  const [examMaxInput, setExamMaxInput] = useState<number>(criteriaLabels.examMax);
  const [homeworkMaxInput, setHomeworkMaxInput] = useState<number>(criteriaLabels.homeworkMax);
  const [participationMaxInput, setParticipationMaxInput] = useState<number>(criteriaLabels.participationMax);

  const handleOpenLabelsModal = () => {
    setExamLabelInput(criteriaLabels.exam);
    setHomeworkLabelInput(criteriaLabels.homework);
    setParticipationLabelInput(criteriaLabels.participation);
    setExamMaxInput(criteriaLabels.examMax);
    setHomeworkMaxInput(criteriaLabels.homeworkMax);
    setParticipationMaxInput(criteriaLabels.participationMax);
    setIsLabelsModalOpen(true);
  };

  const handleSaveLabels = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examLabelInput.trim() || !homeworkLabelInput.trim() || !participationLabelInput.trim()) return;
    onUpdateCriteriaLabels({
      exam: examLabelInput.trim(),
      homework: homeworkLabelInput.trim(),
      participation: participationLabelInput.trim(),
      examMax: Number(examMaxInput) || 4.0,
      homeworkMax: Number(homeworkMaxInput) || 4.0,
      participationMax: Number(participationMaxInput) || 2.0
    });
    setIsLabelsModalOpen(false);
  };

  // Modal active states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [editingGrade, setEditingGrade] = useState<StudentGrade | null>(null);

  // Form states
  const [examGrade, setExamGrade] = useState<number>(7.0);
  const [homeworkGrade, setHomeworkGrade] = useState<number>(7.0);
  const [participationGrade, setParticipationGrade] = useState<number>(7.0);
  const [autoCalculate, setAutoCalculate] = useState<boolean>(true);
  const [overriddenFinalGrade, setOverriddenFinalGrade] = useState<number>(7.0);
  const [notes, setNotes] = useState<string>('');

  // Formula constants
  const EXAM_WEIGHT = 0.6;
  const HOMEWORK_WEIGHT = 0.3;
  const PARTICIPATION_WEIGHT = 0.1;

  // Calculate dynamic average based on active formula or override
  const calculatedFinalGrade = Number(
    calculationMethod === 'weighted'
      ? ((examGrade * EXAM_WEIGHT) + (homeworkGrade * HOMEWORK_WEIGHT) + (participationGrade * PARTICIPATION_WEIGHT)).toFixed(1)
      : (examGrade + homeworkGrade + participationGrade).toFixed(1)
  );

  const displayFinalGrade = autoCalculate ? calculatedFinalGrade : overriddenFinalGrade;

  // Filter students belonging to the currently selected class
  const classStudents = students.filter(s => s.classId === selectedClassId && s.isActive);

  // Get grades for the selected class and bimester
  const classGrades = grades.filter(g => g.classId === selectedClassId && g.bimester === selectedBimester);

  // Calculate KPIs for current filter view
  const totalStudents = classStudents.length;
  const gradedStudentsCount = classStudents.filter(s => classGrades.some(g => g.studentId === s.id)).length;
  const pendingGradingCount = totalStudents - gradedStudentsCount;

  const bimesterAverage = classGrades.length > 0
    ? Number((classGrades.reduce((sum, g) => sum + g.finalGrade, 0) / classGrades.length).toFixed(1))
    : 0;

  const maxGradeSum = criteriaLabels.examMax + criteriaLabels.homeworkMax + criteriaLabels.participationMax;
  const PASSING_SCORE = maxGradeSum * 0.6;
  const passedStudentsCount = classGrades.filter(g => g.finalGrade >= PASSING_SCORE).length;
  const passRate = gradedStudentsCount > 0
    ? Math.round((passedStudentsCount / gradedStudentsCount) * 100)
    : 0;

  // Trigger modal for creating/editing grades
  const handleOpenGradeModal = (student: Student) => {
    setSelectedStudent(student);
    const existing = classGrades.find(g => g.studentId === student.id);

    if (existing) {
      setEditingGrade(existing);
      setExamGrade(existing.examGrade);
      setHomeworkGrade(existing.homeworkGrade);
      setParticipationGrade(existing.participationGrade);
      setOverriddenFinalGrade(existing.finalGrade);
      
      const methodOfExisting = existing.calculationMethod || 'summative';
      setCalculationMethod(methodOfExisting);

      const expectedWeightedValue = Number(((existing.examGrade * EXAM_WEIGHT) + (existing.homeworkGrade * HOMEWORK_WEIGHT) + (existing.participationGrade * PARTICIPATION_WEIGHT)).toFixed(1));
      const expectedSummativeValue = Number((existing.examGrade + existing.homeworkGrade + existing.participationGrade).toFixed(1));
      const expectedAutoValue = methodOfExisting === 'weighted' ? expectedWeightedValue : expectedSummativeValue;

      setAutoCalculate(existing.finalGrade === expectedAutoValue);
      setNotes(existing.notes || '');
    } else {
      setEditingGrade(null);
      // Default to max grades
      setExamGrade(criteriaLabels.examMax);
      setHomeworkGrade(criteriaLabels.homeworkMax);
      setParticipationGrade(criteriaLabels.participationMax);
      setOverriddenFinalGrade(criteriaLabels.examMax + criteriaLabels.homeworkMax + criteriaLabels.participationMax);
      setAutoCalculate(true);
      setNotes('');
    }
    setIsModalOpen(true);
  };

  const handleSaveGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    const finalValue = autoCalculate ? calculatedFinalGrade : overriddenFinalGrade;
    const gradeId = `${selectedStudent.id}_${selectedClassId}_${selectedBimester}`;

    const newGrade: StudentGrade = {
      id: gradeId,
      studentId: selectedStudent.id,
      classId: selectedClassId,
      bimester: selectedBimester,
      examGrade: Number(examGrade),
      homeworkGrade: Number(homeworkGrade),
      participationGrade: Number(participationGrade),
      finalGrade: Number(finalValue.toFixed(1)),
      notes: notes.trim() || undefined,
      calculationMethod: calculationMethod
    };

    // Upsert logic inside grades
    const exists = grades.some(g => g.id === gradeId);
    let updatedGrades: StudentGrade[];

    if (exists) {
      updatedGrades = grades.map(g => g.id === gradeId ? newGrade : g);
    } else {
      updatedGrades = [...grades, newGrade];
    }

    onUpdateGrades(updatedGrades);
    setIsModalOpen(false);
  };

  const handleDeleteGrade = (gradeId: string, studentName: string) => {
    if (confirm(`Remover Nota: Tem certeza de que deseja expurgar os lançamentos bimestrais de "${studentName}" do ${selectedBimester}º Bimestre?`)) {
      const filtered = grades.filter(g => g.id !== gradeId);
      onUpdateGrades(filtered);
    }
  };

  const getBimesterGradeStyle = (grade: number) => {
    const highThreshold = maxGradeSum * 0.8;
    const passThreshold = maxGradeSum * 0.6;

    if (grade >= highThreshold) return 'bg-emerald-50 text-emerald-800 border-emerald-100';
    if (grade >= passThreshold) return 'bg-amber-50 text-amber-700 border-amber-150';
    return 'bg-rose-50 text-rose-800 border-rose-150';
  };

  const getGradeVibeIcon = (grade: number) => {
    const highThreshold = maxGradeSum * 0.85;
    const passThreshold = maxGradeSum * 0.6;

    if (grade >= highThreshold) return <Smile className="w-4 h-4 text-emerald-600 shrink-0" />;
    if (grade >= passThreshold) return <Meh className="w-4 h-4 text-amber-500 shrink-0" />;
    return <Frown className="w-4 h-4 text-rose-500 shrink-0" />;
  };

  return (
    <div id="grades-tab" className="space-y-6 animate-fadeIn">
      {/* Top Banner & Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
            <GraduationCap className="w-6 h-6 text-amber-500" />
            <span>Mapas de Notas Bimestrais</span>
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            Lance pautas de avaliações, configure pesos de exames, acompanhe médias ponderadas e monitore alunos abaixo do rendimento médio escolar.
          </p>
        </div>
        <button
          id="btn-edit-criteria-labels"
          type="button"
          onClick={handleOpenLabelsModal}
          className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-705 border border-slate-200 font-bold text-xs rounded-lg shadow-2xs transition-all cursor-pointer flex items-center space-x-1.5 font-sans"
        >
          <Settings className="w-4 h-4 text-slate-500 animate-spin-hover" />
          <span>Configurar Critérios</span>
        </button>
      </div>

      {/* Global Class & Bimester selector panel */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-2xs flex flex-col md:flex-row gap-5">
        <div className="flex-1 space-y-1.5">
          <label className="text-[10px] font-extrabold text-slate-450 uppercase block select-none">Selecione o Componente / Turma</label>
          <select
            id="grades-class-select"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white text-slate-700 font-sans"
          >
            <option value="" disabled>Escolha uma turma...</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name} ({c.period})</option>
            ))}
          </select>
        </div>

        <div className="w-full md:w-64 space-y-1.5">
          <label className="text-[10px] font-extrabold text-slate-450 uppercase block select-none">Periodo de Lançamento</label>
          <div className="grid grid-cols-4 gap-1.5 bg-slate-50 p-1 rounded-lg border border-slate-200 font-mono">
            {[1, 2, 3, 4].map(b => (
              <button
                key={b}
                id={`btn-select-bimester-${b}`}
                onClick={() => setSelectedBimester(b)}
                className={`py-1.5 text-center text-xs font-bold rounded-md transition-all cursor-pointer ${
                  selectedBimester === b 
                    ? 'bg-amber-550 text-slate-950 font-black shadow-xs' 
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-750'
                }`}
              >
                {b}º B
              </button>
            ))}
          </div>
        </div>

        <div className="w-full md:w-80 space-y-1.5">
          <label className="text-[10px] font-extrabold text-slate-450 uppercase block select-none">Composição de Média Letiva</label>
          <div className="grid grid-cols-2 gap-1.5 bg-slate-50 p-1 rounded-lg border border-slate-200 text-xs">
            <button
              id="btn-method-weighted"
              onClick={() => setCalculationMethod('weighted')}
              className={`py-1.5 px-2 text-center font-bold rounded-md transition-all cursor-pointer ${
                calculationMethod === 'weighted'
                  ? 'bg-amber-550 text-slate-950 font-black shadow-xs'
                  : 'text-slate-500 hover:bg-slate-105 hover:text-slate-750'
              }`}
            >
              Simulação Polinomial (Peso)
            </button>
            <button
              id="btn-method-summative"
              onClick={() => setCalculationMethod('summative')}
              className={`py-1.5 px-2 text-center font-bold rounded-md transition-all cursor-pointer ${
                calculationMethod === 'summative'
                  ? 'bg-amber-550 text-slate-950 font-black shadow-xs'
                  : 'text-slate-500 hover:bg-slate-105 hover:text-slate-750'
              }`}
            >
              Notas Somativas (Soma)
            </button>
          </div>
        </div>
      </div>

      {/* Dynamic Bimonthly KPI Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex items-center space-x-4 border-l-4 border-l-amber-500">
          <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 block font-bold uppercase select-none">Média da Turma</span>
            <span className="text-xl font-black text-slate-800 font-mono mt-0.5 block">
              {bimesterAverage > 0 ? `${bimesterAverage.toFixed(1)}` : 'S/N'}
            </span>
            <span className="text-[9px] text-slate-450 font-normal">Nesse bimestre</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex items-center space-x-4 border-l-4 border-l-emerald-500">
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 block font-bold uppercase select-none">Taxa de Aprovação</span>
            <span className="text-xl font-black text-slate-800 font-mono mt-0.5 block">{passRate}%</span>
            <span className="text-[9px] text-slate-450 font-normal">Nota {'>'}= 6.0</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex items-center space-x-4 border-l-4 border-l-teal-600">
          <div className="p-3 bg-teal-50 rounded-lg text-teal-600">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 block font-bold uppercase select-none">Notas Lançadas</span>
            <span className="text-xl font-black text-slate-800 font-mono mt-0.5 block">{gradedStudentsCount} / {totalStudents}</span>
            <span className="text-[9px] text-slate-450 font-normal">Alunos classificados</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex items-center space-x-4 border-l-4 border-l-rose-500">
          <div className="p-3 bg-rose-50 rounded-lg text-rose-505">
            <AlertCircle className="w-5 h-5 text-rose-500" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 block font-bold uppercase select-none">Pendência Escolar</span>
            <span className="text-xl font-black text-slate-800 font-mono mt-0.5 block">{pendingGradingCount}</span>
            <span className="text-[9px] text-red-500 font-bold">Faltam lançar notas</span>
          </div>
        </div>
      </div>

      {/* Main Student Grades Grid Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div id="grades-table-header" className="p-5 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Quadro de Notas de Alunos</h3>
            <p className="text-slate-450 text-[10px] mt-0.5">Visão unificada das subnotações bimestrais compostas por provas, engajamento prático e faltas.</p>
          </div>

          <div className="flex items-center space-x-2 text-[10px] text-slate-450 font-bold bg-white px-2.5 py-1.5 border border-slate-200 rounded-lg select-none">
            <Info className="w-4 h-4 text-amber-500" />
            <span>
              {calculationMethod === 'weighted'
                ? `Fórmula: Simulação Polinomial - ${criteriaLabels.exam} (60%) + ${criteriaLabels.homework} (30%) + ${criteriaLabels.participation} (10%)`
                : `Fórmula: Notas Somativas - Soma simples (${criteriaLabels.exam} + ${criteriaLabels.homework} + ${criteriaLabels.participation})`}
            </span>
          </div>
        </div>
 
        <div className="overflow-x-auto">
          <table id="grades-roster-table" className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[10px] font-bold text-slate-500 tracking-wider uppercase select-none">
                <th className="px-6 py-4">Nome do Aluno</th>
                <th className="px-6 py-4 text-center">{calculationMethod === 'weighted' ? `Nota ${criteriaLabels.exam} (6.0)` : `${criteriaLabels.exam} (máx ${criteriaLabels.examMax.toFixed(1)})`}</th>
                <th className="px-6 py-4 text-center">{calculationMethod === 'weighted' ? `Nota ${criteriaLabels.homework} (3.0)` : `${criteriaLabels.homework} (máx ${criteriaLabels.homeworkMax.toFixed(1)})`}</th>
                <th className="px-6 py-4 text-center">{calculationMethod === 'weighted' ? `Nota ${criteriaLabels.participation} (1.0)` : `${criteriaLabels.participation} (máx ${criteriaLabels.participationMax.toFixed(1)})`}</th>
                <th className="px-6 py-4 text-center">{calculationMethod === 'weighted' ? 'Média Consolidada' : `Média Consolidada (máx ${maxGradeSum.toFixed(1)})`}</th>
                <th className="px-6 py-4">Notas & Feedbacks de Classe</th>
                <th className="px-6 py-4 text-right">Lançamentos de Notas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150">
              {classStudents.map((student) => {
                const stdGrade = classGrades.find(g => g.studentId === student.id);

                return (
                  <tr id={`grade-student-row-${student.id}`} key={student.id} className="hover:bg-slate-50/60 transition-all font-sans">
                    <td className="px-6 py-4 font-bold text-slate-800">
                      <div>
                        {student.name}
                        <span className="text-[9px] font-mono font-medium text-slate-400 block mt-0.5">ID: {student.id}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-center font-semibold font-mono text-slate-600">
                      {stdGrade !== undefined ? stdGrade.examGrade.toFixed(1) : <span className="text-slate-300">-</span>}
                    </td>

                    <td className="px-6 py-4 text-center font-semibold font-mono text-slate-600">
                      {stdGrade !== undefined ? stdGrade.homeworkGrade.toFixed(1) : <span className="text-slate-300">-</span>}
                    </td>

                    <td className="px-6 py-4 text-center font-semibold font-mono text-slate-600">
                      {stdGrade !== undefined ? stdGrade.participationGrade.toFixed(1) : <span className="text-slate-300">-</span>}
                    </td>

                    <td className="px-6 py-4 text-center">
                      {stdGrade !== undefined ? (
                        <div className="inline-flex items-center space-x-1 px-2.5 py-1 rounded border font-mono font-bold text-xs shrink-0 select-none bg-emerald-50 text-emerald-800 border-emerald-100 uppercase leading-none" style={{ backgroundColor: undefined }}>
                          {getGradeVibeIcon(stdGrade.finalGrade)}
                          <span className={`px-1.5 py-0.5 rounded font-black ${getBimesterGradeStyle(stdGrade.finalGrade)}`}>
                            {stdGrade.finalGrade.toFixed(1)}
                          </span>
                        </div>
                      ) : (
                        <span className="px-2.5 py-1 text-[10px] text-slate-400 font-mono font-bold bg-slate-50 rounded border border-slate-200">PENDENTE</span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-slate-500 font-normal truncate max-w-[210px]" title={stdGrade?.notes || ''}>
                      {stdGrade?.notes ? (
                        <span className="text-[11px] italic leading-relaxed text-slate-600">"{stdGrade.notes}"</span>
                      ) : (
                        <span className="text-[10px] text-slate-350">- Sem anotações -</span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        id={`btn-edit-grade-${student.id}`}
                        onClick={() => handleOpenGradeModal(student)}
                        className="px-3 py-1.5 bg-amber-50 hover:bg-amber-500 hover:text-slate-950 text-amber-700 font-bold rounded text-[11px] transition-all cursor-pointer border border-amber-200 inline-flex items-center space-x-1"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>{stdGrade !== undefined ? 'Reavaliar' : 'Lançar Nota'}</span>
                      </button>

                      {stdGrade !== undefined && (
                        <button
                          type="button"
                          id={`btn-delete-grade-${student.id}`}
                          onClick={() => handleDeleteGrade(stdGrade.id, student.name)}
                          className="p-1.5 border border-slate-200 hover:border-rose-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded text-[11px] transition-all cursor-pointer font-bold inline-flex items-center"
                          title="Remover Registros Lancados de Notas"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}

              {classStudents.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-400">
                    <Frown className="w-12 h-12 mx-auto stroke-1 mb-2 text-slate-300" />
                    <p className="text-xs font-semibold">Nenhum estudante matriculado nesta turma do Ensino Médio.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grade Register & Edit Modal Popup */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Lançamento Acadêmico • ${selectedBimester}º Bimestre`}
        maxWidth="max-w-xl"
      >
        {selectedStudent && (
          <form onSubmit={handleSaveGrade} className="space-y-5">
            {/* Student Header */}
            <div className="bg-slate-50 p-4 border border-slate-150 rounded-xl flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-black text-sm select-none shadow-xs">
                {selectedStudent.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm leading-none">{selectedStudent.name}</h4>
                <p className="text-[10px] text-slate-450 mt-1.5 font-bold tracking-tight uppercase">
                  Componente Curricular: <span className="text-slate-600">{classes.find(c => c.id === selectedClassId)?.name}</span>
                </p>
              </div>
            </div>

            {/* Inputs sliders or numbers */}
            <div className="space-y-4">
              {/* Exam Grade */}
              <div className="bg-white p-3 border border-slate-200 rounded-lg space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold text-slate-600">
                  <span className="flex items-center space-x-1">
                    <span>1. {criteriaLabels.exam} {calculationMethod === 'weighted' ? '(Peso 60%)' : '(Soma simples)'}</span>
                  </span>
                  <span className="font-mono text-amber-600 text-sm">{examGrade.toFixed(1)} / {criteriaLabels.examMax.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={criteriaLabels.examMax}
                  step="0.1"
                  value={Math.min(examGrade, criteriaLabels.examMax)}
                  onChange={(e) => setExamGrade(Number(e.target.value))}
                  className="w-full accent-amber-500 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-400 font-semibold font-mono">
                  <span>0.0 (Mín)</span>
                  <span>{(criteriaLabels.examMax / 2).toFixed(1)} (Médio)</span>
                  <span>{criteriaLabels.examMax.toFixed(1)} (Max)</span>
                </div>
              </div>

              {/* Homework / Activities */}
              <div className="bg-white p-3 border border-slate-200 rounded-lg space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold text-slate-600">
                  <span className="flex items-center space-x-1">
                    <span>2. {criteriaLabels.homework} {calculationMethod === 'weighted' ? '(Peso 30%)' : '(Soma simples)'}</span>
                  </span>
                  <span className="font-mono text-teal-600 text-sm">{homeworkGrade.toFixed(1)} / {criteriaLabels.homeworkMax.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={criteriaLabels.homeworkMax}
                  step="0.1"
                  value={Math.min(homeworkGrade, criteriaLabels.homeworkMax)}
                  onChange={(e) => setHomeworkGrade(Number(e.target.value))}
                  className="w-full accent-teal-500 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-400 font-semibold font-mono">
                  <span>0.0 (Mín)</span>
                  <span>{(criteriaLabels.homeworkMax / 2).toFixed(1)} (Médio)</span>
                  <span>{criteriaLabels.homeworkMax.toFixed(1)} (Max)</span>
                </div>
              </div>

              {/* Participation / Behavior */}
              <div className="bg-white p-3 border border-slate-200 rounded-lg space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold text-slate-600">
                  <span className="flex items-center space-x-1">
                    <span>3. {criteriaLabels.participation} {calculationMethod === 'weighted' ? '(Peso 10%)' : '(Soma simples)'}</span>
                  </span>
                  <span className="font-mono text-rose-500 text-sm">{participationGrade.toFixed(1)} / {criteriaLabels.participationMax.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={criteriaLabels.participationMax}
                  step="0.1"
                  value={Math.min(participationGrade, criteriaLabels.participationMax)}
                  onChange={(e) => setParticipationGrade(Number(e.target.value))}
                  className="w-full accent-rose-500 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-400 font-semibold font-mono">
                  <span>0.0 (Mín)</span>
                  <span>{(criteriaLabels.participationMax / 2).toFixed(1)} (Médio)</span>
                  <span>{criteriaLabels.participationMax.toFixed(1)} (Max)</span>
                </div>
              </div>
            </div>

            {/* Auto composition / Overrides display area */}
            <div className="bg-slate-900 text-white p-4 rounded-xl space-y-3 shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Calculator className="w-5 h-5 text-amber-400" />
                  <span className="text-xs font-bold text-white">Composição de Média Letiva</span>
                </div>

                <div className="flex items-center space-x-3 text-xs">
                  <label className="flex items-center space-x-1.5 cursor-pointer text-slate-350">
                    <input
                      type="checkbox"
                      checked={autoCalculate}
                      onChange={(e) => {
                        setAutoCalculate(e.target.checked);
                        if (!e.target.checked) {
                          setOverriddenFinalGrade(calculatedFinalGrade);
                        }
                      }}
                      className="w-3.5 h-3.5 text-amber-500 rounded border-slate-700 bg-slate-800"
                    />
                    <span className="text-[10px] uppercase font-bold font-mono">Fórmula Automática</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 items-center">
                <div className="text-left py-1.5 border-r border-slate-800">
                  <span className="text-[9px] text-slate-450 block font-bold uppercase font-mono leading-none">
                    {calculationMethod === 'weighted' ? 'Simulação Polinomial' : 'Notas Somativas'}
                  </span>
                  <p className="text-[10px] text-slate-400 font-medium leading-normal mt-1 border-t border-slate-800 pt-1 font-mono">
                    {calculationMethod === 'weighted'
                      ? `(${examGrade.toFixed(1)} × 0.6) + (${homeworkGrade.toFixed(1)} × 0.3) + (${participationGrade.toFixed(1)} × 0.1)`
                      : `${examGrade.toFixed(1)} + ${homeworkGrade.toFixed(1)} + ${participationGrade.toFixed(1)}`
                    }
                  </p>
                </div>

                <div className="text-center">
                  <span className="text-[9px] text-slate-450 block font-bold uppercase font-mono tracking-wider">RESULTADO FINAL</span>
                  
                  {autoCalculate ? (
                    <span className="text-3xl font-black text-amber-500 font-mono tracking-tight mt-1.5 block">
                      {calculatedFinalGrade.toFixed(1)} <span className="text-xs text-slate-400">/ {calculationMethod === 'weighted' ? '10' : maxGradeSum.toFixed(1)}</span>
                    </span>
                  ) : (
                    <div className="flex items-center justify-center space-x-1 mt-1">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max={calculationMethod === 'weighted' ? 10 : maxGradeSum}
                        required
                        value={overriddenFinalGrade}
                        onChange={(e) => setOverriddenFinalGrade(Number(e.target.value))}
                        className="w-20 text-center font-bold font-mono text-xl text-slate-900 bg-amber-100 rounded-lg p-1.5 focus:bg-white focus:text-slate-905 outline-hidden"
                      />
                      <span className="text-xs text-slate-450 font-mono">/ {calculationMethod === 'weighted' ? '10' : maxGradeSum.toFixed(1)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Note text feedback box */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 block">Feedback Pedagógico do Aluno (Notas ou observações)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Exemplo: Excelente rendimento. Recuperou nota em estequiometria com o trabalho extra de balanceamento."
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-medium text-slate-800"
              />
            </div>

            {/* Form actions */}
            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-150">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded transition-all cursor-pointer font-mono"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded shadow-sm transition-all cursor-pointer font-mono flex items-center space-x-1.5"
              >
                <Save className="w-4 h-4 text-slate-950" />
                <span>Gravar Nota Final</span>
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Criteria Labels Customization Modal */}
      <Modal
        isOpen={isLabelsModalOpen}
        onClose={() => setIsLabelsModalOpen(false)}
        title="Configurar Critérios de Avaliação"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveLabels} className="space-y-4">
          <p className="text-slate-500 text-xs">
            Personalize os nomes e as notas máximas de cada um dos três critérios. A média do aluno será a soma simples dessas pontuações.
          </p>

          <div className="space-y-4">
            {/* Criterion 1 */}
            <div className="grid grid-cols-4 gap-2 items-end">
              <div className="col-span-3 space-y-1">
                <label className="text-[10px] font-extrabold text-slate-450 uppercase block">1º Critério (Nome)</label>
                <input
                  type="text"
                  required
                  maxLength={30}
                  value={examLabelInput}
                  onChange={(e) => setExamLabelInput(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all text-slate-800 font-semibold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-450 uppercase block text-center">Nota Máx.</label>
                <input
                  type="number"
                  required
                  min="0.1"
                  max="10"
                  step="0.1"
                  value={examMaxInput}
                  onChange={(e) => setExamMaxInput(Number(e.target.value))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden text-center focus:border-amber-500 focus:bg-white transition-all text-slate-800 font-semibold font-mono"
                />
              </div>
            </div>

            {/* Criterion 2 */}
            <div className="grid grid-cols-4 gap-2 items-end">
              <div className="col-span-3 space-y-1">
                <label className="text-[10px] font-extrabold text-slate-450 uppercase block">2º Critério (Nome)</label>
                <input
                  type="text"
                  required
                  maxLength={30}
                  value={homeworkLabelInput}
                  onChange={(e) => setHomeworkLabelInput(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all text-slate-800 font-semibold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-450 uppercase block text-center">Nota Máx.</label>
                <input
                  type="number"
                  required
                  min="0.1"
                  max="10"
                  step="0.1"
                  value={homeworkMaxInput}
                  onChange={(e) => setHomeworkMaxInput(Number(e.target.value))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden text-center focus:border-amber-500 focus:bg-white transition-all text-slate-800 font-semibold font-mono"
                />
              </div>
            </div>

            {/* Criterion 3 */}
            <div className="grid grid-cols-4 gap-2 items-end">
              <div className="col-span-3 space-y-1">
                <label className="text-[10px] font-extrabold text-slate-450 uppercase block">3º Critério (Nome)</label>
                <input
                  type="text"
                  required
                  maxLength={30}
                  value={participationLabelInput}
                  onChange={(e) => setParticipationLabelInput(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all text-slate-800 font-semibold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-450 uppercase block text-center">Nota Máx.</label>
                <input
                  type="number"
                  required
                  min="0.1"
                  max="10"
                  step="0.1"
                  value={participationMaxInput}
                  onChange={(e) => setParticipationMaxInput(Number(e.target.value))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden text-center focus:border-amber-500 focus:bg-white transition-all text-slate-800 font-semibold font-mono"
                />
              </div>
            </div>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">Soma total das notas máximas:</span>
            <span className={`font-mono font-bold px-2 py-0.5 rounded ${
              Math.abs((Number(examMaxInput) + Number(homeworkMaxInput) + Number(participationMaxInput)) - 10) < 0.01
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}>
              {(Number(examMaxInput) + Number(homeworkMaxInput) + Number(participationMaxInput)).toFixed(1)} / 10.0
            </span>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-150">
            <button
              type="button"
              onClick={() => setIsLabelsModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-705 font-bold text-xs rounded transition-all cursor-pointer font-mono"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded shadow-sm transition-all cursor-pointer font-mono flex items-center space-x-1.5"
            >
              <Save className="w-4 h-4 text-slate-950" />
              <span>Salvar Critérios</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
