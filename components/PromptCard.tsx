import React, { useState } from 'react';
import { PromptTemplate } from '../types';
import { Copy, Video, Globe, Plus, Eye } from 'lucide-react';
import { Button } from './Button';

interface PromptCardProps {
  prompt: PromptTemplate;
  onUse: (text: string) => void;
  onAppend: (text: string) => void;
}

export const PromptCard: React.FC<PromptCardProps> = ({ prompt, onUse, onAppend }) => {
  const [copied, setCopied] = useState(false);
  const [language, setLanguage] = useState<'en' | 'es'>('en');

  const contentToShow = language === 'en' ? prompt.content : prompt.contentEs;

  const handleCopy = () => {
    navigator.clipboard.writeText(contentToShow);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden flex flex-col h-full hover:border-indigo-200 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-indigo-100 group relative">
      
      {/* Decorative Eye in background */}
      <div className="absolute top-2 right-2 opacity-5 pointer-events-none">
        <Eye size={100} className="text-indigo-600" />
      </div>

      {/* Video Preview Section */}
      <div className="aspect-video bg-slate-100 relative group/video overflow-hidden">
        {prompt.videoUrl ? (
          <video 
            src={prompt.videoUrl}
            className="w-full h-full object-cover"
            muted
            loop
            playsInline
            onMouseOver={(e) => e.currentTarget.play()}
            onMouseOut={(e) => {
              e.currentTarget.pause();
              e.currentTarget.currentTime = 0;
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-50 text-indigo-200">
            <Video size={32} />
          </div>
        )}
        <div className="absolute top-2 left-2">
            <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-white/90 text-indigo-700 backdrop-blur-sm border border-indigo-100 uppercase tracking-wider shadow-sm">
              {prompt.category}
            </span>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1 relative z-10">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-slate-800 leading-tight">{prompt.title}</h3>
          <div className="flex gap-2">
            <button 
              onClick={() => setLanguage(prev => prev === 'en' ? 'es' : 'en')}
              className="text-slate-500 hover:text-indigo-600 transition-colors flex items-center gap-1 text-xs bg-slate-100 px-2 py-1 rounded-full border border-slate-200"
              title="Cambiar idioma"
            >
              <Globe size={12} />
              {language === 'en' ? 'EN' : 'ES'}
            </button>
            <button 
              onClick={handleCopy}
              className="text-slate-400 hover:text-indigo-600 transition-colors"
              title="Copiar prompt"
            >
              {copied ? <span className="text-green-600 text-xs font-bold">Copiado!</span> : <Copy size={16} />}
            </button>
          </div>
        </div>
        
        <p className="text-slate-500 text-sm mb-4 flex-grow font-medium">{prompt.description}</p>
        
        <div className="bg-slate-50 p-3 rounded-xl mb-4 border border-slate-100 group-hover:bg-indigo-50/30 transition-colors">
          <div className="text-xs text-slate-400 mb-1 font-mono uppercase tracking-wider flex justify-between">
            <span>{language === 'en' ? 'PROMPT (English)' : 'PROMPT (Español)'}</span>
          </div>
          <div className="text-xs text-slate-700 font-mono line-clamp-3 hover:line-clamp-none transition-all">
            {contentToShow}
          </div>
        </div>

        <div className="flex gap-2 mt-auto">
          <Button 
            onClick={() => onAppend(prompt.content)}
            variant="secondary" 
            className="flex-1 text-xs px-2"
            icon={<Plus size={14} />}
            title="Agregar al final de tu prompt actual"
          >
            Agregar
          </Button>
          <Button 
            onClick={() => onUse(prompt.content)} 
            variant="primary" 
            className="flex-1 text-xs px-2"
            icon={<Video size={14} />}
            title="Reemplazar prompt actual"
          >
            Usar
          </Button>
        </div>
      </div>
    </div>
  );
};