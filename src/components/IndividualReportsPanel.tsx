import React, { useState, useEffect } from 'react';
// @ts-ignore
import html2pdf from 'html2pdf.js';
import { EbdDatabase, Student, IndividualReport } from '../types';
import { FileText, Plus, Trash2, Edit2, Search, Sliders, AlertCircle, Printer, Download, UserCheck } from 'lucide-react';
import Modal from './Modal';

interface IndividualReportsPanelProps {
  db: EbdDatabase;
  onUpdateIndividualReports: (updatedReports: IndividualReport[]) => void;
}

export default function IndividualReportsPanel({ db, onUpdateIndividualReports }: IndividualReportsPanelProps) {
  const reports = db.individualReports || [];
  const { students, classes, attendance = [] } = db;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReport, setEditingReport] = useState<IndividualReport | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(null);
  const [viewingReport, setViewingReport] = useState<IndividualReport | null>(null);

  // Filter conditions
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState('');

  // Form states
  const [studentId, setStudentId] = useState('');
  const [classId, setClassId] = useState('');
  const [period, setPeriod] = useState('1º Bimestre');
  const [dateStr, setDateStr] = useState(new Date().toISOString().split('T')[0]);
  
  const [cognitiveDev, setCognitiveDev] = useState('');
  const [socialEmotionalDev, setSocialEmotionalDev] = useState('');
  const [skillsInterests, setSkillsInterests] = useState('');
  const [areasToDevelop, setAreasToDevelop] = useState('');
  const [familyPartnership, setFamilyPartnership] = useState('');
  const [finalRemarks, setFinalRemarks] = useState('');

  // Attendance metrics
  const [frequencyRate, setFrequencyRate] = useState(100);
  const [absencesCount, setAbsencesCount] = useState(0);
  const [justifiedAbsencesCount, setJustifiedAbsencesCount] = useState(0);
  const [participationObservations, setParticipationObservations] = useState('');

  // Recommendations checkboxes
  const [recs, setRecs] = useState<string[]>([]);
  const [otherRecommendation, setOtherRecommendation] = useState('');

  const preDefinedRecommendations = [
    'Manter rotina de estudos estruturada em casa',
    'Incentivar a leitura diária e de divulgabilidade científica',
    'Acompanhar e conferir a entrega integral das tarefas de casa (deveres)',
    'Realizar revisões pedagógicas periódicas antes de avaliações',
    'Manter contato frequente com a equipe de coordenação escolar'
  ];

  // Helper: auto-calculate attendance statistics for selected student
  const calculateAttendanceStats = (selectedStudId: string) => {
    if (!selectedStudId) return { rate: 100, absences: 0, justified: 0 };
    
    // Find all attendance records involving this student
    let totalClasses = 0;
    let totalPresentCount = 0;
    let absences = 0;

    attendance.forEach(record => {
      const entry = record.entries?.find(e => e.studentId === selectedStudId);
      if (entry) {
        totalClasses++;
        if (entry.present) {
          totalPresentCount++;
        } else {
          absences++;
        }
      }
    });

    const rate = totalClasses > 0 ? (totalPresentCount / totalClasses) * 100 : 100;
    return {
      rate: parseFloat(rate.toFixed(1)),
      absences,
      justified: 0 // LocalStorage doesn't explicit have justified key, can be entered manually
    };
  };

  // Trigger when student selection changes in form
  useEffect(() => {
    if (studentId) {
      const student = students.find(s => s.id === studentId);
      if (student) {
        setClassId(student.classId);
        
        // Auto pull attendance metric
        const stats = calculateAttendanceStats(studentId);
        setFrequencyRate(stats.rate);
        setAbsencesCount(stats.absences);
        setJustifiedAbsencesCount(stats.justified);
      }
    }
  }, [studentId]);

  const handleCreateNew = () => {
    setEditingReport(null);
    setStudentId(students[0]?.id || '');
    setClassId(students[0]?.classId || '');
    setPeriod('1º Bimestre');
    setDateStr(new Date().toISOString().split('T')[0]);
    setCognitiveDev('Demonstra boa capacidade de apreensão de temas teóricos de química. Interpreta gráficos, compreende conceitos fundamentais da disciplina.');
    setSocialEmotionalDev('Interage bem com os colegas de sala, respeita e colabora ativamente no laboratório.');
    setSkillsInterests('Interesse pronunciado por demonstrações práticas escolares de transformação atômica/química.');
    setAreasToDevelop('Recomenda-se realizar mais exercícios complementares práticos de apoio extraclasse.');
    setFamilyPartnership('Família engajada e solícita, sempre monitorando as notas bimestrais no diário.');
    setFinalRemarks('Aluno que caminha de forma consistente e evolutiva rumo aos objetivos formativos.');
    setParticipationObservations('Demonstra bom comportamento e postura, completando a grande maioria das atividades sugeridas em classe.');
    setRecs([preDefinedRecommendations[0], preDefinedRecommendations[2]]);
    setOtherRecommendation('');
    setIsModalOpen(true);
  };

  const handleEdit = (rep: IndividualReport) => {
    setEditingReport(rep);
    setStudentId(rep.studentId);
    setClassId(rep.classId);
    setPeriod(rep.period);
    setDateStr(rep.date);
    setCognitiveDev(rep.cognitiveDev);
    setSocialEmotionalDev(rep.socialEmotionalDev);
    setSkillsInterests(rep.skillsInterests);
    setAreasToDevelop(rep.areasToDevelop);
    setFamilyPartnership(rep.familyPartnership);
    setFinalRemarks(rep.finalRemarks);
    setFrequencyRate(rep.frequencyRate);
    setAbsencesCount(rep.absencesCount);
    setJustifiedAbsencesCount(rep.justifiedAbsencesCount);
    setParticipationObservations(rep.participationObservations);
    setRecs(rep.recommendations);
    setOtherRecommendation(rep.otherRecommendation || '');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !classId) return;

    let updatedList: IndividualReport[];

    const reportData: IndividualReport = {
      id: editingReport ? editingReport.id : `report-${Date.now()}`,
      studentId,
      classId,
      period,
      date: dateStr,
      cognitiveDev,
      socialEmotionalDev,
      skillsInterests,
      areasToDevelop,
      frequencyRate,
      absencesCount,
      justifiedAbsencesCount,
      participationObservations,
      familyPartnership,
      recommendations: recs,
      otherRecommendation,
      finalRemarks
    };

    if (editingReport) {
      updatedList = reports.map(item => item.id === editingReport.id ? reportData : item);
    } else {
      updatedList = [...reports, reportData];
    }

    onUpdateIndividualReports(updatedList);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    const updatedList = reports.filter(item => item.id !== id);
    onUpdateIndividualReports(updatedList);
    setDeleteConfirmation(null);
  };

  const toggleRecommendation = (rec: string) => {
    if (recs.includes(rec)) {
      setRecs(recs.filter(r => r !== rec));
    } else {
      setRecs([...recs, rec]);
    }
  };

  // Filter reports
  const filteredReports = reports.filter(rep => {
    const student = students.find(s => s.id === rep.studentId);
    if (!student) return false;

    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          rep.period.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClass = selectedClassFilter ? rep.classId === selectedClassFilter : true;

    return matchesSearch && matchesClass;
  });

  const handlePrint = () => {
    if (!viewingReport) return;

    const student = students.find(s => s.id === viewingReport.studentId);
    const classObj = classes.find(c => c.id === viewingReport.classId);
    if (!student) return;

    const rawName = student.name;
    const cleanName = rawName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, "_");
    const fileName = `Parecer_${cleanName}_${viewingReport.period.replace(/\s+/g, '_')}.pdf`;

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

    const formattedDate = new Date().toLocaleDateString('pt-BR');

    const bodyContent = `
      <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1e293b; padding: 30px; background-color: white;">
        
        <!-- Header -->
        <div style="text-align: center; border-bottom: 2px solid #f59e0b; padding-bottom: 15px; margin-bottom: 25px;">
          <h1 style="margin: 0; font-size: 20px; color: #1e293b; font-weight: 800; letter-spacing: 0.5px;">DIÁRIO DE CLASSE / PARECER PEDAGÓGICO</h1>
          <p style="margin: 5px 0 0 0; font-size: 11px; color: #64748b; font-weight: 650; text-transform: uppercase; letter-spacing: 1px;">
            Bimestre Letivo: ${viewingReport.period} • Emitido em: ${formattedDate}
          </p>
        </div>

        <!-- Student Metadata Card -->
        <div style="border: 1px solid #e2e8f0; border-radius: 8px; background-color: #f8fafc; padding: 15px; margin-bottom: 25px; line-height: 1.6;">
          <table style="width: 100%; border-collapse: collapse; font-size: 12px; color: #475569;">
            <tr>
              <td style="padding: 3px 0; width: 50%;">Aluno(a): <strong style="color: #0f172a; font-size: 13px;">${student.name}</strong></td>
              <td style="padding: 3px 0; width: 50%;">Professor: <strong style="color: #0f172a;">Prof. José da Silva Costa</strong></td>
            </tr>
            <tr>
              <td style="padding: 3px 0;">Matéria / Turma: <strong style="color: #0f172a;">${classObj?.name || 'Química'}</strong></td>
              <td style="padding: 3px 0;">Contato: <strong style="color: #0f172a;">joseproquimica@gmail.com</strong></td>
            </tr>
            <tr>
              <td style="padding: 3px 0;">Data Oficial do Parecer: <strong style="color: #0f172a;">${viewingReport.date.split('-').reverse().join('/')}</strong></td>
              <td style="padding: 3px 0;">Instituição: <strong style="color: #0f172a;">Diário Pro</strong></td>
            </tr>
          </table>
        </div>

        <!-- Assessment Body -->
        <div style="font-size: 12px; color: #334155; line-height: 1.6;">
          
          <div style="border-left: 3px solid #f59e0b; padding-left: 12px; margin-bottom: 20px;">
            <h3 style="margin: 0 0 4px 0; font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">1. Desenvolvimento Cognitivo</h3>
            <p style="margin: 0; text-align: justify; color: #1e293b;">${viewingReport.cognitiveDev}</p>
          </div>

          <div style="border-left: 3px solid #f59e0b; padding-left: 12px; margin-bottom: 20px;">
            <h3 style="margin: 0 0 4px 0; font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">2. Aspecto Sócio-Emocional e Comportamental</h3>
            <p style="margin: 0; text-align: justify; color: #1e293b;">${viewingReport.socialEmotionalDev}</p>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
            <div style="border-left: 3px solid #f59e0b; padding-left: 12px;">
              <h3 style="margin: 0 0 4px 0; font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">3. Talentos e Preferências</h3>
              <p style="margin: 0; color: #1e293b;">${viewingReport.skillsInterests || 'Nenhum item específico apontado.'}</p>
            </div>
            <div style="border-left: 3px solid #f59e0b; padding-left: 12px;">
              <h3 style="margin: 0 0 4px 0; font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">4. Aspectos a Aprimorar</h3>
              <p style="margin: 0; color: #1e293b;">${viewingReport.areasToDevelop || 'Nenhum item específico apontado.'}</p>
            </div>
          </div>

          <div style="border-left: 3px solid #f59e0b; padding-left: 12px; margin-bottom: 20px;">
            <h3 style="margin: 0 0 4px 0; font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">5. Engajamento Familiar</h3>
            <p style="margin: 0; text-align: justify; color: #1e293b;">${viewingReport.familyPartnership}</p>
          </div>

          <div style="border-left: 3px solid #f59e0b; padding-left: 12px; margin-bottom: 20px;">
            <h3 style="margin: 0 0 4px 0; font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">6. Postura / Foco em Sala</h3>
            <p style="margin: 0; text-align: justify; color: #1e293b;">${viewingReport.participationObservations || 'Sem registros complementares.'}</p>
          </div>

          <div style="border-left: 3px solid #f59e0b; padding-left: 12px; margin-bottom: 20px;">
            <h3 style="margin: 0 0 4px 0; font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">7. Recomendações e Encaminhamentos</h3>
            <ul style="margin: 4px 0 0 0; padding-left: 20px; color: #1e293b;">
              ${viewingReport.recommendations?.map(item => `
                <li style="margin-bottom: 2px;">${item}</li>
              `).join('') || ''}
              ${viewingReport.otherRecommendation ? `<li style="margin-bottom: 2px;">${viewingReport.otherRecommendation}</li>` : ''}
              ${(!viewingReport.recommendations?.length && !viewingReport.otherRecommendation) ? '<li style="font-style: italic; color: #94a3b8;">Nenhum encaminhamento registrado.</li>' : ''}
            </ul>
          </div>

          <div style="border-left: 3px solid #f59e0b; padding-left: 12px; background-color: #fffbeb; padding: 12px; border: 1px solid #fef3c7; border-radius: 6px; margin-top: 10px;">
            <h3 style="margin: 0 0 4px 0; font-size: 11px; color: #b45309; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">8. Conclusões Pedagógicas do Docente</h3>
            <p style="margin: 0; color: #0f172a; font-weight: bold; font-style: italic;">"${viewingReport.finalRemarks}"</p>
          </div>

        </div>

        <!-- Digital Signature -->
        <div style="margin-top: 50px; display: flex; justify-content: center; text-align: center; font-size: 11px;">
          <div style="border-top: 1px solid #94a3b8; width: 50%; padding-top: 8px; color: #475569;">
            <p style="margin: 0; font-weight: bold;">Prof. José da Silva Costa</p>
            <p style="margin: 2px 0 0 0; font-size: 9px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;">Docente de Química Responsável</p>
            <p style="margin: 2px 0 0 0; font-size: 8px; color: #94a3b8;">Emitido Eletronicamente via Diário Pro</p>
          </div>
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
      filename:     fileName,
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
    <div id="individual-reports-panel" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs font-sans select-none animate-fadeIn">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-slate-100 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-850 flex items-center gap-2">
            <UserCheck className="w-5.5 h-5.5 text-amber-500" />
            Relatório de Parecer Descritivo e Rendimento do Aluno
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Redija avaliações globais descritivas, analise e registre o progresso multidimensional do educando.
          </p>
        </div>
        <button
          onClick={handleCreateNew}
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer self-stretch md:self-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          Gerar Novo Relatório
        </button>
      </div>

      {/* Filter and search bar */}
      <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Pesquisar relatório por nome do aluno..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-205 rounded-lg focus:bg-white focus:border-amber-500 outline-none font-semibold text-slate-705"
          />
        </div>

        <div className="w-full md:w-56 shrink-0">
          <select
            value={selectedClassFilter}
            onChange={(e) => setSelectedClassFilter(e.target.value)}
            className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-lg font-bold text-slate-600 outline-none cursor-pointer"
          >
            <option value="">Filtrar por Turma / Matéria</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid count summary or empty state */}
      {filteredReports.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 border border-dashed border-slate-205 rounded-xl">
          <FileText className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="text-xs font-bold text-slate-500">Nenhum parecer ou relatório emitido para esta filtragem.</p>
          <button
            onClick={handleCreateNew}
            className="mt-3 text-xs font-bold text-amber-600 hover:text-amber-700"
          >
            Criar primeiro relatório com base na frequência
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReports.map((rep) => {
            const student = students.find(s => s.id === rep.studentId);
            const classObj = classes.find(c => c.id === rep.classId);

            if (!student) return null;

            return (
              <div 
                key={rep.id} 
                className="flex flex-col justify-between p-5 bg-white border border-slate-200 rounded-xl hover:shadow-2xs hover:border-slate-300 transition-all cursor-pointer"
                onClick={() => setViewingReport(rep)}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[9px] font-black font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-0.5 uppercase">
                      {classObj ? classObj.name.split(' - ')[0] : 'Indisponível'}
                    </span>
                    <span className="text-[10px] font-black text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-0.5">
                      {rep.period}
                    </span>
                  </div>

                  <h3 className="text-sm font-extrabold text-slate-800 line-clamp-1">{student.name}</h3>
                  <p className="text-[10px] text-slate-400 font-semibold font-mono mt-0.5">Emitido: {rep.date.split('-').reverse().join('/')}</p>

                  <div className="mt-4 pt-3 border-t border-slate-50 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono font-semibold text-slate-500">
                      <span>Frequência:</span>
                      <strong className={rep.frequencyRate >= 75 ? 'text-emerald-700' : 'text-rose-600'}>
                        {rep.frequencyRate}%
                      </strong>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono font-semibold text-slate-500">
                      <span>Faltas Totais:</span>
                      <strong>{rep.absencesCount}</strong>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 mt-3 line-clamp-2 italic font-semibold leading-relaxed">
                    "{rep.cognitiveDev}"
                  </p>
                </div>

                {/* Bottom action drawer */}
                <div 
                  className="flex items-center justify-end gap-1 px-1 pt-4 mt-4 border-t border-slate-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => setViewingReport(rep)}
                    className="mr-auto text-[10px] font-black text-amber-705 hover:text-amber-805"
                  >
                    Ver Parecer Completo →
                  </button>
                  <button
                    onClick={() => handleEdit(rep)}
                    title="Editar Relatório"
                    className="p-1.5 text-slate-400 hover:text-amber-650 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirmation(rep.id)}
                    title="Remover Relatório"
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Editor Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingReport ? 'Editar Parecer Descritivo' : 'Gerar Parecer Descritivo do Aluno'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4 font-sans text-left">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Selecione o Aluno:</label>
              <select
                required
                disabled={!!editingReport}
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-lg font-semibold text-slate-705 outline-none cursor-pointer"
              >
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Etapa de Avaliação / Bimestre:</label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-lg font-semibold text-slate-705 outline-none cursor-pointer"
              >
                <option value="1º Bimestre">1º Bimestre</option>
                <option value="2º Bimestre">2º Bimestre</option>
                <option value="3º Bimestre">3º Bimestre</option>
                <option value="4º Bimestre">4º Bimestre</option>
                <option value="Final Consolidado">Final Letivo Consolidado</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Data de Emissão Parecer:</label>
              <input
                type="date"
                required
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-lg outline-none font-semibold text-slate-705"
              />
            </div>
          </div>

          {/* Dynamic attendance segment */}
          <div className="bg-amber-50/20 border border-amber-205 rounded-xl p-4 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase">Frequência calculada:</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.1}
                  value={frequencyRate}
                  onChange={(e) => setFrequencyRate(parseFloat(e.target.value) || 0)}
                  className="w-20 text-xs p-2 bg-white border border-slate-250 rounded-lg font-bold"
                />
                <span className="text-xs font-bold text-slate-500">%</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase">Faltas totais:</label>
              <input
                type="number"
                min={0}
                value={absencesCount}
                onChange={(e) => setAbsencesCount(parseInt(e.target.value) || 0)}
                className="w-20 text-xs p-2 bg-white border border-slate-250 rounded-lg font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase">Faltas justificadas:</label>
              <input
                type="number"
                min={0}
                value={justifiedAbsencesCount}
                onChange={(e) => setJustifiedAbsencesCount(parseInt(e.target.value) || 0)}
                className="w-20 text-xs p-2 bg-white border border-slate-250 rounded-lg font-bold"
              />
            </div>

            <div className="space-y-1.5 col-span-1 md:col-span-1">
              <p className="text-[10px] font-black text-slate-450 uppercase leading-tight">Carga Letiva</p>
              <p className="text-[10px] font-semibold text-slate-500 mt-1 leading-normal">Faltas e frequência calculadas das pautas letivas ativas.</p>
            </div>
          </div>

          {/* Descritivos */}
          <div className="space-y-3 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-700">1. Desenvolvimento Cognitivo (Leitura, síntese, lógica quantitativa):</label>
              <textarea
                required
                value={cognitiveDev}
                onChange={(e) => setCognitiveDev(e.target.value)}
                rows={2}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-lg outline-none focus:bg-white focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-700">2. Aspectos Sócio-Emocionais (Trabalho cooperativo, autonomia, relação):</label>
              <textarea
                required
                value={socialEmotionalDev}
                onChange={(e) => setSocialEmotionalDev(e.target.value)}
                rows={2}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-lg outline-none focus:bg-white focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700">3. Talentos / Áreas de interesse:</label>
                <textarea
                  value={skillsInterests}
                  onChange={(e) => setSkillsInterests(e.target.value)}
                  rows={2}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-lg outline-none focus:bg-white focus:border-amber-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700">4. Aspectos a serem fortalecidos:</label>
                <textarea
                  value={areasToDevelop}
                  onChange={(e) => setAreasToDevelop(e.target.value)}
                  rows={2}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-lg outline-none focus:bg-white focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700">5. Relação / Contato com a família:</label>
                <textarea
                  value={familyPartnership}
                  onChange={(e) => setFamilyPartnership(e.target.value)}
                  rows={2}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-lg outline-none focus:bg-white focus:border-amber-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700">6. Postura e Foco em Sala de Aula (Participação):</label>
                <textarea
                  value={participationObservations}
                  onChange={(e) => setParticipationObservations(e.target.value)}
                  rows={2}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-lg outline-none focus:bg-white focus:border-amber-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-700">7. Recomendações e Planos:</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-1.5">
                {preDefinedRecommendations.map((item, idx) => (
                  <label key={idx} className="inline-flex items-start space-x-2 text-xs text-slate-600 font-semibold cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={recs.includes(item)}
                      onChange={() => toggleRecommendation(item)}
                      className="w-4 h-4 text-amber-500 focus:ring-amber-400 border-slate-300 rounded-md mt-0.5"
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
              
              <div className="space-y-1 pt-2">
                <span className="text-[10px] font-black text-slate-500 block uppercase">Outra recomendação complementar:</span>
                <input
                  type="text"
                  placeholder="Ex: Reforço pedagógico escolar aos sábados com monitores voluntários..."
                  value={otherRecommendation}
                  onChange={(e) => setOtherRecommendation(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-750">8. Considerações Finais do Professor:</label>
              <textarea
                value={finalRemarks}
                onChange={(e) => setFinalRemarks(e.target.value)}
                rows={2}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-lg outline-none focus:bg-white focus:border-amber-500"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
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
              Emitir Parecer Descritivo
            </button>
          </div>
        </form>
      </Modal>

      {/* Viewing / Printing Modal */}
      <Modal
        isOpen={!!viewingReport}
        onClose={() => setViewingReport(null)}
        title="Documento: Parecer Descritivo e Rendimento Pedagógico"
        maxWidth="max-w-2xl"
      >
        {viewingReport && (() => {
          const student = students.find(s => s.id === viewingReport.studentId);
          const classObj = classes.find(c => c.id === viewingReport.classId);

          return (
            <div className="font-sans text-left space-y-6">
              {/* Document block suited for printing */}
              <div id="report-view-doc" className="space-y-6 bg-white p-1">
                {/* Document Header block suited for printing */}
                <div className="border border-slate-200 p-5 bg-slate-50 rounded-xl space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <h1 className="text-sm font-black text-slate-800 tracking-wider">DIÁRIO DE CLASSE / PARECER PEDAGÓGICO</h1>
                    <span className="text-[10px] font-mono font-bold text-slate-500 bg-white border border-slate-200 py-1 px-2 rounded">
                      BIME: {viewingReport.period}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-slate-600 font-semibold pt-2 border-t border-slate-200">
                    <p>Aluno(a): <strong className="text-slate-800">{student?.name}</strong></p>
                    <p>Matéria / Turma: <strong className="text-slate-800">{classObj?.name}</strong></p>
                    <p>Data de Emissão: <strong className="text-slate-800">{viewingReport.date.split('-').reverse().join('/')}</strong></p>
                    <p>Professor: <strong className="text-slate-800">Prof. José (joseproquimica@gmail.com)</strong></p>
                  </div>
                </div>

                {/* Assessment body */}
                <div className="space-y-4">
                  <div className="border-l-2 border-amber-500 pl-3">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono">1. Desenvolvimento Cognitivo</h3>
                    <p className="text-xs font-medium text-slate-700 mt-1 leading-relaxed text-justify">{viewingReport.cognitiveDev}</p>
                  </div>

                  <div className="border-l-2 border-amber-500 pl-3">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono">2. Aspeto Sócio-Emocional e Comportamental</h3>
                    <p className="text-xs font-medium text-slate-700 mt-1 leading-relaxed text-justify">{viewingReport.socialEmotionalDev}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border-l-2 border-amber-500 pl-3">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono">3. Talentos e Preferências</h3>
                      <p className="text-xs font-medium text-slate-700 mt-1 leading-relaxed">{viewingReport.skillsInterests || 'Nenhum item específico apontado.'}</p>
                    </div>
                    <div className="border-l-2 border-amber-500 pl-3">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono">4. Aspectos a Aprimorar</h3>
                      <p className="text-xs font-medium text-slate-700 mt-1 leading-relaxed">{viewingReport.areasToDevelop || 'Nenhum item específico apontado.'}</p>
                    </div>
                  </div>

                  <div className="border-l-2 border-amber-500 pl-3">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono">5. Engajamento Familiar</h3>
                    <p className="text-xs font-medium text-slate-700 mt-1 leading-relaxed text-justify">{viewingReport.familyPartnership}</p>
                  </div>

                  <div className="border-l-2 border-amber-500 pl-3">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono">6. Postura / Foco em Sala</h3>
                    <p className="text-xs font-medium text-slate-700 mt-1 leading-relaxed text-justify">{viewingReport.participationObservations || 'Sem registros complementares.'}</p>
                  </div>

                  <div className="border-l-2 border-amber-500 pl-3">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono">7. Recomendações e Encaminhamentos</h3>
                    <ul className="list-disc list-inside text-xs font-semibold text-slate-650 mt-1.5 space-y-1">
                      {viewingReport.recommendations?.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                      {viewingReport.otherRecommendation && (
                        <li>{viewingReport.otherRecommendation}</li>
                      )}
                      {(!viewingReport.recommendations?.length && !viewingReport.otherRecommendation) && (
                        <li className="italic text-slate-400">Nenhum encaminhamento registrado.</li>
                      )}
                    </ul>
                  </div>

                  <div className="border-l-2 border-amber-500 pl-3 bg-amber-50/10 p-3 rounded-lg border border-amber-100">
                    <h3 className="text-xs font-black text-amber-800 uppercase tracking-widest font-mono">8. Conclusões Pedagógicas do Docente</h3>
                    <p className="text-xs font-bold text-slate-800 mt-1 leading-relaxed italic">"{viewingReport.finalRemarks}"</p>
                  </div>
                </div>

                {/* Digital signature mock for printing */}
                <div className="pt-8 flex flex-col items-center justify-center text-center">
                  <div className="w-48 border-b border-slate-350" />
                  <p className="text-[10px] font-black uppercase text-slate-500 tracking-wider mt-1.5">ASSINATURA DO PROFESSOR TITULAR</p>
                  <p className="text-[9px] text-slate-400 font-medium font-mono">Emitido Eletronicamente pelo Docente CRM V1.0</p>
                </div>
              </div>

              {/* Print controller buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setViewingReport(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Fechar Visualizador
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-black text-xs rounded-lg shadow-2xs transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Baixar Parecer em PDF
                </button>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirmation}
        onClose={() => setDeleteConfirmation(null)}
        title="Confirmar Exclusão"
      >
        <div className="space-y-4">
          <p className="text-xs font-semibold text-slate-600 leading-relaxed">
            Deseja mesmo remover permanentemente este parecer do aluno? O histórico descritivo pedagógico deste período não poderá ser restaurado.
          </p>
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              onClick={() => setDeleteConfirmation(null)}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              onClick={() => deleteConfirmation && handleDelete(deleteConfirmation)}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg shadow-2xs transition-colors cursor-pointer"
            >
              Remover Definitivamente
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
