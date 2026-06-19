import { EbdDatabase, Student, EbdClass, AttendanceRecord, DidacticSequence, StudentGrade, ImportantDate, WeeklyPlanning, IndividualReport, EvaluationPlan, IdeasInspirations } from './types';

export const INITIAL_CLASSES: EbdClass[] = [
  {
    id: 'class-1a-quimica',
    name: '1º Ano A - Química Geral',
    description: 'Introdução à química, estrutura atômica, tabela periódica e ligações químicas básicas.',
    period: 'Matutino',
    room: 'Sala de Aulas 04 (Prédio Central)'
  },
  {
    id: 'class-2b-organica',
    name: '2º Ano B - Química Orgânica',
    description: 'Estudo das cadeias de carbono, hidrocarbonetos, grupos funcionais e reações orgânicas principais.',
    period: 'Matutino',
    room: 'Laboratório de Química (Prédio B)'
  },
  {
    id: 'class-3c-fisicoq',
    name: '3º Ano C - Físico-Química',
    description: 'Termoquímica, cinética química, equilíbrio químico, soluções e eletroquímica aplicada.',
    period: 'Vespertino',
    room: 'Sala Multimeios 12 (Bloco Sul)'
  },
  {
    id: 'class-1b-ciencias',
    name: '1º Ano B - Ciências da Natureza',
    description: 'Introdução ao método científico, ecologia elemental, biosfera e matéria física.',
    period: 'Noturno',
    room: 'Sala de Aulas 18 (Prédio Central)'
  }
];

