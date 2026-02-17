import React from 'react';
import { Target as TargetType } from '../types/game';
import { TARGET_CONFIG } from '../utils/gameUtils';
import { motion } from 'motion/react';

interface TargetProps {
  target: TargetType;
  onTargetClick: (targetId: string, targetType: TargetType['type']) => void;
  bonusMode: boolean;
}

export function Target({ target, onTargetClick, bonusMode }: TargetProps) {
  const config = TARGET_CONFIG[target.type];
  
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onTargetClick(target.id, target.type);
  };

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className="absolute cursor-pointer select-none"
      style={{
        left: `${target.x}px`,
        top: `${target.y}px`,
        width: `${target.size}px`,
        height: `${target.size}px`,
      }}
      onClick={handleClick}
    >
      <div
        className="relative w-full h-full rounded-full flex items-center justify-center shadow-lg transition-all"
        style={{
          backgroundColor: bonusMode && target.type !== 'bomb' ? '#fbbf24' : config.color,
          border: `3px solid ${bonusMode && target.type !== 'bomb' ? '#f59e0b' : 'white'}`,
        }}
      >
        <span className="text-2xl md:text-3xl">{config.emoji}</span>
        
        {/* Pulse animation ring */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            border: `2px solid ${config.color}`,
          }}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.8, 0, 0.8],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </div>
    </motion.div>
  );
}
