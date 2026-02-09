
import React, { useState, useRef } from 'react';
import { FileText, Highlighter, PlusSquare, X, Image as ImageIcon, ZoomIn, ZoomOut, ScanText, Info, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Tesseract from 'tesseract.js';
import { translations } from '../i18n';
import { LanguageType } from '../types';

interface DocumentViewerProps {
  url?: string;
  type?: 'pdf' | 'text' | 'image' | 'word' | 'ppt';
  name?: string;
  onHighlight: (text: string) => void;
  language?: LanguageType;
}

const DocumentViewer: React.FC<DocumentViewerProps> = ({ url, type, name, onHighlight, language = 'zh' }) => {
  const [selection, setSelection] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isProcessingOcr, setIsProcessingOcr] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const t = translations[language];

  const handleMouseUp = (e: React.MouseEvent) => {
    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 0) {
      setSelection(sel.toString().trim());
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        setMenuPos({ x: e.clientX, y: e.clientY - 60 });
        setShowMenu(true);
      }
    } else {
      setShowMenu(false);
    }
  };

  const runOCR = async () => {
    if (!url || (type !== 'image' && type !== 'pdf')) return;
    
    setIsProcessingOcr(true);
    setOcrProgress(0);
    
    try {
      const result = await Tesseract.recognize(
        url,
        language === 'zh' ? 'chi_sim+eng' : 'eng',
        { 
          logger: m => {
            if (m.status === 'recognizing text') setOcrProgress(m.progress);
          }
        }
      );
      
      const text = result.data.text;
      if (text.trim()) {
        onHighlight(text);
        alert(language === 'zh' ? 'OCR 解析成功！已同步至闪卡草稿区。' : 'OCR Success! Synced to card draft.');
      } else {
        alert(language === 'zh' ? '未能在图像中识别到有效文字。' : 'No text recognized in image.');
      }
    } catch (err) {
      console.error(err);
      alert(language === 'zh' ? 'OCR 引擎启动失败。' : 'OCR engine failed to start.');
    } finally {
      setIsProcessingOcr(false);
    }
  };

  if (!url) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center glass rounded-3xl border-dashed border-2 border-white/5 p-8 text-center">
        <FileText size={48} className="text-white/10 mb-4" />
        <h3 className="text-sm font-bold opacity-50 uppercase tracking-widest">{t.voidDoc}</h3>
        <p className="text-[10px] text-gray-500 mt-2">{t.voidDocDesc}</p>
      </div>
    );
  }

  const renderContent = () => {
    switch (type) {
      case 'pdf':
        return (
          <iframe 
            src={`${url}#toolbar=0&view=FitH`} 
            className="w-full h-full rounded-xl bg-black/40 border border-white/5" 
            title="PDF Navigator" 
          />
        );
      case 'image':
        return (
          <div className="w-full h-full flex flex-col items-center overflow-auto scrollbar-hide bg-black/40 rounded-xl p-4">
            <div className="flex gap-3 mb-4 glass p-1.5 rounded-full sticky top-0 z-10 border-white/10">
               <button onClick={() => setZoom(z => Math.max(0.5, z - 0.1))} className="p-1 hover:text-purple-400"><ZoomOut size={14}/></button>
               <span className="text-[9px] font-bold flex items-center min-w-[30px] justify-center">{Math.round(zoom * 100)}%</span>
               <button onClick={() => setZoom(z => Math.min(3, z + 0.1))} className="p-1 hover:text-purple-400"><ZoomIn size={14}/></button>
               <div className="w-px h-4 bg-white/10 mx-1" />
               <button 
                onClick={runOCR} 
                disabled={isProcessingOcr}
                className={`p-1 flex items-center gap-1 transition-colors ${isProcessingOcr ? 'text-purple-400 cursor-not-allowed' : 'hover:text-purple-400'}`}
               >
                 {isProcessingOcr ? <Loader2 size={14} className="animate-spin" /> : <ScanText size={14} />}
                 <span className="text-[8px] font-bold">{isProcessingOcr ? `${language === 'zh' ? '提取中' : 'Extracting'} ${Math.round(ocrProgress * 100)}%` : t.ocrBtn}</span>
               </button>
            </div>
            <img 
              src={url} 
              alt="Source" 
              className="max-w-none transition-transform duration-200 shadow-2xl"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
            />
          </div>
        );
      default:
        return (
          <div className="h-full w-full bg-black/60 p-6 rounded-xl border border-white/5 overflow-y-auto text-sm leading-relaxed font-light select-text scrollbar-hide">
            <div className="max-w-xl mx-auto whitespace-pre-wrap text-gray-300 font-['Noto_Sans_SC']">
              {url}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="h-full w-full flex flex-col glass rounded-[2rem] overflow-hidden relative border-purple-500/10" ref={containerRef}>
      <div className="p-3 border-b border-white/5 bg-white/5 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2">
          {type === 'image' ? <ImageIcon size={14} className="text-blue-400" /> : <FileText size={14} className="text-purple-400" />}
          <h4 className="text-[10px] font-bold truncate max-w-[120px]">{name}</h4>
        </div>
        {(type === 'image' || type === 'pdf') && (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-[8px] text-yellow-500">
            <Info size={10} />
            <span>{t.ocrPrompt}</span>
          </div>
        )}
      </div>
      
      <div className="flex-1 p-2 overflow-hidden relative" onMouseUp={handleMouseUp}>
        {renderContent()}
      </div>

      <AnimatePresence>
        {showMenu && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            className="fixed z-[700] flex gap-2 glass p-1 rounded-xl border-purple-500/50 shadow-2xl shadow-purple-900/40"
            style={{ left: menuPos.x, top: menuPos.y, transform: 'translateX(-50%)' }}
          >
            <button 
              onClick={() => { onHighlight(selection); setShowMenu(false); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-[9px] font-black uppercase tracking-widest text-white"
            >
              <PlusSquare size={12} /> {language === 'zh' ? '同步闪卡' : 'Sync Card'}
            </button>
            <button onClick={() => setShowMenu(false)} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"><X size={12} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DocumentViewer;