export const INITIAL_STUDENTS: Student[] = [
  // 1º Ano A - Química Geral
  {
    id: 'stud-1a-1',
    name: 'Ana Júlia Silva de Oliveira',
    birthDate: '2010-04-12',
    phone: '(11) 98111-2001',
    classId: 'class-1a-quimica',
    isActive: true,
    registrationDate: '2026-02-05',
    averageGrade: 8.5,
    notes: 'Aluna muito interessada em experimentos laboratoriais. Líder de grupo.'
  },
  {
    id: 'stud-1a-2',
    name: 'Bruno Ramos dos Santos',
    birthDate: '2010-08-22',
    phone: '(11) 98111-2002',
    classId: 'class-1a-quimica',
    isActive: true,
    registrationDate: '2026-02-05',
    averageGrade: 6.2,
    notes: 'Precisa de reforço em cálculos estequiométricos. Bom comportamento.'
  },
  {
    id: 'stud-1a-3',
    name: 'Carla Dias de Souza',
    birthDate: '2010-11-30',
    phone: '(11) 98111-2003',
    classId: 'class-1a-quimica',
    isActive: true,
    registrationDate: '2026-02-06',
    averageGrade: 9.8,
    notes: 'Desempenho excelente. Monitora voluntária de química da classe.'
  },
  {
    id: 'stud-1a-4',
    name: 'Daniel Ferraz de Almeida',
    birthDate: '2010-03-14',
    phone: '(11) 98111-2004',
    classId: 'class-1a-quimica',
    isActive: true,
    registrationDate: '2026-02-10',
    averageGrade: 5.5,
    notes: 'Apresenta algumas dificuldades de foco. Recomendo assiduidade.'
  },
  {
    id: 'stud-1a-5',
    name: 'Eduarda Vasconcelos Lima',
    birthDate: '2010-06-25',
    phone: '(11) 98111-2005',
    classId: 'class-1a-quimica',
    isActive: true,
    registrationDate: '2026-02-12',
    averageGrade: 7.9,
    notes: 'Bastante questionadora e participativa em debates teóricos.'
  },

  // 2º Ano B - Química Orgânica
  {
    id: 'stud-2b-1',
    name: 'Felipe Augusto Antunes',
    birthDate: '2009-01-15',
    phone: '(11) 98222-3001',
    classId: 'class-2b-organica',
    isActive: true,
    registrationDate: '2025-02-04',
    averageGrade: 8.0,
    notes: 'Habilidade notável para desenhar e reconhecer cadeias ramificadas.'
  },
  {
    id: 'stud-2b-2',
    name: 'Gabriela Mello Costa',
    birthDate: '2009-05-18',
    phone: '(11) 98222-3002',
    classId: 'class-2b-organica',
    isActive: true,
    registrationDate: '2025-02-04',
    averageGrade: 7.2,
    notes: 'Estudiosa, mas às vezes se confunde na nomenclatura IUPAC.'
  },
  {
    id: 'stud-2b-3',
    name: 'Henrique Alves de Souza',
    birthDate: '2009-09-09',
    phone: '(11) 98222-3003',
    classId: 'class-2b-organica',
    isActive: true,
    registrationDate: '2025-02-10',
    averageGrade: 9.3,
    notes: 'Nota máxima no seminário sobre combustíveis e sustentabilidade.'
  },
  {
    id: 'stud-2b-4',
    name: 'Isabela Cristina Rocha',
    birthDate: '2009-12-01',
    phone: '(11) 98222-3004',
    classId: 'class-2b-organica',
    isActive: true,
    registrationDate: '2025-02-12',
    averageGrade: 4.8,
    notes: 'Em recuperação paralela. Precisa entregar mais deveres de casa.'
  },

  // 3º Ano C - Físico-Química
  {
    id: 'stud-3c-1',
    name: 'João Pedro de Carvalho',
    birthDate: '2008-02-28',
    phone: '(11) 98333-4001',
    classId: 'class-3c-fisicoq',
    isActive: true,
    registrationDate: '2024-02-05',
    averageGrade: 8.8,
    notes: 'Foco voltado para vestibular de Medicina. Ótimo desempenho em termoquímica.'
  },
  {
    id: 'stud-3c-2',
    name: 'Kayky Ferreira Lima',
    birthDate: '2008-07-11',
    phone: '(11) 98333-4002',
    classId: 'class-3c-fisicoq',
    isActive: true,
    registrationDate: '2024-02-05',
    averageGrade: 7.0,
    notes: 'Aluno com boa lógica matemática para a resolução de fórmulas de pH.'
  },
  {
    id: 'stud-3c-3',
    name: 'Letícia de Freitas Silva',
    birthDate: '2008-10-30',
    phone: '(11) 98333-4003',
    classId: 'class-3c-fisicoq',
    isActive: true,
    registrationDate: '2024-02-06',
    averageGrade: 9.1,
    notes: 'Excelente redação científica de relatórios de laboratório.'
  },

  // 1º Ano B - Ciências da Natureza
  {
    id: 'stud-1b-1',
    name: 'Murilo de Souza Martins',
    birthDate: '2007-03-22',
    phone: '(11) 98444-5001',
    classId: 'class-1b-ciencias',
    isActive: true,
    registrationDate: '2026-02-15',
    averageGrade: 6.5,
    notes: 'Trabalha no período diurno. Esforçado mas cansaço afeta notas.'
  },
  {
    id: 'stud-1b-2',
    name: 'Nicole Araujo Ramos',
    birthDate: '2008-06-18',
    phone: '(11) 98444-5002',
    classId: 'class-1b-ciencias',
    isActive: true,
    registrationDate: '2026-02-15',
    averageGrade: 8.2,
    notes: 'Sempre apresenta excelentes dúvidas ambientais em aula.'
  }
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  {
    id: '2026-06-07_class-1a-quimica',
    date: '2026-06-07',
    classId: 'class-1a-quimica',
    classBehaviorScore: 9.0,
    homeworkDeliveredCount: 4,
    classTopic: 'Modelos Atômicos: De Dalton a Bohr',
    generalNotes: 'Aula produtiva e calma. Alunos debateram sobre a evolução dos orbitais.',
    entries: [
      { studentId: 'stud-1a-1', present: true, participated: true, homeworkCompleted: true },
      { studentId: 'stud-1a-2', present: true, participated: false, homeworkCompleted: true },
      { studentId: 'stud-1a-3', present: true, participated: true, homeworkCompleted: true },
      { studentId: 'stud-1a-4', present: false, participated: false, homeworkCompleted: false },
      { studentId: 'stud-1a-5', present: true, participated: true, homeworkCompleted: true }
    ]
  },
  {
    id: '2026-06-07_class-2b-organica',
    date: '2026-06-07',
    classId: 'class-2b-organica',
    classBehaviorScore: 8.0,
    homeworkDeliveredCount: 3,
    classTopic: 'Alcanos, Alcenos e Alcinos',
    generalNotes: 'Estudo focado em regras da nomenclatura IUPAC e ligações sigma/pi.',
    entries: [
      { studentId: 'stud-2b-1', present: true, participated: true, homeworkCompleted: true },
      { studentId: 'stud-2b-2', present: true, participated: false, homeworkCompleted: true },
      { studentId: 'stud-2b-3', present: true, participated: true, homeworkCompleted: true },
      { studentId: 'stud-2b-4', present: true, participated: false, homeworkCompleted: false }
    ]
  },
  {
    id: '2026-06-07_class-3c-fisicoq',
    date: '2026-06-07',
    classId: 'class-3c-fisicoq',
    classBehaviorScore: 9.5,
    homeworkDeliveredCount: 3,
    classTopic: 'Leis da Termoquímica e Entalpia de Ligação',
    generalNotes: 'Cálculo da Lei de Hess praticado em duplas.',
    entries: [
      { studentId: 'stud-3c-1', present: true, participated: true, homeworkCompleted: true },
      { studentId: 'stud-3c-2', present: true, participated: true, homeworkCompleted: true },
      { studentId: 'stud-3c-3', present: true, participated: true, homeworkCompleted: true }
    ]
  }
];

