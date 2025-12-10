import React, { useState, useEffect, useRef } from 'react';
import { Layout, Wand2, Video, Library, Play, Menu, X, CheckCircle, AlertTriangle, Copy, Image as ImageIcon, Trash2, Upload, AlertCircle, Sparkles, Mic, Music, Eraser, MessageSquare, Send, Share2, Heart, Star, Apple, Palette, ThumbsUp, Film, Repeat, User, Shirt, Plus, Eye, EyeOff } from 'lucide-react';
import { PROMPT_LIBRARY, IMAGE_STYLES, CLOTHING_LIBRARY } from './constants';
import { PromptCard } from './components/PromptCard';
import { Button } from './components/Button';
import { ViewState, VideoGenerationConfig, UploadedImage, AudioGenerationConfig, ChatMessage, SocialPost, Character, ClothingItem } from './types';
import * as GeminiService from './services/geminiService';
import { VideoPlayer } from './components/VideoPlayer';

// --- BACKGROUND EYE COMPONENT ---
const ManyEyesBackground = () => {
  // Generate random positions for eyes
  const eyes = Array.from({ length: 40 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    size: Math.random() * 30 + 10,
    delay: Math.random() * 5,
    opacity: Math.random() * 0.1 + 0.02
  }));

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {eyes.map((eye) => (
        <div
          key={eye.id}
          className="absolute text-indigo-900/10 animate-blink"
          style={{
            left: eye.left,
            top: eye.top,
            animationDelay: `${eye.delay}s`,
            opacity: eye.opacity,
            transform: `scale(${Math.random() * 0.5 + 0.5})`
          }}
        >
          <Eye size={eye.size} />
        </div>
      ))}
    </div>
  );
};

// --- SOUND EFFECT HELPERS (Web Audio API) ---
const playMusicNote = (idx: number) => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    // Major scale pleasant notes
    const freqs = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00]; 
    osc.frequency.value = freqs[idx % freqs.length];
    osc.type = 'triangle'; // Softer sound for light theme
    
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1);
  } catch (e) {
    console.error("Audio error", e);
  }
};

const playCrunchSound = () => {
    // ... same sound logic ...
    try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();
        const bufferSize = ctx.sampleRate * 0.5; 
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) { data[i] = Math.random() * 2 - 1; }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1000;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start();
    } catch (e) {}
};

// --- MOCK FEED DATA ---
const MOCK_POSTS: SocialPost[] = [
    {
        id: '1',
        author: 'CyberArtist_99',
        prompt: 'Futuristic city flyover at night with neon rain',
        videoUri: 'placeholder_uri_1', 
        audioUri: null,
        likes: 1240,
        comments: [{id: 'c1', user: 'Dave', text: 'Increíble iluminación!'}],
        timestamp: new Date()
    },
    {
        id: '2',
        author: 'NatureLover',
        prompt: 'Blooming orchid macro timelapse',
        videoUri: 'placeholder_uri_2',
        audioUri: null,
        likes: 856,
        comments: [],
        timestamp: new Date()
    }
];

