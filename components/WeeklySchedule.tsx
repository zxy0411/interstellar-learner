
import React from 'react';
import { Calendar, Trash2 } from 'lucide-react';
import { ScheduleTask, Subject } from '../types';

interface WeeklyScheduleProps {
  tasks: ScheduleTask[];
  subjects: Subject[];
  onAddTask: (day: number, slot: number) => void;
  onRemoveTask: (id: string) => void;
}

const WeeklySchedule: React.FC<WeeklyScheduleProps> = ({ tasks, subjects, onAddTask, onRemoveTask }) => {
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const timeSlots = [8, 10, 12, 14, 16, 18, 20, 22];

  return (
    <div className="w-full h-full glass rounded-2xl p-6 overflow-hidden flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <Calendar className="text-purple-400" size={24} />
        <h2 className="text-xl font-bold">记忆星链计划</h2>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="grid grid-cols-[60px_repeat(7,1fr)] min-w-[700px] border-l border-t border-white/10 rounded-lg">
          {/* Header Row */}
          <div className="bg-white/5 p-3 border-r border-b border-white/10" />
          {days.map(d => (
            <div key={d} className="bg-white/5 p-3 text-center text-sm font-bold border-r border-b border-white/10 text-purple-200">
              {d}
            </div>
          ))}

          {/* Time Rows */}
          {timeSlots.map(time => (
            <React.Fragment key={time}>
              <div className="bg-white/5 p-3 text-xs text-right border-r border-b border-white/10 text-gray-400">
                {time}:00
              </div>
              {Array.from({ length: 7 }).map((_, dayIndex) => {
                const task = tasks.find(t => t.day === dayIndex && t.timeSlot === time);
                const subject = subjects.find(s => s.id === task?.subjectId);

                return (
                  <div 
                    key={dayIndex} 
                    className={`relative min-h-[60px] p-2 border-r border-b border-white/10 transition-colors group ${!task ? 'hover:bg-white/5 cursor-pointer' : ''}`}
                    onClick={() => !task && onAddTask(dayIndex, time)}
                  >
                    {task && (
                      <div className="h-full w-full rounded-lg bg-purple-500/20 border border-purple-500/40 p-2 flex flex-col justify-between">
                        <span className="text-[10px] font-bold truncate text-purple-200">{subject?.name || '未知任务'}</span>
                        <button 
                          onClick={(e) => { e.stopPropagation(); onRemoveTask(task.id); }}
                          className="opacity-0 group-hover:opacity-100 transition-opacity self-end p-0.5 text-red-400 hover:text-red-300"
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WeeklySchedule;