export const INITIAL_DIDACTIC_SEQUENCES: DidacticSequence[] = [
  {
    id: 'seq-1',
    classId: 'class-1a-quimica',
    title: 'A Tabela Periódica Moderna: Organização e Propriedades Periódicas',
    date: '1º Bimestre - 4 Aulas',
    bnccSkills: 'EM13CNT201, EM13CNT301, EM13CNT302',
    objective: 'Analisar e representar, com ou sem o uso de dispositivos digitais, estruturas moleculares e a organização dos elementos na Tabela Periódica, correlacionando-as com suas propriedades físico-químicas.',
    methodologySteps: '1. Sensibilização: Discussão dirigida sobre os materiais do cotidiano e seus elementos químicos constituintes.\n2. Problematização: Como organizar os mais de 118 elementos químicos descobertos de forma lógica?\n3. Desenvolvimento Teórico-Prático: Análise das linhas (períodos) e colunas (famílias/grupos). Exploração das tendências de raio atômico e eletronegatividade no plano molecular.\n4. Sistematização: Quiz interativo individual para fixação das propriedades periódicas e formação de ligações.',
    resources: 'Tabela Periódica em alta definição, Projetor Multimídia para slides digitais, Aplicativo educativo Ptable.',
    evaluation: 'Participação ativa nas discussões mediadas e entrega do relatório gráfico de tendências periódicas.'
  },
  {
    id: 'seq-2',
    classId: 'class-2b-organica',
    title: 'Hidrocarbonetos Aromáticos: O Benzeno, Hibridização e Ressonância',
    date: '2º Bimestre - 6 Aulas',
    bnccSkills: 'EM13CNT104, EM13CNT303',
    objective: 'Compreender o conceito de aromaticidade, avaliar a estrutura de ressonância eletrônica do benzeno e propor explicações para a estabilidade físico-química dos compostos aromáticos aplicando regras da IUPAC.',
    methodologySteps: '1. Introdução Histórica: Conhecer o enigma de Kekulé e do benzeno pela narrativa científica do século XIX.\n2. Aprofundamento Conceitual: Discussão sobre orbitais pi deslocalizados, hibridização do carbono sp2 e estabilidade de anéis aromáticos.\n3. Atividade em Grupo: Montagem experimental de estruturas moleculares tridimensionais (kits de modelos plásticos).\n4. Fechamento: Elaboração de esquemas gráficos representando as ligações de ressonância no papel.',
    resources: 'Kits moleculares orbitais tridimensionais, simuladores virtuais PhET, projetor de slides.',
    evaluation: 'Avaliação prática do modelo molecular construído pelas equipes e exercícios formativos de nomenclatura IUPAC.'
  },
  {
    id: 'seq-3',
    classId: 'class-3c-fisicoq',
    title: 'Cinética Química: Fatores Multivariados na Velocidade das Reações',
    date: '3º Bimestre - 5 Aulas',
    bnccSkills: 'EM13CNT301, EM13CNT304, EM13CNT309',
    objective: 'Investigar experimentalmente e modelar os fatores que influenciam a velocidade de uma reação química (temperatura, concentração, superfície de contato e catalisadores) à luz da Teoria das Colisões.',
    methodologySteps: '1. Experimentação Investigativa: Atividade prática comparativa com pastilhas efervescentes em água sob diferentes temperaturas e estados de fracionamento.\n2. Aula Dialogada: Apresentação conceitual sobre complexo ativado, energia de ativação livre e colisões moleculares efetivas.\n3. Estudo Dirigido: Análise qualitativa e quantitativa de gráficos cinéticos bivariados.\n4. Sistematização: Grupos correlacionam a ação dos catalisadores na síntese industrial limpa com a redução do impacto ambiental.',
    resources: 'Copos provetas, pastilhas efervescentes, termômetros digitais, água quente e fria, projetor.',
    evaluation: 'Relatório experimental científico individual contendo hipóteses, dados observados e gráficos de velocidade de reação.'
  }
];

