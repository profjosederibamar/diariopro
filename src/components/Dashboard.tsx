import React from 'react';
import { EbdDatabase, AttendanceRecord, EbdClass } from '../types';
import { 
  Users, 
  TrendingUp, 
  BookOpen, 
  Gift, 
  ArrowRight,
  CalendarDays,
  BookmarkCheck,
  Flame,
  Award,
  ClipboardList
} from 'lucide-react';

interface DashboardProps {
  db: EbdDatabase;
  setActiveTab: (tab: string) => void;
  onQuickRoll: (classId: string) => void;
}

export default function Dashboard({ db, setActiveTab, onQuickRoll }: DashboardProps) {
  const { students, classes, attendance } = db;
  const didacticSequences = db.didacticSequences || db.lessonPlans || [];

  // 1. Calculations
  const activeStudents = students.filter(s => s.isActive);
  const totalStudentsCount = activeStudents.length;
  const totalClassesCount = classes.length;
  const totalLessonPlansCount = didacticSequences.length;

  // Calculate Overall Grade Average
  const studentsWithGrades = activeStudents.filter(s => s.averageGrade !== undefined);
  const globalGradeAverage = studentsWithGrades.length > 0
    ? Number((studentsWithGrades.reduce((sum, s) => sum + (s.averageGrade || 0), 0) / studentsWithGrades.length).toFixed(1))
    : 7.5;

  // Calculate Attendance & Activity Stats
  const uniqueDates = Array.from(new Set(attendance.map(a => a.date))).sort();

  let overallAttendanceRate = 0;
  let totalLogsExpected = 0;
  let totalPresentCount = 0;
  let totalParticipativeCount = 0;
  let totalHomeworkCompletedCount = 0;

  attendance.forEach(record => {
    record.entries.forEach(entry => {
      totalLogsExpected++;
      if (entry.present) totalPresentCount++;
      if (entry.participated) totalParticipativeCount++;
      if (entry.homeworkCompleted) totalHomeworkCompletedCount++;
    });
  });

  if (totalLogsExpected > 0) {
    overallAttendanceRate = Math.round((totalPresentCount / totalLogsExpected) * 100);
  }

  const participationRate = totalLogsExpected > 0 ? Math.round((totalParticipativeCount / totalLogsExpected) * 100) : 0;
  const homeworkRate = totalLogsExpected > 0 ? Math.round((totalHomeworkCompletedCount / totalLogsExpected) * 100) : 0;

  // 2. Class dates attendance/participation trend data (for custom SVG chart)
  const sessionTrend = uniqueDates.map(date => {
    const recordsForDate = attendance.filter(r => r.date === date);
    let expected = 0;
    let present = 0;

    recordsForDate.forEach(r => {
      r.entries.forEach(e => {
        expected++;
        if (e.present) present++;
      });
    });

    const percent = expected > 0 ? Math.round((present / expected) * 100) : 0;
    const formattedDate = date.split('-').reverse().slice(0, 2).join('/');

    return {
      date,
      label: formattedDate,
      percent,
      present,
      expected
    };
  });

  // Calculate Class rankings by attendance & grade metrics
  const classStats = classes.map(cls => {
    const classEnrolledStudents = students.filter(s => s.classId === cls.id && s.isActive);
    const enrolledCount = classEnrolledStudents.length;

    // Attendance
    const classAttendanceRecords = attendance.filter(a => a.classId === cls.id);
    let totalClassExpected = 0;
    let totalClassPresent = 0;

    classAttendanceRecords.forEach(record => {
      record.entries.forEach(entry => {
        totalClassExpected++;
        if (entry.present) totalClassPresent++;
      });
    });

    const attRate = totalClassExpected > 0 ? Math.round((totalClassPresent / totalClassExpected) * 100) : 0;

    // Class average grade
    const grades = classEnrolledStudents.filter(s => s.averageGrade !== undefined).map(s => s.averageGrade as number);
    const classAvgGrade = grades.length > 0 
      ? Number((grades.reduce((sum, g) => sum + g, 0) / grades.length).toFixed(1))
      : 7.0;

    return {
      classId: cls.id,
      name: cls.name,
      room: cls.room,
      period: cls.period,
      enrolled: enrolledCount,
      attendanceRate: attRate,
      averageGrade: classAvgGrade
    };
  }).sort((a, b) => b.attendanceRate - a.attendanceRate);

  // 3. Birthdays of June
  const juneBirthdays = students.filter(s => {
    if (!s.birthDate) return false;
    const month = s.birthDate.split('-')[1];
    return month === '06';
  }).map(s => {
    const birthDayNum = parseInt(s.birthDate.split('-')[2]);
    return {
      ...s,
      day: birthDayNum
    };
  }).sort((a, b) => a.day - b.day);

  return (
    <div id="dashboard-tab" className="space-y-8 animate-fadeIn">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h2 id="dash-greeting" className="text-xl font-bold text-slate-800 tracking-tight">Painel de Controle e Rendimento Acadêmico</h2>
          <p className="text-slate-500 text-xs mt-1">
            Gestão Escolar de Ensino Médio • Acompanhe diários de frequência, tópicos lecionados, notas e atividades propostas em tempo real.
          </p>
        </div>
        <button
          id="dash-quick-att"
          onClick={() => setActiveTab('attendance')}
          className="mt-4 md:mt-0 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-lg shadow-sm transition-all flex items-center space-x-2 cursor-pointer active:scale-[0.98]"
        >
          <span>Lançar Frequência das Turmas</span>
          <ArrowRight className="w-4 h-4 text-slate-955" />
        </button>
      </div>

      {/* Statistics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Enrolled */}
        <div id="stat-card-enrolled" className="bg-white p-4 border border-slate-200 rounded-lg shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 w-20 h-20 bg-slate-50 rounded-full -mr-6 -mt-6 -z-0 transition-transform duration-300 group-hover:scale-110" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-slate-400 text-[10px] font-bold tracking-wider uppercase block">ALUNOS MONITORADOS</span>
              <span className="text-2xl font-black text-slate-800 tracking-tight">{totalStudentsCount}</span>
              <span className="text-emerald-600 font-semibold text-[10px] flex items-center space-x-1">
                <span>Matrículas ativas no bimestre</span>
              </span>
            </div>
            <div className="p-2.5 bg-slate-105 bg-slate-50 border border-slate-200 rounded-lg text-slate-750">
              <Users className="w-5 h-5 text-slate-600" />
            </div>
          </div>
        </div>

        {/* Card 2: Attendance Rate */}
        <div id="stat-card-rate" className="bg-white p-4 border border-slate-200 rounded-lg shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 w-20 h-20 bg-amber-50/50 rounded-full -mr-6 -mt-6 -z-0 transition-transform duration-300 group-hover:scale-110" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-slate-400 text-[10px] font-bold tracking-wider uppercase block">ASSIDUIDADE MÉDIA</span>
              <span className="text-2xl font-black text-amber-550 tracking-tight">{overallAttendanceRate}%</span>
              <span className="text-slate-500 font-medium text-[10px] block font-sans">Presença acumulada geral</span>
            </div>
            <div className="p-2.5 bg-amber-100 rounded-lg text-amber-600">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Card 3: Global Grade Average */}
        <div id="stat-card-grades" className="bg-white p-4 border border-slate-200 rounded-lg shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-50/40 rounded-full -mr-6 -mt-6 -z-0 transition-transform duration-300 group-hover:scale-110" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-slate-400 text-[10px] font-bold tracking-wider uppercase block">NOTA MÉDIA GERAL</span>
              <span className="text-2xl font-black text-emerald-600 tracking-tight">{globalGradeAverage} / 10</span>
              <span className="text-emerald-700 font-semibold text-[10px] flex items-center">
                <span>Rendimento pedagógico médio</span>
              </span>
            </div>
            <div className="p-2.5 bg-emerald-100/60 border border-emerald-200 rounded-lg text-emerald-700">
              <Award className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Card 4: Classes & Lessons */}
        <div id="stat-card-total" className="bg-white p-4 border border-slate-200 rounded-lg shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 w-20 h-20 bg-slate-50 rounded-full -mr-6 -mt-6 -z-0 transition-transform duration-300 group-hover:scale-110" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-slate-400 text-[10px] font-bold tracking-wider uppercase block">MINHAS TURMAS</span>
              <span className="text-2xl font-black text-slate-800 tracking-tight">{totalClassesCount}</span>
              <p className="text-slate-500 font-medium text-[10px]">{totalLessonPlansCount} Sequências Didáticas</p>
            </div>
            <div className="p-2.5 bg-slate-100 rounded-lg text-slate-700">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Visual Auxiliary Indicators */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-2xs">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-rose-50 text-rose-500 rounded-lg">
              <BookmarkCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-700 text-sm">Entrega de Tarefas</h4>
              <p className="text-slate-450 text-[10px] text-slate-500">Alunos que completaram e entregaram deveres</p>
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-rose-600 font-mono">{homeworkRate}%</span>
            <span className="text-slate-555 text-xs text-slate-500">das atividades coletadas</span>
          </div>
          <div className="relative w-full h-2 bg-slate-100 rounded-full mt-3 overflow-hidden">
            <div className="absolute top-0 left-0 h-full bg-rose-500 rounded-full" style={{ width: `${homeworkRate}%` }} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-2xs">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-amber-50 text-amber-500 rounded-lg">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-700 text-sm">Participação Proativa</h4>
              <p className="text-slate-450 text-[10px] text-slate-500">Engajamento voluntário e perguntas em aula</p>
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-amber-600 font-mono">{participationRate}%</span>
            <span className="text-slate-555 text-xs text-slate-500">dos alunos ativamente debatendo</span>
          </div>
          <div className="relative w-full h-2 bg-slate-100 rounded-full mt-3 overflow-hidden">
            <div className="absolute top-0 left-0 h-full bg-amber-500 rounded-full" style={{ width: `${participationRate}%` }} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-2xs">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-700 text-sm">Aulas Ministradas</h4>
              <p className="text-slate-450 text-[10px] text-slate-500">Registros pedagógicos integrados</p>
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-emerald-600 font-mono">{attendance.length}</span>
            <span className="text-slate-555 text-xs text-slate-500">sessões letivas consolidadas</span>
          </div>
          <div className="mt-3 text-xs text-emerald-600 font-semibold bg-emerald-50/50 py-1.5 px-3 rounded-lg flex items-center space-x-1.5 border border-emerald-100">
            <span className="inline-block w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
            <span>Excelente histórico de diários de frequência e rendimento de sala.</span>
          </div>
        </div>
      </div>

      {/* Mid Section: SVG Trend Chart and Class Assiduity rankings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1 & 2: Custom SVG Sunday Attendance Chart */}
        <div id="chart-panel" className="bg-white p-5 border border-slate-200 rounded-lg shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-750 text-sm uppercase tracking-tight">Presença nas Aulas (%)</h3>
              <p className="text-slate-400 text-[11px]">Taxa de presença discente nas últimas datas cadastradas</p>
            </div>
            <div className="flex items-center space-x-3">
              <span className="flex items-center space-x-1 text-xs text-amber-600 font-semibold">
                <span className="w-3 h-3 bg-amber-500 rounded-full inline-block" />
                <span>Presença Média %</span>
              </span>
            </div>
          </div>

          {/* SVG Line Graph */}
          {sessionTrend.length > 0 ? (
            <div className="w-full">
              <div id="svg-chart-container" className="h-64 w-full relative flex items-end">
                {/* Horizontal reference lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none select-none text-[9px] font-mono text-slate-300 pt-2 pb-6">
                  {['100%', '75%', '50%', '25%', '0%'].map((lineVal) => (
                    <div key={lineVal} className="w-full border-t border-dashed border-slate-100 flex items-start pt-1">
                      <span className="bg-white pr-2 text-slate-400">{lineVal}</span>
                    </div>
                  ))}
                </div>

                {/* SVG Drawing */}
                <svg viewBox="0 0 500 220" className="w-full h-full relative z-10 pt-4 pb-6 overflow-visible pr-10">
                  <defs>
                    <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.2"/>
                      <stop offset="100%" stopColor="#f59e0b" stopOpacity="0"/>
                    </linearGradient>
                  </defs>

                  {/* Render Area Area/Path */}
                  {(() => {
                    if (sessionTrend.length < 2) return null;
                    const points = sessionTrend.map((cur, idx) => {
                      const x = 40 + (idx * (420 / (sessionTrend.length - 1)));
                      const y = 160 - (cur.percent * 1.3);
                      return { x, y };
                    });

                    const areaPath = `
                      M ${points[0].x} 160 
                      ${points.map(p => `L ${p.x} ${p.y}`).join(' ')} 
                      L ${points[points.length - 1].x} 160 Z
                    `;

                    const linePath = `
                      M ${points[0].x} ${points[0].y} 
                      ${points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')}
                    `;

                    return (
                      <>
                        {/* Area shading */}
                        <path d={areaPath} fill="url(#chartGlow)" />
                        
                        {/* Core amber line */}
                        <path d={linePath} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                        {/* Points circle & Tooltip labels */}
                        {points.map((p, idx) => {
                          const item = sessionTrend[idx];
                          return (
                            <g key={idx} className="group cursor-pointer">
                              <circle cx={p.x} cy={p.y} r="5" fill="#ffffff" stroke="#f59e0b" strokeWidth="3" />
                              <circle cx={p.x} cy={p.y} r="9" fill="#f59e0b" fillOpacity="0.1" className="hover:scale-150 transition-transform" />
                              
                              {/* Pill Tooltip overlay */}
                              <rect x={p.x - 22} y={p.y - 28} width="44" height="20" rx="6" fill="#1e293b" />
                              <text x={p.x} y={p.y - 15} fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                                {item.percent}%
                              </text>
                            </g>
                          );
                        })}
                      </>
                    );
                  })()}

                  {/* Render dates along X Axis */}
                  {sessionTrend.map((cur, idx) => {
                    const x = 40 + (idx * (420 / (sessionTrend.length - 1 || 1)));
                    return (
                      <g key={idx} className="text-[10px] font-mono text-slate-400">
                        <text x={x} y="185" textAnchor="middle" fill="#64748b" className="font-semibold">
                          {cur.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <p className="text-[11px] text-slate-500 mt-2 text-center">
                Histórico temporal de presenças calculado em <span className="font-bold text-amber-600">{sessionTrend.length} turmas</span> com chamada consolidada.
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <CalendarDays className="w-12 h-12 mb-2 stroke-1 text-slate-300" />
              <p className="text-sm">Nenhum registro de aula lançado nesta sessão.</p>
              <button 
                onClick={() => setActiveTab('attendance')} 
                className="mt-3 text-xs text-amber-600 font-bold underline hover:text-amber-700 cursor-pointer"
              >
                Registrar primeira chamada
              </button>
            </div>
          )}
        </div>

        {/* Column 3: Assiduity Rankings Performance Check */}
        <div id="class-performance-panel" className="bg-white p-5 border border-slate-200 rounded-lg shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-700 text-sm uppercase tracking-tight">Estatísticas por Turma</h3>
            <p className="text-slate-400 text-xs mb-5">Rendimento pedagógico médio e porcentagem de assiduidade de alunos</p>
            
            <div className="space-y-4">
              {classStats.map((cls) => (
                <div key={cls.classId} className="flex flex-col space-y-1 p-2 rounded hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-bold text-slate-700 truncate max-w-[170px]">{cls.name}</span>
                    <span className={`text-[10px] font-extrabold leading-none px-2 py-0.5 rounded-xs font-mono ${
                      cls.attendanceRate >= 85 ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' :
                      cls.attendanceRate >= 65 ? 'bg-amber-50 text-amber-700 border border-amber-150' :
                      'bg-rose-50 text-rose-700 border border-rose-150'
                    }`}>
                      {cls.attendanceRate}% pres.
                    </span>
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-400 mb-1 font-sans">
                    <span>{cls.room.split('(')[0] || cls.room} • {cls.period}</span>
                    <span className="font-bold text-slate-700 font-mono">MD: {cls.averageGrade} / 10</span>
                  </div>

                  {/* Percentage bar */}
                  <div className="relative w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`absolute top-0 left-0 h-full rounded-full transition-all duration-500 ${
                        cls.attendanceRate >= 85 ? 'bg-emerald-500' :
                        cls.attendanceRate >= 65 ? 'bg-amber-500' :
                        'bg-rose-500'
                      }`}
                      style={{ width: `${cls.attendanceRate}%` }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            id="view-ebd-reports"
            onClick={() => setActiveTab('reports')}
            className="mt-6 w-full py-2.5 px-3 border border-slate-250 hover:border-amber-500 hover:bg-amber-500 hover:text-slate-950 rounded text-xs font-bold text-slate-700 transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
          >
            <span>Ver BI & Histórico Acadêmico</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Lower Section: June Birthday Bulletin & Immediate Call To Action */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Birthday Bulletin */}
        <div id="bulletin-birthdays" className="bg-white p-5 border border-slate-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-rose-50 text-rose-500 rounded-lg">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Aniversariantes do Mês (Junho)</h3>
                <p className="text-slate-400 text-[10px]">Acompanhe as datas de aniversário dos meus alunos cadastrados.</p>
              </div>
            </div>
            <span className="font-mono text-xs text-rose-600 bg-rose-50 font-bold px-2.5 py-1 rounded-full">
              {juneBirthdays.length} alunos
            </span>
          </div>

          {juneBirthdays.length > 0 ? (
            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-2">
              {juneBirthdays.map((student) => {
                const cls = classes.find(c => c.id === student.classId);
                return (
                  <div key={student.id} className="flex items-center justify-between p-2.5 bg-white rounded-lg border border-slate-200 hover:border-slate-300 transition-all">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center text-xs font-black font-mono">
                        {student.day}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-700 text-xs">{student.name}</h4>
                        <div className="flex items-center space-x-2 text-[10px] text-slate-400 mt-0.5">
                          <span className="bg-slate-100 px-1.5 py-0.5 rounded-sm truncate max-w-[170px] font-semibold text-slate-600">
                            {cls ? cls.name : 'Sem Turma'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-100 font-bold">
                      Dia {student.day}/06
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 text-xs italic bg-slate-50 rounded-lg border border-slate-150">
              Nenhum aluno fazendo aniversário em Junho.
            </div>
          )}
        </div>

        {/* Immediate Call to action grid (Quick roll-call triggers per class) */}
        <div id="quick-roll-action" className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-700 text-sm uppercase tracking-tight mb-1">Diário de Presença Rápida</h3>
            <p className="text-slate-400 text-[10px] mb-4">Lançamento por turma do roteiro de presença, participação e deveres</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {classes.map((cls) => {
                return (
                  <button
                    key={cls.id}
                    onClick={() => onQuickRoll(cls.id)}
                    className="flex flex-col items-start p-3 bg-slate-50 hover:bg-amber-100/60 border border-slate-200 hover:border-amber-400 rounded transition-all cursor-pointer text-left"
                  >
                    <span className="font-bold text-slate-800 text-xs truncate w-full">{cls.name}</span>
                    <span className="text-[10px] text-slate-500 mt-0.5 font-medium">{cls.room.split('(')[0]} • {cls.period}</span>
                    <span className="text-[9px] text-amber-600 mt-2 font-bold flex items-center space-x-0.5">
                      <span>Lançar Frequência</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 p-3 bg-amber-50 rounded-lg flex items-start space-x-3 text-[11px] text-amber-800 leading-normal border border-amber-100">
            <span className="text-base">💡</span>
            <span>Estes lançamentos diários atualizam instantaneamente a média estatística geral de aproveitamento do estudante visível nas guias de "Meus Alunos" e "Rendimento & BI".</span>
          </div>
        </div>
      </div>
    </div>
  );
}
