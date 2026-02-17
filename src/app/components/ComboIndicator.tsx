import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame } from 'lucide-react';

interface ComboIndicatorProps {
  combo: number;
  multiplier: number;
}

export function ComboIndicator({ combo, multiplier }: ComboIndicatorProps) {
  if (combo === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ scale: 0, y: -20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0, y: -20 }}
        className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none z-40"
      >
        <motion.div
          animate={
            combo >= 10
              ? {
                  scale: [1, 1.2, 1],
                  rotate: [-5, 5, -5, 0],
                }
              : {}
          }
          transition={{ duration: 0.5, repeat: Infinity }}
          className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl px-8 py-6 shadow-2xl text-white text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            <Flame className="w-8 h-8" />
            <span className="text-6xl font-black">{combo}</span>
            <Flame className="w-8 h-8" />
          </div>
          <div className="text-2xl font-bold">COMBO!</div>
          <div className="text-lg mt-1 opacity-90">{multiplier.toFixed(1)}x Multiplier</div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
