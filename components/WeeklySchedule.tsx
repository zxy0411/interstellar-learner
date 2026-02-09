
import React, { useState, useMemo } from 'react';
import { Calendar, Trash2, Repeat, TrendingUp, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScheduleTask, Subject, ProgressData } from '../types';

interface WeeklyScheduleProps {
  tasks: ScheduleTask[];
  subjects: Subject[];
  onAddTask: (day: number, slot: number) => void;
  onRemoveTask: (id: string) => void;
  progressData: ProgressData[];
  chartName?: string;
}

const WeeklySchedule: React.FC<WeeklyScheduleProps> = ({ tasks, subjects, onAddTask, onRemoveTask, progressData, chartName = "知识增长趋势" }) => {
  const [view, setView] = useState<'weekly' | 'monthly' | 'yearly'>('weekly');
  const [isFlipped, setIsFlipped] = useState(false);
  
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const timeSlots = [8, 12, 16, 20];

  const cycleView = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFlipped(true);
    setTimeout(() => {
      setView(v => v === 'weekly' ? 'monthly' : v === 'monthly' ? 'yearly' : 'weekly');
      setIsFlipped(false);
    }, 300);
  };

  // Simple SVG Line Chart generator
  const renderTrendChart = () => {
    if (progressData.length < 2) return <div className="text-gray-500 text-center py-20">需要更多航行数据以生成星轨趋势图</div>;

    const width = 800;
    const height = 300;
    const padding = 40;
    const maxValue = Math.max(...progressData.map(d => d.value), 10);
    const stepX = (width - padding * 2) / (progressData.length - 1);

    const points = progressData.map((d, i) => ({
      x: padding + i * stepX,
      y: height - padding - (d.value / maxValue) * (height - padding * 2)
    }));

    const pathData = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ');

    return (
      <div className="w-full h-full flex flex-col">
        <div className="flex justify-between items-center mb-4">
           <div className="flex items-center gap-2">
             <Activity className="text-pink-400" size={18} />
             <h3 className="text-sm font-bold text-gray-300 uppercase tracking-tighter">{chartName}</h3>
           </div>
           <span className="text-[10px] text-gray-500">年度航行总计: {progressData.reduce((a,b) => a + b.value, 0)} Units</span>
        </div>
        <div className="flex-1 bg-white/5 rounded-2xl p-4 border border-white/5 relative overflow-hidden">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
            {/* Grid */}
            {[0, 0.25, 0.5, 0.75, 1].map(v => (
              <line 
                key={v} 
                x1={padding} y1={height - padding - v * (height - padding * 2)} 
                x2={width - padding} y2={height - padding - v * (height - padding * 2)} 
                stroke="white" strokeOpacity="0.05" strokeWidth="1" 
              />
            ))}
            {/* Area */}
            <path 
              d={`${pathData} L ${points[points.length-1].x} ${height-padding} L ${points[0].x} ${height-padding} Z`} 
              fill="url(#gradient)" opacity="0.1" 
            />
            {/* Line */}
            <motion.path 
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5 }}
              d={pathData} fill="none" stroke="#a855f7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" 
            />
            {/* Dots */}
            {points.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="4" fill="#ec4899" className="drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]" />
            ))}
            <defs>
              <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="transparent" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-full perspective-1000 relative">
      <motion.div 
        className="w-full h-full preserve-3d"
        animate={{ rotateY: isFlipped ? 90 : 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="absolute inset-0 glass rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6 shrink-0">
            <div className="flex items-center gap-3">
              {view === 'yearly' ? <TrendingUp className="text-pink-400" size={24} /> : <Calendar className="text-purple-400" size={24} />}
              <h2 className="text-xl font-bold">
                {view === 'weekly' ? '周计划时空链' : view === 'monthly' ? '月度星云概览' : '年进度星轨图'}
              </h2>
            </div>
            <button 
              onClick={cycleView}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs border border-white/10 transition-all active:scale-95"
            >
              <Repeat size={14} />
              切换视图 (当前: {view.toUpperCase()})
            </button>
          </div>

          <div className="flex-1 overflow-hidden">
            {view === 'weekly' && (
              <div className="grid grid-cols-[60px_repeat(7,1fr)] h-full border-l border-t border-white/10 rounded-lg overflow-auto">
                <div className="bg-white/5 p-3" />
                {days.map(d => <div key={d} className="bg-white/5 p-3 text-center text-xs font-bold border-r border-b border-white/10 text-purple-200">{d}</div>)}
                {timeSlots.map(time => (
                  <React.Fragment key={time}>
                    <div className="bg-white/5 p-3 text-[10px] text-right border-r border-b border-white/10 text-gray-400">{time}:00</div>
                    {Array.from({ length: 7 }).map((_, di) => {
                      const task = tasks.find(t => t.day === di && t.timeSlot === time);
                      return (
                        <div key={di} className="min-h-[80px] p-1 border-r border-b border-white/10 hover:bg-white/5 cursor-pointer" onClick={() => !task && onAddTask(di, time)}>
                          {task && (
                            <div className="h-full w-full rounded-md bg-purple-500/20 border border-purple-500/30 p-2 flex flex-col justify-between group">
                              <span className="text-[10px] truncate">{subjects.find(s => s.id === task.subjectId)?.name}</span>
                              <Trash2 size={10} className="self-end opacity-0 group-hover:opacity-100 text-red-400 transition-opacity" onClick={(e) => { e.stopPropagation(); onRemoveTask(task.id); }} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            )}
            
            {view === 'monthly' && (
              <div className="grid grid-cols-7 gap-2 h-full overflow-auto p-1">
                {Array.from({ length: 31 }).map((_, i) => (
                  <div key={i} className="glass rounded-xl p-3 min-h-[80px] border border-white/5 flex flex-col gap-1 transition-colors hover:border-purple-500/30">
                    <span className="text-[10px] text-gray-500 font-bold">{i + 1}</span>
                    <div className="flex flex-wrap gap-1 mt-auto">
                      {tasks.filter(t => t.day === i % 7).map(t => (
                        <div key={t.id} className="w-1.5 h-1.5 bg-purple-500 rounded-full shadow-[0_0_5px_rgba(168,85,247,0.8)]" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {view === 'yearly' && renderTrendChart()}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default WeeklySchedule;