export const INITIAL_GRADES: StudentGrade[] = [
  // Ana Júlia (stud-1a-1) - Class: class-1a-quimica
  {
    id: 'stud-1a-1_class-1a-quimica_1',
    studentId: 'stud-1a-1',
    classId: 'class-1a-quimica',
    bimester: 1,
    examGrade: 8.5,
    homeworkGrade: 9.0,
    participationGrade: 9.5,
    finalGrade: 8.8,
    notes: 'Ótimo rendimento em sala e excelente entrega de deveres.'
  },
  {
    id: 'stud-1a-1_class-1a-quimica_2',
    studentId: 'stud-1a-1',
    classId: 'class-1a-quimica',
    bimester: 2,
    examGrade: 8.0,
    homeworkGrade: 8.5,
    participationGrade: 10.0,
    finalGrade: 8.4,
    notes: 'Liderança active nas atividades práticas de laboratório.'
  },
  // Bruno Ramos (stud-1a-2) - Class: class-1a-quimica
  {
    id: 'stud-1a-2_class-1a-quimica_1',
    studentId: 'stud-1a-2',
    classId: 'class-1a-quimica',
    bimester: 1,
    examGrade: 5.5,
    homeworkGrade: 6.5,
    participationGrade: 7.0,
    finalGrade: 6.0,
    notes: 'Apresentou dificuldades na prova, mas recuperou nas atividades.'
  },
  {
    id: 'stud-1a-2_class-1a-quimica_2',
    studentId: 'stud-1a-2',
    classId: 'class-1a-quimica',
    bimester: 2,
    examGrade: 6.0,
    homeworkGrade: 7.0,
    participationGrade: 8.0,
    finalGrade: 6.5,
    notes: 'Esforço visível para melhorar o rendimento em estequiometria.'
  },
  // Carla Dias (stud-1a-3) - Class: class-1a-quimica
  {
    id: 'stud-1a-3_class-1a-quimica_1',
    studentId: 'stud-1a-3',
    classId: 'class-1a-quimica',
    bimester: 1,
    examGrade: 10.0,
    homeworkGrade: 10.0,
    participationGrade: 10.0,
    finalGrade: 10.0,
    notes: 'Desempenho acadêmico primoroso.'
  },
  {
    id: 'stud-1a-3_class-1a-quimica_2',
    studentId: 'stud-1a-3',
    classId: 'class-1a-quimica',
    bimester: 2,
    examGrade: 9.5,
    homeworkGrade: 10.0,
    participationGrade: 10.0,
    finalGrade: 9.7,
    notes: 'Continua auxiliando os colegas como monitora de química.'
  },
  // Daniel Ferraz (stud-1a-4) - Class: class-1a-quimica
  {
    id: 'stud-1a-4_class-1a-quimica_1',
    studentId: 'stud-1a-4',
    classId: 'class-1a-quimica',
    bimester: 1,
    examGrade: 5.0,
    homeworkGrade: 5.5,
    participationGrade: 6.0,
    finalGrade: 5.3,
    notes: 'Atenção dispersa em sala. Necessita acompanhamento pedagógico.'
  },
  {
    id: 'stud-1a-4_class-1a-quimica_2',
    studentId: 'stud-1a-4',
    classId: 'class-1a-quimica',
    bimester: 2,
    examGrade: 5.2,
    homeworkGrade: 6.0,
    participationGrade: 7.0,
    finalGrade: 5.6,
    notes: 'Leve melhoria na participação mas as tarefas ainda vêm incompletas.'
  },
  // Eduarda Vasconcelos (stud-1a-5) - Class: class-1a-quimica
  {
    id: 'stud-1a-5_class-1a-quimica_1',
    studentId: 'stud-1a-5',
    classId: 'class-1a-quimica',
    bimester: 1,
    examGrade: 7.5,
    homeworkGrade: 8.0,
    participationGrade: 8.5,
    finalGrade: 7.8,
    notes: 'Muito expressiva e engajada em todos os tópicos.'
  },
  {
    id: 'stud-1a-5_class-1a-quimica_2',
    studentId: 'stud-1a-5',
    classId: 'class-1a-quimica',
    bimester: 2,
    examGrade: 7.8,
    homeworkGrade: 8.5,
    participationGrade: 8.5,
    finalGrade: 8.1,
    notes: 'Excelente cooperação em projetos de feira de ciências.'
  },

  // Felipe Augusto (stud-2b-1) - Class: class-2b-organica
  {
    id: 'stud-2b-1_class-2b-organica_1',
    studentId: 'stud-2b-1',
    classId: 'class-2b-organica',
    bimester: 1,
    examGrade: 8.0,
    homeworkGrade: 8.0,
    participationGrade: 9.0,
    finalGrade: 8.1,
    notes: 'Excelente visão espacial para modelagem molecular.'
  },
  {
    id: 'stud-2b-1_class-2b-organica_2',
    studentId: 'stud-2b-1',
    classId: 'class-2b-organica',
    bimester: 2,
    examGrade: 7.5,
    homeworkGrade: 8.5,
    participationGrade: 9.0,
    finalGrade: 8.0,
    notes: 'Rendimento consistente em toda a matéria orgânica.'
  },
  // Gabriela Mello (stud-2b-2) - Class: class-2b-organica
  {
    id: 'stud-2b-2_class-2b-organica_1',
    studentId: 'stud-2b-2',
    classId: 'class-2b-organica',
    bimester: 1,
    examGrade: 7.0,
    homeworkGrade: 7.5,
    participationGrade: 8.0,
    finalGrade: 7.3,
    notes: 'Nomenclatura às vezes confusa, mas apresenta bons fundamentos.'
  },
  {
    id: 'stud-2b-2_class-2b-organica_2',
    studentId: 'stud-2b-2',
    classId: 'class-2b-organica',
    bimester: 2,
    examGrade: 7.0,
    homeworkGrade: 7.0,
    participationGrade: 8.0,
    finalGrade: 7.1,
    notes: 'Teve progresso nas provas escritas do bimestre.'
  },
  // Henrique Alves (stud-2b-3) - Class: class-2b-organica
  {
    id: 'stud-2b-3_class-2b-organica_1',
    studentId: 'stud-2b-3',
    classId: 'class-2b-organica',
    bimester: 1,
    examGrade: 9.0,
    homeworkGrade: 9.5,
    participationGrade: 9.5,
    finalGrade: 9.2,
    notes: 'Demonstra raciocínio lógico brilhante.'
  },
  {
    id: 'stud-2b-3_class-2b-organica_2',
    studentId: 'stud-2b-3',
    classId: 'class-2b-organica',
    bimester: 2,
    examGrade: 9.5,
    homeworkGrade: 9.5,
    participationGrade: 9.5,
    finalGrade: 9.5,
    notes: 'Excelente seminário entregue sobre combustíveis orgânicos.'
  },
  // Isabela Cristina (stud-2b-4) - Class: class-2b-organica
  {
    id: 'stud-2b-4_class-2b-organica_1',
    studentId: 'stud-2b-4',
    classId: 'class-2b-organica',
    bimester: 1,
    examGrade: 4.5,
    homeworkGrade: 5.0,
    participationGrade: 6.0,
    finalGrade: 4.8,
    notes: 'Abaixo da média. Precisa intensificar estudos em hidrocarbonetos.'
  },

  // João Pedro (stud-3c-1) - Class: class-3c-fisicoq
  {
    id: 'stud-3c-1_class-3c-fisicoq_1',
    studentId: 'stud-3c-1',
    classId: 'class-3c-fisicoq',
    bimester: 1,
    examGrade: 8.5,
    homeworkGrade: 9.0,
    participationGrade: 9.0,
    finalGrade: 8.7,
    notes: 'Altamente focado no vestibular. Excelente bagagem teórica.'
  },
  {
    id: 'stud-3c-1_class-3c-fisicoq_2',
    studentId: 'stud-3c-1',
    classId: 'class-3c-fisicoq',
    bimester: 2,
    examGrade: 8.5,
    homeworkGrade: 9.5,
    participationGrade: 9.5,
    finalGrade: 8.9,
    notes: 'Rendimento excelente em cinética química e soluções.'
  },
  // Kayky Ferreira (stud-3c-2) - Class: class-3c-fisicoq
  {
    id: 'stud-3c-2_class-3c-fisicoq_1',
    studentId: 'stud-3c-2',
    classId: 'class-3c-fisicoq',
    bimester: 1,
    examGrade: 6.8,
    homeworkGrade: 7.0,
    participationGrade: 8.0,
    finalGrade: 7.0,
    notes: 'Bom desempenho em cálculos físico-químicos.'
  },
  // Letícia de Freitas (stud-3c-3) - Class: class-3c-fisicoq
  {
    id: 'stud-3c-3_class-3c-fisicoq_1',
    studentId: 'stud-3c-3',
    classId: 'class-3c-fisicoq',
    bimester: 1,
    examGrade: 9.0,
    homeworkGrade: 9.0,
    participationGrade: 9.5,
    finalGrade: 9.1,
    notes: 'Relatórios práticos de laboratório redigidos com rigor acadêmico.'
  }
];

