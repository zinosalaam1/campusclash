import React from 'react';
import { GameStats } from '../types/game';
import { Trophy, Target, Zap, Flame } from 'lucide-react';

interface ScoreBoardProps {
  stats: GameStats;
}

export function ScoreBoard({ stats }: ScoreBoardProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4 mb-4">
      {/* Score */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-3 md:p-4 text-white shadow-lg">
        <div className="flex items-center gap-2 mb-1">
          <Trophy className="w-4 h-4 md:w-5 md:h-5" />
          <span className="text-xs md:text-sm font-medium opacity-90">Score</span>
        </div>
        <div className="text-2xl md:text-3xl font-bold">{stats.score}</div>
      </div>

      {/* Combo */}
      <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-3 md:p-4 text-white shadow-lg">
        <div className="flex items-center gap-2 mb-1">
          <Flame className="w-4 h-4 md:w-5 md:h-5" />
          <span className="text-xs md:text-sm font-medium opacity-90">Combo</span>
        </div>
        <div className="text-2xl md:text-3xl font-bold">{stats.combo}x</div>
      </div>

      {/* Multiplier */}
      <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-lg p-3 md:p-4 text-white shadow-lg">
        <div className="flex items-center gap-2 mb-1">
          <Zap className="w-4 h-4 md:w-5 md:h-5" />
          <span className="text-xs md:text-sm font-medium opacity-90">Multiplier</span>
        </div>
        <div className="text-2xl md:text-3xl font-bold">{stats.multiplier.toFixed(1)}x</div>
      </div>

      {/* Accuracy */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-3 md:p-4 text-white shadow-lg">
        <div className="flex items-center gap-2 mb-1">
          <Target className="w-4 h-4 md:w-5 md:h-5" />
          <span className="text-xs md:text-sm font-medium opacity-90">Accuracy</span>
        </div>
        <div className="text-2xl md:text-3xl font-bold">
          {stats.totalClicks === 0 ? 0 : Math.round((stats.successfulClicks / stats.totalClicks) * 100)}%
        </div>
      </div>
    </div>
  );
}
