
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sparkles, 
  BarChart3, 
  Settings, 
  Search, 
  User, 
  LayoutDashboard,
  BrainCircuit,
  PlusCircle,
  Menu,
  ChevronLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SubjectTree from './components/SubjectTree';
import FlashcardPlayer from './components/FlashcardPlayer';
import WeeklySchedule from './components/WeeklySchedule';
import { Subject, Flashcard, FlashcardMode, ScheduleTask } from './types';
import { updateCardSM2 } from './utils/spacedRepetition';

const App: React.FC = () => {
  // Mock Data Initialization
  const [subjects, setSubjects] = useState<Subject[]>([
    { id: '1', name: '自然科学', parentId: null, level: 'category' },
    { id: '2', name: '天文学', parentId: '1', level: 'subject' },
    { id: '3', name: '恒星演化', parentId: '2', level: 'book' },
    { id: '4', name: '第一章：星云假说', parentId: '3', level: 'chapter' },
  ]);

  const [cards, setCards] = useState<Flashcard[]>([
    {
      id: 'c1',
      subjectId: '4',
      front: '什么是“赫罗图” (Hertzsprung-Russell Diagram)?',
      back: '赫罗图是天文学中表示恒星演化关系的重要图表。纵轴为光度或绝对星等，横轴为恒星的光谱类型或表面温度。',
      keywords: ['光度', '绝对星等', '光谱类型', '表面温度', '演化'],
      imageUrl: 'https://picsum.photos/seed/galaxy/800/600',
      hotspots: [
        { id: 'h1', x: 20, y: 30, label: '巨星区' },
        { id: 'h2', x: 50, y: 50, label: '主序星带' },
        { id: 'h3', x: 80, y: 80, label: '白矮星区' }
      ],
      nextReview: Date.now(),
      interval: 1,
      repetition: 0,
      easiness: 2.5,
      lastScore: 0
    }
  ]);

  const [tasks, setTasks] = useState<ScheduleTask[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>('4');
  const [activeTab, setActiveTab] = useState<'study' | 'schedule' | 'stats'>('study');
  const [mode, setMode] = useState<FlashcardMode>(FlashcardMode.MODE_A);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Filtered cards for selected subject
  const currentCards = useMemo(() => {
    return cards.filter(c => c.subjectId === selectedSubjectId);
  }, [cards, selectedSubjectId]);

  const [currentCardIndex, setCurrentCardIndex] = useState(0);

  const handleGrade = (score: number) => {
    const card = currentCards[currentCardIndex];
    if (!card) return;

    const updated = updateCardSM2(card, score);
    setCards(prev => prev.map(c => c.id === card.id ? updated : c));
    
    // Move to next card or loop
    if (currentCardIndex < currentCards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
    } else {
      setCurrentCardIndex(0);
    }
  };

  const handleAddSubject = (parentId: string | null) => {
    const name = prompt('输入学科名称:');
    if (!name) return;
    const newSub: Subject = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      parentId,
      level: parentId ? 'subject' : 'category'
    };
    setSubjects([...subjects, newSub]);
  };

  const handleAddTask = (day: number, slot: number) => {
    if (!selectedSubjectId) {
      alert('请先在左侧选择一个学科');
      return;
    }
    const newTask: ScheduleTask = {
      id: Math.random().toString(36).substr(2, 9),
      day,
      timeSlot: slot,
      subjectId: selectedSubjectId,
      isCompleted: false
    };
    setTasks([...tasks, newTask]);
  };

  return (
    <div className="flex h-screen w-full bg-transparent overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-pink-900/10 blur-[120px] rounded-full" />
      </div>

      {/* Sidebar - Subject Tree */}
      <motion.aside 
        animate={{ width: isSidebarOpen ? 280 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="h-full z-20 overflow-hidden"
      >
        <div className="w-[280px] h-full p-4">
          <SubjectTree 
            subjects={subjects} 
            selectedId={selectedSubjectId}
            onSelect={setSelectedSubjectId}
            onAdd={handleAddSubject}
          />
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Navigation Bar */}
        <header className="h-20 flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 glass rounded-full hover:bg-white/10 transition-colors"
            >
              {isSidebarOpen ? <ChevronLeft size={20} /> : <Menu size={20} />}
            </button>
            <div className="flex items-center gap-2">
              <Sparkles className="text-yellow-400" />
              <h1 className="text-xl font-bold tracking-[0.2em] italic uppercase">Interstellar</h1>
            </div>
          </div>

          <nav className="flex items-center glass px-2 py-1.5 rounded-2xl">
            {[
              { id: 'study', icon: BrainCircuit, label: '深度检索' },
              { id: 'schedule', icon: LayoutDashboard, label: '星链计划' },
              { id: 'stats', icon: BarChart3, label: '星云轨迹' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm transition-all ${
                  activeTab === tab.id 
                    ? 'bg-purple-600/50 text-white shadow-lg' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <tab.icon size={16} />
                <span className="hidden md:inline">{tab.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
             <button className="p-2.5 glass rounded-full hover:bg-white/10 transition-colors">
               <Search size={18} />
             </button>
             <button className="p-2.5 glass rounded-full bg-purple-500/20 border border-purple-500/30">
               <User size={18} />
             </button>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 overflow-y-auto px-8 pb-8">
          <AnimatePresence mode="wait">
            {activeTab === 'study' ? (
              <motion.div 
                key="study"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto h-full flex flex-col pt-4"
              >
                <div className="flex justify-between items-center mb-10">
                  <div>
                    <h2 className="text-2xl font-light text-purple-100 mb-1">
                      {subjects.find(s => s.id === selectedSubjectId)?.name || '未选择学科'}
                    </h2>
                    <p className="text-sm text-gray-400">正在进入深度记忆模式... 当前进度: {currentCardIndex + 1}/{currentCards.length}</p>
                  </div>
                  <div className="flex gap-2 glass p-1 rounded-xl">
                    <button 
                      onClick={() => setMode(FlashcardMode.MODE_A)}
                      className={`px-4 py-1.5 rounded-lg text-xs transition-all ${mode === FlashcardMode.MODE_A ? 'bg-white/10 text-white' : 'text-gray-500'}`}
                    >
                      语义模式
                    </button>
                    <button 
                      onClick={() => setMode(FlashcardMode.MODE_B)}
                      className={`px-4 py-1.5 rounded-lg text-xs transition-all ${mode === FlashcardMode.MODE_B ? 'bg-white/10 text-white' : 'text-gray-500'}`}
                    >
                      视觉锚点
                    </button>
                  </div>
                </div>

                {currentCards.length > 0 ? (
                  <FlashcardPlayer 
                    card={currentCards[currentCardIndex]} 
                    onGrade={handleGrade}
                    mode={mode}
                  />
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-12 glass rounded-3xl">
                    <div className="w-20 h-20 rounded-full bg-purple-500/10 flex items-center justify-center mb-6">
                      <PlusCircle size={40} className="text-purple-400" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">星图为空</h3>
                    <p className="text-gray-500 max-w-xs mb-8">该学科尚未建立知识闪卡，点击下方按钮开始您的星际探索。</p>
                    <button 
                      onClick={() => alert('添加闪卡功能')}
                      className="px-8 py-3 rounded-full bg-purple-600 hover:bg-purple-500 transition-colors font-bold"
                    >
                      建立第一枚闪卡
                    </button>
                  </div>
                )}
              </motion.div>
            ) : activeTab === 'schedule' ? (
              <motion.div 
                key="schedule"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full pt-4"
              >
                <WeeklySchedule 
                  tasks={tasks} 
                  subjects={subjects} 
                  onAddTask={handleAddTask}
                  onRemoveTask={(id) => setTasks(prev => prev.filter(t => t.id !== id))}
                />
              </motion.div>
            ) : (
              <motion.div 
                key="stats"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="h-full flex items-center justify-center"
              >
                <div className="glass rounded-3xl p-12 text-center max-w-lg">
                  <BarChart3 size={64} className="mx-auto text-pink-400 mb-6" />
                  <h3 className="text-2xl font-bold mb-4">学习星云正在凝聚</h3>
                  <p className="text-gray-400 leading-relaxed">
                    我们正在分析您的学习频率、准确率和遗忘曲线。继续完成更多闪卡挑战以生成您的专属知识星系图谱。
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Right Sidebar - Action Panel (Desktop only) */}
      <aside className="hidden lg:flex w-72 flex-col p-4 z-20">
        <div className="flex-1 glass rounded-2xl p-6 flex flex-col">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-6">星舰状态</h2>
          
          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex justify-between items-center mb-2">
                 <span className="text-xs text-gray-400">脑力能量</span>
                 <span className="text-xs font-bold text-blue-400">85%</span>
              </div>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500" style={{ width: '85%' }} />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex justify-between items-center mb-2">
                 <span className="text-xs text-gray-400">记忆广度</span>
                 <span className="text-xs font-bold text-purple-400">12,400光年</span>
              </div>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500" style={{ width: '60%' }} />
              </div>
            </div>
          </div>

          <div className="mt-auto space-y-3">
             <button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all border border-white/10 text-sm">
                <Settings size={16} />
                航行设置
             </button>
             <button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-purple-600/50 to-pink-600/50 hover:from-purple-600 hover:to-pink-600 transition-all text-sm font-bold border border-white/20">
                AI 智慧提取
             </button>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default App;