import { ClassProject } from './types';

export const INITIAL_PROJECTS: ClassProject[] = [
  {
    id: 'proj-1',
    classId: 'class-1a-quimica',
    title: 'Modelagem de Moléculas 3D com Sucata Reciclável',
    description: 'Os alunos criam modelos físicos em 3D de compostos químicos comuns do cotidiano utilizando materiais recicláveis (tampas de garrafa, palitos, papelão) para compreender geometrias moleculares e ângulos de ligação.',
    startDate: '2026-03-10',
    endDate: '2026-04-14',
    status: 'Concluído',
    materialsUsed: 'Palitos de dente, tampinhas de garrafa coloridas, bolinhas de isopor usadas, cola quente e papelão reutilizado.',
    outcomes: 'Exposição de maquetes de geometria molecular no pátio central e confecção de cartazes explicativos informativos.',
    gradeWeight: 1.5
  },
  {
    id: 'proj-2',
    classId: 'class-2b-organica',
    title: 'Análise de Corantes Alimentícios e pH de Sucos Industriais',
    description: 'Extração caseira de indicadores ácido-base (repolho roxo) e teste comparativo de acidez em sucos artificiais, refrigerantes e água mineral, registrando as variações em uma planilha quantitativa.',
    startDate: '2026-05-15',
    endDate: '2026-06-20',
    status: 'Em Execução',
    materialsUsed: 'Extrato de repolho roxo cozido, copos plásticos descartáveis, amostras de refrigerante, vinagre, bicarbonato e limão.',
    outcomes: 'Tabela comparativa cromática de pH e relatório formativo sobre aditivos químicos na alimentação moderna.',
    gradeWeight: 2.0
  },
  {
    id: 'proj-3',
    classId: 'class-3c-fisicoq',
    title: 'Estudo Calorimétrico de Combustíveis e Biocombustíveis Civis',
    description: 'Investigação térmica simplificada comparando o calor de combustão gerado por velas de parafina, etanol hidratado e álcool gel para discutir o rendimento energético e impactos da liberação de gás carbônico na biosfera.',
    startDate: '2026-08-10',
    endDate: '2026-09-12',
    status: 'Planejado',
    materialsUsed: 'Calorímetro simplificado de alumínio, termômetros, amostras seguras de biocombustíveis e balança de precisão.',
    outcomes: 'Gráficos termoquímicos de entalpia e debate crítico sobre a viabilidade da transição energética brasileira.',
    gradeWeight: 2.0
  }
];

