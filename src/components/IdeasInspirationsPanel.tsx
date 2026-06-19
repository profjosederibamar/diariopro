import React, { useState } from 'react';
import { EbdDatabase, IdeasInspirations, IdeaLink } from '../types';
import { Lightbulb, Plus, Trash2, Edit2, Link2, BookOpen, Quote, Sparkles, FolderPlus, Globe, Check, MessageSquare } from 'lucide-react';
import Modal from './Modal';

interface IdeasInspirationsPanelProps {
  db: EbdDatabase;
  onUpdateIdeasInspirations: (updatedIdeas: IdeasInspirations) => void;
}

export default function IdeasInspirationsPanel({ db, onUpdateIdeasInspirations }: IdeasInspirationsPanelProps) {
  const ideas = db.ideasInspirations || {
    creativeActivities: '',
    pedagogicalGames: '',
    futureProjects: '',
    workingStrategies: '',
    links: [],
    quoteOfTheWeek: { text: '', author: '' }
  };

  const [isEditingTexts, setIsEditingTexts] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);

  // Text field editing states
  const [creativeActivities, setCreativeActivities] = useState(ideas.creativeActivities || '');
  const [pedagogicalGames, setPedagogicalGames] = useState(ideas.pedagogicalGames || '');
  const [futureProjects, setFutureProjects] = useState(ideas.futureProjects || '');
  const [workingStrategies, setWorkingStrategies] = useState(ideas.workingStrategies || '');

  // Form states for link
  const [resource, setResource] = useState('');
  const [linkStr, setLinkStr] = useState('');
  const [linkType, setLinkType] = useState<'Site' | 'Livro' | 'App'>('Site');

  // Form states for quote
  const [quoteText, setQuoteText] = useState(ideas.quoteOfTheWeek?.text || '');
  const [quoteAuthor, setQuoteAuthor] = useState(ideas.quoteOfTheWeek?.author || '');

  const handleStartEditingTexts = () => {
    setCreativeActivities(ideas.creativeActivities);
    setPedagogicalGames(ideas.pedagogicalGames);
    setFutureProjects(ideas.futureProjects);
    setWorkingStrategies(ideas.workingStrategies);
    setIsEditingTexts(true);
  };

  const handleSaveTexts = () => {
    const updatedIdeas: IdeasInspirations = {
      ...ideas,
      creativeActivities: creativeActivities.trim(),
      pedagogicalGames: pedagogicalGames.trim(),
      futureProjects: futureProjects.trim(),
      workingStrategies: workingStrategies.trim()
    };
    onUpdateIdeasInspirations(updatedIdeas);
    setIsEditingTexts(false);
  };

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resource.trim() || !linkStr.trim()) return;

    const newLink: IdeaLink = {
      id: `link-${Date.now()}`,
      resource: resource.trim(),
      link: linkStr.trim(),
      type: linkType
    };

    const updatedIdeas: IdeasInspirations = {
      ...ideas,
      links: [...(ideas.links || []), newLink]
    };

    onUpdateIdeasInspirations(updatedIdeas);
    setIsLinkModalOpen(false);
    setResource('');
    setLinkStr('');
  };

  const handleDeleteLink = (linkId: string) => {
    const updatedIdeas: IdeasInspirations = {
      ...ideas,
      links: (ideas.links || []).filter(l => l.id !== linkId)
    };
    onUpdateIdeasInspirations(updatedIdeas);
  };

  const handleSaveQuote = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedIdeas: IdeasInspirations = {
      ...ideas,
      quoteOfTheWeek: {
        text: quoteText.trim(),
        author: quoteAuthor.trim() || 'Desconhecido'
      }
    };
    onUpdateIdeasInspirations(updatedIdeas);
    setIsQuoteModalOpen(false);
  };

  return (
    <div id="ideas-inspirations-panel" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs font-sans select-none animate-fadeIn">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-slate-100 mb-6 font-sans">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Lightbulb className="w-5.5 h-5.5 text-amber-500" />
            Ideias, Inspirações e Curadoria de Práticas
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Reúna seu banco de ideias para dinâmicas atrativas, jogos pedagógicos de laboratório, referências virtuais e citações motivadoras.
          </p>
        </div>
        {!isEditingTexts ? (
          <button
            onClick={handleStartEditingTexts}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5" />
            Editar Banco de Ideias
          </button>
        ) : (
          <button
            onClick={handleSaveTexts}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            Salvar Banco de Ideias
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Left columns (Bento Boxes of ideas) */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Bento box 1: Atividades Criativas */}
          <div className="bg-amber-50/15 border border-amber-100 p-5 rounded-xl flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-black font-mono text-amber-850 tracking-wider block mb-2 uppercase">
                🎨 Atividades Criativas de Impacto
              </span>
              {isEditingTexts ? (
                <textarea
                  value={creativeActivities}
                  onChange={(e) => setCreativeActivities(e.target.value)}
                  rows={4}
                  className="w-full text-xs p-2.5 bg-white border border-amber-205 rounded-lg outline-none font-bold text-slate-700 resize-none"
                />
              ) : (
                <p className="text-xs font-semibold text-slate-700 leading-relaxed whitespace-pre-line">
                  {ideas.creativeActivities || <span className="text-slate-400 italic">Nenhuma atividade descrita. Clique em Editar para começar.</span>}
                </p>
              )}
            </div>
          </div>

          {/* Bento box 2: Jogos Pedagógicos */}
          <div className="bg-indigo-50/10 border border-indigo-100 p-5 rounded-xl flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-black font-mono text-indigo-850 tracking-wider block mb-2 uppercase">
                🧩 Jogos Pedagógicos e Dinâmicas
              </span>
              {isEditingTexts ? (
                <textarea
                  value={pedagogicalGames}
                  onChange={(e) => setPedagogicalGames(e.target.value)}
                  rows={4}
                  className="w-full text-xs p-2.5 bg-white border border-indigo-200 rounded-lg outline-none font-bold text-slate-700 resize-none"
                />
              ) : (
                <p className="text-xs font-semibold text-slate-700 leading-relaxed whitespace-pre-line">
                  {ideas.pedagogicalGames || <span className="text-slate-400 italic">Nenhum jogo pedagógico estruturado ainda.</span>}
                </p>
              )}
            </div>
          </div>

          {/* Bento box 3: Projetos Futuros */}
          <div className="bg-emerald-50/10 border border-emerald-100 p-5 rounded-xl flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-black font-mono text-emerald-850 tracking-wider block mb-2 uppercase">
                🚀 Projetos Futuros / Ambiciosos
              </span>
              {isEditingTexts ? (
                <textarea
                  value={futureProjects}
                  onChange={(e) => setFutureProjects(e.target.value)}
                  rows={4}
                  className="w-full text-xs p-2.5 bg-white border border-emerald-200 rounded-lg outline-none font-bold text-slate-700 resize-none"
                />
              ) : (
                <p className="text-xs font-semibold text-slate-700 leading-relaxed whitespace-pre-line">
                  {ideas.futureProjects || <span className="text-slate-400 italic">Planeje aqui projetos de longo prazo aplicáveis.</span>}
                </p>
              )}
            </div>
          </div>

          {/* Bento box 4: Estratégias que funcionam */}
          <div className="bg-pink-50/10 border border-pink-100 p-5 rounded-xl flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-black font-mono text-pink-850 tracking-wider block mb-2 uppercase">
                🎯 Estratégias que mais Funcionam
              </span>
              {isEditingTexts ? (
                <textarea
                  value={workingStrategies}
                  onChange={(e) => setWorkingStrategies(e.target.value)}
                  rows={4}
                  className="w-full text-xs p-2.5 bg-white border border-pink-200 rounded-lg outline-none font-bold text-slate-700 resize-none"
                />
              ) : (
                <p className="text-xs font-semibold text-slate-700 leading-relaxed whitespace-pre-line">
                  {ideas.workingStrategies || <span className="text-slate-400 italic">Registre aqui pautas ou acordos que facilitaram o foco da turma.</span>}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right column: Inspirational quote block */}
        <div className="bg-slate-900 border border-slate-950 text-white rounded-xl p-6 flex flex-col justify-between relative overflow-hidden shrink-0 shadow-lg">
          {/* Subtle background graphics */}
          <div className="absolute -bottom-8 -right-8 opacity-10">
            <Quote className="w-40 h-40" />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between w-full relative z-10">
              <span className="text-[9px] font-black text-amber-400 uppercase tracking-widest font-mono flex items-center gap-1">
                <Quote className="w-3 h-3 text-amber-400" />
                Citação Pedagógica da Semana
              </span>
              <button
                type="button"
                onClick={() => {
                  setQuoteText(ideas.quoteOfTheWeek?.text || '');
                  setQuoteAuthor(ideas.quoteOfTheWeek?.author || '');
                  setIsQuoteModalOpen(true);
                }}
                className="p-1 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-amber-400 cursor-pointer"
                title="Editar citação da semana"
              >
                <Edit2 className="w-3 h-3" />
              </button>
            </div>

            <p className="text-sm font-bold leading-relaxed italic text-slate-100 relative z-10">
              "{ideas.quoteOfTheWeek?.text || 'A mente que se abre a uma nova ideia jamais voltará ao seu tamanho original.'}"
            </p>
          </div>

          <p className="text-xs font-black text-right text-amber-500 font-mono tracking-wider pt-6 border-t border-slate-800/60 mt-4 relative z-10 uppercase">
            — {ideas.quoteOfTheWeek?.author || 'Albert Einstein'}
          </p>
        </div>
      </div>

      {/* Links and Curated Resources section */}
      <div className="space-y-4 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-black text-slate-650 uppercase tracking-widest font-mono">
              Curadoria de Links & Recursos Úteis
            </h3>
            <p className="text-[11px] text-slate-400 font-medium">Guarde referências web, simuladores virtuais de laboratório, livros adotados e portais didáticos.</p>
          </div>
          <button
            type="button"
            onClick={() => setIsLinkModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-650 border border-slate-205 rounded-lg text-xs font-bold transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar Recurso Recorrente
          </button>
        </div>

        {(!ideas.links || ideas.links.length === 0) ? (
          <div className="text-center py-6 bg-slate-50 border border-dashed border-slate-205 rounded-xl">
            <Link2 className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-500">Nenhum recurso cadastrado na curadoria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {ideas.links.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50/50 border border-slate-200 hover:border-slate-300 rounded-xl transition-all font-semibold">
                <div className="space-y-1 max-w-[calc(100%-80px)]">
                  <span className={`text-[8.5px] font-black uppercase font-mono px-1.5 py-0.5 rounded border ${
                    item.type === 'Site' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                    item.type === 'Livro' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                    'bg-indigo-50 text-indigo-805 border-indigo-200'
                  }`}>
                    {item.type}
                  </span>
                  <p className="text-xs font-bold text-slate-800 truncate block pt-0.5">{item.resource}</p>
                  <a
                    href={item.link}
                    target="_blank"
                    rel="no-referrer referrer"
                    className="text-[10px] text-amber-705 font-medium truncate block font-mono hover:underline"
                  >
                    {item.link}
                  </a>
                </div>

                <div className="flex items-center gap-1">
                  <a
                    href={item.link}
                    target="_blank"
                    rel="no-referrer referrer"
                    className="p-1.5 bg-white border border-slate-200 text-slate-500 hover:text-amber-500 hover:border-amber-300 rounded-lg transition-colors cursor-pointer"
                    title="Visitar Recurso"
                  >
                    <Globe className="w-3.5 h-3.5" />
                  </a>
                  <button
                    onClick={() => handleDeleteLink(item.id)}
                    className="p-1.5 bg-white border border-slate-200 text-slate-405 hover:text-rose-600 hover:border-rose-300 rounded-lg transition-colors cursor-pointer"
                    title="Excluir da Curadoria"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Link creation modal */}
      <Modal
        isOpen={isLinkModalOpen}
        onClose={() => setIsLinkModalOpen(false)}
        title="Adicionar Recurso Curado"
      >
        <form onSubmit={handleAddLink} className="space-y-4 font-sans text-left">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 block">Tipo de Recurso:</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Site', 'Livro', 'App'] as const).map((typeVal) => (
                <button
                  key={typeVal}
                  type="button"
                  onClick={() => setLinkType(typeVal)}
                  className={`py-2 text-xs font-black rounded-lg border transition-all cursor-pointer ${
                    linkType === typeVal
                      ? 'bg-amber-500 border-amber-600 text-white shadow-xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {typeVal}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-605 block font-sans">Nome do Recurso / Título:</label>
            <input
              type="text"
              required
              placeholder="Ex: Ptable - Tabela Periódica Interativa"
              value={resource}
              onChange={(e) => setResource(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-700 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-605 block font-sans">Link Virtual / Editora:</label>
            <input
              type="text"
              required
              placeholder="Ex: https://ptable.com"
              value={linkStr}
              onChange={(e) => setLinkStr(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-700 outline-none"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsLinkModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-lg shadow-2xs transition-colors cursor-pointer"
            >
              Salvar Recurso
            </button>
          </div>
        </form>
      </Modal>

      {/* Quote creation modal */}
      <Modal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        title="Editar Citação Motivacional"
      >
        <form onSubmit={handleSaveQuote} className="space-y-4 font-sans text-left">
          <div className="space-y-1.5 font-sans">
            <label className="text-xs font-bold text-slate-600 block">Texto da Citação:</label>
            <textarea
              required
              placeholder="Digite a frase inspiradora para a semana letiva..."
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
              rows={4}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none font-semibold text-slate-705"
            />
          </div>

          <div className="space-y-1.5 font-sans">
            <label className="text-xs font-bold text-slate-600 block">Autor da frase:</label>
            <input
              type="text"
              required
              placeholder="Ex: Paulo Freire"
              value={quoteAuthor}
              onChange={(e) => setQuoteAuthor(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none font-semibold text-slate-705"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsQuoteModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-lg shadow-2xs transition-colors cursor-pointer"
            >
              Aplicar Citação
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
