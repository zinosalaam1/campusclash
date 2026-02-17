import React, { useState } from 'react';
import { GameStats, LeaderboardEntry } from '../types/game';
import { calculateAccuracy, calculateFinalScore } from '../utils/gameUtils';
import { Trophy, Target, Flame, TrendingUp, Play, List } from 'lucide-react';
import { motion } from 'motion/react';

interface GameOverModalProps {
  stats: GameStats;
  highScore: number;
  onPlayAgain: () => void;
  onViewLeaderboard: () => void;
}

export function GameOverModal({ stats, highScore, onPlayAgain, onViewLeaderboard }: GameOverModalProps) {
  const finalScore = calculateFinalScore(stats);
  const accuracy = calculateAccuracy(stats.successfulClicks, stats.totalClicks);
  const isNewHighScore = finalScore > highScore;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
    >
      <motion.div
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl"
      >
        <div className="text-center mb-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-block mb-4"
          >
            <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto">
              <Trophy className="w-10 h-10 md:w-12 md:h-12 text-white" />
            </div>
          </motion.div>
          
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Game Over!</h2>
          
          {isNewHighScore && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4 }}
              className="inline-flex items-center gap-2 bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full text-sm font-medium mb-4"
            >
              <TrendingUp className="w-4 h-4" />
              New High Score!
            </motion.div>
          )}
        </div>

        {/* Final Score */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 mb-6 text-white text-center">
          <div className="text-sm font-medium opacity-90 mb-1">Final Score</div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 150 }}
            className="text-5xl md:text-6xl font-bold"
          >
            {finalScore}
          </motion.div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-gray-100 rounded-lg p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Flame className="w-4 h-4 text-purple-600" />
              <span className="text-xs text-gray-600 font-medium">Peak Combo</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.peakCombo}</div>
          </div>

          <div className="bg-gray-100 rounded-lg p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Target className="w-4 h-4 text-green-600" />
              <span className="text-xs text-gray-600 font-medium">Accuracy</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{accuracy}%</div>
          </div>
        </div>

        {/* Score Breakdown */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6 text-sm">
          <div className="font-medium text-gray-700 mb-2">Score Breakdown</div>
          <div className="space-y-1 text-gray-600">
            <div className="flex justify-between">
              <span>Base Score:</span>
              <span className="font-medium">{stats.score}</span>
            </div>
            <div className="flex justify-between">
              <span>Combo Bonus ({stats.peakCombo} × 5):</span>
              <span className="font-medium">+{stats.peakCombo * 5}</span>
            </div>
            {accuracy > 80 && (
              <div className="flex justify-between text-green-600">
                <span>Accuracy Bonus:</span>
                <span className="font-medium">+50</span>
              </div>
            )}
            <div className="border-t border-gray-300 mt-2 pt-2 flex justify-between font-bold text-gray-900">
              <span>Total:</span>
              <span>{finalScore}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onPlayAgain}
            className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            <Play className="w-5 h-5" />
            Play Again
          </button>
          <button
            onClick={onViewLeaderboard}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
          >
            <List className="w-5 h-5" />
            Leaderboard
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