export const INITIAL_IMPORTANT_DATES: ImportantDate[] = [
  { id: 'date-1', date: '2026-02-05', event: 'Início do Ano Letivo', notes: 'Primeiro dia de aula do Ensino Médio' },
  { id: 'date-2', date: '2026-04-10', event: 'Reunião de Pais - 1º Bim', notes: 'Entrega de notas e feedback formativo geral' },
  { id: 'date-3', date: '2026-04-15', event: 'Conselho de Classe - 1º Bim', notes: 'Discussão pedagógica de alunos de baixo rendimento' },
  { id: 'date-4', date: '2026-06-20', event: 'Recesso Junino', notes: 'Pausa letiva para comemorações regionais' },
  { id: 'date-5', date: '2026-06-28', event: 'Reunião de Pais - 2º Bim', notes: 'Consolidação de médias e acompanhamento de tarefas' },
  { id: 'date-6', date: '2026-10-15', event: 'Feira Cultural e de Ciências', notes: 'Apresentação dos projetos do laboratório' }
];

export const INITIAL_WEEKLY_PLANNINGS: WeeklyPlanning[] = [
  {
    id: 'week-1',
    weekNumber: 1,
    startDate: '2026-06-08',
    endDate: '2026-06-12',
    theme: 'Introdução ao Átomo e Estrutura Atômica',
    mondayText: 'Apresentação do plano de ensino e cronograma do bimestre. Introdução aos conceitos básicos de matéria e energia.',
    tuesdayText: 'Aula teórica sobre os modelos atômicos clássicos (Dalton e Thomson). Discussão em grupo.',
    wednesdayText: 'Modelo de Rutherford e a descoberta do núcleo atômico. Experimento mental com folhas de ouro.',
    thursdayText: 'Bohr e a quantização de níveis de energia. Espectro eletromagnético de emissão e teste de chama.',
    fridayText: 'Atividade prática de fixação (desenho de átomos e distribuição eletrônica simplificada).',
    feelingEmoji: 'excited',
    specialMoment: 'Interesse surpreendente da turma no teste de chama e no espectro de cores dos elementos químicos!'
  }
];

