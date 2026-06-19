import React, { useRef, useState } from 'react';
// @ts-ignore
import html2pdf from 'html2pdf.js';
import { EbdDatabase, AttendanceRecord, EbdClass, Student } from '../types';
import { auth } from '../lib/firebase.ts';
import { 
  BarChart3, 
  Download, 
  Upload, 
  RotateCcw, 
  Award, 
  CalendarDays, 
  FileSpreadsheet, 
  Users, 
  CheckCircle,
  TrendingUp,
  FileCheck,
  Printer,
  ChevronRight,
  Sparkles,
  ClipboardList,
  Star,
  Database,
  Loader2,
  Server,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  XCircle
} from 'lucide-react';

interface ReportsPanelProps {
  db: EbdDatabase;
  onRestoreDatabase: (db: EbdDatabase) => void;
  onResetFactory: () => void;
  onDeleteAttendance?: (recordId: string) => void;
  onEditAttendance?: (classId: string, date: string) => void;
}

export default function ReportsPanel({ db, onRestoreDatabase, onResetFactory, onDeleteAttendance, onEditAttendance }: ReportsPanelProps) {
  const { classes, students, attendance } = db;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [successMsg, setSuccessMsg] = useState('');

  // Supabase connection testing states
  const [pingState, setPingState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [pingLatency, setPingLatency] = useState<number | null>(null);
  const [pingError, setPingError] = useState<string | null>(null);

  const handlePingDatabase = async () => {
    setPingState('loading');
    setPingLatency(null);
    setPingError(null);

    try {
      const currentUser = auth.currentUser;
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };

      if (currentUser) {
        const idToken = await currentUser.getIdToken();
        headers['Authorization'] = `Bearer ${idToken}`;
      }

      const res = await fetch('/api/db/ping', { headers });
      const data = await res.json();

      if (res.ok && data.success) {
        setPingState('success');
        setPingLatency(data.latency);
      } else {
        setPingState('error');
        setPingError(data.error || 'Erro desconhecido retornado de nosso conector PostgreSQL.');
      }
    } catch (err: any) {
      setPingState('error');
      setPingError(err.message || 'Falha de rede ao tentar se comunicar com a API do servidor.');
    }
  };

  // 1. Calculate General High School reports & stats
  const uniqueDates = Array.from(new Set(attendance.map(a => a.date))).sort((a,b) => b.localeCompare(a));
  
  const totalHomeworkDeliveredSum = attendance.reduce((acc, r) => acc + (r.homeworkDeliveredCount || 0), 0);
  
  let totalBehaviorRecords = 0;
  let accumulatedBehaviorScore = 0;

  attendance.forEach(record => {
    if (record.classBehaviorScore !== undefined) {
      accumulatedBehaviorScore += record.classBehaviorScore;
      totalBehaviorRecords++;
    }
  });

  const avgBehaviorScoreMetric = totalBehaviorRecords > 0 
    ? Number((accumulatedBehaviorScore / totalBehaviorRecords).toFixed(1))
    : 8.5;

  let expectedLogTotal = 0;
  let presentLogTotal = 0;
  let participatedLogTotal = 0;
  let homeworkCompletedLogTotal = 0;

  attendance.forEach(record => {
    record.entries.forEach(e => {
      expectedLogTotal++;
      if (e.present) presentLogTotal++;
      if (e.participated) participatedLogTotal++;
      if (e.homeworkCompleted) homeworkCompletedLogTotal++;
    });
  });

  const avgPresenceRate = expectedLogTotal > 0 ? Math.round((presentLogTotal / expectedLogTotal) * 100) : 0;
  const avgParticipationRate = expectedLogTotal > 0 ? Math.round((participatedLogTotal / expectedLogTotal) * 100) : 0;
  const avgHomeworkRate = expectedLogTotal > 0 ? Math.round((homeworkCompletedLogTotal / expectedLogTotal) * 100) : 0;

  // Global School Grades average calculation
  const mathGrades = students.filter(s => s.isActive && s.averageGrade !== undefined).map(s => s.averageGrade as number);
  const overallGradeAverage = mathGrades.length > 0 
    ? Number((mathGrades.reduce((sum, g) => sum + g, 0) / mathGrades.length).toFixed(1))
    : 7.5;

  // Class analytics
  const classesAnalytics = classes.map(cls => {
    const classAttendance = attendance.filter(r => r.classId === cls.id);
    let classExpected = 0;
    let classPresent = 0;
    let classBehaviorSum = 0;
    let classBehaviorCount = 0;
    let homeworkCount = 0;

    classAttendance.forEach(record => {
      if (record.classBehaviorScore !== undefined) {
        classBehaviorSum += record.classBehaviorScore;
        classBehaviorCount++;
      }
      homeworkCount += record.homeworkDeliveredCount || 0;
      record.entries.forEach(e => {
        classExpected++;
        if (e.present) classPresent++;
      });
    });

    const attendanceRate = classExpected > 0 ? Math.round((classPresent / classExpected) * 100) : 0;
    const enrolledCount = students.filter(s => s.classId === cls.id && s.isActive).length;
    const avgClassBehavior = classBehaviorCount > 0 ? Number((classBehaviorSum / classBehaviorCount).toFixed(1)) : 10.0;

    // Student grades average inside class
    const classStudentsWithGrades = students.filter(s => s.classId === cls.id && s.isActive && s.averageGrade !== undefined).map(s => s.averageGrade as number);
    const avgClassGrade = classStudentsWithGrades.length > 0 
      ? Number((classStudentsWithGrades.reduce((sum, g) => sum + g, 0) / classStudentsWithGrades.length).toFixed(1))
      : 7.0;

    return {
      id: cls.id,
      name: cls.name,
      period: cls.period,
      attendanceRate,
      averageGrade: avgClassGrade,
      avgBehavior: avgClassBehavior,
      homeworkCollected: homeworkCount,
      enrolledCount
    };
  }).sort((a, b) => b.averageGrade - a.averageGrade);

  // Lesson-By-Lesson chrono rows
  const lessonChronoRows = uniqueDates.map(date => {
    const recordsForDate = attendance.filter(r => r.date === date);
    let expected = 0;
    let present = 0;
    let behaviorSum = 0;
    let behaviorCount = 0;
    let homeworkCollected = 0;

    recordsForDate.forEach(r => {
      if (r.classBehaviorScore !== undefined) {
        behaviorSum += r.classBehaviorScore;
        behaviorCount++;
      }
      homeworkCollected += r.homeworkDeliveredCount || 0;
      r.entries.forEach(e => {
        expected++;
        if (e.present) present++;
      });
    });

    const rate = expected > 0 ? Math.round((present / expected) * 100) : 0;
    const scoreVal = behaviorCount > 0 ? Number((behaviorSum / behaviorCount).toFixed(1)) : 10;

    return {
      date,
      expected,
      present,
      rate,
      behaviorScore: scoreVal,
      homeworkCollected
    };
  });

  // 2. Export database backup
  const handleExportDB = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(db, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `professor_crm_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setSuccessMsg('Backup exportado com sucesso para download local!');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // 3. Import backup file
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileImportChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target?.result as string);
        
        // Basic school schema check
        if (importedData.students && importedData.classes && importedData.attendance) {
          onRestoreDatabase(importedData);
          setSuccessMsg('Matrículas, pautas de presença e boletins pedagógicos restaurados com sucesso!');
          setTimeout(() => setSuccessMsg(''), 4000);
        } else {
          alert('Arquivo incompatível. O arquivo escolhido não contém o formato estrutural esperado para este CRM de Professor.');
        }
      } catch (err) {
        alert('Erro ao processar as chaves de backup. Selecione um arquivo do tipo JSON válido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetToDemo = () => {
    if (confirm('Atenção: Esta ação redefinirá todas as mudanças de matrícula, sequências didáticas e diários gravados para o estado de fábrica inicial. Deseja prosseguir?')) {
      onResetFactory();
      setSuccessMsg('Banco de dados de demonstração recarregado com sucesso!');
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  // 4. Print academic summary report
  const handlePrintReport = () => {
    const formattedDate = new Date().toLocaleDateString('pt-BR');

    // Create a temporary off-screen parent wrapper to hide it from the viewport
    const tempContainer = document.createElement('div');
    tempContainer.style.position = 'fixed';
    tempContainer.style.left = '0';
    tempContainer.style.top = '100vh'; // Position completely below the viewport
    tempContainer.style.width = '750px';
    tempContainer.style.overflow = 'hidden';

    // Create the actual inner container with clean, visible styles for html2canvas extraction
    const contentDiv = document.createElement('div');
    contentDiv.style.width = '750px';
    contentDiv.style.backgroundColor = 'white';
    contentDiv.style.color = '#1e293b';
    
    // Extract internal HTML body content with native inline styling to avoid layout mismatch
    const bodyContent = `
      <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1e293b; padding: 30px; background-color: white;">
        <div style="text-align: center; border-bottom: 2px solid #f59e0b; padding-bottom: 15px; margin-bottom: 30px;">
          <h1 style="margin: 0; font-size: 24px; color: #d97706; font-weight: bold;">Diário Pro & Relatório de Consolidação de Turmas</h1>
          <p style="margin: 5px 0 0 0; font-size: 13px; color: #64748b;">Ensino Médio • Diário Pro • Emitido em: ${formattedDate}</p>
        </div>

        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 30px;">
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; text-align: center;">
            <span style="display: block; font-size: 8px; font-weight: bold; color: #64748b; text-transform: uppercase;">Matriculados Ativos</span>
            <h2 style="margin: 5px 0 0 0; font-size: 18px; color: #01172a; font-weight: bold;">${students.filter(s => s.isActive).length} Alunos</h2>
          </div>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; text-align: center;">
            <span style="display: block; font-size: 8px; font-weight: bold; color: #64748b; text-transform: uppercase;">Frequência Média Escolar</span>
            <h2 style="margin: 5px 0 0 0; font-size: 18px; color: #01172a; font-weight: bold;">${avgPresenceRate}%</h2>
          </div>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; text-align: center;">
            <span style="display: block; font-size: 8px; font-weight: bold; color: #64748b; text-transform: uppercase;">Nota de Rendimento Médio</span>
            <h2 style="margin: 5px 0 0 0; font-size: 18px; color: #01172a; font-weight: bold;">${overallGradeAverage}/10</h2>
          </div>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; text-align: center;">
            <span style="display: block; font-size: 8px; font-weight: bold; color: #64748b; text-transform: uppercase;">Comportamento Turmas</span>
            <h2 style="margin: 5px 0 0 0; font-size: 18px; color: #01172a; font-weight: bold;">${avgBehaviorScoreMetric}/10</h2>
          </div>
        </div>

        <div style="margin-top: 30px; margin-bottom: 15px; font-size: 15px; font-weight: bold; color: #1e293b; border-left: 4px solid #f59e0b; padding-left: 8px; text-align: left;">Aproveitamento e Rendimento Geral por Turma</div>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 45px; text-align: left;">
          <thead>
            <tr>
              <th style="background-color: #f1f5f9; text-align: left; padding: 10px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; border-bottom: 1px solid #cbd5e1;">Identificação da Turma</th>
              <th style="background-color: #f1f5f9; text-align: left; padding: 10px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; border-bottom: 1px solid #cbd5e1;">Alunos Ativos</th>
              <th style="background-color: #f1f5f9; text-align: left; padding: 10px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; border-bottom: 1px solid #cbd5e1;">Turno</th>
              <th style="background-color: #f1f5f9; text-align: right; padding: 10px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; border-bottom: 1px solid #cbd5e1;">Nota Média</th>
              <th style="background-color: #f1f5f9; text-align: right; padding: 10px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; border-bottom: 1px solid #cbd5e1;">Frequência (%)</th>
              <th style="background-color: #f1f5f9; text-align: right; padding: 10px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; border-bottom: 1px solid #cbd5e1;">Postura</th>
              <th style="background-color: #f1f5f9; text-align: right; padding: 10px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; border-bottom: 1px solid #cbd5e1;">Deveres Entregues</th>
            </tr>
          </thead>
          <tbody>
            ${classesAnalytics.map(c => `
              <tr>
                <td style="padding: 10px; font-size: 11px; border-bottom: 1px solid #e2e8f0; color: #334155;"><b>${c.name}</b></td>
                <td style="padding: 10px; font-size: 11px; border-bottom: 1px solid #e2e8f0; color: #334155;">${c.enrolledCount} alunos</td>
                <td style="padding: 10px; font-size: 11px; border-bottom: 1px solid #e2e8f0; color: #334155;">${c.period}</td>
                <td style="padding: 10px; font-size: 11px; border-bottom: 1px solid #e2e8f0; color: #334155; text-align: right;"><b>${c.averageGrade}/10</b></td>
                <td style="padding: 10px; font-size: 11px; border-bottom: 1px solid #e2e8f0; color: #334155; text-align: right;">${c.attendanceRate}%</td>
                <td style="padding: 10px; font-size: 11px; border-bottom: 1px solid #e2e8f0; color: #334155; text-align: right;">${c.avgBehavior}/10</td>
                <td style="padding: 10px; font-size: 11px; border-bottom: 1px solid #e2e8f0; color: #334155; text-align: right;">${c.homeworkCollected} unids</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div style="margin-top: 30px; margin-bottom: 15px; font-size: 15px; font-weight: bold; color: #1e293b; border-left: 4px solid #f59e0b; padding-left: 8px; text-align: left;">Relatório Histórico de Chamadas e Matérias Ministradas</div>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 45px; text-align: left;">
          <thead>
            <tr>
              <th style="background-color: #f1f5f9; text-align: left; padding: 10px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; border-bottom: 1px solid #cbd5e1;">Data do Período</th>
              <th style="background-color: #f1f5f9; text-align: left; padding: 10px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; border-bottom: 1px solid #cbd5e1;">Alunos Esperados</th>
              <th style="background-color: #f1f5f9; text-align: left; padding: 10px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; border-bottom: 1px solid #cbd5e1;">Presenças</th>
              <th style="background-color: #f1f5f9; text-align: right; padding: 10px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; border-bottom: 1px solid #cbd5e1;">Assiduidade</th>
              <th style="background-color: #f1f5f9; text-align: right; padding: 10px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; border-bottom: 1px solid #cbd5e1;">Comportamento</th>
              <th style="background-color: #f1f5f9; text-align: right; padding: 10px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; border-bottom: 1px solid #cbd5e1;">Tarefas Coletadas</th>
            </tr>
          </thead>
          <tbody>
            ${lessonChronoRows.slice(0, 15).map(r => `
              <tr>
                <td style="padding: 10px; font-size: 11px; border-bottom: 1px solid #e2e8f0; color: #334155;"><b>${r.date.split('-').reverse().join('/')}</b></td>
                <td style="padding: 10px; font-size: 11px; border-bottom: 1px solid #e2e8f0; color: #334155;">${r.expected} alunos</td>
                <td style="padding: 10px; font-size: 11px; border-bottom: 1px solid #e2e8f0; color: #334155;">${r.present}</td>
                <td style="padding: 10px; font-size: 11px; border-bottom: 1px solid #e2e8f0; color: #334155; text-align: right;"><b>${r.rate}%</b></td>
                <td style="padding: 10px; font-size: 11px; border-bottom: 1px solid #e2e8f0; color: #334155; text-align: right;">${r.behaviorScore}/10</td>
                <td style="padding: 10px; font-size: 11px; border-bottom: 1px solid #e2e8f0; color: #334155; text-align: right;">${r.homeworkCollected} unids</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div style="display: flex; justify-content: space-between; margin-top: 60px;">
          <div style="border-top: 1px solid #94a3b8; width: 42%; text-align: center; padding-top: 8px; font-size: 11px; color: #475569;">
            <p style="margin: 0;">_________________________________________________</p>
            <p style="margin: 5px 0 0 0;"><b>Prof. José da Silva Costa</b></p>
            <p style="margin: 2px 0 0 0;">Professor Titular Responsável</p>
          </div>
          <div style="border-top: 1px solid #94a3b8; width: 42%; text-align: center; padding-top: 8px; font-size: 11px; color: #475569;">
            <p style="margin: 0;">_________________________________________________</p>
            <p style="margin: 5px 0 0 0;"><b>Coordenação Pedagógica Ensino Médio</b></p>
            <p style="margin: 2px 0 0 0;">Assinatura Coordenação Escolar</p>
          </div>
        </div>

        <div style="text-align: center; font-size: 10px; color: #94a3b8; margin-top: 50px; border-top: 1px solid #f1f5f9; padding-top: 15px;">
          Documento gerado eletronicamente e integrado via Diário Pro.
        </div>
      </div>
    `;

    contentDiv.innerHTML = bodyContent;
    tempContainer.appendChild(contentDiv);
    document.body.appendChild(tempContainer);

    // Disable stylesheets that could trigger oklch parse error in html2canvas
    const oklchStyles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]')).filter(el => {
      try {
        return el.textContent?.includes('oklch') || (el as HTMLLinkElement).href?.includes('oklch');
      } catch (e) {
        return false;
      }
    });

    // Disable oklch stylesheets
    const disabledStates = oklchStyles.map(el => {
      const isStyleEl = el instanceof HTMLStyleElement;
      const isLinkEl = el instanceof HTMLLinkElement;
      if (isStyleEl || isLinkEl) {
        const wasDisabled = (el as any).disabled;
        (el as any).disabled = true;
        return { el, wasDisabled };
      }
      return null;
    }).filter(Boolean);

    const opt = {
      margin:       12,
      filename:     `Consolidado_Rendimento_Academico_${formattedDate.replace(/\//g, '-')}.pdf`,
      image:        { type: 'jpeg' as const, quality: 0.98 },
      html2canvas:  { 
        scale: 2, 
        useCORS: true, 
        letterRendering: true,
        width: 750
      },
      jsPDF:        { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const }
    };

    html2pdf().from(contentDiv).set(opt).save().then(() => {
      // Re-enable style sheets
      disabledStates.forEach(state => {
        if (state) state.el.disabled = state.wasDisabled;
      });
      document.body.removeChild(tempContainer);
    }).catch((err: any) => {
      console.error('Error exporting PDF:', err);
      // Re-enable style sheets
      disabledStates.forEach(state => {
        if (state) state.el.disabled = state.wasDisabled;
      });
      if (document.body.contains(tempContainer)) {
        document.body.removeChild(tempContainer);
      }
    });
  };

  return (
    <div id="reports-tab" className="space-y-8 animate-fadeIn">
      {/* Header controls layout */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Rendimento Escolar & BI Analytics</h2>
          <p className="text-slate-500 text-xs mt-1">Gere estatísticas gerais por turmas, visualize históricos e ocorrências, e emita boletins de notas e pautas impressas.</p>
        </div>

        <button
          id="btn-print-ebd-report"
          onClick={handlePrintReport}
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-905 font-bold text-xs rounded shadow-xs flex items-center space-x-2 transition-all cursor-pointer"
        >
          <Download className="w-4 h-4 text-slate-955" />
          <span>Exportar Diário em PDF</span>
        </button>
      </div>

      {/* Backup notification */}
      {successMsg && (
        <div id="backup-success-flash" className="bg-emerald-50 text-emerald-800 p-4 rounded border border-emerald-150 flex items-center space-x-2">
          <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span className="text-xs font-bold">{successMsg}</span>
        </div>
      )}

      {/* Main KPI figures block */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm text-center border-l-4 border-l-amber-500">
          <span className="text-[10px] text-slate-400 block font-bold tracking-wider uppercase">Frequência Geral Escolar</span>
          <span className="text-3xl font-black text-amber-550 font-mono mt-1.5 block">{avgPresenceRate}%</span>
          <span className="text-[10px] text-slate-450 mt-1 block font-medium">Assiduidade global das turmas</span>
        </div>

        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm text-center border-l-4 border-l-teal-500">
          <span className="text-[10px] text-slate-400 block font-bold tracking-wider uppercase">Foco & Comportamento</span>
          <span className="text-3xl font-black text-teal-600 font-mono mt-1.5 block">{avgBehaviorScoreMetric} / 10</span>
          <span className="text-[10px] text-slate-450 mt-1 block font-medium">Postura média em salas</span>
        </div>

        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm text-center border-l-4 border-l-rose-500">
          <span className="text-[10px] text-slate-400 block font-bold tracking-wider uppercase">Tarefas de Casa Entregues</span>
          <span className="text-3xl font-black text-rose-500 font-mono mt-1.5 block">{avgHomeworkRate}%</span>
          <span className="text-[10px] text-slate-450 mt-1 block font-medium">Fidelidade aos deveres escolares</span>
        </div>

        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm text-center border-l-4 border-l-emerald-500">
          <span className="text-[10px] text-slate-400 block font-bold tracking-wider uppercase">Rendimento de Notas Geral</span>
          <span className="text-3xl font-black text-emerald-600 font-mono mt-1.5 block">{overallGradeAverage}</span>
          <span className="text-[10px] text-emerald-600 block mt-1 font-bold">Nota média global do bimestre</span>
        </div>
      </div>

      {/* Performance by Class card */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="font-bold text-slate-800 text-sm">Quadro Comparativo de Rendimento das Turmas</h3>
          <p className="text-slate-450 text-[10px] mt-0.5">Indicativos pedagógicos absolutos de engajamento escolar, entregas de tarefas por sala e médias de exames por turma</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 tracking-wider uppercase">
                <th className="px-6 py-4">Nome da Turma</th>
                <th className="px-6 py-4">Matriculados Ativos</th>
                <th className="px-6 py-4">Nota de Exame Média</th>
                <th className="px-6 py-4">Frequência Escolar Média</th>
                <th className="px-6 py-4">Nota Comportamento Sala</th>
                <th className="px-6 py-4 text-center">Deveres de Casa Entregues</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150">
              {classesAnalytics.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-700">{c.name} ({c.period})</td>
                  <td className="px-6 py-4 font-semibold text-slate-500">{c.enrolledCount} alunos</td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-2.5 py-0.5 rounded font-black font-mono text-xs ${
                      c.averageGrade >= 8.0 ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' :
                      c.averageGrade >= 6.0 ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                      'bg-rose-50 text-rose-800 border border-rose-100'
                    }`}>
                      {c.averageGrade.toFixed(1)} / 10
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <span className={`font-mono font-bold ${
                        c.attendanceRate >= 85 ? 'text-emerald-600' :
                        c.attendanceRate >= 65 ? 'text-amber-500' :
                        'text-rose-600'
                      }`}>
                        {c.attendanceRate}%
                      </span>
                      {/* comparative small bar */}
                      <div className="relative w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
                        <div className="absolute top-0 left-0 h-full bg-amber-500" style={{ width: `${c.attendanceRate}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-bold text-teal-650 font-mono">{c.avgBehavior} / 10</td>
                  <td className="px-6 py-4 text-center">
                    <span className="bg-rose-50 border border-rose-100 text-rose-700 px-2.5 py-0.5 rounded-sm font-bold font-mono">
                      {c.homeworkCollected} unids.
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chronological Sundays card */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center space-x-2">
          <CalendarDays className="w-5 h-5 text-amber-500" />
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Resumo Cronológico de Aulas e Chamadas Ministradas</h3>
            <p className="text-slate-450 text-[10px]">Acompanhamento temporal sequencial dos registros diários salvos no diário de classe</p>
          </div>
        </div>

        <div className="overflow-x-auto text-xs">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 tracking-wider uppercase">
                <th className="px-6 py-4">Data da Aula</th>
                <th className="px-6 py-4 text-center">Roster Esperado</th>
                <th className="px-6 py-4 text-center">Censo Presente</th>
                <th className="px-6 py-4">Aproveitamento (%)</th>
                <th className="px-6 py-4">Silêncio & Indice de Foco</th>
                <th className="px-6 py-4">Total Dever de Casa Recebido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150">
              {lessonChronoRows.map((r, i) => (
                <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-4 font-black text-slate-800 font-mono">
                    {r.date.split('-').reverse().join('/')}
                  </td>
                  <td className="px-6 py-4 text-center font-medium text-slate-500">{r.expected} matriculados</td>
                  <td className="px-6 py-4 text-center font-bold text-slate-700">{r.present} presentes</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded font-mono font-bold ${
                      r.rate >= 85 ? 'bg-emerald-50 text-emerald-600' :
                      r.rate >= 65 ? 'bg-amber-50 text-amber-600' :
                      'bg-rose-50 text-rose-600'
                    }`}>
                      {r.rate}% assiduid.
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-teal-600 font-mono">{r.behaviorScore} / 10</td>
                  <td className="px-6 py-4 font-bold text-rose-700 font-mono">{r.homeworkCollected} unids.</td>
                </tr>
              ))}

              {lessonChronoRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 italic">
                    Nenhuma aula registrada de pauta de chamada até o momento.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Roll Call Logs (CRUD for individual Sunday sheets) */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 bg-slate-50/50">
          <h3 className="font-bold text-slate-800 text-sm">Controle de Auditoria e Edição Rápida (Diários Individuais)</h3>
          <p className="text-slate-500 text-[10px] mt-1">
            Permite excluir pautas salvas incorretamente, recarregar chamada para alteração em tempo real ou corrigir ocorrências diretamente.
          </p>
        </div>

        <div className="overflow-x-auto text-xs">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-[10px] font-bold text-slate-500 tracking-wider uppercase">
                <th className="px-6 py-4">Turma / Componente</th>
                <th className="px-6 py-4">Data da Aula</th>
                <th className="px-6 py-4 text-center">Frequência Observada</th>
                <th className="px-6 py-4">Postura Comportamental</th>
                <th className="px-6 py-4">Deveres Recolhidos</th>
                <th className="px-6 py-4 text-right">Ações de Edição</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150">
              {attendance.map((record) => {
                const cls = classes.find(c => c.id === record.classId);
                const totalInClass = students.filter(s => s.classId === record.classId && s.isActive).length;
                const presentCount = record.entries.filter(e => e.present).length;
                const percent = totalInClass > 0 ? Math.round((presentCount / totalInClass) * 100) : 0;
                return (
                  <tr key={record.id} className="hover:bg-slate-50/80 transition-all">
                    <td className="px-6 py-4 font-bold text-slate-700">{cls ? cls.name : 'Classe Geral'}</td>
                    <td className="px-6 py-4 font-mono font-bold text-slate-600">{record.date.split('-').reverse().join('/')}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2.5 py-0.5 rounded text-[11px] font-bold font-mono ${
                        percent >= 85 ? 'bg-emerald-50 text-emerald-700' :
                        percent >= 65 ? 'bg-amber-50 text-amber-700' :
                        'bg-rose-50 text-rose-700'
                      }`}>
                        {presentCount} / {totalInClass} ({percent}%)
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-700 font-mono">{record.classBehaviorScore || 10} / 10</td>
                    <td className="px-6 py-4 font-semibold text-rose-600 font-mono">{record.homeworkDeliveredCount || 0} unids</td>
                    <td className="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          if (onEditAttendance) {
                            onEditAttendance(record.classId, record.date);
                          }
                        }}
                        className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded text-[10px] transition-all cursor-pointer inline-flex items-center"
                      >
                        Reabrir Pauta
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (onDeleteAttendance) {
                            onDeleteAttendance(record.id);
                          }
                        }}
                        className="px-2.5 py-1 bg-rose-50 hover:bg-rose-600 border border-slate-200 hover:border-rose-700 hover:text-white text-rose-600 rounded text-[10px] transition-all cursor-pointer font-bold inline-flex items-center"
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                );
              })}
              {attendance.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 italic">
                    Nenhuma pauta de chamada ou diário de aula registrado no banco de dados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Export / Import Database maintenance (Authentic Desktop CRM feeling!) */}
      <div className="bg-slate-900 text-white rounded-lg p-5 border border-slate-800 shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <h3 className="font-bold text-white text-sm flex items-center space-x-1.5">
              <span>🔧</span>
              <span>Backups do CRM de Professor (Desktop Local File System)</span>
            </h3>
            <p className="text-slate-400 text-xs font-normal">Exporte cadastros, turmas e notas bimestrais para arquivos .JSON locais protegidos para prevenção de perdas físicas.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Export */}
            <button
               id="btn-export-backup"
              onClick={handleExportDB}
              className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-200 border border-slate-755 font-bold text-xs rounded transition-all cursor-pointer inline-flex items-center space-x-1.5"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>Exportar Banco (.json)</span>
            </button>

            {/* Import file input hidden */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileImportChange}
              accept=".json"
              className="hidden"
            />
            
            {/* Import UI click button */}
            <button
              id="btn-import-backup"
              onClick={handleImportClick}
              className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-200 border border-slate-755 font-bold text-xs rounded transition-all cursor-pointer inline-flex items-center space-x-1.5"
            >
              <Upload className="w-3.5 h-3.5 text-amber-400" />
              <span>Restaurar de arquivo (.json)</span>
            </button>

            {/* Clear database reset */}
            <button
              id="btn-reset-to-demo"
              onClick={handleResetToDemo}
              className="px-3.5 py-2.5 bg-rose-955/20 hover:bg-rose-900 text-rose-300 hover:text-white border border-rose-900/30 font-bold text-xs rounded transition-all cursor-pointer inline-flex items-center space-x-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Resetar de Fábrica</span>
            </button>
          </div>
        </div>
      </div>

      {/* Supabase Connection Test Section */}
      <div className="bg-white rounded-lg p-5 border border-slate-200 shadow-sm flex flex-col space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <h3 className="font-bold text-slate-800 text-sm flex items-center space-x-2">
              <Database className="w-4 h-4 text-emerald-600" />
              <span>Diagnóstico de Conexão com Supabase (Nuvem)</span>
            </h3>
            <p className="text-slate-500 text-xs">
              Disparar teste de resposta em tempo real para o banco de dados Supabase para checar a saúde da sincronização dos seus diários de classe.
            </p>
          </div>

          <button
            id="btn-test-supabase-connection"
            type="button"
            onClick={handlePingDatabase}
            disabled={pingState === 'loading'}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded transition-all cursor-pointer inline-flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
          >
            {pingState === 'loading' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Testando...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Testar Conexão</span>
              </>
            )}
          </button>
        </div>

        {/* Visual indicators */}
        {pingState !== 'idle' && (
          <div className="animate-fadeIn">
            {pingState === 'success' && (
              <div id="connection-test-success" className="bg-emerald-50 text-emerald-900 border border-emerald-150 p-4 rounded-lg flex items-start space-x-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <span>Conexão Estável com o Supabase!</span>
                    {pingLatency !== null && (
                      <span className="font-mono bg-emerald-150 px-1.5 py-0.5 rounded text-emerald-800 text-[10px] font-black">
                        Latência: {pingLatency} ms
                      </span>
                    )}
                  </p>
                  <p className="text-slate-600">
                    O conector de banco de dados do Supabase respondeu com sucesso! Seu Diário de Professor está conectado de forma saudável e todos os registros ou notas que você cadastrar serão sincronizados e gravados instantaneamente.
                  </p>
                </div>
              </div>
            )}

            {pingState === 'error' && (
              <div id="connection-test-error" className="bg-rose-50 text-rose-955 border border-rose-150 p-4 rounded-lg flex items-start space-x-3">
                <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-bold text-rose-800">Falha de Comunicação / Configuração</p>
                  <p className="text-slate-700 font-medium">
                    {pingError}
                  </p>
                  <div className="mt-2 text-slate-500 leading-relaxed pt-1.5 border-t border-rose-100">
                    <p className="font-semibold text-rose-900">Como resolver isso?</p>
                    <ul className="list-disc list-inside space-y-1 mt-1 font-medium text-slate-600">
                      <li>Verifique se você fez login clicando no botão verde <strong className="text-emerald-700">Conecte-se</strong> no topo painel.</li>
                      <li>Caso já esteja logado, certifique-se de que a variável de conexão <code className="font-mono px-1 py-0.5 bg-slate-100 rounded">DATABASE_URL</code> ou credenciais equivalentes foram salvas na aba de configurações.</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
