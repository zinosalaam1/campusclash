import React from 'react';
import { Clock, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface TimerProps {
  timeLeft: number;
  bonusMode: boolean;
  bonusTimeLeft: number;
}

export function Timer({ timeLeft, bonusMode, bonusTimeLeft }: TimerProps) {
  const progress = (timeLeft / 60) * 100;
  const isLowTime = timeLeft <= 10;

  return (
    <div className="mb-4">
      {bonusMode ? (
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className="bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 rounded-lg p-4 shadow-lg"
        >
          <div className="flex items-center justify-center gap-3">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            >
              <Sparkles className="w-6 h-6 text-white" />
            </motion.div>
            <div className="text-white">
              <div className="text-sm font-medium">BONUS MODE!</div>
              <div className="text-2xl font-bold">{bonusTimeLeft}s</div>
            </div>
            <motion.div
              animate={{ rotate: [0, -360] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            >
              <Sparkles className="w-6 h-6 text-white" />
            </motion.div>
          </div>
        </motion.div>
      ) : (
        <div className="bg-white rounded-lg p-4 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Clock className={`w-5 h-5 ${isLowTime ? 'text-red-500' : 'text-gray-700'}`} />
              <span className="font-medium text-gray-700">Time Remaining</span>
            </div>
            <motion.span
              className={`text-3xl font-bold ${isLowTime ? 'text-red-500' : 'text-gray-900'}`}
              animate={isLowTime ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 0.5, repeat: isLowTime ? Infinity : 0 }}
            >
              {timeLeft}s
            </motion.span>
          </div>
          
          {/* Progress bar */}
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <motion.div
              className={`h-full ${isLowTime ? 'bg-red-500' : 'bg-blue-500'}`}
              initial={{ width: '100%' }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
