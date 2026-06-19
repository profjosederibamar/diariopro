import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ClassesPanel from './components/ClassesPanel';
import LessonsPanel from './components/LessonsPanel';
import ProjectsPanel from './components/ProjectsPanel';
import StudentsPanel from './components/StudentsPanel';
import AttendancePanel from './components/AttendancePanel';
import ReportsPanel from './components/ReportsPanel';
import GradesPanel from './components/GradesPanel';
import CalendarPanel from './components/CalendarPanel';
import WeeklyPlanningPanel from './components/WeeklyPlanningPanel';
import IndividualReportsPanel from './components/IndividualReportsPanel';
import EvaluationRegistryPanel from './components/EvaluationRegistryPanel';
import IdeasInspirationsPanel from './components/IdeasInspirationsPanel';
import { loadDatabase, saveDatabase, INITIAL_CLASSES, INITIAL_STUDENTS, INITIAL_ATTENDANCE, INITIAL_DIDACTIC_SEQUENCES, INITIAL_GRADES, INITIAL_PROJECTS, INITIAL_IMPORTANT_DATES, INITIAL_WEEKLY_PLANNINGS, INITIAL_INDIVIDUAL_REPORTS, INITIAL_EVALUATION_PLANS, INITIAL_IDEAS_INSPIRATIONS } from './data';
import { EbdDatabase, EbdClass, Student, AttendanceRecord, DidacticSequence, StudentGrade, ClassProject, CriteriaLabels, ImportantDate, WeeklyPlanning, IndividualReport, EvaluationPlan, IdeasInspirations } from './types';
import { BookOpen, User, Database, ArrowUpRight, HelpCircle, CalendarDays, KeyRound, Church, Search, X, Award, Phone, ShieldAlert, CheckCircle, TrendingUp, ClipboardList, CheckSquare, GraduationCap, Trophy, Cloud, CloudOff, Loader2 } from 'lucide-react';
import Modal from './components/Modal';

