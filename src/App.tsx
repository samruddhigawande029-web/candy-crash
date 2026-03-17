/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCw, Star, Zap } from 'lucide-react';

const ROWS = 8;
const COLS = 8;
const CANDY_COLORS = [
  'bg-red-500',
  'bg-blue-500',
  'bg-green-500',
  'bg-yellow-400',
  'bg-purple-500',
  'bg-pink-500',
];

const CANDY_SHAPES = [
  'rounded-full',
  'rounded-lg',
  'rounded-sm rotate-45',
  'rounded-full scale-x-125',
  'rounded-full scale-y-125',
  'rounded-tr-3xl rounded-bl-3xl',
];

type Candy = {
  id: string;
  color: string;
  shape: string;
};

export default function App() {
  const [grid, setGrid] = useState<(Candy | null)[][]>([]);
  const [score, setScore] = useState(0);
  const [selectedCandy, setSelectedCandy] = useState<{ r: number; c: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [highScore, setHighScore] = useState(0);

  // Initialize grid
  const createGrid = useCallback(() => {
    const newGrid: (Candy | null)[][] = [];
    for (let r = 0; r < ROWS; r++) {
      newGrid[r] = [];
      for (let c = 0; c < COLS; c++) {
        const colorIndex = Math.floor(Math.random() * CANDY_COLORS.length);
        newGrid[r][c] = {
          id: Math.random().toString(36).substr(2, 9),
          color: CANDY_COLORS[colorIndex],
          shape: CANDY_SHAPES[colorIndex],
        };
      }
    }
    setGrid(newGrid);
    setScore(0);
    setIsProcessing(false);
  }, []);

  useEffect(() => {
    createGrid();
  }, [createGrid]);

  const checkMatches = useCallback((currentGrid: (Candy | null)[][]) => {
    const toRemove = new Set<string>();

    // Horizontal matches
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS - 2; c++) {
        const candy1 = currentGrid[r][c];
        const candy2 = currentGrid[r][c + 1];
        const candy3 = currentGrid[r][c + 2];
        if (candy1 && candy2 && candy3 && candy1.color === candy2.color && candy1.color === candy3.color) {
          toRemove.add(`${r},${c}`);
          toRemove.add(`${r},${c + 1}`);
          toRemove.add(`${r},${c + 2}`);
        }
      }
    }

    // Vertical matches
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS - 2; r++) {
        const candy1 = currentGrid[r][c];
        const candy2 = currentGrid[r + 1][c];
        const candy3 = currentGrid[r + 2][c];
        if (candy1 && candy2 && candy3 && candy1.color === candy2.color && candy1.color === candy3.color) {
          toRemove.add(`${r},${c}`);
          toRemove.add(`${r + 1},${c}`);
          toRemove.add(`${r + 2},${c}`);
        }
      }
    }

    return toRemove;
  }, []);

  const processMatches = useCallback(async () => {
    let currentGrid = [...grid.map(row => [...row])];
    let matches = checkMatches(currentGrid);
    
    if (matches.size === 0) {
      setIsProcessing(false);
      return;
    }

    setIsProcessing(true);

    while (matches.size > 0) {
      // Remove matches
      matches.forEach(pos => {
        const [r, c] = pos.split(',').map(Number);
        currentGrid[r][c] = null;
      });

      setScore(prev => prev + matches.size * 10);
      setGrid([...currentGrid]);
      await new Promise(resolve => setTimeout(resolve, 300));

      // Gravity
      for (let c = 0; c < COLS; c++) {
        let emptyRow = ROWS - 1;
        for (let r = ROWS - 1; r >= 0; r--) {
          if (currentGrid[r][c] !== null) {
            const temp = currentGrid[r][c];
            currentGrid[r][c] = null;
            currentGrid[emptyRow][c] = temp;
            emptyRow--;
          }
        }
        // Refill
        for (let r = emptyRow; r >= 0; r--) {
          const colorIndex = Math.floor(Math.random() * CANDY_COLORS.length);
          currentGrid[r][c] = {
            id: Math.random().toString(36).substr(2, 9),
            color: CANDY_COLORS[colorIndex],
            shape: CANDY_SHAPES[colorIndex],
          };
        }
      }

      setGrid([...currentGrid]);
      await new Promise(resolve => setTimeout(resolve, 300));
      matches = checkMatches(currentGrid);
    }

    setIsProcessing(false);
  }, [grid, checkMatches]);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
    }
  }, [score, highScore]);

  const handleCandyClick = async (r: number, c: number) => {
    if (isProcessing) return;

    if (!selectedCandy) {
      setSelectedCandy({ r, c });
    } else {
      const dist = Math.abs(r - selectedCandy.r) + Math.abs(c - selectedCandy.c);
      
      if (dist === 1) {
        // Try swap
        const newGrid = [...grid.map(row => [...row])];
        const temp = newGrid[r][c];
        newGrid[r][c] = newGrid[selectedCandy.r][selectedCandy.c];
        newGrid[selectedCandy.r][selectedCandy.c] = temp;

        const matches = checkMatches(newGrid);
        if (matches.size > 0) {
          setGrid(newGrid);
          setSelectedCandy(null);
          // Wait for swap animation
          setTimeout(() => processMatches(), 300);
        } else {
          // Invalid move - visual feedback (optional: animate back)
          setSelectedCandy(null);
        }
      } else {
        setSelectedCandy({ r, c });
      }
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white font-sans flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Background Glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-pink-900/20 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 w-full max-w-md flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center justify-between bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-2xl shadow-2xl">
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-widest text-neutral-400 font-semibold">Score</span>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
              <span className="text-3xl font-bold tracking-tighter">{score}</span>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-xs uppercase tracking-widest text-neutral-400 font-semibold">Best</span>
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-emerald-400" />
              <span className="text-xl font-bold text-neutral-200">{highScore}</span>
            </div>
          </div>
        </div>

        {/* Game Board Container */}
        <div className="relative aspect-square bg-white/5 backdrop-blur-xl border border-white/10 p-2 rounded-3xl shadow-2xl overflow-hidden">
          <div 
            className="grid grid-cols-8 grid-rows-8 gap-1 h-full w-full"
            style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, gridTemplateRows: `repeat(${ROWS}, 1fr)` }}
          >
            {grid.map((row, r) =>
              row.map((candy, c) => (
                <div
                  key={`${r}-${c}`}
                  className="relative cursor-pointer group"
                  onClick={() => handleCandyClick(r, c)}
                >
                  <AnimatePresence mode="popLayout">
                    {candy && (
                      <motion.div
                        key={candy.id}
                        layout
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ 
                          scale: selectedCandy?.r === r && selectedCandy?.c === c ? 1.1 : 1,
                          opacity: 1,
                          rotate: selectedCandy?.r === r && selectedCandy?.c === c ? [0, -5, 5, 0] : 0
                        }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ 
                          type: "spring", 
                          stiffness: 300, 
                          damping: 20,
                          rotate: { repeat: Infinity, duration: 0.5 }
                        }}
                        className={`w-full h-full flex items-center justify-center p-1`}
                      >
                        <div className={`w-full h-full ${candy.color} ${candy.shape} shadow-lg relative overflow-hidden group-hover:brightness-110 transition-all duration-200`}>
                          {/* Candy Shine */}
                          <div className="absolute top-1 left-1 w-1/3 h-1/3 bg-white/30 rounded-full blur-[2px]" />
                          {/* Inner Glow */}
                          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  {/* Selection Indicator */}
                  {selectedCandy?.r === r && selectedCandy?.c === c && (
                    <motion.div 
                      layoutId="selection"
                      className="absolute inset-0 border-2 border-white rounded-xl z-20 pointer-events-none shadow-[0_0_15px_rgba(255,255,255,0.5)]"
                    />
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-4">
          <button
            onClick={createGrid}
            className="flex-1 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 py-4 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 group"
          >
            <RefreshCw className="w-5 h-5 text-neutral-400 group-hover:rotate-180 transition-transform duration-500" />
            <span className="font-bold tracking-tight">New Game</span>
          </button>
          
          <div className="bg-white/5 backdrop-blur-md border border-white/10 px-6 rounded-2xl flex items-center gap-3">
            <Zap className={`w-5 h-5 ${isProcessing ? 'text-yellow-400 animate-pulse' : 'text-neutral-600'}`} />
            <span className="text-sm font-medium text-neutral-400">
              {isProcessing ? 'Matching...' : 'Ready'}
            </span>
          </div>
        </div>

        {/* Footer Info */}
        <div className="text-center">
          <p className="text-xs text-neutral-500 font-medium tracking-wide uppercase">
            Match 3 or more to score points
          </p>
        </div>
      </div>
    </div>
  );
}
