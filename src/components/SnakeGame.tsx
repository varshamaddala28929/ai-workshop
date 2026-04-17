/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCcw, Gamepad2, AlertTriangle, Zap } from 'lucide-react';

interface SnakeGameProps {
  onScoreUpdate: (score: number) => void;
}

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };

export default function SnakeGame({ onScoreUpdate }: SnakeGameProps) {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [score, setScore] = useState(0);

  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const generateFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Don't spawn food on snake
      const onSnake = snake.some(segment => segment.x === newFood!.x && segment.y === newFood!.y);
      if (!onSnake) break;
    }
    setFood(newFood);
  }, [snake]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setIsGameOver(false);
    setIsPaused(false);
    setScore(0);
    onScoreUpdate(0);
    generateFood();
  };

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake(prevSnake => {
      const newHead = {
        x: (prevSnake[0].x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (prevSnake[0].y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      // Check collision with self
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check collision with food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => {
          const newScore = s + 10;
          onScoreUpdate(newScore);
          return newScore;
        });
        generateFood();
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isGameOver, isPaused, generateFood, onScoreUpdate]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
        case ' ':
          setIsPaused(p => !p);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    if (!isGameOver && !isPaused) {
      gameLoopRef.current = setInterval(moveSnake, 120);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [moveSnake, isGameOver, isPaused]);

  return (
    <div className="relative w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] bg-black grid select-none"
         style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`, gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)` }}>
      
      {/* GRID_CELL_STRUCTURE */}
      <div className="absolute inset-0 pointer-events-none opacity-20" 
           style={{ 
             backgroundImage: 'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
             backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%`
           }} 
      />

      {/* PAYLOAD_TARGET */}
      <div 
        className="z-10 bg-[#ff00ff] shadow-[0_0_15px_#ff00ff] border border-white/40 animate-pulse"
        style={{ 
          gridColumnStart: food.x + 1, 
          gridRowStart: food.y + 1 
        }}
      />

      {/* NEURAL_PROBE_SEGMENTS */}
      {snake.map((segment, i) => (
        <div 
          key={i}
          className={`z-20 border-[1px] ${i === 0 ? 'bg-[#00ffff] border-white shadow-[0_0_20px_#00ffff]' : 'bg-[#00ffff]/40 border-[#00ffff]/20'}`}
          style={{ 
            gridColumnStart: segment.x + 1, 
            gridRowStart: segment.y + 1 
          }}
        >
          {i === 0 && <div className="w-full h-full bg-black/20 animate-ping" />}
        </div>
      ))}

      {/* OVERLAY_LAYERS: SYSTEM_INTERRUPT */}
      <AnimatePresence>
        {isGameOver && (
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 bg-black/90 flex flex-col items-center justify-center backdrop-blur-md border-4 border-[#ff00ff]/20"
          >
            <div className="absolute top-4 left-4 flex items-center gap-2 crt-text-magenta text-[8px] animate-pulse">
               <AlertTriangle size={10} /> CRITICAL_FAIL_DETECTION
            </div>
            <h2 className="text-3xl font-bold crt-text-magenta mb-4 glitch-text uppercase tracking-tighter" data-text="SYSTEM_HALT">SYSTEM_HALT</h2>
            <div className="font-mono text-[10px] text-white/40 mb-8 border-y-2 border-white/5 py-4 w-full text-center">
              DUMPING_SCORE: {score.toString().padStart(6, '0')}
            </div>
            <button 
              onClick={resetGame}
              className="px-8 py-3 bg-[#ff00ff] text-black font-bold hover:scale-105 active:scale-95 transition-transform flex items-center gap-4 crt-border"
            >
              <Zap size={18} fill="currentColor" /> REBOOT_SYSTEM
            </button>
          </motion.div>
        )}

        {isPaused && !isGameOver && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-30 bg-black/60 flex flex-col items-center justify-center cursor-pointer"
            onClick={() => setIsPaused(false)}
          >
            <div className="w-16 h-16 crt-border flex items-center justify-center bg-black/80 animate-pulse">
              <Gamepad2 className="crt-text-cyan w-8 h-8" />
            </div>
            <p className="mt-6 crt-text-cyan text-[10px] tracking-[0.5em] uppercase font-mono bg-black/80 px-4 py-1">
              PROMPT: [SPACE]_TO_RESUME
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
