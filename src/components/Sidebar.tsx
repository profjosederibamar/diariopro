import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  BookOpen, 
  CheckSquare, 
  BarChart3, 
  Calendar,
  ClipboardList,
  Trophy,
  UserCheck,
  Lightbulb
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onQuickAction: (action: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab, onQuickAction }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Painel do Docente', icon: LayoutDashboard },
    { id: 'attendance', label: 'Lançar Frequência', icon: CheckSquare },
    { id: 'lessons', label: 'Sequências Didáticas', icon: ClipboardList },
    { id: 'projects', label: 'Projetos das Turmas', icon: Trophy },
    { id: 'grades', label: 'Notas Bimestrais', icon: GraduationCap },
    { id: 'students', label: 'Meus Alunos', icon: Users },
    { id: 'classes', label: 'Minhas Turmas', icon: BookOpen },
    { id: 'reports', label: 'Rendimento & BI', icon: BarChart3 },
  ];

  const pdfItems = [
    { id: 'calendar', label: 'Calendário Escolar', icon: Calendar },
    { id: 'weekly-planning', label: 'Planejamento Semanal', icon: ClipboardList },
    { id: 'individual-reports', label: 'Relatório do Aluno', icon: UserCheck },
    { id: 'evaluation-registry', label: 'Registro de Avaliações', icon: CheckSquare },
    { id: 'ideas-inspirations', label: 'Ideias & Inspirações', icon: Lightbulb },
  ];

  return (
    <aside id="app-sidebar" className="w-64 bg-slate-50 text-slate-800 flex flex-col shrink-0 h-screen border-r border-slate-200/80 shadow-sm select-none">
      {/* Brand & Logo */}
      <div className="p-6 border-b border-slate-200 flex items-center space-x-3">
        <div className="p-1.5 bg-amber-500 rounded text-slate-950 font-extrabold select-none shrink-0 tracking-tight text-sm shadow-xs animate-fade-in">
          PRO
        </div>
        <div className="text-left">
          <h1 className="font-extrabold text-base tracking-tight select-none text-slate-900">Diário Pro</h1>
          <p className="text-[10px] text-slate-500 font-bold tracking-wider uppercase tracking-widest">Docente CRM v1.0</p>
        </div>
      </div>

      {/* High School Activity Widget */}
      <div className="mx-4 my-5 p-3.5 rounded-xl bg-white border border-slate-200 flex flex-col space-y-1.5 shadow-xs text-left">
        <div className="flex items-center space-x-2 text-amber-600 text-xs font-bold font-sans">
          <Calendar className="w-4 h-4 shrink-0" />
          <span>ROTEIRO ACADÊMICO</span>
        </div>
        <div className="text-sm font-extrabold text-slate-800">
          14 de Junho de 2026
        </div>
        <div className="text-[10px] text-slate-500 flex items-center justify-between font-sans">
          <span>2º Bimestre Letivo</span>
          <span className="px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/50 font-mono font-semibold">Química</span>
        </div>
      </div>

      {/* Navigation Group */}
      <nav id="sidebar-nav" className="flex-1 px-1.5 space-y-4 overflow-y-auto pb-4">
        {/* Gestão de Turmas */}
        <div className="space-y-1">
          <p className="px-4 pb-2 text-[9px] font-black tracking-widest text-slate-400 uppercase text-left">GESTÃO DE TURMAS</p>
          
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <button
                id={`nav-${item.id}`}
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-2 transition-all duration-150 outline-hidden border-l-4 text-left ${
                  isActive 
                    ? 'bg-amber-500/10 border-amber-550 text-amber-950 font-bold shadow-2xs' 
                    : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                }`}
              >
                <IconComponent className={`w-4.5 h-4.5 transition-transform duration-200 ${isActive ? 'scale-110 text-amber-605' : 'text-slate-400 group-hover:text-slate-700'}`} />
                <span className="text-xs">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Diário de Bordo */}
        <div className="space-y-1">
          <p className="px-4 pb-2 text-[9px] font-black tracking-widest text-slate-400 uppercase text-left">DIÁRIO DE BORDO (PDF)</p>
          
          {pdfItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <button
                id={`nav-${item.id}`}
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-2 transition-all duration-150 outline-hidden border-l-4 text-left ${
                  isActive 
                    ? 'bg-amber-500/10 border-amber-550 text-amber-950 font-bold shadow-2xs' 
                    : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                }`}
              >
                <IconComponent className={`w-4.5 h-4.5 transition-transform duration-200 ${isActive ? 'scale-110 text-amber-605' : 'text-slate-400 group-hover:text-slate-700'}`} />
                <span className="text-xs">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bottom Profile / Quick Action */}
      <div className="p-4 border-t border-slate-205 bg-slate-100/65 select-none">
        <button 
          id="btn-quick-roll"
          onClick={() => onQuickAction('quick-roll')}
          className="w-full flex items-center justify-center space-x-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-xs tracking-wide transition-all duration-200 active:scale-[0.98] shadow-sm cursor-pointer"
        >
          <CheckSquare className="w-4 h-4 text-slate-950" />
          <span>Fazer Chamada Hoje</span>
        </button>
        <p className="mt-3 text-center text-[10px] text-slate-400 font-semibold font-sans">
          Gestão Integrada de Professor
        </p>
      </div>
    </aside>
  );
}
