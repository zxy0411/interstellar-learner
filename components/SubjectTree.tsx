
import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Folder, Book, FileText, Plus } from 'lucide-react';
import { Subject } from '../types';

interface SubjectTreeProps {
  subjects: Subject[];
  onSelect: (id: string) => void;
  onAdd: (parentId: string | null) => void;
  selectedId: string | null;
}

const SubjectTree: React.FC<SubjectTreeProps> = ({ subjects, onSelect, onAdd, selectedId }) => {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggle = (id: string) => {
    const next = new Set(expanded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpanded(next);
  };

  const renderNode = (parentId: string | null, depth: number = 0) => {
    const children = subjects.filter(s => s.parentId === parentId);
    
    return children.map(s => {
      const isExpanded = expanded.has(s.id);
      const isSelected = selectedId === s.id;

      return (
        <div key={s.id} className="select-none">
          <div 
            onClick={() => {
              toggle(s.id);
              onSelect(s.id);
            }}
            className={`flex items-center gap-2 py-1.5 px-3 rounded-lg cursor-pointer transition-all hover:bg-white/10 ${isSelected ? 'bg-purple-500/30 border border-purple-500/50' : ''}`}
            style={{ paddingLeft: `${depth * 16 + 12}px` }}
          >
            {subjects.some(child => child.parentId === s.id) ? (
              isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
            ) : (
              <div className="w-3.5" />
            )}
            {s.level === 'category' ? <Folder size={14} className="text-blue-400" /> : 
             s.level === 'subject' ? <Book size={14} className="text-green-400" /> : 
             <FileText size={14} className="text-purple-400" />}
            <span className="text-sm truncate font-light tracking-wide">{s.name}</span>
          </div>
          {isExpanded && renderNode(s.id, depth + 1)}
        </div>
      );
    });
  };

  return (
    <div className="h-full flex flex-col glass rounded-2xl p-4 overflow-hidden">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-bold bg-gradient-to-r from-purple-400 to-pink-300 bg-clip-text text-transparent">星系学科</h2>
        <button 
          onClick={() => onAdd(null)}
          className="p-1.5 rounded-full bg-white/10 hover:bg-purple-500/30 transition-colors"
        >
          <Plus size={16} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto space-y-1">
        {renderNode(null)}
      </div>
    </div>
  );
};

export default SubjectTree;
