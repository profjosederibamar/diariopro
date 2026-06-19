import React, { useState, useEffect } from 'react';
import { EbdDatabase, EvaluationPlan, EvaluationPlanItem, EbdClass } from '../types';
import { FileSpreadsheet, Plus, Trash2, Edit2, Sliders, AlertCircle, BarChart, CheckSquare, Sparkles, BookOpen } from 'lucide-react';
import Modal from './Modal';

interface EvaluationRegistryPanelProps {
  db: EbdDatabase;
  onUpdateEvaluationPlans: (updatedPlans: EvaluationPlan[]) => void;
}

export default function EvaluationRegistryPanel({ db, onUpdateEvaluationPlans }: EvaluationRegistryPanelProps) {
  const plans = db.evaluationPlans || [];
  const { classes, grades = [], students = [] } = db;

  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || '');
  const [selectedBimester, setSelectedBimester] = useState<number>(2);

  // Computed Plan ID: classId_bimester
  const planId = `${selectedClassId}_${selectedBimester}`;
  const activePlan = plans.find(p => p.id === planId);

  // States for adding an evaluation item
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [itemDate, setItemDate] = useState(new Date().toISOString().split('T')[0]);
  const [itemType, setItemType] = useState<'Prova' | 'Trabalho' | 'Projeto' | 'Outro'>('Prova');
  const [itemContent, setItemContent] = useState('');
  const [itemValue, setItemValue] = useState<number>(4.0);
  const [itemWeight, setItemWeight] = useState<number>(1);

  // States for text fields in plan
  const [difficulties, setDifficulties] = useState('');
  const [strategies, setStrategies] = useState<string[]>([]);
  const [otherStrategy, setOtherStrategy] = useState('');

  const preDefinedStrategies = [
    'Revisão dos conteúdos essenciais em aula complementar',
    'Aplicação de atividades e listas de exercícios diferenciadas',
    'Atendimento e esclarecimento de dúvidas individualizado',
    'Trabalho cooperativo em duplas produtivas de estudo',
    'Monitoria escolar voluntária sob supervisão docente'
  ];

  // Sync active plan texts
  useEffect(() => {
    if (activePlan) {
      setDifficulties(activePlan.difficultiesObserved || '');
      setStrategies(activePlan.recoveryStrategies || []);
      setOtherStrategy(activePlan.otherRecoveryStrategy || '');
    } else {
      setDifficulties('');
      setStrategies([]);
      setOtherStrategy('');
    }
  }, [selectedClassId, selectedBimester, plans]);

  // Helper: auto-calculate actual stats of the class from grades list in db
  const computeClassResults = () => {
    const classGrades = grades.filter(g => g.classId === selectedClassId && g.bimester === selectedBimester);
    const activeClassStudents = students.filter(s => s.classId === selectedClassId && s.isActive);
    
    if (classGrades.length === 0 || activeClassStudents.length === 0) {
      return {
        average: 0,
        highest: 0,
        lowest: 0,
        approvedCount: 0,
        approvedPercent: 0,
        recoveryCount: 0,
        recoveryPercent: 0,
        totalGraded: 0
      };
    }

    const totalGraded = classGrades.length;
    const gradeValues = classGrades.map(g => g.finalGrade || 0);
    const sum = gradeValues.reduce((acc, curr) => acc + curr, 0);
    const average = sum / totalGraded;
    const highest = Math.max(...gradeValues);
    const lowest = Math.min(...gradeValues);

    // Filter using 6.0 as a general target for passing
    const approvedGrades = classGrades.filter(g => g.finalGrade >= 6.0);
    const approvedCount = approvedGrades.length;
    const approvedPercent = (approvedCount / totalGraded) * 100;

    const recoveryCount = totalGraded - approvedCount;
    const recoveryPercent = (recoveryCount / totalGraded) * 100;

    return {
      average: parseFloat(average.toFixed(2)),
      highest: parseFloat(highest.toFixed(1)),
      lowest: parseFloat(lowest.toFixed(1)),
      approvedCount,
      approvedPercent: parseFloat(approvedPercent.toFixed(0)),
      recoveryCount,
      recoveryPercent: parseFloat(recoveryPercent.toFixed(0)),
      totalGraded
    };
  };

  const results = computeClassResults();

  const handleUpdatePlan = (updatedPlan: EvaluationPlan) => {
    const exists = plans.some(p => p.id === updatedPlan.id);
    let newList: EvaluationPlan[];

    if (exists) {
      newList = plans.map(p => p.id === updatedPlan.id ? updatedPlan : p);
    } else {
      newList = [...plans, updatedPlan];
    }

    onUpdateEvaluationPlans(newList);
  };

  const handleCreateOrSavePlanBase = (difficultiesStr: string, strategiesList: string[], otherStrategyStr: string) => {
    const planObj: EvaluationPlan = activePlan || {
      id: planId,
      classId: selectedClassId,
      bimester: selectedBimester,
      items: [],
      difficultiesObserved: difficultiesStr,
      recoveryStrategies: strategiesList,
      otherRecoveryStrategy: otherStrategyStr
    };

    const updatedObj = {
      ...planObj,
      difficultiesObserved: difficultiesStr,
      recoveryStrategies: strategiesList,
      otherRecoveryStrategy: otherStrategyStr
    };

    handleUpdatePlan(updatedObj);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemContent.trim()) return;

    const planObj: EvaluationPlan = activePlan || {
      id: planId,
      classId: selectedClassId,
      bimester: selectedBimester,
      items: [],
      difficultiesObserved: difficulties,
      recoveryStrategies: strategies,
      otherRecoveryStrategy: otherStrategy
    };

    const newItem: EvaluationPlanItem = {
      id: `item-${Date.now()}`,
      date: itemDate,
      type: itemType,
      content: itemContent.trim(),
      value: itemValue,
      weight: itemWeight
    };

    // Sort items by date
    const updatedItems = [...planObj.items, newItem].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const updatedPlan = {
      ...planObj,
      items: updatedItems
    };

    handleUpdatePlan(updatedPlan);
    setIsItemModalOpen(false);
    setItemContent('');
  };

  const handleDeleteItem = (itemId: string) => {
    if (!activePlan) return;
    
    const updatedItems = activePlan.items.filter(item => item.id !== itemId);
    const updatedPlan = {
      ...activePlan,
      items: updatedItems
    };

    handleUpdatePlan(updatedPlan);
  };

  const toggleStrategy = (strat: string) => {
    let updatedStrats: string[];
    if (strategies.includes(strat)) {
      updatedStrats = strategies.filter(s => s !== strat);
    } else {
      updatedStrats = [...strategies, strat];
    }
    setStrategies(updatedStrats);
    handleCreateOrSavePlanBase(difficulties, updatedStrats, otherStrategy);
  };

  return (
    <div id="evaluation-registry-panel" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs font-sans select-none animate-fadeIn">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-slate-100 mb-6 font-sans">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <CheckSquare className="w-5.5 h-5.5 text-amber-500" />
            Controle e Registro de Avaliações
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Planeje os instrumentos de avaliação do bimestre corrente, extraia estatísticas em tempo real e desenhe planos de recuperação.
          </p>
        </div>
      </div>

      {/* Selectors and stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Selection panel */}
        <div className="col-span-1 bg-slate-50 border border-slate-205 rounded-xl p-5 space-y-4">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Filtros de Turma e Bimestre</p>
          
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">Turma de Ensino Médio:</label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg font-bold text-slate-700 outline-none cursor-pointer"
              >
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">Bimestre Letivo:</label>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((bim) => (
                  <button
                    key={bim}
                    type="button"
                    onClick={() => setSelectedBimester(bim)}
                    className={`py-2 text-xs font-black rounded-lg border transition-all cursor-pointer ${
                      selectedBimester === bim
                        ? 'bg-amber-500 border-amber-600 text-white shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {bim}º
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Real-time statistics block */}
        <div className="col-span-1 lg:col-span-2 bg-gradient-to-br from-amber-50/20 to-slate-50/50 border border-amber-100 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between w-full mb-3">
            <p className="text-[10px] font-black text-amber-800 uppercase tracking-widest flex items-center gap-1">
              <BarChart className="w-4 h-4 text-amber-500" />
              Análise dos Resultados (Notas da Turma Filtrada)
            </p>
            <span className="text-[9px] font-bold text-slate-400 font-mono">Real-Time Sync</span>
          </div>

          {results.totalGraded === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
              <AlertCircle className="w-8 h-8 text-amber-400 mb-1.5" />
              <p className="text-xs font-bold text-slate-500">Sem notas consolidadas neste bimestre ainda.</p>
              <p className="text-[10px] text-slate-400 mt-0.5">As médias serão exibidas logo após preencher as notas na aba de Notas.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1 items-center">
              {/* Stat 1 */}
              <div className="bg-white border border-slate-150 p-3 rounded-lg shadow-4xs text-center">
                <span className="text-[9px] font-black text-slate-450 uppercase block font-mono">Média Geral</span>
                <strong className={`text-lg font-black block mt-1 ${results.average >= 6.0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {results.average}
                </strong>
              </div>

              {/* Stat 2 */}
              <div className="bg-white border border-slate-150 p-3 rounded-lg shadow-4xs text-center">
                <span className="text-[9px] font-black text-slate-450 uppercase block font-mono">Maior Nota</span>
                <strong className="text-lg font-black block mt-1 text-slate-700">
                  {results.highest}
                </strong>
              </div>

              {/* Stat 3 */}
              <div className="bg-white border border-slate-150 p-3 rounded-lg shadow-4xs text-center">
                <span className="text-[9px] font-black text-slate-450 uppercase block font-mono">Aprovados</span>
                <strong className="text-lg font-black block mt-1 text-emerald-700">
                  {results.approvedPercent}%
                </strong>
                <span className="text-[9px] text-slate-400 font-medium font-mono">({results.approvedCount} alunos)</span>
              </div>

              {/* Stat 4 */}
              <div className="bg-white border border-slate-150 p-3 rounded-lg shadow-4xs text-center">
                <span className="text-[9px] font-black text-slate-450 uppercase block font-mono">Em Recuperação</span>
                <strong className={`text-lg font-black block mt-1 ${results.recoveryCount > 0 ? 'text-amber-700' : 'text-slate-500'}`}>
                  {results.recoveryPercent}%
                </strong>
                <span className="text-[9px] text-slate-400 font-medium font-mono">({results.recoveryCount} alunos)</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Evaluation Items Table */}
      <div className="space-y-4 mb-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black text-slate-650 uppercase tracking-widest">
            Instrumentos e Cronograma de Avaliação
          </h3>
          <button
            type="button"
            onClick={() => setIsItemModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-650 border border-slate-205 rounded-lg text-xs font-bold transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Inserir Avaliação Planejada
          </button>
        </div>

        {(!activePlan || activePlan.items.length === 0) ? (
          <div className="text-center py-8 bg-slate-50 border border-dashed border-slate-205 rounded-xl">
            <FileSpreadsheet className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-500">Nenhum cronograma de avaliação cadastrado para esta turma neste bimestre.</p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-4xs">
            <table className="w-full text-left border-collapse text-xs select-none">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-5 py-3">Data</th>
                  <th className="px-5 py-3">Tipo/Instrumento</th>
                  <th className="px-5 py-3">Conteúdo Programático Avaliado</th>
                  <th className="px-5 py-3 text-center">Valor Máx.</th>
                  <th className="px-5 py-3 text-center">Peso</th>
                  <th className="px-5 py-3 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activePlan.items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors font-semibold text-slate-700">
                    <td className="px-5 py-3.5 font-mono">{item.date.split('-').reverse().join('/')}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        item.type === 'Prova' ? 'bg-amber-100 text-amber-800' :
                        item.type === 'Trabalho' ? 'bg-emerald-15/20 text-emerald-800' :
                        item.type === 'Projeto' ? 'bg-indigo-50 text-indigo-800' : 'bg-slate-100 text-slate-800'
                      }`}>
                        {item.type}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-normal max-w-xs">{item.content}</td>
                    <td className="px-5 py-3.5 text-center font-mono font-bold text-slate-805">{item.value.toFixed(1)}</td>
                    <td className="px-5 py-3.5 text-center font-mono">{item.weight}</td>
                    <td className="px-5 py-3.5 text-center">
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-1 px-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                        title="Remover avaliação"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Difficulties and intervention/remediation fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
        <div className="space-y-2">
          <h4 className="text-xs font-black text-slate-650 uppercase tracking-widest flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Principais Dificuldades Observadas na Classe:
          </h4>
          <textarea
            value={difficulties}
            onChange={(e) => {
              setDifficulties(e.target.value);
              handleCreateOrSavePlanBase(e.target.value, strategies, otherStrategy);
            }}
            placeholder="Ex: Alunos encontram muita dificuldade em prever as reações e realizar o balanceamento químico devido à matemática básica fundamental de frações."
            rows={5}
            className="w-full text-xs p-3 bg-slate-50 border border-slate-205 rounded-xl outline-none focus:bg-white focus:border-amber-500 font-semibold text-slate-700 leading-relaxed shadow-3xs"
          />
        </div>

        <div className="space-y-3.5">
          <h4 className="text-xs font-black text-slate-650 uppercase tracking-widest flex items-center gap-1.5">
            <CheckSquare className="w-4 h-4 text-amber-500" />
            Ações de Recuperação Paralela Contínua:
          </h4>
          
          <div className="space-y-2.5">
            {preDefinedStrategies.map((strat, sIdx) => (
              <label key={sIdx} className="flex items-start space-x-2.5 text-xs text-slate-600 font-semibold cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={strategies.includes(strat)}
                  onChange={() => toggleStrategy(strat)}
                  className="w-4 h-4 text-amber-500 focus:ring-amber-400 border-slate-300 rounded-md mt-0.5"
                />
                <span className="leading-normal">{strat}</span>
              </label>
            ))}
          </div>

          <div className="space-y-1 pt-1.5">
            <span className="text-[10px] font-black text-slate-450 uppercase block">Outra estratégia complementar de apoio letivo:</span>
            <input
              type="text"
              placeholder="Ex: Sessão extra de modelagem molecular em laboratório na sexta-feira à tarde..."
              value={otherStrategy}
              onChange={(e) => {
                setOtherStrategy(e.target.value);
                handleCreateOrSavePlanBase(difficulties, strategies, e.target.value);
              }}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-lg outline-none font-semibold text-slate-705 focus:bg-white focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      {/* Item Creation Modal */}
      <Modal
        isOpen={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        title="Inserir Avaliação Planejada"
      >
        <form onSubmit={handleAddItem} className="space-y-4 font-sans text-left select-none">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Data Letiva:</label>
              <input
                type="date"
                required
                value={itemDate}
                onChange={(e) => setItemDate(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none font-semibold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Tipo de Avaliação / Instrumento:</label>
              <select
                value={itemType}
                onChange={(e) => setItemType(e.target.value as any)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none font-semibold"
              >
                <option value="Prova">Prova / Teste Individual</option>
                <option value="Trabalho">Trabalho Escrito / Relatório</option>
                <option value="Projeto">Projeto Prático / Seminário</option>
                <option value="Outro">Formativa / Comportamento / Caderno</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600">Conteúdo Programático Avaliado / Matéria:</label>
            <input
              type="text"
              required
              placeholder="Ex: Propriedades periódicas fundamentais e tipos de ligações básicas"
              value={itemContent}
              onChange={(e) => setItemContent(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Nota de Valor Máximo:</label>
              <input
                type="number"
                min={0}
                max={10.0}
                step={0.1}
                required
                value={itemValue}
                onChange={(e) => setItemValue(parseFloat(e.target.value) || 0)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none font-mono font-bold text-slate-700"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Peso de Composição:</label>
              <input
                type="number"
                min={1}
                required
                value={itemWeight}
                onChange={(e) => setItemWeight(parseInt(e.target.value) || 1)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none font-mono text-slate-700"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsItemModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-lg shadow-2xs transition-colors cursor-pointer"
            >
              Planejar Avaliação
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
