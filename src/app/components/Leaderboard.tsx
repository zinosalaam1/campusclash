import React, { useEffect, useState } from 'react';
import { Trophy, Medal, Target, Flame, X, ArrowLeft } from 'lucide-react';
import { LeaderboardEntry } from '../types/game';
import { getMockLeaderboard, STORAGE_KEYS } from '../utils/gameUtils';
import { motion } from 'motion/react';

interface LeaderboardProps {
  onClose: () => void;
  currentScore?: number;
}

export function Leaderboard({ onClose, currentScore }: LeaderboardProps) {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    // Get mock leaderboard and merge with local high score
    const mockData = getMockLeaderboard();
    const highScore = parseInt(localStorage.getItem(STORAGE_KEYS.HIGH_SCORE) || '0');
    
    let entries: LeaderboardEntry[] = mockData.map((entry, index) => ({
      ...entry,
      createdAt: new Date(),
    }));

    // Add current user's high score if it's good enough
    if (highScore > 0) {
      entries.push({
        id: 'you',
        name: 'You',
        score: highScore,
        accuracy: 90,
        comboPeak: 30,
        createdAt: new Date(),
      });
    }

    // Sort by score
    entries.sort((a, b) => b.score - a.score);
    entries = entries.slice(0, 10);

    setLeaderboard(entries);
  }, [currentScore]);

  const getMedalIcon = (index: number) => {
    if (index === 0) return <Trophy className="w-5 h-5 md:w-6 md:h-6 text-yellow-500" />;
    if (index === 1) return <Medal className="w-5 h-5 md:w-6 md:h-6 text-gray-400" />;
    if (index === 2) return <Medal className="w-5 h-5 md:w-6 md:h-6 text-orange-600" />;
    return <span className="text-sm md:text-base font-medium text-gray-500 w-6 text-center">{index + 1}</span>;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
    >
      <motion.div
        initial={{ scale: 0.9, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 50 }}
        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors md:hidden"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-2xl md:text-3xl font-bold flex-1 text-center md:text-left">
              🏆 Leaderboard
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors hidden md:block"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-blue-100 text-sm md:text-base text-center md:text-left">
            Top 10 Players - Campus Clash
          </p>
        </div>

        {/* Leaderboard List */}
        <div className="p-4 md:p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="space-y-3">
            {leaderboard.map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-center gap-3 md:gap-4 p-3 md:p-4 rounded-xl transition-all ${
                  entry.id === 'you'
                    ? 'bg-gradient-to-r from-blue-100 to-purple-100 border-2 border-blue-500 shadow-md'
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                {/* Rank */}
                <div className="flex items-center justify-center w-8 md:w-10">
                  {getMedalIcon(index)}
                </div>

                {/* Player Name */}
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-gray-900 text-sm md:text-base truncate">
                    {entry.name}
                    {entry.id === 'you' && (
                      <span className="ml-2 text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">
                        YOU
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 md:gap-4 text-xs text-gray-600 mt-1">
                    <span className="flex items-center gap-1">
                      <Target className="w-3 h-3" />
                      {entry.accuracy}%
                    </span>
                    <span className="flex items-center gap-1">
                      <Flame className="w-3 h-3" />
                      {entry.comboPeak}x
                    </span>
                  </div>
                </div>

                {/* Score */}
                <div className="text-right">
                  <div className="text-xl md:text-2xl font-bold text-gray-900">
                    {entry.score.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500">points</div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Empty State */}
          {leaderboard.length === 0 && (
            <div className="text-center py-12">
              <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No scores yet. Be the first!</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 bg-gray-50 text-center">
          <p className="text-xs md:text-sm text-gray-600">
            Play more to climb the ranks! 🎮
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
