import React, { useState, useEffect } from 'react';
import { EbdDatabase, AttendanceRecord, StudentAttendanceEntry, EbdClass, Student } from '../types';
import { CheckSquare, Calendar, BookOpen, AlertCircle, Sparkles, Check, CheckCircle2, Bookmark, BarChart, Users, Award, FileText, Star } from 'lucide-react';

interface AttendancePanelProps {
  db: EbdDatabase;
  onSaveAttendance: (record: AttendanceRecord) => void;
  selectedClassId?: string;
  setSelectedClassId?: (classId: string) => void;
  selectedDate?: string;
  setSelectedDate?: (date: string) => void;
}

export default function AttendancePanel({ 
  db, 
  onSaveAttendance, 
  selectedClassId = '', 
  setSelectedClassId,
  selectedDate = '2026-06-14',
  setSelectedDate = () => {}
}: AttendancePanelProps) {
  const { classes, students, attendance } = db;

  const [currentClassId, setCurrentClassId] = useState('');

  // Local form values
  const [entries, setEntries] = useState<StudentAttendanceEntry[]>([]);
  const [classBehaviorScore, setClassBehaviorScore] = useState<number>(10);
  const [homeworkDeliveredCount, setHomeworkDeliveredCount] = useState<number>(0);
  const [classTopic, setClassTopic] = useState('');
  const [generalNotes, setGeneralNotes] = useState('');
  const [showStatusSuccess, setShowStatusSuccess] = useState(false);

  // Sync external selected class (from Dashboard's quick action)
  useEffect(() => {
    if (selectedClassId) {
      setCurrentClassId(selectedClassId);
    } else if (classes.length > 0 && !currentClassId) {
      setCurrentClassId(classes[0].id);
    }
  }, [selectedClassId, classes, currentClassId]);

  // Handle class selection changes locally
  const handleClassSelectionChange = (classId: string) => {
    setCurrentClassId(classId);
    if (setSelectedClassId) {
      setSelectedClassId(classId);
    }
  };

  // Find enrolled active students of the current class
  const classStudents = students.filter(s => s.classId === currentClassId && s.isActive);

  // Auto-calculate homework score count when checked entries or present students change
  useEffect(() => {
    const homeworkChecked = entries.filter(e => e.present && e.homeworkCompleted).length;
    setHomeworkDeliveredCount(homeworkChecked);
  }, [entries]);

  // Whenever Date or Class changes, load existing record or boot a clean one
  useEffect(() => {
    if (!currentClassId || !selectedDate) return;

    const recordId = `${selectedDate}_${currentClassId}`;
    const existingRecord = attendance.find(r => r.id === recordId);

    if (existingRecord) {
      // Load existing
      // Ensure all currently active students are in entries
      const existingEntries = [...existingRecord.entries];
      classStudents.forEach(st => {
        if (!existingEntries.some(e => e.studentId === st.id)) {
          existingEntries.push({
            studentId: st.id,
            present: false,
            participated: false,
            homeworkCompleted: false
          });
        }
      });
      setEntries(existingEntries);
      setClassBehaviorScore(existingRecord.classBehaviorScore !== undefined ? existingRecord.classBehaviorScore : 10);
      setHomeworkDeliveredCount(existingRecord.homeworkDeliveredCount || 0);
      setClassTopic(existingRecord.classTopic || '');
      setGeneralNotes(existingRecord.generalNotes || '');
    } else {
      // Clean slate initialization
      const cleanEntries = classStudents.map(st => ({
        studentId: st.id,
        present: true, // Default to Present for quick call
        participated: true, // Default to true
        homeworkCompleted: true // Default to true
      }));
      setEntries(cleanEntries);
      setClassBehaviorScore(10);
      setHomeworkDeliveredCount(classStudents.length);
      setClassTopic('');
      setGeneralNotes('');
    }
    setShowStatusSuccess(false);
  }, [currentClassId, selectedDate, attendance]);

  // Check if a record exists for current state
  const recordExists = attendance.some(r => r.id === `${selectedDate}_${currentClassId}`);

  // Form value adjustments
  const handleTogglePresent = (studentId: string) => {
    setEntries(prev => prev.map(e => {
      if (e.studentId === studentId) {
        const isCurrentlyPresent = e.present;
        return {
          ...e,
          present: !isCurrentlyPresent,
          // If marking absent, uncheck participation and homework too
          participated: !isCurrentlyPresent ? true : false,
          homeworkCompleted: !isCurrentlyPresent ? true : false
        };
      }
      return e;
    }));
  };

  const handleToggleParticipation = (studentId: string) => {
    setEntries(prev => prev.map(e => 
      e.studentId === studentId 
        ? { ...e, participated: !e.participated, present: true } // If participating, must be present
        : e
    ));
  };

  const handleToggleHomework = (studentId: string) => {
    setEntries(prev => prev.map(e => 
      e.studentId === studentId 
        ? { ...e, homeworkCompleted: !e.homeworkCompleted, present: true } // If did homework, must be present
        : e
    ));
  };

  // Quick action: Mark all as present
  const handleMarkAllPresent = () => {
    setEntries(prev => prev.map(e => ({
      ...e,
      present: true,
      participated: true,
      homeworkCompleted: true
    })));
  };

  // Quick action: Mark all as absent
  const handleMarkAllAbsent = () => {
    setEntries(prev => prev.map(e => ({
      ...e,
      present: false,
      participated: false,
      homeworkCompleted: false
    })));
  };

  // Real-time calculation helpers for the footer / stats
  const totalStudents = classStudents.length;
  const presentCount = entries.filter(e => e.present).length;
  const participativeCount = entries.filter(e => e.present && e.participated).length;
  const homeworkCount = entries.filter(e => e.present && e.homeworkCompleted).length;
  const presencePercent = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0;

  // Handle submit save
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentClassId || !selectedDate) return;

    const recordId = `${selectedDate}_${currentClassId}`;
    
    // Create / Update record
    const record: AttendanceRecord = {
      id: recordId,
      date: selectedDate,
      classId: currentClassId,
      classBehaviorScore: Number(classBehaviorScore),
      homeworkDeliveredCount: Number(homeworkDeliveredCount),
      classTopic: classTopic.trim(),
      generalNotes: generalNotes.trim(),
      entries: entries.filter(e => classStudents.some(cs => cs.id === e.studentId)) // Filter active class roster
    };

    onSaveAttendance(record);
    setShowStatusSuccess(true);
    
    // clear success banner after 4 seconds
    setTimeout(() => {
      setShowStatusSuccess(false);
    }, 4000);
  };

  return (
    <div id="attendance-tab" className="space-y-6 animate-fadeIn">
      {/* Selector Heading Card */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
        <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
          <CheckSquare className="w-5.5 h-5.5 text-amber-500" />
          <span>Controle de Frequência e Rendimento Diário</span>
        </h2>
        <p className="text-slate-500 text-xs mt-1">Preencha o diário de frequência, avalie a participação dos estudantes e as lições entregues em sala de aula.</p>
        
        {/* Date and Class selectors */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 block flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Data da Aula referente</span>
            </label>
            <input
              id="attendance-date-select"
              type="date"
              required
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 font-bold text-slate-700 font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 block flex items-center space-x-1.5">
              <BookOpen className="w-3.5 h-3.5 text-slate-400" />
              <span>Turma / Disciplina</span>
            </label>
            <select
              id="attendance-class-select"
              value={currentClassId}
              onChange={(e) => handleClassSelectionChange(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 font-bold text-slate-755 font-sans"
            >
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.period})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main checklist or alert if no students */}
      {classStudents.length > 0 ? (
        <form onSubmit={handleFormSubmit} className="space-y-6">
          {/* Status banner */}
          {showStatusSuccess && (
            <div id="save-success-banner" className="bg-emerald-50 text-emerald-800 p-4 rounded-lg border border-emerald-150 flex items-center space-x-2 animate-pulse">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span className="text-xs font-bold">Diário de aula e pauta de frequência memorizados com sucesso no banco de dados!</span>
            </div>
          )}

          {recordExists && !showStatusSuccess && (
            <div id="existing-record-banner" className="bg-amber-50 text-amber-800 py-3.5 px-4 rounded-lg border border-amber-150 flex items-center space-x-2 shadow-2xs">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="text-xs font-bold">Aviso: Você está editando uma frequência JÁ LANÇADA para esta turma nesta data.</span>
            </div>
          )}

          {/* Checklist Area card */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
            {/* Table Quick Controls Header */}
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex items-center space-x-3 text-xs">
                <span className="font-bold text-slate-700">Pauta da Turma:</span>
                <span className="font-mono bg-amber-100 border border-amber-200 text-amber-800 px-2 py-0.5 rounded font-bold">
                  {presentCount} de {totalStudents} presentes ({presencePercent}% de assiduidade)
                </span>
              </div>

              <div id="quick-action-att" className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleMarkAllPresent}
                  className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded text-[10px] font-bold tracking-wide cursor-pointer transition-colors"
                >
                  Todos Presentes (Completo)
                </button>
                <button
                  type="button"
                  onClick={handleMarkAllAbsent}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-650 border border-slate-200 rounded text-[10px] font-bold tracking-wide cursor-pointer transition-colors"
                >
                  Zerar / Todos Ausentes
                </button>
              </div>
            </div>

            {/* Checklist items */}
            <div className="divide-y divide-slate-100">
              {classStudents.map((student) => {
                const entry = entries.find(e => e.studentId === student.id);
                const isPresent = entry?.present || false;
                const isParticipative = entry?.participated || false;
                const isHomeworkFinished = entry?.homeworkCompleted || false;

                return (
                  <div 
                    id={`att-row-${student.id}`}
                    key={student.id} 
                    className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                      isPresent ? 'bg-white' : 'bg-slate-50/50'
                    }`}
                  >
                    {/* Student Identity */}
                    <div className="flex items-center space-x-3 min-w-[240px]">
                      <button
                        type="button"
                        onClick={() => handleTogglePresent(student.id)}
                        className={`w-6 h-6 rounded-full flex items-center justify-center border font-mono font-bold shrink-0 transition-all cursor-pointer ${
                          isPresent 
                            ? 'bg-emerald-500 border-emerald-600 text-white' 
                            : 'bg-white border-slate-250 text-slate-305 hover:border-slate-400 text-transparent'
                        }`}
                      >
                        {isPresent ? <Check className="w-3.5 h-3.5 stroke-[3.5]" /> : ''}
                      </button>
                      <div className="text-left">
                        <h4 
                          className={`text-xs font-bold cursor-pointer hover:text-amber-600 truncate max-w-[200px] ${
                            isPresent ? 'text-slate-800' : 'text-slate-400 line-through'
                          }`}
                          onClick={() => handleTogglePresent(student.id)}
                        >
                          {student.name}
                        </h4>
                        <div className="flex items-center space-x-2 text-[10px] text-slate-400 mt-0.5 font-medium">
                          <span>Nascimento: {student.birthDate.split('-').reverse().join('/')}</span>
                          {student.averageGrade !== undefined && (
                            <span className="font-bold text-slate-600 bg-slate-100 px-1 py-0.2 rounded font-mono">
                              Média Geral: {student.averageGrade}/10
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Checkbox columns: Participation, Homework, Presence Badge */}
                    <div className="flex items-center space-x-4">
                      {/* Participation check */}
                      <button
                        type="button"
                        disabled={!isPresent}
                        onClick={() => handleToggleParticipation(student.id)}
                        className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold flex items-center space-x-1.5 transition-all select-none cursor-pointer ${
                          !isPresent ? 'opacity-35 cursor-not-allowed bg-slate-100 text-slate-300 border-slate-200' :
                          isParticipative 
                            ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100' 
                            : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <span className="text-[11px]">💡</span>
                        <span>Participou Ativamente</span>
                      </button>

                      {/* Homework check */}
                      <button
                        type="button"
                        disabled={!isPresent}
                        onClick={() => handleToggleHomework(student.id)}
                        className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold flex items-center space-x-1.5 transition-all select-none cursor-pointer ${
                          !isPresent ? 'opacity-35 cursor-not-allowed bg-slate-100 text-slate-300 border-slate-200' :
                          isHomeworkFinished 
                            ? 'bg-rose-50 text-rose-700 border-rose-150 hover:bg-rose-100' 
                            : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <span className="text-[11px]">📝</span>
                        <span>Dever Entregue</span>
                      </button>

                      {/* Presence badge toggle */}
                      <button
                        type="button"
                        onClick={() => handleTogglePresent(student.id)}
                        className={`hidden sm:inline-block px-2.5 py-1.5 rounded text-[10px] font-extrabold tracking-wider border select-none cursor-pointer transition-all ${
                          isPresent 
                            ? 'bg-emerald-50 border-emerald-150 hover:bg-emerald-100 text-emerald-850' 
                            : 'bg-slate-100 border-slate-200 hover:bg-slate-250 text-slate-500'
                        }`}
                      >
                        {isPresent ? 'PRESENTE' : 'AUSENTE'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sunday Lesson metadata inputs (behavior score, homework count, topics) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Class Behavior score (replaces offering) */}
            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <label className="text-xs font-bold text-slate-600 block flex items-center space-x-1 mb-2">
                  <Star className="w-4 h-4 text-amber-500" />
                  <span>Nota de Foco & Comportamento (0-10)</span>
                </label>
                <div className="relative">
                  <input
                    id="form-attendance-score"
                    type="number"
                    step="0.5"
                    max="10"
                    min="0"
                    required
                    value={classBehaviorScore}
                    onChange={(e) => setClassBehaviorScore(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 font-bold text-slate-700 font-mono"
                  />
                </div>
              </div>
              <span className="text-[10px] text-slate-450 block mt-2 leading-relaxed text-slate-500">
                Puntualidade, presteza geral e postura disciplinar média da turma computada para o bimestre.
              </span>
            </div>

            {/* Homework delivered count (previously visitors count) */}
            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <label className="text-xs font-bold text-slate-600 block flex items-center space-x-1.5 mb-2">
                  <FileText className="w-4 h-4 text-emerald-550" />
                  <span>Total de Tarefas Entregues</span>
                </label>
                <input
                  id="form-attendance-homework-count"
                  type="number"
                  min="0"
                  required
                  value={homeworkDeliveredCount}
                  onChange={(e) => setHomeworkDeliveredCount(Number(e.target.value))}
                  placeholder="0"
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 font-bold text-slate-700 font-mono"
                />
              </div>
              <span className="text-[10px] text-slate-450 block mt-2 leading-relaxed text-slate-500">
                Número agregado de fichas de atividade, exercícios, ou resenhas entregues na aula de hoje.
              </span>
            </div>

            {/* Topic study / occurrences */}
            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <label className="text-xs font-bold text-slate-600 block flex items-center space-x-1 mb-2">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>Conteúdo Lecionado na Aula</span>
                </label>
                <input
                  id="form-attendance-topic"
                  type="text"
                  required
                  value={classTopic}
                  onChange={(e) => setClassTopic(e.target.value)}
                  placeholder="Ex: Teoria de Dalton e Tabela Periódica."
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 font-semibold text-slate-700"
                />
              </div>
              <span className="text-[10px] text-slate-450 block mt-2 leading-relaxed text-slate-500">
                Resumo rápido do escopo teórico estudado que valida o progresso programático.
              </span>
            </div>
          </div>

          {/* Ocorrências extras box (general notes) */}
          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
            <label className="text-xs font-bold text-slate-600 block flex items-center space-x-1 mb-2">
              <AlertCircle className="w-4 h-4 text-slate-400" />
              <span>Ocorrências / Observações Gerais da Sessão</span>
            </label>
            <textarea
              id="form-attendance-notes"
              rows={2}
              value={generalNotes}
              onChange={(e) => setGeneralNotes(e.target.value)}
              placeholder="Ex: Aluno Daniel apresentou comportamento dispersivo no início, mas se engajou na atividade de grupo. Laboratório limpo ao final..."
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-amber-500 font-medium text-slate-700"
            />
          </div>

          {/* Form Actions Footer */}
          <div className="p-4 bg-white border border-slate-200 rounded-lg flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-xs text-slate-500 text-slate-500">
              Certifique-se de que a participação e deveres estão devidamente lançados antes de consolidar o rendimento do dia.
            </div>
            
            <button
              id="btn-submit-attendance"
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs rounded shadow-xs tracking-wider transition-all cursor-pointer inline-flex items-center justify-center space-x-1.5"
            >
              <span>Salvar Diário de Classe</span>
              <Check className="w-4 h-4 text-slate-955 stroke-[2.5]" />
            </button>
          </div>
        </form>
      ) : (
        <div className="py-20 bg-white rounded-lg border border-slate-205 text-center text-slate-400">
          <AlertCircle className="w-12 h-12 mx-auto stroke-1 text-slate-350 mb-2" />
          <h3 className="font-bold text-slate-700 text-sm">Nenhum Aluno cadastrado nesta Turma</h3>
          <p className="text-xs text-slate-500 mt-1">É necessário adicionar estudantes ativos nesta turma na aba "Meus Alunos" antes de lançar pautas de frequência.</p>
        </div>
      )}
    </div>
  );
}
