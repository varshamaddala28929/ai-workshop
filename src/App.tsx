/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Gamepad2, Database } from 'lucide-react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem('glitch-snake-high-score');
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  const handleScoreUpdate = (newScore: number) => {
    setScore(newScore);
    if (newScore > highScore) {
      setHighScore(newScore);
      localStorage.setItem('glitch-snake-high-score', newScore.toString());
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#00ffff] font-pixel selection:bg-[#ff00ff]/30 overflow-hidden flex flex-col relative">
      {/* SYSTEM OVERLAYS */}
      <div className="noise-overlay" />
      <div className="scanline" />
      
      {/* GRID BACKGROUND */}
      <div className="fixed inset-0 pointer-events-none opacity-20" 
           style={{ 
             backgroundImage: 'linear-gradient(to right, #00ffff 1px, transparent 1px), linear-gradient(to bottom, #00ffff 1px, transparent 1px)',
             backgroundSize: '40px 40px'
           }} 
      />

      {/* HEADER: NEURAL INTERFACE */}
      <header className="relative z-10 p-4 flex justify-between items-center border-b-2 border-[#ff00ff] bg-black/80 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 crt-border flex items-center justify-center bg-black">
            <Database className="crt-text-magenta w-6 h-6 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold tracking-widest glitch-text uppercase" data-text="NEURAL_SNAKE_V0.4">
              NEURAL_SNAKE_V0.4
            </h1>
            <span className="text-[8px] font-mono text-[#ff00ff] leading-none uppercase tracking-[0.4em]">Subroutine: Active</span>
          </div>
        </div>

        <div className="flex gap-12 items-center">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-[#ff00ff] uppercase tracking-widest font-mono">Current_Data</span>
            <span className="text-2xl crt-text-cyan leading-tight">{score.toString().padStart(6, '0')}</span>
          </div>
          <div className="flex flex-col items-end border-l-2 border-[#ff00ff]/20 pl-12">
            <span className="text-[10px] text-[#ff00ff] uppercase tracking-widest font-mono">Max_Payload</span>
            <span className="text-2xl crt-text-magenta leading-tight">{highScore.toString().padStart(6, '0')}</span>
          </div>
        </div>
      </header>

      {/* MAIN: EXECUTION CHAMBER */}
      <main className="flex-1 relative z-10 flex flex-col items-center justify-center p-4 gap-12">
        <div className="relative group">
          {/* CRITICAL DATA FRAME */}
          <div className="absolute -inset-2 border-2 border-[#00ffff]/20 animate-pulse pointer-events-none"></div>
          <div className="absolute -inset-4 border border-[#ff00ff]/10 pointer-events-none"></div>
          
          <div className="relative bg-black crt-border overflow-hidden">
            <SnakeGame onScoreUpdate={handleScoreUpdate} />
          </div>
        </div>
        
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-8 text-[10px] uppercase tracking-[0.3em] font-mono crt-text-magenta">
            <span className="flex items-center gap-2">
              [USR_INP] ARROWS_TO_REDIRECT
            </span>
            <span className="flex items-center gap-2">
              [EXE_HLT] SPACE_TO_FREEZE
            </span>
          </div>
          <div className="w-64 h-[2px] bg-gradient-to-r from-transparent via-[#ff00ff] to-transparent opacity-30 mt-4" />
        </div>
      </main>

      {/* FOOTER: AUDIO DESYNCHRONIZER */}
      <footer className="relative z-10 p-6 border-t-2 border-[#00ffff] bg-black/90">
        <MusicPlayer />
      </footer>
    </div>
  );
}
