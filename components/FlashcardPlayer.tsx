
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, CheckCircle, Info, Tag, Eye, Move, Save, Edit3 } from 'lucide-react';
import { Flashcard, FlashcardMode, Hotspot } from '../types';

interface FlashcardPlayerProps {
  card: Flashcard;
  onGrade: (score: number) => void;
  onUpdateHotspots: (hotspots: Hotspot[]) => void;
  mode: FlashcardMode;
}

const FlashcardPlayer: React.FC<FlashcardPlayerProps> = ({ card, onGrade, onUpdateHotspots, mode }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showKeywordsOnly, setShowKeywordsOnly] = useState(false);
  const [revealedHotspots, setRevealedHotspots] = useState<Set<string>>(new Set());
  const [userDraft, setUserDraft] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const imageRef = useRef<HTMLDivElement>(null);

  // 确保每个关键词都有一个对应的热点
  useEffect(() => {
    const missingKeywords = card.keywords.filter(kw => !card.hotspots.some(h => h.label === kw));
    if (missingKeywords.length > 0) {
      const newHotspots = [
        ...card.hotspots,
        ...missingKeywords.map(kw => ({
          id: `h-${Math.random().toString(36).substr(2, 5)}`,
          label: kw,
          x: 50 + (Math.random() * 20 - 10),
          y: 50 + (Math.random() * 20 - 10)
        }))
      ];
      onUpdateHotspots(newHotspots);
    }
  }, [card.keywords]);

  const toggleHotspot = (id: string) => {
    if (isEditMode) return;
    const next = new Set(revealedHotspots);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setRevealedHotspots(next);
  };

  const handleDrag = (e: React.MouseEvent, hotspotId: string) => {
    if (!isEditMode || !imageRef.current) return;
    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    const updated = card.hotspots.map(h => 
      h.id === hotspotId ? { ...h, x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) } : h
    );
    onUpdateHotspots(updated);
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-2xl mx-auto">
      <div className="relative w-full aspect-[4/3] perspective-1000">
        <motion.div
          className="w-full h-full transition-all duration-700 preserve-3d"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Front Side */}
          <div 
            className="absolute inset-0 backface-hidden glass rounded-3xl p-8 flex flex-col justify-center items-center text-center cursor-pointer"
            onClick={() => mode === FlashcardMode.MODE_A && setIsFlipped(true)}
          >
            <div className="absolute top-4 left-6 text-xs uppercase tracking-widest text-purple-400 opacity-60 font-bold">Question / Origin</div>
            <h3 className="text-2xl md:text-3xl font-light leading-relaxed">{card.front}</h3>
            {mode === FlashcardMode.MODE_B && card.imageUrl && (
              <button 
                className="mt-8 px-6 py-3 rounded-full bg-purple-600/50 hover:bg-purple-500 transition-all border border-purple-400/50 text-sm"
                onClick={(e) => { e.stopPropagation(); setIsFlipped(true); }}
              >
                进入视觉锚点区域
              </button>
            )}
          </div>

          {/* Back Side */}
          <div 
            className="absolute inset-0 backface-hidden glass rounded-3xl p-8 flex flex-col items-center justify-center overflow-hidden rotate-y-180"
            style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden' }}
          >
             <div className="absolute top-4 left-6 text-xs uppercase tracking-widest text-pink-400 opacity-60 font-bold z-10">Knowledge / Insights</div>
             
             {mode === FlashcardMode.MODE_A ? (
              <div className="w-full text-center cursor-pointer" onClick={() => setIsFlipped(false)}>
                {showKeywordsOnly ? (
                  <div className="flex flex-wrap justify-center gap-3">
                    {card.keywords.map((kw, i) => (
                      <span key={i} className="px-4 py-2 rounded-xl bg-purple-500/20 border border-purple-500/30 text-lg font-bold text-purple-200">
                        {kw}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xl leading-relaxed whitespace-pre-line">{card.back}</p>
                )}
                
                <button 
                  onClick={(e) => { e.stopPropagation(); setShowKeywordsOnly(!showKeywordsOnly); }}
                  className="mt-8 flex items-center gap-2 mx-auto px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all text-xs border border-white/10"
                >
                  {showKeywordsOnly ? <Eye size={14} /> : <Tag size={14} />}
                  {showKeywordsOnly ? '显示完整内容' : '仅显示关键词'}
                </button>
              </div>
            ) : (
              <div className="relative w-full h-full flex flex-col items-center justify-center" ref={imageRef}>
                {card.imageUrl ? (
                  <div className="relative w-full h-full">
                    <img src={card.imageUrl} alt="Memory" className="w-full h-full object-cover rounded-xl" />
                    <div className="absolute inset-0 bg-black/20 rounded-xl" />
                    
                    {card.hotspots.map((hs) => (
                      <motion.div 
                        key={hs.id}
                        className={`absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center ${isEditMode ? 'cursor-move' : 'cursor-pointer'}`}
                        style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                        onMouseDown={(e) => isEditMode && e.preventDefault()}
                        onMouseMove={(e) => isEditMode && e.buttons === 1 && handleDrag(e, hs.id)}
                        onClick={(e) => { e.stopPropagation(); toggleHotspot(hs.id); }}
                      >
                        <div className={`w-full h-full rounded-full ${revealedHotspots.has(hs.id) ? 'bg-pink-400' : 'bg-white/20'} border-2 border-white/50 backdrop-blur-md shadow-lg flex items-center justify-center`}>
                           {isEditMode ? <Move size={14} /> : <Info size={14} />}
                        </div>
                        <AnimatePresence>
                          {(revealedHotspots.has(hs.id) || isEditMode) && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="absolute bottom-full mb-2 px-3 py-1 rounded-lg bg-black/70 backdrop-blur-md border border-white/20 whitespace-nowrap text-xs font-bold"
                            >
                              {hs.label}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <p>未上传图像资源</p>
                )}

                <div className="absolute bottom-2 left-2 flex gap-2">
                   <button 
                    onClick={() => setIsEditMode(!isEditMode)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${isEditMode ? 'bg-green-600 text-white' : 'bg-white/10 text-gray-400 hover:bg-white/20'}`}
                   >
                     {isEditMode ? <Save size={14} /> : <Edit3 size={14} />}
                     {isEditMode ? '保存位置' : '调整锚点'}
                   </button>
                   <button 
                    onClick={() => setIsFlipped(false)}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-400"
                   >
                     <RotateCcw size={16} />
                   </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Answer Area */}
      <div className="w-full glass rounded-2xl p-6 space-y-4">
        <textarea 
          value={userDraft}
          onChange={(e) => setUserDraft(e.target.value)}
          placeholder="输入您的理解，系统将匹配关键词自动评分..."
          className="w-full h-24 bg-transparent border-b border-white/10 focus:border-purple-500 transition-colors outline-none text-lg resize-none placeholder:text-white/20"
        />
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            {[20, 50, 80, 100].map(s => (
              <button
                key={s}
                onClick={() => { onGrade(s); setUserDraft(''); setIsFlipped(false); setRevealedHotspots(new Set()); }}
                className="px-3 py-1 rounded-full text-xs border border-white/10 hover:bg-white/10 transition-all"
              >
                {s}%
              </button>
            ))}
          </div>
          <button 
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 font-bold"
            onClick={() => onGrade(100)}
          >
            <CheckCircle size={18} />
            确认记忆
          </button>
        </div>
      </div>
    </div>
  );
};

export default FlashcardPlayer;
