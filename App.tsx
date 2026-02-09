
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sparkles, 
  BarChart3, 
  Settings, 
  LayoutDashboard,
  BrainCircuit,
  PlusCircle,
  ChevronLeft,
  ChevronRight,
  Upload,
  X,
  PieChart,
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  Moon,
  Sun,
  Globe,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SubjectTree from './components/SubjectTree';
import FlashcardPlayer from './components/FlashcardPlayer';
import WeeklySchedule from './components/WeeklySchedule';
import DocumentViewer from './components/DocumentViewer';
import { Subject, Flashcard, FlashcardMode, ScheduleTask, Hotspot, ProgressData, ThemeType, LanguageType } from './types';
import { updateCardSM2 } from './utils/spacedRepetition';
import { PRELOADED_SUBJECTS, PRELOADED_CARDS } from './constants/preloadedData';
import { translations } from './i18n';

const App: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('star_subjects');
    return saved ? JSON.parse(saved) : PRELOADED_SUBJECTS;
  });

  const [cards, setCards] = useState<Flashcard[]>(() => {
    const saved = localStorage.getItem('star_cards');
    return saved ? JSON.parse(saved) : PRELOADED_CARDS;
  });

  const [theme, setTheme] = useState<ThemeType>(() => (localStorage.getItem('star_theme') as ThemeType) || 'night');
  const [language, setLanguage] = useState<LanguageType>(() => (localStorage.getItem('star_lang') as LanguageType) || 'zh');
  const t = translations[language];

  const [tasks, setTasks] = useState<ScheduleTask[]>([]);
  const [progressData] = useState<ProgressData[]>([
    { date: '2024-01', value: 5 }, { date: '2024-02', value: 12 },
    { date: '2024-03', value: 8 }, { date: '2024-04', value: 25 },
    { date: '2024-05', value: 18 }, { date: '2024-06', value: 32 },
  ]);

  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>('dev-2');
  const [activeTab, setActiveTab] = useState<'study' | 'schedule' | 'stats'>('study');
  const [mode, setMode] = useState<FlashcardMode>(FlashcardMode.MODE_A);
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
  const [isDocViewerOpen, setIsDocViewerOpen] = useState(true);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [chartName, setChartName] = useState(t.chartName);
  
  const [newCard, setNewCard] = useState({ 
    front: '', 
    back: '', 
    image: '', 
    keywords: '' 
  });

  const [reviewingCards, setReviewingCards] = useState<Flashcard[] | null>(null);

  useEffect(() => {
    localStorage.setItem('star_subjects', JSON.stringify(subjects));
    localStorage.setItem('star_cards', JSON.stringify(cards));
    localStorage.setItem('star_theme', theme);
    localStorage.setItem('star_lang', language);
    document.body.setAttribute('data-theme', theme);
  }, [subjects, cards, theme, language]);

  const currentCardsList = useMemo(() => {
    if (reviewingCards) return reviewingCards;
    return cards.filter(c => c.subjectId === selectedSubjectId);
  }, [cards, selectedSubjectId, reviewingCards]);

  const currentSubject = useMemo(() => subjects.find(s => s.id === selectedSubjectId), [subjects, selectedSubjectId]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);

  const startSmartReview = () => {
    const now = Date.now();
    // Prioritize cards due today or with score < 60
    const filtered = cards.filter(c => c.nextReview <= now || c.lastScore < 60)
      .sort((a, b) => a.lastScore - b.lastScore); // Show worse cards first
    
    if (filtered.length > 0) {
      setReviewingCards(filtered);
      setCurrentCardIndex(0);
      setActiveTab('study');
    } else {
      alert(language === 'zh' ? '当前暂无需要优先复习的航点。' : 'No priority review nodes available at this time.');
    }
  };

  const handleGrade = (score: number) => {
    const card = currentCardsList[currentCardIndex];
    if (!card) return;
    const updated = updateCardSM2(card, score);
    setCards(prev => prev.map(c => c.id === card.id ? updated : c));
    if (currentCardIndex < currentCardsList.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
    } else {
      if (reviewingCards) {
        setReviewingCards(null);
        alert(language === 'zh' ? '复习航行完成！' : 'Review voyage completed!');
      }
      setCurrentCardIndex(0);
    }
  };

  const handleUpdateHotspots = (hotspots: Hotspot[]) => {
    const card = currentCardsList[currentCardIndex];
    if (!card) return;
    setCards(prev => prev.map(c => c.id === card.id ? { ...c, hotspots } : c));
  };

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedSubjectId) return;
    const file = e.target.files?.[0];
    if (!file) return;
    
    const fileName = file.name;
    const extension = fileName.split('.').pop()?.toLowerCase();
    
    if (file.type === 'application/pdf') {
      const url = URL.createObjectURL(file);
      setSubjects(prev => prev.map(s => s.id === selectedSubjectId ? { ...s, documentUrl: url, documentType: 'pdf', documentName: fileName } : s));
    } else if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setSubjects(prev => prev.map(s => s.id === selectedSubjectId ? { ...s, documentUrl: ev.target?.result as string, documentType: 'image', documentName: fileName } : s));
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setSubjects(prev => prev.map(s => s.id === selectedSubjectId ? { ...s, documentUrl: ev.target?.result as string, documentType: 'text', documentName: fileName } : s));
      };
      reader.readAsText(file);
    }
  };

  const createFlashcard = async () => {
    if (!selectedSubjectId || !newCard.front || !newCard.back) return;
    const kwArray = newCard.keywords.split(/[,，\s]+/).filter(k => k.trim().length > 0);
    const card: Flashcard = {
      id: Math.random().toString(36).substr(2, 9),
      subjectId: selectedSubjectId,
      front: newCard.front,
      back: newCard.back,
      keywords: kwArray,
      hotspots: [],
      imageUrl: newCard.image,
      nextReview: Date.now(),
      interval: 1, repetition: 0, easiness: 2.5, lastScore: 0
    };
    setCards([...cards, card]);
    setIsUploadModalOpen(false);
    setNewCard({ front: '', back: '', image: '', keywords: '' });
  };

  return (
    <div className={`flex h-screen w-full bg-transparent overflow-hidden ${theme === 'day' ? 'text-gray-800' : 'text-white'} font-['Space_Grotesk'] transition-colors duration-500`}>
      <AnimatePresence mode="popLayout">
        {isLeftSidebarOpen && (
          <motion.aside initial={{ width: 0, opacity: 0 }} animate={{ width: 280, opacity: 1 }} exit={{ width: 0, opacity: 0 }} className="h-full border-r border-white/5 bg-black/40 backdrop-blur-2xl overflow-hidden shrink-0">
            <div className="w-[280px] h-full p-4 flex flex-col">
               <SubjectTree subjects={subjects} selectedId={selectedSubjectId} onSelect={(id) => { setSelectedSubjectId(id); setReviewingCards(null); }} onAdd={(pid) => {
                   const name = prompt(language === 'zh' ? '航点名称:' : 'Node Name:');
                   if(name) setSubjects([...subjects, { id: Math.random().toString(), name, parentId: pid, level: 'chapter' }]);
               }} />
               <div className="mt-4 p-4 glass rounded-3xl border-purple-500/20">
                  <h4 className="text-[10px] uppercase font-bold text-purple-400 mb-3 tracking-widest flex items-center gap-2">
                    <BookOpen size={12} /> {t.docManagement}
                  </h4>
                  <label className="flex flex-col items-center justify-center gap-2 py-4 px-2 rounded-2xl bg-white/5 border border-dashed border-white/10 hover:bg-white/10 cursor-pointer transition-all">
                     <Upload size={16} className="text-gray-500" />
                     <span className="text-[10px] font-bold text-gray-400">{t.loadDoc}</span>
                     <input type="file" accept=".pdf,.txt,.jpg,.png,.jpeg" className="hidden" onChange={handleDocUpload} />
                  </label>
               </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-16 flex items-center justify-between px-6 shrink-0 z-50 glass border-b-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)} className="p-2 glass rounded-full hover:bg-white/10 transition-all">
               {isLeftSidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
            </button>
            <div className="flex items-center gap-2">
              <Sparkles className="text-purple-400" size={18} />
              <h1 className="text-lg font-black tracking-tighter uppercase italic bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">{t.appTitle}</h1>
            </div>
          </div>

          <nav className="flex glass rounded-full p-1 border-white/10">
            {[
              { id: 'study', label: t.tabStudy, icon: BrainCircuit },
              { id: 'schedule', label: t.tabSchedule, icon: LayoutDashboard },
              { id: 'stats', label: t.tabStats, icon: PieChart }
            ].map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex items-center gap-2 px-5 py-1.5 rounded-full text-[10px] font-bold transition-all ${activeTab === tab.id ? 'bg-white/10 text-white shadow-lg shadow-purple-500/10' : 'text-gray-500 hover:text-white'}`}>
                <tab.icon size={12} /> {tab.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button onClick={() => setIsUploadModalOpen(true)} className="p-2 glass rounded-full hover:shadow-[0_0_15px_rgba(168,85,247,0.3)] bg-purple-500/10 border-purple-500/20 transition-all">
              <PlusCircle size={18} />
            </button>
            <button onClick={() => setIsRightSidebarOpen(!isRightSidebarOpen)} className="p-2 glass rounded-full hover:bg-white/10 transition-all">
               <Settings size={18} />
            </button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          <AnimatePresence mode="wait">
            {activeTab === 'study' ? (
              <div key="study-tab" className="flex-1 flex overflow-hidden">
                <AnimatePresence>
                  {isDocViewerOpen && (
                    <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="w-[45%] h-full p-4 border-r border-white/5 bg-black/10">
                      <DocumentViewer 
                        url={currentSubject?.documentUrl} 
                        type={currentSubject?.documentType} 
                        name={currentSubject?.documentName} 
                        onHighlight={(text) => { setNewCard({ ...newCard, back: text }); setIsUploadModalOpen(true); }} 
                        language={language}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex-1 flex flex-col p-6 overflow-y-auto relative bg-black/5">
                   <button 
                    onClick={() => setIsDocViewerOpen(!isDocViewerOpen)} 
                    className="absolute top-6 left-6 z-10 glass p-2 rounded-xl text-gray-400 hover:text-white transition-all flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest border-purple-500/20"
                   >
                     {isDocViewerOpen ? <PanelLeftClose size={16}/> : <PanelLeftOpen size={16}/>}
                     {isDocViewerOpen ? t.hideDoc : t.showDoc}
                   </button>

                   {reviewingCards && (
                     <div className="absolute top-6 right-6 z-10 flex items-center gap-2 px-3 py-1.5 rounded-full bg-pink-500/20 border border-pink-500/30 text-[10px] font-black uppercase text-pink-400">
                        <Zap size={12} className="animate-pulse" />
                        {language === 'zh' ? '智能复习模式' : 'SMART REVIEW ACTIVE'}
                        <span className="ml-1 opacity-60">[{currentCardIndex + 1}/{reviewingCards.length}]</span>
                     </div>
                   )}

                   <div className="max-w-2xl mx-auto w-full pt-12">
                      <div className="flex justify-between items-end mb-10">
                         <div>
                            <h2 className="text-3xl font-black mb-2 tracking-tight">
                              {reviewingCards ? (language === 'zh' ? '正在穿越复习星云' : 'Navigating Review Nebula') : (currentSubject?.name || (language === 'zh' ? '未知星区' : 'Unknown Sector'))}
                            </h2>
                            <div className="flex gap-2 glass p-1 rounded-lg border-white/5">
                              <button onClick={() => setMode(FlashcardMode.MODE_A)} className={`px-4 py-1.5 rounded-md text-[9px] font-black tracking-widest ${mode === FlashcardMode.MODE_A ? 'bg-purple-600/30 text-white' : 'text-gray-500 hover:text-gray-300'}`}>{t.semantic}</button>
                              <button onClick={() => setMode(FlashcardMode.MODE_B)} className={`px-4 py-1.5 rounded-md text-[9px] font-black tracking-widest ${mode === FlashcardMode.MODE_B ? 'bg-purple-600/30 text-white' : 'text-gray-500 hover:text-gray-300'}`}>{t.visual}</button>
                            </div>
                         </div>
                      </div>
                      {currentCardsList.length > 0 ? (
                        <FlashcardPlayer card={currentCardsList[currentCardIndex]} onGrade={handleGrade} onUpdateHotspots={handleUpdateHotspots} mode={mode} />
                      ) : (
                        <div className="h-[400px] glass rounded-[2.5rem] flex flex-col items-center justify-center border-dashed border-2 border-white/5 p-12 text-center">
                           <BrainCircuit size={48} className="text-white/10 mb-6" />
                           <h3 className="text-xl font-bold mb-3">{t.noCards}</h3>
                           <p className="text-gray-500 text-xs mb-10 leading-relaxed max-w-xs mx-auto">{t.noCardsDesc}</p>
                           <button onClick={() => setIsUploadModalOpen(true)} className="px-10 py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 font-bold text-xs uppercase tracking-widest hover:shadow-xl transition-all active:scale-95">{t.startNewPath}</button>
                        </div>
                      )}
                   </div>
                </div>
              </div>
            ) : activeTab === 'schedule' ? (
              <motion.div key="schedule-tab" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex-1 p-8 overflow-auto">
                <WeeklySchedule tasks={tasks} subjects={subjects} onAddTask={(d, s) => setTasks([...tasks, { id: Math.random().toString(), day: d, timeSlot: s, subjectId: selectedSubjectId!, isCompleted: false }])} onRemoveTask={(id) => setTasks(tasks.filter(t => t.id !== id))} progressData={progressData} chartName={chartName} />
              </motion.div>
            ) : (
              <motion.div key="stats-tab" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col p-8 overflow-y-auto">
                <div className="max-w-4xl mx-auto w-full space-y-8">
                  <div className="glass rounded-[2.5rem] p-12 flex items-center justify-between overflow-hidden relative border-purple-500/20">
                     <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/10 blur-[100px] -z-10" />
                     <div className="flex-1">
                        <h2 className="text-3xl font-black mb-4 tracking-tighter">{t.startReview}</h2>
                        <p className="text-gray-400 text-sm max-w-md leading-relaxed mb-8">{t.reviewTip}</p>
                        <button onClick={startSmartReview} className="px-10 py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 font-black text-xs uppercase tracking-widest hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] transition-all flex items-center gap-3">
                           <Zap size={18} />
                           {language === 'zh' ? '开启艾宾浩斯复习' : 'Start Ebbinghaus Review'}
                        </button>
                     </div>
                     <div className="hidden md:block">
                        <PieChart size={120} className="text-purple-500/20" />
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="glass rounded-[2rem] p-8">
                        <h3 className="text-sm font-black mb-6 uppercase tracking-widest text-gray-500">{t.energyStatus}</h3>
                        <div className="flex items-center gap-6">
                           <div className="w-20 h-20 rounded-full border-4 border-purple-500/20 flex items-center justify-center">
                              <span className="text-2xl font-black text-purple-400">{Math.round((cards.filter(c => c.lastScore >= 80).length / Math.max(cards.length, 1)) * 100)}%</span>
                           </div>
                           <div>
                              <p className="text-xs font-bold text-gray-400 mb-1">{language === 'zh' ? '精通航点' : 'Mastered Nodes'}</p>
                              <p className="text-2xl font-black">{cards.filter(c => c.lastScore >= 80).length} / {cards.length}</p>
                           </div>
                        </div>
                     </div>
                     <div className="glass rounded-[2rem] p-8">
                        <h3 className="text-sm font-black mb-6 uppercase tracking-widest text-gray-500">{language === 'zh' ? '异常航向' : 'Warning Nodes'}</h3>
                        <div className="flex items-center gap-6">
                           <div className="w-20 h-20 rounded-full border-4 border-pink-500/20 flex items-center justify-center">
                              <span className="text-2xl font-black text-pink-400">{cards.filter(c => c.lastScore < 60).length}</span>
                           </div>
                           <div>
                              <p className="text-xs font-bold text-gray-400 mb-1">{language === 'zh' ? '低得分节点' : 'Low Score Nodes'}</p>
                              <p className="text-sm text-gray-500 italic">需要立即进行艾宾浩斯校准</p>
                           </div>
                        </div>
                     </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <footer className="h-10 flex items-center justify-center glass border-t-0 shrink-0 z-10">
          <p className="text-[10px] italic text-gray-500 tracking-[0.2em] font-light">
            {t.quote}
          </p>
        </footer>
      </main>

      <AnimatePresence>
        {isRightSidebarOpen && (
          <motion.aside initial={{ width: 0, opacity: 0 }} animate={{ width: 280, opacity: 1 }} exit={{ width: 0, opacity: 0 }} className="h-full border-l border-white/5 bg-black/40 backdrop-blur-3xl overflow-hidden shrink-0">
            <div className="w-[280px] h-full p-8 flex flex-col gap-8">
               <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">{t.configCenter}</h3>
               
               <div className="glass p-6 rounded-[2rem] space-y-6">
                  <div className="space-y-3">
                    <label className="text-[10px] text-purple-400 font-black uppercase tracking-widest flex items-center gap-2"><Sparkles size={12}/> {t.theme}</label>
                    <div className="flex glass p-1 rounded-xl">
                      <button 
                        onClick={() => setTheme('night')} 
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all ${theme === 'night' ? 'bg-purple-600/30 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                      >
                        <Moon size={14}/> <span className="text-[10px] font-bold">{language === 'zh' ? '夜间' : 'Night'}</span>
                      </button>
                      <button 
                        onClick={() => setTheme('day')} 
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all ${theme === 'day' ? 'bg-pink-600/30 text-pink-500' : 'text-gray-500 hover:text-gray-300'}`}
                      >
                        <Sun size={14}/> <span className="text-[10px] font-bold">{language === 'zh' ? '日间' : 'Day'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] text-purple-400 font-black uppercase tracking-widest flex items-center gap-2"><Globe size={12}/> {t.language}</label>
                    <div className="flex glass p-1 rounded-xl">
                      <button 
                        onClick={() => setLanguage('zh')} 
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all ${language === 'zh' ? 'bg-purple-600/30 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                      >
                        <span className="text-[10px] font-bold">中文</span>
                      </button>
                      <button 
                        onClick={() => setLanguage('en')} 
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all ${language === 'en' ? 'bg-purple-600/30 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                      >
                        <span className="text-[10px] font-bold">English</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 pt-4">
                    <label className="text-[10px] text-purple-400 font-black uppercase tracking-widest flex items-center gap-2">{t.chartName}</label>
                    <input value={chartName} onChange={e => setChartName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs outline-none focus:border-purple-500/50" />
                  </div>

                  <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-500/5 to-pink-500/5 border border-purple-500/10">
                    <span className="text-[9px] text-gray-500 font-bold block mb-1 uppercase tracking-tighter">{t.energyStatus}</span>
                    <div className="text-3xl font-black tracking-tighter">{cards.length * 42} <span className="text-[10px] text-purple-500 font-bold">{t.prestige}</span></div>
                  </div>
               </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isUploadModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[800] flex items-center justify-center p-6 bg-black/85 backdrop-blur-md">
             <motion.div initial={{ scale: 0.9, y: 40 }} animate={{ scale: 1, y: 0 }} className="w-full max-w-lg glass rounded-[2.5rem] p-10 relative overflow-hidden border-purple-500/20">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 shadow-[0_0_15px_rgba(168,85,247,0.5)]" />
                <button onClick={() => setIsUploadModalOpen(false)} className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full transition-colors"><X size={20} /></button>
                <div className="mb-8">
                  <h2 className="text-2xl font-black mb-1 flex items-center gap-3">
                    <PlusCircle size={24} className="text-purple-400" /> {t.nodeExtraction}
                  </h2>
                </div>
                <div className="space-y-5">
                   <div className="space-y-2">
                     <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">{t.front}</label>
                     <input value={newCard.front} onChange={e => setNewCard({...newCard, front: e.target.value})} placeholder={language === 'zh' ? '输入提问或核心短语' : 'Enter question or phrase'} className="w-full glass p-4 rounded-2xl border-white/5 outline-none focus:border-purple-500/50 text-sm font-medium" />
                   </div>
                   <div className="space-y-2">
                     <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">{t.back}</label>
                     <textarea value={newCard.back} onChange={e => setNewCard({...newCard, back: e.target.value})} placeholder={language === 'zh' ? '在此输入详细解释...' : 'Enter explanation...'} className="w-full glass p-4 rounded-2xl border-white/5 outline-none focus:border-purple-500/50 h-32 resize-none text-sm leading-relaxed" />
                   </div>
                   <div className="space-y-2">
                     <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 flex items-center justify-between">
                       {t.keywords}
                       <span className="text-[8px] opacity-40">{language === 'zh' ? '空格或逗号分隔' : 'Space or comma separated'}</span>
                     </label>
                     <input value={newCard.keywords} onChange={e => setNewCard({...newCard, keywords: e.target.value})} placeholder="例如：原子, 概率波, 1926" className="w-full glass p-3 rounded-xl border-white/5 outline-none focus:border-purple-500/50 text-xs" />
                   </div>
                   <div className="space-y-2">
                     <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">{t.uploadImage}</label>
                     <div className="flex gap-4 items-center">
                        <label className="flex-1 glass p-4 rounded-xl border-dashed border-2 border-white/5 cursor-pointer hover:bg-white/10 transition-all flex flex-col items-center gap-1 group">
                          <input type="file" accept="image/*" onChange={e => {
                             const f = e.target.files?.[0]; if(f){ const r = new FileReader(); r.onload=v=>setNewCard({...newCard, image: v.target?.result as string}); r.readAsDataURL(f); }
                          }} className="hidden" />
                          <Upload size={18} className="text-gray-500 group-hover:text-purple-400 transition-colors" />
                          <span className="text-[10px] font-bold text-gray-400">{newCard.image ? (language === 'zh' ? '视觉信号已录入' : 'Signal Captured') : (language === 'zh' ? '选择配图' : 'Add Image')}</span>
                        </label>
                        {newCard.image && <img src={newCard.image} className="w-20 h-20 rounded-2xl object-cover ring-4 ring-purple-500/10" />}
                     </div>
                   </div>
                   <button onClick={createFlashcard} className="w-full py-5 rounded-[1.5rem] bg-gradient-to-r from-purple-600 to-pink-600 font-black text-xs uppercase tracking-[0.2em] hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] transition-all active:scale-[0.98] mt-2">
                      {t.saveNode}
                   </button>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
