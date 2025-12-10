import React, { useRef, useEffect, useState } from 'react';
import { Download, Volume2, VolumeX, Eye } from 'lucide-react';
import { Button } from './Button';
import { downloadVideoUrl } from '../services/geminiService';

interface VideoPlayerProps {
  uri: string;
  audioUri?: string | null;
  prompt: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ uri, audioUri, prompt }) => {
  const videoSrc = downloadVideoUrl(uri);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isMuted, setIsMuted] = useState(false);

  // Sync Audio with Video
  useEffect(() => {
    const video = videoRef.current;
    const audio = audioRef.current;

    if (video && audio && audioUri) {
      audio.src = audioUri;
      
      const onPlay = () => audio.play().catch(e => console.log("Audio play prevented", e));
      const onPause = () => audio.pause();
      const onSeek = () => { audio.currentTime = video.currentTime; };
      const onEnded = () => {
        audio.pause();
        audio.currentTime = 0;
      };
      const onVolumeChange = () => {
        audio.muted = video.muted; 
      };

      video.addEventListener('play', onPlay);
      video.addEventListener('pause', onPause);
      video.addEventListener('seeking', onSeek);
      video.addEventListener('seeked', onSeek);
      video.addEventListener('ended', onEnded);
      video.addEventListener('volumechange', onVolumeChange);

      return () => {
        video.removeEventListener('play', onPlay);
        video.removeEventListener('pause', onPause);
        video.removeEventListener('seeking', onSeek);
        video.removeEventListener('seeked', onSeek);
        video.removeEventListener('ended', onEnded);
        video.removeEventListener('volumechange', onVolumeChange);
      };
    }
  }, [audioUri, videoSrc]);

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
      if (audioRef.current) {
        audioRef.current.muted = videoRef.current.muted;
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-xl relative">
      <div className="relative aspect-video bg-slate-900 flex items-center justify-center group rounded-t-2xl overflow-hidden">
        <video 
          ref={videoRef}
          src={videoSrc} 
          controls={false}
          className="w-full h-full object-contain cursor-pointer"
          onClick={() => {
            if (videoRef.current?.paused) videoRef.current.play();
            else videoRef.current?.pause();
          }}
          playsInline
        />
        
        {/* Hidden Audio Element */}
        {audioUri && <audio ref={audioRef} preload="auto" />}

        {/* Custom Overlay Controls */}
        <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
           <button 
             onClick={(e) => { e.stopPropagation(); toggleMute(); }}
             className="p-2 bg-white/20 rounded-full text-white hover:bg-white/40 backdrop-blur-sm transition-colors"
           >
             {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
           </button>
        </div>
      </div>

      <div className="p-4 bg-white">
        <div className="flex justify-between items-start gap-4">
          <div className="flex-1">
            <h4 className="text-slate-800 font-bold mb-1 flex items-center gap-2">
              <Eye size={16} className="text-indigo-500"/> 
              Resultado Generado
              {audioUri && <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 rounded-full">+ Audio</span>}
            </h4>
            <p className="text-slate-500 text-xs line-clamp-2 mb-2 font-medium bg-slate-50 p-2 rounded-lg" title={prompt}>
              {prompt}
            </p>
          </div>
          
          <div className="flex gap-2">
            {audioUri && (
              <a href={audioUri} download="gemini-audio.wav">
                <Button variant="ghost" size="sm" icon={<Volume2 size={16} />}>
                  WAV
                </Button>
              </a>
            )}
            <a href={videoSrc} download="gemini-video.mp4" target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="sm" icon={<Download size={16} />}>
                MP4
              </Button>
            </a>
          </div>
        </div>
      </div>
      
      <div className="bg-slate-50 px-4 py-3 border-t border-slate-100 flex justify-center">
        <button 
          className="text-indigo-600 hover:text-indigo-800 text-xs uppercase tracking-wider font-bold flex items-center gap-1"
          onClick={() => {
             if (videoRef.current?.paused) videoRef.current.play();
             else videoRef.current?.pause();
          }}
        >
          <Eye size={14} className="animate-pulse"/> Ver / Pausar
        </button>
      </div>
    </div>
  );
};