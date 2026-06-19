export interface Student {
  id: string;
  name: string;
  birthDate: string; // Data de nascimento
  phone: string; // Telefone do aluno ou do responsável
  classId: string; // ID da Turma de Ensino Médio
  isActive: boolean;
  registrationDate: string; // Data de matrícula
  averageGrade?: number; // Média Geral na matéria (CRUDable)
  notes?: string; // Observações de desempenho ou pedagógicas
}

export interface EbdClass {
  id: string; // ID da turma
  name: string; // Ex: 1º Ano A - Química
  description: string; // Conteúdo programático / Detalhes
  period: 'Matutino' | 'Vespertino' | 'Noturno'; // Turno do Ensino Médio
  room: string; // Sala de Aula (Ex: Prédio B, Sala 14)
}

export interface StudentAttendanceEntry {
  studentId: string;
  present: boolean;
  participated: boolean; // Participação ativa na aula de hoje
  homeworkCompleted: boolean; // Entregou dever/tarefa de casa
}

export interface AttendanceRecord {
  id: string; // format: YYYY-MM-DD_classId
  date: string; // format: YYYY-MM-DD
  classId: string;
  entries: StudentAttendanceEntry[];
  classBehaviorScore: number; // Avaliação de comportamento/foco da turma (0-10)
  homeworkDeliveredCount: number; // Total de tarefas coletadas
  classTopic?: string; // Tema trabalhado na aula
  generalNotes?: string; // Ocorrências, anotações de aula
}

export interface DidacticSequence {
  id: string;
  classId: string; // Turma/disciplina de destino
  title: string; // Título/Tema da Sequência Didática
  date: string; // Cronograma ou período planejado (AAAA-MM-DD ou período)
  bnccSkills: string; // Habilidades da BNCC contempladas (ex: EM13CNT301, EM13CNT302)
  objective: string; // Objetivos específicos de aprendizagem e desenvolvimento
  methodologySteps: string; // Etapas da sequência didática (Início, Desenvolvimento e Fechamento)
  resources: string; // Recursos e suportes pedagógicos necessários
  evaluation?: string; // Métodos e instrumentos de avaliação formativa e autoavaliação
}

export interface StudentGrade {
  id: string; // format: studentId_classId_bimester
  studentId: string;
  classId: string; // Representa a disciplina/turma correspondente
  bimester: number; // 1, 2, 3 ou 4
  examGrade: number; // Nota de Avaliações / Provas (0 a 10)
  homeworkGrade: number; // Nota de Trabalhos / Atividades (0 a 10)
  participationGrade: number; // Nota de Participação / Frequência (0 a 10)
  finalGrade: number; // Média Final Calculada ou Consolidada para este bimestre
  notes?: string; // Anotações sobre o rendimento ou correções
  calculationMethod?: 'weighted' | 'summative'; // Método de composição (ponderado ou somativo)
}

export interface ClassProject {
  id: string;
  classId: string; // ID da Turma
  title: string; // Nome do Projeto
  description: string; // Objetivos e descrição do projeto
  startDate: string; // Data de início do projeto
  endDate?: string; // Data de conclusão / apresentação
  status: 'Planejado' | 'Em Execução' | 'Concluído';
  materialsUsed?: string; // Reagentes, vidrarias ou dispositivos e materiais
  outcomes?: string; // Resultados alcançados, protótipos, vídeos, relatórios
  gradeWeight?: number; // Pontos extras ou peso na nota final
}

export interface CriteriaLabels {
  exam: string; // ex: Provas
  homework: string; // ex: Deveres
  participation: string; // ex: Postura & Foco
  examMax?: number;
  homeworkMax?: number;
  participationMax?: number;
}

export interface ImportantDate {
  id: string;
  date: string;
  event: string;
  notes?: string;
}

export interface WeeklyPlanning {
  id: string;
  weekNumber: number;
  startDate: string;
  endDate: string;
  theme: string;
  mondayText: string;
  tuesdayText: string;
  wednesdayText: string;
  thursdayText: string;
  fridayText: string;
  feelingEmoji: string; // e.g. "smile" | "neutral" | "sad" | "tired" | "excited"
  specialMoment: string;
}

export interface IndividualReport {
  id: string;
  studentId: string;
  classId: string;
  period: string; // e.g. 1º Bimestre
  date: string;
  cognitiveDev: string;
  socialEmotionalDev: string;
  skillsInterests: string;
  areasToDevelop: string;
  frequencyRate: number;
  absencesCount: number;
  justifiedAbsencesCount: number;
  participationObservations: string;
  familyPartnership: string;
  recommendations: string[]; // checkboxes
  otherRecommendation: string;
  finalRemarks: string;
}

export interface EvaluationPlanItem {
  id: string;
  date: string;
  type: 'Prova' | 'Trabalho' | 'Projeto' | 'Outro';
  content: string;
  value: number;
  weight: number;
}

export interface EvaluationPlan {
  id: string; // classId_bimester
  classId: string;
  bimester: number;
  items: EvaluationPlanItem[];
  difficultiesObserved: string;
  recoveryStrategies: string[]; // checkboxes
  otherRecoveryStrategy: string;
}

export interface IdeaLink {
  id: string;
  resource: string;
  link: string;
  type: 'Site' | 'Livro' | 'App';
}

export interface IdeasInspirations {
  creativeActivities: string;
  pedagogicalGames: string;
  futureProjects: string;
  workingStrategies: string;
  links: IdeaLink[];
  quoteOfTheWeek: {
    text: string;
    author: string;
  };
}

export interface EbdDatabase {
  students: Student[];
  classes: EbdClass[];
  attendance: AttendanceRecord[];
  lessonPlans?: DidacticSequence[]; // Mantido para compatibilidade de chaves no localStorage
  didacticSequences?: DidacticSequence[]; // Chave canônica para o novo padrão
  grades?: StudentGrade[];
  projects?: ClassProject[];
  criteriaLabels?: CriteriaLabels;
  importantDates?: ImportantDate[];
  weeklyPlannings?: WeeklyPlanning[];
  individualReports?: IndividualReport[];
  evaluationPlans?: EvaluationPlan[];
  ideasInspirations?: IdeasInspirations;
}