// Firebase Auth client-side SDK integration
import { auth, googleAuthProvider } from './lib/firebase.ts';
import { signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

export default function App() {
  const [db, setDb] = useState<EbdDatabase | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedAttendanceDate, setSelectedAttendanceDate] = useState('2026-06-14');
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [selectedSearchedStudent, setSelectedSearchedStudent] = useState<Student | null>(null);

  // Authentication & database synchronization states
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');

  // Initial load & Auth Listener
  useEffect(() => {
    // 1. Initial offline boot
    const loadedDb = loadDatabase();
    setDb(loadedDb);

    // 2. Firebase auth state listener
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setSyncStatus('syncing');
        try {
          const idToken = await firebaseUser.getIdToken();
          
          // Register/Sync user account on server
          await fetch('/api/auth/sync', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${idToken}`
            }
          });

          // Fetch full school diary database from Cloud SQL
          const res = await fetch('/api/db', {
            headers: {
              'Authorization': `Bearer ${idToken}`
            }
          });
          const result = await res.json();
          
          if (result.success && result.data) {
            // Load cloud journal as active state and update offline fallback
            setDb(result.data);
            saveDatabase(result.data);
            setSyncStatus('synced');
          } else {
            // New cloud account, back up current localStorage database to Cloud SQL instantly
            const currentDb = loadDatabase();
            await fetch('/api/db', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${idToken}`
              },
              body: JSON.stringify({ data: currentDb })
            });
            setSyncStatus('synced');
          }
        } catch (e) {
          console.error("Cloud SQL connection sync failed, running in secure offline mode:", e);
          setSyncStatus('error');
        }
      } else {
        setUser(null);
        setSyncStatus('idle');
      }
    });

    return () => unsubscribe();
  }, []);

  // Centralized state compiler which automatically backs up all modifications to Cloud SQL
  const updateDbAndSync = async (updatedDb: EbdDatabase) => {
    setDb(updatedDb);
    saveDatabase(updatedDb);
    
    if (user) {
      setSyncStatus('syncing');
      try {
        const idToken = await user.getIdToken();
        const res = await fetch('/api/db', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${idToken}`
          },
          body: JSON.stringify({ data: updatedDb })
        });
        if (res.ok) {
          setSyncStatus('synced');
        } else {
          setSyncStatus('error');
        }
      } catch (err) {
        console.error("Autosave backing up to Cloud SQL failed:", err);
        setSyncStatus('error');
      }
    }
  };

  if (!db) {
    return (
      <div id="loading-screen" className="h-screen w-screen bg-[#F4F5F7] flex flex-col items-center justify-center space-y-4 select-none">
        <div className="w-12 h-12 rounded-full border-4 border-amber-500 border-t-transparent animate-spin" />
        <p className="text-sm font-bold text-slate-550 tracking-tight">Carregando Diário do Professor...</p>
      </div>
    );
  }

  // Database saving and states
  const handleUpdateClasses = (updatedClasses: EbdClass[]) => {
    const updatedDb = { ...db, classes: updatedClasses };
    updateDbAndSync(updatedDb);
  };

  const handleUpdateStudents = (updatedStudents: Student[]) => {
    const updatedDb = { ...db, students: updatedStudents };
    updateDbAndSync(updatedDb);
  };

  const handleUpdateDidacticSequences = (updatedSequences: DidacticSequence[]) => {
    const updatedDb = { ...db, didacticSequences: updatedSequences, lessonPlans: updatedSequences };
    updateDbAndSync(updatedDb);
  };

  const handleUpdateProjects = (updatedProjects: ClassProject[]) => {
    const updatedDb = { ...db, projects: updatedProjects };
    updateDbAndSync(updatedDb);
  };

  const handleUpdateGrades = (updatedGrades: StudentGrade[]) => {
    if (!db) return;
    
    // Automatically recalculate consolidated average grades for students who have grades registered
    const updatedStudents = db.students.map(student => {
      const studentGrades = updatedGrades.filter(g => g.studentId === student.id);
      if (studentGrades.length > 0) {
        const sum = studentGrades.reduce((acc, g) => acc + g.finalGrade, 0);
        const average = Number((sum / studentGrades.length).toFixed(1));
        return { ...student, averageGrade: average };
      }
      return student;
    });

    const updatedDb: EbdDatabase = { ...db, grades: updatedGrades, students: updatedStudents };
    updateDbAndSync(updatedDb);
  };

  const handleUpdateCriteriaLabels = (updatedLabels: CriteriaLabels) => {
    if (!db) return;
    const updatedDb: EbdDatabase = { ...db, criteriaLabels: updatedLabels };
    updateDbAndSync(updatedDb);
  };

  const handleEditAttendance = (classId: string, date: string) => {
    setSelectedClassId(classId);
    setSelectedAttendanceDate(date);
    setActiveTab('attendance');
  };

  const handleDeleteAttendance = (recordId: string) => {
    if (!db) return;
    const updatedAttendance = db.attendance.filter(r => r.id !== recordId);
    const updatedDb = { ...db, attendance: updatedAttendance };
    updateDbAndSync(updatedDb);
  };

  const handleSaveAttendance = (record: AttendanceRecord) => {
    // Check if check has already been recorded
    const existsIdx = db.attendance.findIndex(r => r.id === record.id);
    let updatedAttendance = [...db.attendance];

    if (existsIdx >= 0) {
      updatedAttendance[existsIdx] = record;
    } else {
      updatedAttendance.push(record);
    }

    const updatedDb = { ...db, attendance: updatedAttendance };
    updateDbAndSync(updatedDb);
  };

  const handleUpdateImportantDates = (updatedDates: ImportantDate[]) => {
    if (!db) return;
    const updatedDb = { ...db, importantDates: updatedDates };
    updateDbAndSync(updatedDb);
  };

  const handleUpdateWeeklyPlannings = (updatedWeekly: WeeklyPlanning[]) => {
    if (!db) return;
    const updatedDb = { ...db, weeklyPlannings: updatedWeekly };
    updateDbAndSync(updatedDb);
  };

  const handleUpdateIndividualReports = (updatedReports: IndividualReport[]) => {
    if (!db) return;
    const updatedDb = { ...db, individualReports: updatedReports };
    updateDbAndSync(updatedDb);
  };

  const handleUpdateEvaluationPlans = (updatedPlans: EvaluationPlan[]) => {
    if (!db) return;
    const updatedDb = { ...db, evaluationPlans: updatedPlans };
    updateDbAndSync(updatedDb);
  };

  const handleUpdateIdeasInspirations = (updatedIdeas: IdeasInspirations) => {
    if (!db) return;
    const updatedDb = { ...db, ideasInspirations: updatedIdeas };
    updateDbAndSync(updatedDb);
  };

  const handleRestoreDatabase = (restoredDb: EbdDatabase) => {
    const finalDb: EbdDatabase = {
      ...restoredDb,
      grades: restoredDb.grades || [],
      projects: restoredDb.projects || [],
      importantDates: restoredDb.importantDates || [],
      weeklyPlannings: restoredDb.weeklyPlannings || [],
      individualReports: restoredDb.individualReports || [],
      evaluationPlans: restoredDb.evaluationPlans || [],
      ideasInspirations: restoredDb.ideasInspirations || INITIAL_IDEAS_INSPIRATIONS
    };
    updateDbAndSync(finalDb);
  };

  const handleResetFactory = () => {
    const defaults: EbdDatabase = {
      classes: INITIAL_CLASSES,
      students: INITIAL_STUDENTS,
      attendance: INITIAL_ATTENDANCE,
      lessonPlans: INITIAL_DIDACTIC_SEQUENCES,
      didacticSequences: INITIAL_DIDACTIC_SEQUENCES,
      grades: INITIAL_GRADES,
      projects: INITIAL_PROJECTS,
      importantDates: INITIAL_IMPORTANT_DATES,
      weeklyPlannings: INITIAL_WEEKLY_PLANNINGS,
      individualReports: INITIAL_INDIVIDUAL_REPORTS,
      evaluationPlans: INITIAL_EVALUATION_PLANS,
      ideasInspirations: INITIAL_IDEAS_INSPIRATIONS
    };
    updateDbAndSync(defaults);
  };

  // Quick launch triggers
  const handleQuickRoll = (classId: string) => {
    setSelectedClassId(classId);
    setActiveTab('attendance');
  };

  const handleQuickSidebarAction = (action: string) => {
    if (action === 'quick-roll') {
      if (db.classes.length > 0) {
        setSelectedClassId(db.classes[0].id);
      }
      setActiveTab('attendance');
    }
  };

  // Matching students for global search
  const matchingStudents = db && globalSearchQuery.trim()
    ? db.students.filter(s => s.name.toLowerCase().includes(globalSearchQuery.toLowerCase()))
    : [];
  const matchingStudentsCount = matchingStudents.length;

  // Helper to extract student's statistics dynamically
  const getSearchedStudentStats = (studentId: string) => {
    if (!db) return { logsCount: 0, presenceRate: 100, presentsCount: 0, participatedCount: 0, homeworkCount: 0 };
    const studentRecords = db.attendance.filter(record => 
      record.entries.some(entry => entry.studentId === studentId)
    );
    const logsCount = studentRecords.length;
    let presentsCount = 0;
    let participatedCount = 0;
    let homeworkCount = 0;

    studentRecords.forEach(record => {
      const entry = record.entries.find(e => e.studentId === studentId);
      if (entry?.present) presentsCount++;
      if (entry?.participated) participatedCount++;
      if (entry?.homeworkCompleted) homeworkCount++;
    });

    const presenceRate = logsCount > 0 ? (presentsCount / logsCount) * 100 : 100;

    return {
      logsCount,
      presenceRate,
      presentsCount,
      participatedCount,
      homeworkCount
    };
  };

  // Find grades for modal view
  const searchedStudentGrades = selectedSearchedStudent && db
    ? (db.grades || []).filter(g => g.studentId === selectedSearchedStudent.id)
    : [];

  return (
    <div id="desktop-app-frame" className="h-screen w-screen flex bg-[#F4F5F7] overflow-hidden font-sans">
      {/* 1. Desktop Persistent Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onQuickAction={handleQuickSidebarAction}
      />

      {/* 2. Main Workstation Panel (Canvas) */}
      <main id="app-workspace" className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Desktop Utility / Identity Header */}
        <header id="workspace-header" className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center space-x-3">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span id="system-connection-badge" className="text-[11px] font-bold text-slate-400 tracking-wider uppercase font-mono">
              {user ? 'NUVEM POSTGRES ATIVA • ' : 'MOTOR LOCAL CONECTADO • '}{db.students.filter(s => s.isActive).length} ALUNOS MATRICULADOS
            </span>
          </div>

          {/* User Profile and Quick help */}
          <div className="flex items-center space-x-4 md:space-x-6">
            <div className="flex items-center space-x-2 text-xs">
              {user ? (
                <div className="flex items-center space-x-3">
                  {/* Status Indicator */}
                  <div className="flex items-center space-x-1 sm:space-x-2">
                    {syncStatus === 'syncing' && (
                      <span className="flex items-center text-[10px] sm:text-xs text-amber-600 font-bold font-mono animate-pulse">
                        <Loader2 className="w-3 h-3 animate-spin mr-1 text-amber-500" />
                        Sincronizando...
                      </span>
                    )}
                    {syncStatus === 'synced' && (
                      <span className="flex items-center text-[10px] sm:text-xs text-emerald-650 font-bold font-mono">
                        <Cloud className="w-3.5 h-3.5 mr-1 text-emerald-500" />
                        Salvo em Nuvem
                      </span>
                    )}
                    {syncStatus === 'error' && (
                      <span className="flex items-center text-[10px] sm:text-xs text-rose-600 font-bold font-mono" title="Erro temporário de sincronização. As alterações continuam salvas no seu navegador.">
                        <CloudOff className="w-3.5 h-3.5 mr-1 text-rose-500" />
                        Modo Local
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt={user.displayName || "user"} referrerPolicy="no-referrer" className="w-6 h-6 rounded-full border border-amber-400" />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-amber-550 flex items-center justify-center text-white font-bold text-[10px]">
                        {user.email?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span id="usr-identity-email" className="font-bold text-slate-700 bg-slate-50 py-1 px-2.5 rounded-lg border border-slate-200 shadow-2xs font-sans max-w-[120px] md:max-w-[180px] truncate" title={user.email || ""}>
                      {user.email}
                    </span>
                  </div>

                  <button
                    onClick={() => signOut(auth)}
                    className="text-[10px] font-bold text-slate-550 hover:text-rose-600 cursor-pointer transition-colors border border-slate-200 py-1 px-2 rounded-lg hover:bg-slate-50"
                  >
                    Sair
                  </button>
                </div>
              ) : (
                <button
                  onClick={async () => {
                    try {
                      await signInWithPopup(auth, googleAuthProvider);
                    } catch (e) {
                      console.error("Popup login failed:", e);
                    }
                  }}
                  className="flex items-center space-x-1.5 py-1.5 px-3 bg-amber-500 hover:bg-amber-600 active:translate-y-[1px] text-white font-bold text-[11px] rounded-lg transition-all shadow-xs cursor-pointer"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>Sincronizar Nuvem (PostgreSQL)</span>
                </button>
              )}
            </div>

            <div className="flex items-center space-x-1.5 border-l border-slate-200 pl-4 md:pl-6 text-slate-400 hover:text-amber-500 cursor-pointer transition-colors" title="Ajuda do Sistema">
              <HelpCircle className="w-5 h-5" />
              <span className="text-xs font-bold hidden xl:inline">Instruções</span>
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Container */}
        <section id="workspace-canvas" className="flex-1 overflow-y-auto px-8 py-8 space-y-6">
          {/* Cloud Synced Notice */}
          {!user && (
            <div className="bg-amber-500/10 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-amber-950 shadow-2xs animate-fade-in font-sans">
              <div className="flex items-center space-x-3 text-left">
                <div className="p-2 bg-amber-500/15 rounded-lg text-amber-700 shrink-0">
                  <CloudOff className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-xs tracking-tight text-amber-950">Aviso: Modo de Armazenamento Local • Sem Backup em Nuvem</h4>
                  <p className="text-[11px] text-amber-800 font-semibold mt-0.5 leading-relaxed">
                    Atualmente, os registros de seus diários de classe estão armazenados apenas no navegador deste computador. Para persistir permanentemente no seu novo banco de dados <strong>Supabase</strong> e conseguir acessar a partir de outros celulares, computadores ou navegadores sem perder nenhum registro, ative a sincronização.
                  </p>
                </div>
              </div>
              <button
                onClick={async () => {
                  try {
                    await signInWithPopup(auth, googleAuthProvider);
                  } catch (e) {
                    console.error("Popup login failed:", e);
                  }
                }}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 active:bg-amber-705 text-slate-950 font-extrabold text-[11px] rounded-lg shadow-sm transition-all cursor-pointer whitespace-nowrap"
              >
                Ativar Sincronização Supabase
              </button>
            </div>
          )}

          {/* Global Real-Time Search Bar */}
          <div id="global-search-container" className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4 select-none shrink-0 font-sans">
            <div className="flex-1 w-full relative">
              <Search className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-400" />
              <input
                id="global-student-search-input"
                type="text"
                placeholder="Pesquisar aluno por nome em tempo real (ex: Ana, Bruno, Letícia...)"
                value={globalSearchQuery}
                onChange={(e) => setGlobalSearchQuery(e.target.value)}
                className="w-full text-xs pl-11 pr-10 py-3 bg-slate-50 border border-slate-205 rounded-lg outline-hidden focus:border-amber-500 focus:bg-white transition-all font-semibold text-slate-705"
              />
              {globalSearchQuery && (
                <button
                  onClick={() => setGlobalSearchQuery('')}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-rose-600 transition-colors"
                >
                  <X className="w-4 h-4 text-slate-500 hover:text-rose-600 cursor-pointer" />
                </button>
              )}
            </div>
            
            {globalSearchQuery && (
              <div className="text-xs font-mono font-bold text-slate-550 bg-slate-100 py-2.5 px-4 rounded-lg border border-slate-200 shrink-0">
                {matchingStudentsCount === 0 
                  ? 'Nenhum aluno encontrado' 
                  : `${matchingStudentsCount} ${matchingStudentsCount === 1 ? 'resultado' : 'resultados'}`
                }
              </div>
            )}
          </div>

          {/* Real-time search results deck */}
          {globalSearchQuery && matchingStudentsCount > 0 && (
            <div id="global-search-results" className="bg-amber-50/40 border border-amber-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 animate-fadeIn mb-2 font-sans select-none">
              {matchingStudents.map(student => {
                const matchedClass = db.classes.find(c => c.id === student.classId);
                const stats = getSearchedStudentStats(student.id);
                
                return (
                  <button
                    key={student.id}
                    onClick={() => {
                      setSelectedSearchedStudent(student);
                      setGlobalSearchQuery('');
                    }}
                    className="flex flex-col text-left p-3 bg-white border border-slate-200 rounded-lg hover:border-amber-500 hover:shadow-2xs transition-all duration-150 cursor-pointer"
                  >
                    <div className="flex items-start justify-between w-full">
                      <div className="space-y-1">
                        <span className="text-[8.5px] font-black font-mono px-2 py-0.5 bg-slate-100 border border-slate-150 rounded text-slate-600 uppercase">
                          {matchedClass ? matchedClass.name : 'Sem Turma'}
                        </span>
                        <h4 className="text-xs font-bold text-slate-800 line-clamp-1 mt-1">{student.name}</h4>
                      </div>
                      <span className={`text-[8.5px] font-bold font-mono px-1.5 py-0.5 rounded-full ${student.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {student.isActive ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between w-full text-[10px] text-slate-500 font-mono mt-3.5 pt-2 border-t border-slate-100">
                      <span>Frequência: <strong className={stats.presenceRate >= 75 ? 'text-emerald-700' : 'text-rose-600'}>{stats.presenceRate.toFixed(0)}%</strong></span>
                      <span className="text-amber-805 font-black">Ver Perfil Completo →</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'dashboard' && (
            <Dashboard 
              db={db} 
              setActiveTab={setActiveTab} 
              onQuickRoll={handleQuickRoll} 
            />
          )}

          {activeTab === 'attendance' && (
            <AttendancePanel 
              db={db} 
              onSaveAttendance={handleSaveAttendance} 
              selectedClassId={selectedClassId}
              setSelectedClassId={setSelectedClassId}
              selectedDate={selectedAttendanceDate}
              setSelectedDate={setSelectedAttendanceDate}
            />
          )}

          {activeTab === 'students' && (
            <StudentsPanel 
              db={db} 
              onUpdateStudents={handleUpdateStudents} 
            />
          )}

          {activeTab === 'grades' && (
            <GradesPanel 
              db={db} 
              onUpdateGrades={handleUpdateGrades} 
              onUpdateCriteriaLabels={handleUpdateCriteriaLabels}
            />
          )}

          {activeTab === 'lessons' && (
            <LessonsPanel 
              db={db} 
              onUpdateDidacticSequences={handleUpdateDidacticSequences} 
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsPanel 
              db={db} 
              onUpdateProjects={handleUpdateProjects} 
            />
          )}

          {activeTab === 'classes' && (
            <ClassesPanel 
              db={db} 
              onUpdateClasses={handleUpdateClasses} 
            />
          )}

          {activeTab === 'reports' && (
            <ReportsPanel 
              db={db} 
              onRestoreDatabase={handleRestoreDatabase} 
              onResetFactory={handleResetFactory} 
              onDeleteAttendance={handleDeleteAttendance}
              onEditAttendance={handleEditAttendance}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarPanel 
              db={db} 
              onUpdateImportantDates={handleUpdateImportantDates} 
            />
          )}

          {activeTab === 'weekly-planning' && (
            <WeeklyPlanningPanel 
              db={db} 
              onUpdateWeeklyPlannings={handleUpdateWeeklyPlannings} 
            />
          )}

          {activeTab === 'individual-reports' && (
            <IndividualReportsPanel 
              db={db} 
              onUpdateIndividualReports={handleUpdateIndividualReports} 
            />
          )}

          {activeTab === 'evaluation-registry' && (
            <EvaluationRegistryPanel 
              db={db} 
              onUpdateEvaluationPlans={handleUpdateEvaluationPlans} 
            />
          )}

          {activeTab === 'ideas-inspirations' && (
            <IdeasInspirationsPanel 
              db={db} 
              onUpdateIdeasInspirations={handleUpdateIdeasInspirations} 
            />
          )}
        </section>

        {/* Global Student Profile Modal */}
        {selectedSearchedStudent && (
          <Modal
            isOpen={!!selectedSearchedStudent}
            onClose={() => setSelectedSearchedStudent(null)}
            title="Perfil Acadêmico Completo"
            maxWidth="max-w-2xl"
          >
            <div className="space-y-6 font-sans text-left">
              {/* Header profile info */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-black font-mono text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 uppercase tracking-wider">
                    {db.classes.find(c => c.id === selectedSearchedStudent.classId)?.name || 'Sem Componente Curricular'}
                  </span>
                  <h3 className="text-base font-extrabold text-slate-800 mt-2">{selectedSearchedStudent.name}</h3>
                  <p className="text-[11px] text-slate-500 font-medium font-mono mt-0.5">ID Aluno: {selectedSearchedStudent.id}</p>
                </div>

                <div className="flex flex-col sm:items-end gap-1 text-xs">
                  <span className={`px-2.5 py-1 rounded-full font-bold self-start sm:self-auto ${selectedSearchedStudent.isActive ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-500'}`}>
                    {selectedSearchedStudent.isActive ? 'Filiado / Ativo' : 'Inativo'}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">Cadastrado em: {selectedSearchedStudent.registrationDate.split('-').reverse().join('/')}</span>
                </div>
              </div>

              {/* Stats dashboard */}
              <div>
                <h4 className="text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-2">Desempenho Geral</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-slate-50/80 p-3 rounded-lg border border-slate-150">
                    <span className="text-[9px] text-slate-450 font-bold uppercase block">Frequência</span>
                    <div className="flex items-baseline space-x-1 mt-1">
                      <span className={`text-sm font-black font-mono ${getSearchedStudentStats(selectedSearchedStudent.id).presenceRate >= 75 ? 'text-emerald-700' : 'text-rose-600'}`}>
                        {getSearchedStudentStats(selectedSearchedStudent.id).presenceRate.toFixed(1)}%
                      </span>
                    </div>
                    <span className="text-[9.5px] text-slate-500 block font-medium mt-1 font-sans">
                      {getSearchedStudentStats(selectedSearchedStudent.id).presentsCount} de {getSearchedStudentStats(selectedSearchedStudent.id).logsCount} aulas
                    </span>
                  </div>

                  <div className="bg-slate-50/80 p-3 rounded-lg border border-slate-150">
                    <span className="text-[9px] text-slate-450 font-bold uppercase block">Média Geral</span>
                    <div className="flex items-baseline space-x-1 mt-1">
                      <span className="text-sm font-black font-mono text-amber-705">
                        {selectedSearchedStudent.averageGrade ? selectedSearchedStudent.averageGrade.toFixed(1) : 'Sem notas'}
                      </span>
                    </div>
                    <span className="text-[9.5px] text-slate-500 block font-medium mt-1 font-sans">Boletim consolidado</span>
                  </div>

                  <div className="bg-slate-50/80 p-3 rounded-lg border border-slate-150">
                    <span className="text-[9px] text-slate-450 font-bold uppercase block">Deveres de Lar</span>
                    <div className="flex items-baseline space-x-1 mt-1">
                      <span className="text-sm font-black font-mono text-indigo-700">
                        {getSearchedStudentStats(selectedSearchedStudent.id).homeworkCount}
                      </span>
                    </div>
                    <span className="text-[9.5px] text-slate-500 block font-medium mt-1 font-sans">Tarefa de casa concluída</span>
                  </div>

                  <div className="bg-slate-50/80 p-3 rounded-lg border border-slate-150">
                    <span className="text-[9px] text-slate-450 font-bold uppercase block">Participações</span>
                    <div className="flex items-baseline space-x-1 mt-1">
                      <span className="text-sm font-black font-mono text-teal-700">
                        {getSearchedStudentStats(selectedSearchedStudent.id).participatedCount}
                      </span>
                    </div>
                    <span className="text-[9.5px] text-slate-500 block font-medium mt-1 font-sans">Participativo em aula</span>
                  </div>
                </div>
              </div>

              {/* Detailed Grades */}
              <div>
                <h4 className="text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-2">Histórico de Notas (Bimestres)</h4>
                {searchedStudentGrades.length === 0 ? (
                  <p className="p-4 bg-slate-50 text-center rounded-lg text-slate-400 text-xs border border-dashed border-slate-300 font-medium">
                    Nenhuma nota registrada para este aluno.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 text-slate-500 uppercase text-[9px] font-black border-b border-slate-205">
                        <tr>
                          <th className="p-2 sm:p-3">Período</th>
                          <th className="p-2 sm:p-3 text-center">Provas / Exame</th>
                          <th className="p-2 sm:p-3 text-center">Trabalhos / Dever</th>
                          <th className="p-2 sm:p-3 text-center">Frequência & Part.</th>
                          <th className="p-2 sm:p-3 text-center bg-amber-50 text-amber-900 font-extrabold">Média Final</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-semibold font-mono text-slate-700">
                        {searchedStudentGrades.sort((a,b) => a.bimester - b.bimester).map(g => (
                          <tr key={g.id}>
                            <td className="p-2 sm:p-3 font-sans font-bold">{g.bimester}º Bimestre</td>
                            <td className="p-2 sm:p-3 text-center">{g.examGrade.toFixed(1)}</td>
                            <td className="p-2 sm:p-3 text-center">{g.homeworkGrade.toFixed(1)}</td>
                            <td className="p-2 sm:p-3 text-center">{g.participationGrade.toFixed(1)}</td>
                            <td className={`p-2 sm:p-3 text-center bg-amber-50/40 text-[13px] font-black ${g.finalGrade >= 6.0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                              {g.finalGrade.toFixed(1)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Pedatogical observations */}
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                <span className="text-[9px] text-slate-400 block font-bold tracking-wider uppercase">Ficha Observacional & Notas Gerais</span>
                <p className="text-slate-700 font-medium leading-relaxed mt-1.5 text-xs italic">
                  {selectedSearchedStudent.notes || "Nenhum histórico observacional cadastrado para este aluno."}
                </p>
              </div>

              {/* Contacts info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-400">Responsável / Contato:</span>
                  <span className="font-bold text-slate-750 font-mono">{selectedSearchedStudent.phone || 'Não listado'}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-400">Nascimento:</span>
                  <span className="font-bold text-slate-750 font-mono">{selectedSearchedStudent.birthDate.split('-').reverse().join('/')}</span>
                </div>
              </div>

              <div className="flex items-center justify-end pt-4 border-t border-slate-100 font-mono">
                <button
                  id="btn-close-global-profile"
                  onClick={() => setSelectedSearchedStudent(null)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded transition-all cursor-pointer font-sans"
                >
                  Fechar Perfil
                </button>
              </div>
            </div>
          </Modal>
        )}
      </main>
    </div>
  );
}