export const INITIAL_INDIVIDUAL_REPORTS: IndividualReport[] = [
  {
    id: 'rep-1',
    studentId: 'stud-1a-1',
    classId: 'class-1a-quimica',
    period: '2º Bimestre',
    date: '2026-06-14',
    cognitiveDev: 'Ana Júlia apresenta excelente desenvolvimento cognitivo. Lê e interpreta enunciados de química e estequiometria com facilidade, tem ótimo raciocínio lógico-matemático e expressa ideias científicas com clareza.',
    socialEmotionalDev: 'Demonstrou excelentes competências socioemocionais. É muito cooperativa, ajuda colegas com dificuldades e lidera positivamente as bancadas nas sessões práticas do laboratório.',
    skillsInterests: 'Demonstra aptidão natural para experimentação científica e grande curiosidade sobre reações de precipitação e equilíbrio cromático.',
    areasToDevelop: 'Recomendado continuar a se desafiar com leituras extras de química orgânica e participar de olimpíadas científicas.',
    frequencyRate: 98,
    absencesCount: 1,
    justifiedAbsencesCount: 1,
    participationObservations: 'Participação brilhante, sempre trazendo dúvidas bem estruturadas para a aula.',
    familyPartnership: 'Os responsáveis participam ativamente dos plantões de dúvidas e incentivam a dedicação da aluna em casa.',
    recommendations: ['Manter rotina de estudos em casa', 'Incentivar a leitura diária'],
    otherRecommendation: 'Participar ativamente da feira de ciências escolar.',
    finalRemarks: 'Aluna dedicada e brilhante. Desempenho exemplar neste bimestre.'
  }
];

export const INITIAL_EVALUATION_PLANS: EvaluationPlan[] = [
  {
    id: 'eval-class-1a-quimica-2',
    classId: 'class-1a-quimica',
    bimester: 2,
    items: [
      { id: 'item-1', date: '2026-06-02', type: 'Prova', content: 'Tabela Periódica, Propriedades e Ligações Químicas', value: 4.0, weight: 1 },
      { id: 'item-2', date: '2026-06-08', type: 'Trabalho', content: 'Construção de Modelos Atômicos e Moleculares Tridimensionais', value: 4.0, weight: 1 },
      { id: 'item-3', date: '2026-06-12', type: 'Projeto', content: 'Foco contínuo e postura em aulas práticas de laboratório', value: 2.0, weight: 1 }
    ],
    difficultiesObserved: 'Alguns alunos demonstraram dificuldade na diferenciação de compostos iônicos e covalentes e em prever a geometria molecular.',
    recoveryStrategies: ['Revisão dos conteúdos essenciais', 'Atendimento individualizado'],
    otherRecoveryStrategy: 'Montagem supervisionada de modelos no início da aula de apoio.'
  }
];

