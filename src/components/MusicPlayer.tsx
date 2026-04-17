/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  Activity,
  Radio
} from 'lucide-react';
import { motion } from 'motion/react';

const TRACKS = [
  {
    title: "NEURAL_LINK_SIG",
    artist: "DEEP_VOID_RES",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  },
  {
    title: "CYBER_WASTE_01",
    artist: "STATIC_EMITTER",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    title: "VOID_FREQ_MOD",
    artist: "NULL_POINTER_X",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [duration, setDuration] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setProgress(0);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setProgress(0);
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (progressRef.current && audioRef.current) {
      const rect = progressRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const pct = x / rect.width;
      audioRef.current.currentTime = pct * audioRef.current.duration;
    }
  };

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-[200px_1fr_200px] items-center gap-12 font-mono">
      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleNext}
      />
      
      {/* SIGNAL_INFO */}
      <div className="flex items-center gap-4 border-r border-[#00ffff]/20 pr-8">
        <div className="relative">
          <div className="w-12 h-12 crt-border flex items-center justify-center bg-black overflow-hidden relative">
            <Radio className={`w-6 h-6 ${isPlaying ? 'crt-text-magenta animate-pulse' : 'text-white/20'}`} />
            {isPlaying && (
               <motion.div 
                 animate={{ opacity: [0, 1, 0] }}
                 transition={{ duration: 0.1, repeat: Infinity }}
                 className="absolute inset-0 bg-[#ff00ff]/10"
               />
            )}
          </div>
        </div>
        <div className="flex flex-col">
          <h3 className="font-bold text-xs truncate w-32 tracking-wider glitch-text uppercase crt-text-cyan" data-text={currentTrack.title}>
            {currentTrack.title}
          </h3>
          <p className="text-[#ff00ff] text-[8px] uppercase tracking-[0.2em] opacity-60">SRCE: {currentTrack.artist}</p>
        </div>
      </div>

      {/* FREQUENCY_MODULATOR */}
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-12">
          <button onClick={handlePrev} className="text-[#ff00ff]/40 hover:text-[#ff00ff] transition-colors">
            <SkipBack size={18} />
          </button>
          <button 
            onClick={togglePlay}
            className="w-14 h-14 crt-border bg-black text-[#00ffff] flex items-center justify-center hover:scale-105 active:scale-95 transition-transform group"
          >
            {isPlaying ? 
              <Pause size={28} fill="currentColor" className="group-hover:animate-pulse" /> : 
              <Play size={28} fill="currentColor" className="ml-1 group-hover:animate-pulse" />
            }
          </button>
          <button onClick={handleNext} className="text-[#ff00ff]/40 hover:text-[#ff00ff] transition-colors">
            <SkipForward size={18} />
          </button>
        </div>
        
        <div className="flex items-center gap-4 w-full px-4">
          <span className="text-[8px] text-[#00ffff]/40 w-10 text-right">{formatTime(audioRef.current?.currentTime || 0)}</span>
          <div 
            ref={progressRef}
            onClick={handleProgressClick}
            className="flex-1 h-3 bg-[#00ffff]/10 border border-[#00ffff]/20 relative cursor-pointer overflow-hidden"
          >
            <div 
              className="absolute top-0 left-0 h-full bg-[#00ffff] shadow-[0_0_10px_#00ffff]"
              style={{ width: `${progress}%` }}
            />
            {/* PROGRESS_GLITCH_ARTIFACT */}
            <motion.div 
              animate={{ x: ['-20%', '120%'] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="absolute top-0 w-8 h-full bg-white/10 blur-sm pointer-events-none"
            />
          </div>
          <span className="text-[8px] text-[#00ffff]/40 w-10">{formatTime(duration)}</span>
        </div>
      </div>

      {/* TELEMETRY_FEEDback */}
      <div className="hidden md:flex items-center justify-end gap-10">
        <div className="flex items-end gap-[2px] h-8 border-x border-[#ff00ff]/20 px-4 group">
          {[...Array(12)].map((_, i) => (
            <motion.div 
              key={i}
              animate={{ 
                height: isPlaying ? [4, 32, 8, 24, 12][(i + Math.floor(Math.random() * 5)) % 5] : 2 
              }}
              transition={{ repeat: Infinity, duration: 0.1, ease: "steps(4)" }}
              className="w-1 bg-[#ff00ff] group-hover:bg-[#00ffff]"
            />
          ))}
        </div>
        <div className="flex items-center gap-3">
          <div className="text-[8px] text-[#ff00ff]/60 uppercase tracking-widest">Gain</div>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-20 h-[2px] bg-[#ff00ff]/20 appearance-none cursor-pointer accent-[#ff00ff]"
          />
        </div>
      </div>
    </div>
  );
}
