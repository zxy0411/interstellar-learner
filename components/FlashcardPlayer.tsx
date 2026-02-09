
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, CheckCircle, Info, Tag, Eye, EyeOff } from 'lucide-react';
import { Flashcard, FlashcardMode } from '../types';

interface FlashcardPlayerProps {
  card: Flashcard;
  onGrade: (score: number) => void;
  mode: FlashcardMode;
}

const FlashcardPlayer: React.FC<FlashcardPlayerProps> = ({ card, onGrade, mode }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showKeywordsOnly, setShowKeywordsOnly] = useState(false);
  const [revealedHotspots, setRevealedHotspots] = useState<Set<string>>(new Set());
  const [userDraft, setUserDraft] = useState('');

  const toggleHotspot = (id: string) => {
    const next = new Set(revealedHotspots);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setRevealedHotspots(next);
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-2xl mx-auto">
      <div 
        className="relative w-full aspect-[4/3] perspective-1000 cursor-pointer"
        onClick={() => mode === FlashcardMode.MODE_A && setIsFlipped(!isFlipped)}
      >
        <motion.div
          className="w-full h-full transition-all duration-700 preserve-3d"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Front Side */}
          <div className="absolute inset-0 backface-hidden glass rounded-3xl p-8 flex flex-col justify-center items-center text-center">
            <div className="absolute top-4 left-6 text-xs uppercase tracking-widest text-purple-400 opacity-60 font-bold">Question / Origin</div>
            <h3 className="text-2xl md:text-3xl font-light leading-relaxed">
              {card.front}
            </h3>
            {mode === FlashcardMode.MODE_B && card.imageUrl && (
              <button 
                className="mt-8 px-6 py-3 rounded-full bg-purple-600/50 hover:bg-purple-500/80 transition-all border border-purple-400/50 text-sm"
                onClick={(e) => { e.stopPropagation(); setIsFlipped(true); }}
              >
                查看记忆图谱
              </button>
            )}
          </div>

          {/* Back Side */}
          <div 
            className="absolute inset-0 backface-hidden glass rounded-3xl p-8 flex flex-col items-center justify-center overflow-hidden rotate-y-180"
            style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden' }}
            onClick={(e) => {
                if (mode === FlashcardMode.MODE_B) e.stopPropagation();
                else setIsFlipped(false);
            }}
          >
            <div className="absolute top-4 left-6 text-xs uppercase tracking-widest text-pink-400 opacity-60 font-bold">Knowledge / Insights</div>
            
            {mode === FlashcardMode.MODE_A ? (
              <div className="w-full text-center">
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
              <div className="relative w-full h-full flex items-center justify-center">
                {card.imageUrl ? (
                  <div className="relative w-full h-full">
                    <img src={card.imageUrl} alt="Memory" className="w-full h-full object-cover rounded-xl" />
                    <div className="absolute inset-0 bg-black/20 rounded-xl" />
                    {card.hotspots?.map((hs) => (
                      <div 
                        key={hs.id}
                        className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                        style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                        onClick={(e) => { e.stopPropagation(); toggleHotspot(hs.id); }}
                      >
                        <div className="w-full h-full rounded-full bg-pink-500/80 animate-ping absolute" />
                        <div className="w-full h-full rounded-full bg-pink-500 border-2 border-white relative flex items-center justify-center">
                          <Info size={14} />
                        </div>
                        <AnimatePresence>
                          {revealedHotspots.has(hs.id) && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.8, y: 10 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.8, y: 10 }}
                              className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-black/80 backdrop-blur-md border border-white/20 whitespace-nowrap text-sm font-bold shadow-xl"
                            >
                              {hs.label}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>没有图像资源</p>
                )}
                <button 
                  onClick={(e) => { e.stopPropagation(); setIsFlipped(false); }}
                  className="absolute bottom-0 right-0 p-3 rounded-full bg-white/10 hover:bg-white/20"
                >
                  <RotateCcw size={20} />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Answer Area */}
      <div className="w-full glass rounded-2xl p-6 space-y-4">
        <label className="text-xs uppercase font-bold text-gray-500 tracking-widest ml-1">Simulated Input / Drafting</label>
        <textarea 
          value={userDraft}
          onChange={(e) => setUserDraft(e.target.value)}
          placeholder="在此输入您的记忆关键词或笔记以进行自测..."
          className="w-full h-24 bg-transparent border-b border-white/10 focus:border-purple-500 transition-colors outline-none text-lg resize-none placeholder:text-white/20"
        />
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            {[20, 40, 60, 80, 100].map(s => (
              <button
                key={s}
                onClick={() => {
                   onGrade(s);
                   setUserDraft('');
                   setIsFlipped(false);
                   setRevealedHotspots(new Set());
                }}
                className={`px-3 py-1 rounded-full text-xs transition-all border ${s > 70 ? 'border-green-500/40 hover:bg-green-500/20' : 'border-gray-500/40 hover:bg-white/10'}`}
              >
                {s}%
              </button>
            ))}
          </div>
          <button 
            className="flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all font-bold"
            onClick={() => {
                // Here we could use an automatic grading logic as well
                onGrade(100);
            }}
          >
            <CheckCircle size={18} />
            提交评分
          </button>
        </div>
      </div>
    </div>
  );
};

export default FlashcardPlayer;