export const INITIAL_IDEAS_INSPIRATIONS: IdeasInspirations = {
  creativeActivities: 'Atividade do Repolho Roxo como Indicador de pH: Alunos trazem de casa amostras de produtos orgânicos comuns e utilizam a infusão caseira de repolho para testar acidez e alcalinidade de forma divertida!',
  pedagogicalGames: 'Jogo do Bingo Periódico: Cartelas contêm símbolos químicos e o professor dita as propriedades ou número atômico, incentivando a memorização de maneira gamificada.',
  futureProjects: 'Projeto Sabão Ecológico de Óleo Usado: Produção de sabonetes e sabão ecológico a partir de reações de saponificação no laboratório escolar, integrando química e sustentabilidade física.',
  workingStrategies: 'Rotina de 5 minutos: Iniciar cada encontro pedagógico com um paradoxo de laboratório ou enigma molecular simples para canalizar a atenção dos jovens na chegada.',
  links: [
    { id: 'link-1', resource: 'Ptable - Tabela Periódica Interativa Completa', link: 'https://ptable.com', type: 'Site' },
    { id: 'link-2', resource: 'PhET Interactive Simulations - Simulador de Estrutura Atômica', link: 'https://phet.colorado.edu', type: 'Site' },
    { id: 'link-3', resource: 'Livro: Tio Tungstênio (Oliver Sacks)', link: 'https://www.companhiadasletras.com.br', type: 'Livro' }
  ],
  quoteOfTheWeek: {
    text: 'A mente que se abre a uma nova ideia jamais voltará ao seu tamanho original.',
    author: 'Albert Einstein'
  }
};

export const loadDatabase = (): EbdDatabase => {
  const local = localStorage.getItem('ebd_crm_db');
  if (local) {
    try {
      const parsed = JSON.parse(local);
      // Migrate or overwrite if it looks like old Sunday School DB schema to ensure flawless high school operation
      if (parsed.students && parsed.students.length > 0 && parsed.students[0].id.includes('student-adult')) {
        // Force reset to High School schema so the user sees High School directly!
        const db: EbdDatabase = {
          students: INITIAL_STUDENTS,
          classes: INITIAL_CLASSES,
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
        saveDatabase(db);
        return db;
      }
      
      // Assure lesson plans / didactic sequences are present
      if (!parsed.didacticSequences && !parsed.lessonPlans) {
        parsed.didacticSequences = INITIAL_DIDACTIC_SEQUENCES;
        parsed.lessonPlans = INITIAL_DIDACTIC_SEQUENCES;
        saveDatabase(parsed);
      } else if (parsed.lessonPlans && !parsed.didacticSequences) {
        parsed.didacticSequences = parsed.lessonPlans;
        saveDatabase(parsed);
      } else if (parsed.didacticSequences && !parsed.lessonPlans) {
        parsed.lessonPlans = parsed.didacticSequences;
        saveDatabase(parsed);
      }
 
      // Assure grades list is present
      if (!parsed.grades) {
        parsed.grades = INITIAL_GRADES;
        saveDatabase(parsed);
      }
 
      // Assure projects list is present
      if (!parsed.projects) {
        parsed.projects = INITIAL_PROJECTS;
        saveDatabase(parsed);
      }

      // Assure new Diário de Bordo fields are present
      let needsSaving = false;
      if (!parsed.importantDates) {
        parsed.importantDates = INITIAL_IMPORTANT_DATES;
        needsSaving = true;
      }
      if (!parsed.weeklyPlannings) {
        parsed.weeklyPlannings = INITIAL_WEEKLY_PLANNINGS;
        needsSaving = true;
      }
      if (!parsed.individualReports) {
        parsed.individualReports = INITIAL_INDIVIDUAL_REPORTS;
        needsSaving = true;
      }
      if (!parsed.evaluationPlans) {
        parsed.evaluationPlans = INITIAL_EVALUATION_PLANS;
        needsSaving = true;
      }
      if (!parsed.ideasInspirations) {
        parsed.ideasInspirations = INITIAL_IDEAS_INSPIRATIONS;
        needsSaving = true;
      }

      if (needsSaving) {
        saveDatabase(parsed);
      }

      return parsed;
    } catch (e) {
      console.error('Error parsing School database from localStorage', e);
    }
  }
  
  // Return database
  const db: EbdDatabase = {
    students: INITIAL_STUDENTS,
    classes: INITIAL_CLASSES,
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
  saveDatabase(db);
  return db;
};

export const saveDatabase = (db: EbdDatabase): void => {
  localStorage.setItem('ebd_crm_db', JSON.stringify(db));
};