const App = () => {
  const [view, setView] = useState<ViewState>(ViewState.LIBRARY);
  
  // Prompt & Generation State
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [enhancedPrompt, setEnhancedPrompt] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideoUri, setGeneratedVideoUri] = useState<string | null>(null);
  const [generatedAudioUri, setGeneratedAudioUri] = useState<string | null>(null);
  
  // Image Gen State
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  // Social Feed State 
  const [socialFeed, setSocialFeed] = useState<SocialPost[]>(() => {
    try {
      const saved = localStorage.getItem('vivideo_feed');
      return saved ? JSON.parse(saved) : MOCK_POSTS;
    } catch (e) { return MOCK_POSTS; }
  });

  // Character State 
  const [characters, setCharacters] = useState<Character[]>(() => {
    try {
      const saved = localStorage.getItem('veo_characters');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);
  const [newCharName, setNewCharName] = useState('');
  const [clothingGender, setClothingGender] = useState<'male' | 'female'>('male');
  
  // Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('veomate_chat');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }));
      }
      return [{
        id: 'welcome',
        text: '¡Hola! Soy VeoMate. ¡Tengo mil ojos para ayudarte a crear! ¿Qué visualizamos hoy?',
        sender: 'ai',
        timestamp: new Date()
      }];
    } catch (e) { return []; }
  });

  const [chatInput, setChatInput] = useState('');
  const [isChatSending, setIsChatSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // Configs
  const [videoConfig, setVideoConfig] = useState<VideoGenerationConfig>({ aspectRatio: '16:9', resolution: '720p' });
  const [audioConfig, setAudioConfig] = useState<AudioGenerationConfig>({ enabled: false, type: 'voice', prompt: '', voiceName: 'Kore' });

  const [apiKeySelected, setApiKeySelected] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const charFileInputRef = useRef<HTMLInputElement>(null);
  
  // Effects State
  const [activeEffects, setActiveEffects] = useState<{id: number, type: 'heart'|'star'|'note'|'fruit', x: number, y: number}[]>([]);

  // Init & Persistence Effects
  useEffect(() => { checkKeyStatus(); }, []);
  useEffect(() => { setErrorMessage(null); }, [view]);
  useEffect(() => { localStorage.setItem('vivideo_feed', JSON.stringify(socialFeed)); }, [socialFeed]);
  useEffect(() => { localStorage.setItem('veomate_chat', JSON.stringify(chatMessages)); }, [chatMessages]);
  useEffect(() => { localStorage.setItem('veo_characters', JSON.stringify(characters)); }, [characters]);
  useEffect(() => { if (view === ViewState.CHAT) chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatMessages, view]);

  const checkKeyStatus = async () => {
    try {
      const hasKey = await GeminiService.checkApiKeySelection();
      setApiKeySelected(hasKey);
    } catch (e) { console.warn(e); }
  };

  const handleSelectKey = async () => {
    try {
      setErrorMessage(null);
      await GeminiService.openApiKeySelection();
      setApiKeySelected(true);
      GeminiService.resetChatSession();
    } catch (e) { console.error(e); }
  };

  // --- LOGIC HANDLERS (Same as before, visual changes only below) ---
  const handleEnhancePrompt = async () => {
    if (!currentPrompt.trim()) return;
    setIsEnhancing(true);
    setErrorMessage(null);
    try {
      const result = await GeminiService.enhancePrompt(currentPrompt);
      setEnhancedPrompt(result);
    } catch (error) {
      setErrorMessage(GeminiService.getFriendlyErrorMessage(error));
    } finally { setIsEnhancing(false); }
  };

  const handleSmartAction = async () => {
    const textToProcess = enhancedPrompt || currentPrompt;
    setErrorMessage(null);
    setIsEnhancing(true);
    try {
      let result = '';
      if (!textToProcess.trim()) result = await GeminiService.generateCreativePrompt();
      else result = await GeminiService.enhancePrompt(textToProcess);
      setEnhancedPrompt(result);
      setCurrentPrompt(result);
    } catch (error) {
      setErrorMessage(GeminiService.getFriendlyErrorMessage(error));
    } finally { setIsEnhancing(false); }
  };

  const handleClearPrompt = () => { setCurrentPrompt(''); setEnhancedPrompt(''); };
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage(null);
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) { setErrorMessage("Inválido."); return; }
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage({ preview: reader.result as string, base64Data: (reader.result as string).split(',')[1], mimeType: file.type, fileName: file.name });
      };
      reader.readAsDataURL(file);
    }
  };
  const clearImage = () => { setUploadedImage(null); if (fileInputRef.current) fileInputRef.current.value = ''; };
  
  const handleCharacterUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCharacters(prev => [...prev, { id: Date.now().toString(), name: newCharName.trim() || `Personaje ${characters.length + 1}`, description: '', image: { preview: reader.result as string, base64Data: (reader.result as string).split(',')[1], mimeType: file.type, fileName: file.name } }]);
        setNewCharName('');
      };
      reader.readAsDataURL(file);
    }
  };
  const deleteCharacter = (id: string) => { setCharacters(prev => prev.filter(c => c.id !== id)); if (selectedCharacterId === id) setSelectedCharacterId(null); };
  
  const handleTryOnClothing = async (clothing: ClothingItem) => {
    if (!selectedCharacterId) return;
    const char = characters.find(c => c.id === selectedCharacterId);
    if (!char) return;
    setIsGeneratingImage(true); setGeneratedImage(null); setErrorMessage(null);
    const prompt = `A detailed character design of ${char.name}, ${clothing.prompt}. High quality, photorealistic character portrait.`;
    try { const base64Img = await GeminiService.generateImage(prompt, '1:1'); setGeneratedImage(base64Img); } catch (error: any) { setErrorMessage(GeminiService.getFriendlyErrorMessage(error)); } finally { setIsGeneratingImage(false); }
  };

  const handleAnimateGeneratedImage = () => {
    if (!generatedImage) return;
    const parts = generatedImage.split(',');
    setUploadedImage({ preview: generatedImage, base64Data: parts[1], mimeType: parts[0].match(/:(.*?);/) ? parts[0].match(/:(.*?);/)![1] : 'image/png', fileName: 'generated_concept.png' });
    setEnhancedPrompt(currentPrompt || "Animar este personaje de forma cinematográfica");
    setView(ViewState.GENERATOR); window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleAnimateCharacter = (char: Character) => {
    setUploadedImage(char.image); setEnhancedPrompt(`Animar a ${char.name} en una escena cinemática.`); setView(ViewState.GENERATOR);
  };

  const handleRemixPost = (post: SocialPost) => {
    setCurrentPrompt(post.prompt); setEnhancedPrompt(post.prompt); setGeneratedVideoUri(null); setGeneratedAudioUri(null); setUploadedImage(null); setView(ViewState.GENERATOR); window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateVideo = async () => {
    const promptToUse = enhancedPrompt || currentPrompt; setErrorMessage(null);
    if (!promptToUse.trim() && !uploadedImage) { setErrorMessage("Falta prompt o imagen."); return; }
    if (!apiKeySelected) { handleSelectKey(); return; }
    setIsGenerating(true); setGeneratedVideoUri(null); setGeneratedAudioUri(null);
    try {
      const videoUriPromise = GeminiService.generateVideo(promptToUse, videoConfig, uploadedImage || undefined);
      let audioUriPromise: Promise<string | null> = Promise.resolve(null);
      if (audioConfig.enabled) { audioUriPromise = GeminiService.generateAudio({ ...audioConfig, prompt: audioConfig.prompt.trim() || promptToUse }); }
      const [videoUri, audioUri] = await Promise.all([videoUriPromise, audioUriPromise]);
      setGeneratedVideoUri(videoUri); setGeneratedAudioUri(audioUri);
    } catch (error: any) { setErrorMessage(GeminiService.getFriendlyErrorMessage(error)); if (error.message?.includes('key')) setApiKeySelected(false); } finally { setIsGenerating(false); }
  };

  const handleGenerateImage = async () => {
     const promptToUse = enhancedPrompt || currentPrompt;
     if (!promptToUse.trim()) { setErrorMessage("Falta prompt."); return; }
     if (!apiKeySelected) { handleSelectKey(); return; }
     setIsGeneratingImage(true); setGeneratedImage(null); setErrorMessage(null);
     try { const base64Img = await GeminiService.generateImage(promptToUse, '16:9'); setGeneratedImage(base64Img); } catch (error: any) { setErrorMessage(GeminiService.getFriendlyErrorMessage(error)); } finally { setIsGeneratingImage(false); }
  };

  const handlePublishToViVideo = () => {
      if (!generatedVideoUri) return;
      setSocialFeed([{ id: Date.now().toString(), author: 'Usuario_Demo', prompt: enhancedPrompt || currentPrompt, videoUri: generatedVideoUri, audioUri: generatedAudioUri, likes: 0, comments: [], timestamp: new Date() }, ...socialFeed]);
      setView(ViewState.VIVIDEO); setGeneratedVideoUri(null); setGeneratedAudioUri(null);
  };

  const triggerReaction = (type: 'heart'|'star'|'note'|'fruit', e: React.MouseEvent) => {
      const id = Date.now();
      setActiveEffects(prev => [...prev, { id, type, x: e.clientX, y: e.clientY }]);
      setTimeout(() => { setActiveEffects(prev => prev.filter(eff => eff.id !== id)); }, 1000);
      if (type === 'note') playMusicNote(Math.floor(Math.random() * 6));
      if (type === 'fruit') playCrunchSound();
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || isChatSending) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), text: chatInput, sender: 'user', timestamp: new Date() };
    setChatMessages(prev => [...prev, userMsg]); setChatInput(''); setIsChatSending(true);
    try {
      const responseText = await GeminiService.sendChatMessage(userMsg.text);
      setChatMessages(prev => [...prev, { id: (Date.now() + 1).toString(), text: responseText, sender: 'ai', timestamp: new Date() }]);
    } catch (error) { setChatMessages(prev => [...prev, { id: (Date.now() + 1).toString(), text: "Error...", sender: 'ai', timestamp: new Date() }]); } finally { setIsChatSending(false); }
  };

  const usePromptFromLibrary = (text: string) => { setCurrentPrompt(text); setEnhancedPrompt(text); setView(ViewState.GENERATOR); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const appendPromptFromLibrary = (text: string) => { setCurrentPrompt(prev => prev ? prev + " " + text : text); setEnhancedPrompt(prev => prev ? prev + " " + text : text); setView(ViewState.GENERATOR); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const applyImageStyle = (prompt: string) => { setEnhancedPrompt(prompt); setCurrentPrompt(prompt); };

  return (
    <div className="min-h-screen text-slate-800 font-sans selection:bg-indigo-200 overflow-x-hidden relative">
      
      {/* 1. BACKGROUND WITH MANY EYES */}
      <ManyEyesBackground />

      {/* EFFECT OVERLAY LAYER */}
      <div className="fixed inset-0 pointer-events-none z-[100]">
         {activeEffects.map(effect => (
             <div 
                key={effect.id}
                className="absolute text-4xl animate-bounce drop-shadow-md"
                style={{ 
                    left: effect.x, 
                    top: effect.y,
                    animation: effect.type === 'heart' ? 'ping 1s cubic-bezier(0, 0, 0.2, 1) infinite' : 'bounce 1s infinite'
                }}
             >
                 {effect.type === 'heart' && <Heart fill="red" className="text-red-500 w-12 h-12" />}
                 {effect.type === 'star' && <Star fill="gold" className="text-yellow-400 w-16 h-16 animate-spin" />}
                 {effect.type === 'note' && <Music className="text-violet-500 w-10 h-10 animate-bounce" />}
                 {effect.type === 'fruit' && <Apple fill="lightgreen" className="text-green-500 w-10 h-10 animate-pulse" />}
             </div>
         ))}
      </div>

      {/* Navbar - Light Mode */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setView(ViewState.LIBRARY)}>
              <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-300 group-hover:scale-110 transition-transform">
                <Eye className="w-6 h-6 text-white animate-pulse-slow" />
              </div>
              <span className="text-2xl font-black tracking-tight text-slate-800 group-hover:text-indigo-600 transition-colors">
                Veo<span className="text-indigo-600">Prompt</span>
              </span>
            </div>
            
            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-2">
              {[
                  { id: ViewState.LIBRARY, label: 'Biblioteca', icon: <Library size={16}/> },
                  { id: ViewState.CHARACTERS, label: 'Personajes', icon: <User size={16}/> },
                  { id: ViewState.IMAGE_GEN, label: 'Imágenes', icon: <Palette size={16}/> },
                  { id: ViewState.GENERATOR, label: 'Video', icon: <Video size={16}/> },
                  { id: ViewState.VIVIDEO, label: 'ViVideo', icon: <Share2 size={16}/> },
                  { id: ViewState.CHAT, label: 'Chat AI', icon: <MessageSquare size={16}/> },
              ].map(item => (
                  <button 
                    key={item.id}
                    onClick={() => setView(item.id)}
                    className={`px-3 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-1.5 ${view === item.id ? 'bg-indigo-100 text-indigo-700 shadow-sm' : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600'}`}
                  >
                    {item.icon} {item.label}
                  </button>
              ))}
              
              {!apiKeySelected && (
                <Button variant="primary" onClick={handleSelectKey} size="sm" className="ml-2 animate-pulse">
                  Conectar Llave
                </Button>
              )}
            </div>

            <div className="md:hidden">
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-slate-500 hover:text-indigo-600 p-2">
                {mobileMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 h-[calc(100vh-64px)] overflow-hidden relative z-10">
        
        {errorMessage && (
          <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 shadow-lg animate-fade-in z-20 relative">
            <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} />
            <div className="flex-1">
              <p className="text-red-800 font-medium text-sm">{errorMessage}</p>
            </div>
            <button onClick={() => setErrorMessage(null)} className="text-red-400 hover:text-red-600"><X size={18} /></button>
          </div>
        )}

        <div className={`h-full ${view === ViewState.CHAT ? '' : 'overflow-y-auto pb-20'}`}>

        {/* VIEW: LIBRARY */}
        {view === ViewState.LIBRARY && (
          <div className="animate-fade-in">
            <div className="text-center mb-10">
              <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-4 tracking-tighter">
                Veo <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">Mejores Prompts</span>
              </h1>
              <p className="text-slate-500 text-lg max-w-2xl mx-auto font-medium">Explora nuestra colección visual. ¡Todo lo que ves, lo puedes crear!</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PROMPT_LIBRARY.map((prompt) => (
                <PromptCard 
                  key={prompt.id} 
                  prompt={prompt} 
                  onUse={usePromptFromLibrary} 
                  onAppend={appendPromptFromLibrary}
                />
              ))}
            </div>
          </div>
        )}

        {/* VIEW: CHARACTERS */}
        {view === ViewState.CHARACTERS && (
          <div className="max-w-6xl mx-auto animate-fade-in h-full flex flex-col md:flex-row gap-6">
             {/* Left Column */}
             <div className="md:w-1/3 bg-white border border-slate-200 rounded-3xl p-6 flex flex-col shadow-xl">
                <div className="mb-4">
                  <h2 className="text-xl font-bold text-slate-800 mb-3 flex items-center gap-2">
                    <User size={24} className="text-indigo-600"/> Mis Personajes
                  </h2>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                     <input 
                       value={newCharName}
                       onChange={(e) => setNewCharName(e.target.value)}
                       placeholder="Nombre del personaje..."
                       className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm text-slate-800 mb-3 focus:ring-2 focus:ring-indigo-500 outline-none"
                     />
                     <Button onClick={() => charFileInputRef.current?.click()} size="sm" className="w-full" icon={<Plus size={16}/>}>Subir Imagen</Button>
                     <input type="file" ref={charFileInputRef} className="hidden" accept="image/*" onChange={handleCharacterUpload}/>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                   {characters.length === 0 && (
                     <div className="text-center text-slate-400 py-10">
                       <User size={48} className="mx-auto mb-2 opacity-20"/>
                       <p className="text-sm font-medium">Aún no hay nadie aquí.</p>
                     </div>
                   )}
                   {characters.map(char => (
                     <div 
                        key={char.id}
                        onClick={() => setSelectedCharacterId(char.id)}
                        className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer border-2 transition-all shadow-sm ${selectedCharacterId === char.id ? 'bg-indigo-50 border-indigo-500 shadow-indigo-100' : 'bg-white border-slate-100 hover:border-indigo-200'}`}
                     >
                        <img src={char.image.preview} alt={char.name} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md"/>
                        <div className="flex-1 min-w-0">
                           <h4 className="text-sm font-bold text-slate-800 truncate">{char.name}</h4>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); deleteCharacter(char.id); }} className="text-slate-400 hover:text-red-500 p-2"><Trash2 size={16}/></button>
                     </div>
                   ))}
                </div>
             </div>
             {/* Right Column */}
             <div className="md:w-2/3 bg-white border border-slate-200 rounded-3xl p-6 flex flex-col shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none"><Shirt size={200} className="text-indigo-900"/></div>
                <h2 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-2 relative z-10">
                   <Shirt size={28} className="text-pink-500"/> Probador Virtual
                </h2>
                {!selectedCharacterId ? (
                   <div className="flex-1 flex flex-col items-center justify-center text-slate-400 relative z-10">
                      <Shirt size={64} className="mb-4 opacity-20"/>
                      <p className="font-medium">Selecciona un personaje para comenzar el cambio de look.</p>
                   </div>
                ) : (
                   <div className="flex-1 flex flex-col relative z-10">
                      <div className="flex gap-6 mb-8">
                         <div className="w-1/3">
                            <div className="aspect-square rounded-2xl overflow-hidden border-4 border-white shadow-lg relative group">
                               <img src={characters.find(c => c.id === selectedCharacterId)?.image.preview} className="w-full h-full object-cover"/>
                               <div className="absolute inset-0 bg-indigo-900/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Button size="sm" onClick={() => handleAnimateCharacter(characters.find(c => c.id === selectedCharacterId)!)} icon={<Video size={14}/>}>Animar</Button>
                               </div>
                            </div>
                            <p className="text-center text-sm font-bold text-slate-500 mt-2">Original</p>
                         </div>
                         <div className="flex items-center justify-center"><Wand2 size={32} className="text-indigo-500 animate-spin-slow"/></div>
                         <div className="w-1/3">
                             <div className="aspect-square rounded-2xl overflow-hidden border-4 border-indigo-100 shadow-lg relative bg-slate-50 flex items-center justify-center">
                                {isGeneratingImage ? <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div> : generatedImage ? <img src={generatedImage} className="w-full h-full object-cover"/> : <span className="text-xs text-slate-400 font-medium text-center px-4">Elige un estilo abajo</span>}
                                {generatedImage && !isGeneratingImage && (
                                  <div className="absolute inset-x-0 bottom-0 p-3 bg-white/90 backdrop-blur-sm flex justify-center"><Button size="sm" onClick={handleAnimateGeneratedImage} icon={<Film size={14}/>} className="w-full text-xs">Animar Resultado</Button></div>
                                )}
                             </div>
                             <p className="text-center text-sm font-bold text-indigo-500 mt-2">Nuevo Look</p>
                         </div>
                      </div>
                      <div className="bg-slate-50 rounded-2xl p-5 flex-1 border border-slate-100">
                         <div className="flex gap-6 mb-4 border-b border-slate-200 pb-2">
                            <button onClick={() => setClothingGender('male')} className={`text-sm font-bold pb-2 transition-colors ${clothingGender === 'male' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}>Masculina</button>
                            <button onClick={() => setClothingGender('female')} className={`text-sm font-bold pb-2 transition-colors ${clothingGender === 'female' ? 'text-pink-500 border-b-2 border-pink-500' : 'text-slate-400 hover:text-slate-600'}`}>Femenina</button>
                         </div>
                         <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                            {CLOTHING_LIBRARY.filter(c => c.gender === clothingGender).map(item => (
                               <button key={item.id} onClick={() => handleTryOnClothing(item)} className="bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-xl p-3 flex flex-col items-center gap-2 transition-all hover:-translate-y-1 shadow-sm hover:shadow-md">
                                  <span className="text-3xl">{item.emoji}</span>
                                  <span className="text-[10px] font-bold text-slate-600 text-center leading-tight">{item.label}</span>
                               </button>
                            ))}
                         </div>
                      </div>
                   </div>
                )}
             </div>
          </div>
        )}

        {/* VIEW: IMAGE GEN */}
        {view === ViewState.IMAGE_GEN && (
            <div className="max-w-4xl mx-auto animate-fade-in">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl h-full flex flex-col">
                        <h2 className="text-2xl font-black text-slate-800 mb-4 flex items-center gap-2"><Palette className="text-indigo-500"/> Concept Art</h2>
                        <textarea value={currentPrompt} onChange={(e) => setCurrentPrompt(e.target.value)} placeholder="Describe tu visión..." className="w-full flex-1 bg-slate-50 border border-slate-200 rounded-2xl p-5 text-slate-800 resize-none mb-4 focus:ring-2 focus:ring-indigo-500 outline-none text-lg font-medium" />
                        <div className="flex justify-end gap-3">
                            <Button onClick={handleEnhancePrompt} variant="secondary" icon={<Wand2 size={16}/>} isLoading={isEnhancing}>Mejorar</Button>
                            <Button onClick={handleGenerateImage} isLoading={isGeneratingImage} icon={<ImageIcon size={18}/>}>Generar</Button>
                        </div>
                    </div>
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl flex items-center justify-center p-4 min-h-[400px] relative overflow-hidden">
                        <div className="absolute inset-0 bg-slate-50 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px] opacity-50"></div>
                        {isGeneratingImage ? (
                            <div className="text-center relative z-10">
                                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                                <p className="text-slate-500 font-medium animate-pulse">Materializando idea...</p>
                            </div>
                        ) : generatedImage ? (
                            <div className="w-full h-full flex flex-col gap-4 relative z-10">
                                <img src={generatedImage} alt="Generada" className="w-full object-contain rounded-2xl shadow-2xl flex-1 border-4 border-white" />
                                <Button onClick={handleAnimateGeneratedImage} className="w-full shadow-lg" icon={<Film size={20} />}>Animar (Video)</Button>
                            </div>
                        ) : (
                            <div className="text-center text-slate-400 relative z-10">
                                <ImageIcon size={64} className="mx-auto mb-4 opacity-30"/>
                                <p className="font-medium">El lienzo está vacío.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )}

        {/* VIEW: BUILDER */}
        {view === ViewState.BUILDER && (
          <div className="max-w-3xl mx-auto animate-fade-in">
            <div className="bg-white border border-slate-200 p-8 rounded-3xl shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
              <label className="block text-xl font-bold text-slate-800 mb-3">Tu idea maestra</label>
              <textarea value={currentPrompt} onChange={(e) => setCurrentPrompt(e.target.value)} placeholder="Ej: Un gato con gafas de sol..." className="w-full h-40 bg-slate-50 border border-slate-200 rounded-2xl p-5 text-slate-800 mb-6 text-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
              <div className="flex justify-end"><Button onClick={handleEnhancePrompt} isLoading={isEnhancing} icon={<Wand2 size={20} />}>Magia AI</Button></div>
              {enhancedPrompt && (
                <div className="mt-8 pt-8 border-t border-slate-100">
                  <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-2xl text-indigo-900 text-sm font-mono shadow-inner">{enhancedPrompt}</div>
                  <div className="mt-4 flex justify-end"><Button variant="secondary" onClick={() => { setEnhancedPrompt(enhancedPrompt); setView(ViewState.GENERATOR); }} icon={<Video size={20} />}>Usar</Button></div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW: GENERATOR */}
        {view === ViewState.GENERATOR && (
          <div className="max-w-5xl mx-auto animate-fade-in">
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6">
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-lg">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><Video size={20} className="text-indigo-500"/> Formato</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <button onClick={() => setVideoConfig({...videoConfig, aspectRatio: '16:9'})} className={`p-3 rounded-xl text-sm font-bold border transition-all ${videoConfig.aspectRatio === '16:9' ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-300'}`}>16:9</button>
                      <button onClick={() => setVideoConfig({...videoConfig, aspectRatio: '9:16'})} className={`p-3 rounded-xl text-sm font-bold border transition-all ${videoConfig.aspectRatio === '9:16' ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-300'}`}>9:16</button>
                    </div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-lg">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><Music size={20} className="text-pink-500"/> Audio</h3>
                      <input type="checkbox" checked={audioConfig.enabled} onChange={(e) => setAudioConfig({...audioConfig, enabled: e.target.checked})} className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"/>
                    </div>
                    {audioConfig.enabled && (
                      <div className="grid grid-cols-2 gap-3">
                          <button onClick={() => setAudioConfig({...audioConfig, type: 'voice'})} className={`p-3 rounded-xl text-sm font-bold border ${audioConfig.type === 'voice' ? 'bg-pink-50 text-pink-600 border-pink-200' : 'bg-slate-50 border-slate-200'}`}>Voz</button>
                          <button onClick={() => setAudioConfig({...audioConfig, type: 'sound'})} className={`p-3 rounded-xl text-sm font-bold border ${audioConfig.type === 'sound' ? 'bg-pink-50 text-pink-600 border-pink-200' : 'bg-slate-50 border-slate-200'}`}>FX</button>
                      </div>
                    )}
                  </div>
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-lg">
                     <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2"><ImageIcon size={20} className="text-emerald-500"/> Imagen Base</h3>
                    {!uploadedImage ? (
                      <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors">
                        <Upload className="text-slate-400 mb-2" size={32} />
                        <span className="text-sm font-medium text-slate-500">Subir referencia</span>
                        <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden"/>
                      </div>
                    ) : (
                      <div className="relative rounded-2xl overflow-hidden group shadow-md border border-slate-200">
                        <img src={uploadedImage.preview} className="w-full h-40 object-cover"/>
                        <button onClick={(e) => { e.stopPropagation(); clearImage(); }} className="absolute top-2 right-2 bg-white/90 p-2 rounded-full text-red-500 hover:text-red-600 shadow-sm"><Trash2 size={16} /></button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-2xl relative">
                    <div className="flex justify-between items-center mb-3">
                        <label className="text-lg font-bold text-slate-800">Prompt Final</label>
                        <button onClick={handleClearPrompt} className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1 font-bold"><Eraser size={14}/> LIMPIAR</button>
                    </div>
                    <div className="relative">
                        <textarea value={enhancedPrompt || currentPrompt} onChange={(e) => { setEnhancedPrompt(e.target.value); setCurrentPrompt(e.target.value); }} className="w-full h-32 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 mb-6 resize-none focus:ring-2 focus:ring-indigo-500 outline-none shadow-inner" placeholder="Escribe aquí..." />
                        <div className="absolute bottom-8 right-4"><Button variant="ghost" size="sm" onClick={handleSmartAction} isLoading={isEnhancing} icon={<Sparkles size={16} className="text-amber-500"/>}>Inspirar</Button></div>
                    </div>
                    <div className="mb-8 flex flex-wrap gap-2">
                        {IMAGE_STYLES.map((style) => (
                          <button key={style.id} onClick={() => applyImageStyle(style.prompt)} className="px-3 py-1.5 bg-white text-xs font-bold rounded-full border border-slate-200 text-slate-600 hover:border-indigo-500 hover:text-indigo-600 shadow-sm transition-all">{style.emoji} {style.label}</button>
                        ))}
                    </div>
                    <Button onClick={handleGenerateVideo} isLoading={isGenerating} disabled={!apiKeySelected} className="w-full text-lg py-4 shadow-xl hover:scale-[1.01] transition-transform" size="lg" icon={<Play size={24} />}>
                      {isGenerating ? 'Generando Magia...' : 'GENERAR VIDEO'}
                    </Button>
                  </div>
                  {generatedVideoUri && !isGenerating && (
                    <div className="animate-fade-in bg-white border-2 border-green-100 p-8 rounded-3xl shadow-2xl">
                       <div className="flex justify-between items-center mb-6">
                           <h3 className="text-xl font-black text-slate-800 flex items-center gap-2"><CheckCircle className="text-green-500" size={24} /> ¡Listo!</h3>
                       </div>
                       <div className="mb-6"><VideoPlayer uri={generatedVideoUri} audioUri={generatedAudioUri} prompt={enhancedPrompt || currentPrompt} /></div>
                       <div className="flex justify-end pt-4 border-t border-slate-100">
                           <Button onClick={handlePublishToViVideo} className="bg-gradient-to-r from-pink-500 to-violet-600 hover:from-pink-600 hover:to-violet-700 border-0 shadow-lg text-white" icon={<Share2 size={20} />}>Publicar</Button>
                       </div>
                    </div>
                  )}
                </div>
             </div>
          </div>
        )}

        {/* VIEW: VIVIDEO */}
        {view === ViewState.VIVIDEO && (
            <div className="max-w-xl mx-auto animate-fade-in pb-20">
                <div className="flex items-center justify-between mb-8 bg-white/50 backdrop-blur-sm p-4 rounded-2xl border border-white/50 shadow-sm sticky top-20 z-10">
                    <h1 className="text-3xl font-black italic bg-clip-text text-transparent bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500">ViVideo Feed</h1>
                    <div className="text-sm font-bold text-slate-500 bg-white px-3 py-1 rounded-full shadow-sm">{socialFeed.length} posts</div>
                </div>
                <div className="space-y-10">
                    {socialFeed.map((post) => (
                        <div key={post.id} className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-xl hover:shadow-2xl transition-shadow relative">
                            <div className="p-4 flex items-center justify-between border-b border-slate-50">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white shadow-md">
                                      {post.author[0]}
                                  </div>
                                  <div>
                                      <h4 className="text-sm font-bold text-slate-800">{post.author}</h4>
                                      <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wide">{new Date(post.timestamp).toLocaleDateString()}</p>
                                  </div>
                                </div>
                                <button onClick={() => handleRemixPost(post)} className="text-xs bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 px-4 py-2 rounded-full flex items-center gap-2 font-bold border border-slate-200 transition-colors">
                                  <Repeat size={14} /> Remix
                                </button>
                            </div>
                            <div className="bg-slate-50">
                                {post.videoUri.startsWith('placeholder') ? (
                                    <div className="aspect-video flex items-center justify-center text-slate-300">
                                        <div className="text-center"><Video size={64} className="mx-auto mb-2 opacity-50"/><p className="text-sm font-medium">Ejemplo</p></div>
                                    </div>
                                ) : (
                                    <VideoPlayer uri={post.videoUri} audioUri={post.audioUri} prompt={post.prompt} />
                                )}
                            </div>
                            <div className="px-5 py-4">
                                <p className="text-sm text-slate-600 font-medium leading-relaxed">"{post.prompt}"</p>
                            </div>
                            <div className="p-4 bg-slate-50 flex items-center justify-around border-t border-slate-100">
                                <button onClick={(e) => triggerReaction('heart', e)} className="flex flex-col items-center gap-1 group/btn p-2 rounded-2xl hover:bg-white transition-colors">
                                    <Heart className="text-red-400 group-hover/btn:fill-red-500 group-hover/btn:text-red-500 transition-colors transform group-active/btn:scale-75" size={24} />
                                </button>
                                <button onClick={(e) => triggerReaction('star', e)} className="flex flex-col items-center gap-1 group/btn p-2 rounded-2xl hover:bg-white transition-colors">
                                    <Star className="text-yellow-400 group-hover/btn:fill-yellow-500 group-hover/btn:text-yellow-500 transition-colors transform group-active/btn:scale-75" size={24} />
                                </button>
                                <button onClick={(e) => triggerReaction('note', e)} className="flex flex-col items-center gap-1 group/btn p-2 rounded-2xl hover:bg-white transition-colors">
                                    <Music className="text-violet-400 group-hover/btn:text-violet-600 transition-colors transform group-active/btn:scale-75" size={24} />
                                </button>
                                <button onClick={(e) => triggerReaction('fruit', e)} className="flex flex-col items-center gap-1 group/btn p-2 rounded-2xl hover:bg-white transition-colors">
                                    <Apple className="text-green-500 group-hover/btn:fill-green-600 group-hover/btn:text-green-600 transition-colors transform group-active/btn:scale-75" size={24} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {/* VIEW: CHAT */}
        {view === ViewState.CHAT && (
          <div className="flex flex-col h-full bg-white rounded-3xl overflow-hidden border border-slate-200 max-w-4xl mx-auto animate-fade-in shadow-2xl relative z-20">
            <div className="bg-white/95 backdrop-blur p-5 border-b border-slate-100 flex items-center justify-between shadow-sm z-10 sticky top-0">
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 p-3 rounded-2xl shadow-lg"><MessageSquare size={24} className="text-white" /></div>
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">Sala de Creación</h3>
                  <p className="text-xs font-bold text-emerald-500 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 block animate-pulse"></span> ONLINE</p>
                </div>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
              {chatMessages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-5 rounded-3xl text-sm font-medium leading-relaxed shadow-sm ${msg.sender === 'user' ? 'bg-indigo-600 text-white rounded-br-sm' : 'bg-white text-slate-700 border border-slate-200 rounded-bl-sm'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isChatSending && <div className="text-slate-400 text-xs ml-8 font-bold animate-pulse">VeoMate está pensando...</div>}
              <div ref={chatEndRef} />
            </div>
            <div className="bg-white p-5 border-t border-slate-100">
               <div className="flex gap-3 items-end">
                 <textarea value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Escribe tu mensaje..." className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 text-sm resize-none focus:ring-2 focus:ring-indigo-500 outline-none shadow-inner" rows={1}/>
                 <Button onClick={handleSendMessage} disabled={!chatInput.trim() || isChatSending} className="h-[54px] w-[54px] rounded-2xl shadow-md" icon={<Send size={20} />}></Button>
               </div>
            </div>
          </div>
        )}

        </div>
      </main>
    </div>
  );
};

export default App;