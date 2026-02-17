import React, { useState } from 'react';
import { Play, Trophy, Calendar, Zap, Target as TargetIcon, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { getTodaysDailyChallenge } from '../utils/gameUtils';
import { TARGET_CONFIG } from '../utils/gameUtils';

interface StartScreenProps {
  onStart: (isDailyChallenge: boolean) => void;
  onViewLeaderboard: () => void;
  highScore: number;
}

export function StartScreen({ onStart, onViewLeaderboard, highScore }: StartScreenProps) {
  const [showInstructions, setShowInstructions] = useState(false);
  const dailyChallenge = getTodaysDailyChallenge();

  const getDailyChallengeDescription = () => {
    switch (dailyChallenge.modifier) {
      case 'double_bombs':
        return 'Watch out! Double bomb spawn rate today 💣';
      case 'fast_spawn':
        return 'Lightning fast! Targets spawn twice as fast ⚡';
      case 'low_gravity':
        return 'Floating targets! They move slower 🎈';
      case 'speed_only':
        return 'Speed demons! Only speed targets spawn ⚡';
      default:
        return 'Special modifier active today!';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-2xl p-6 md:p-8 max-w-lg w-full shadow-2xl"
      >
        {/* Logo/Title */}
        <div className="text-center mb-6">
          <motion.div
            animate={{ rotate: [0, -10, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            className="text-6xl md:text-7xl mb-4"
          >
            🎯
          </motion.div>
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-2">
            Campus Clash
          </h1>
          <p className="text-lg text-gray-600 font-medium">Reflex Arena</p>
        </div>

        {/* High Score */}
        {highScore > 0 && (
          <div className="bg-gradient-to-r from-yellow-100 to-amber-100 rounded-lg p-4 mb-6 text-center border-2 border-yellow-300">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Trophy className="w-5 h-5 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-900">Your High Score</span>
            </div>
            <div className="text-3xl font-bold text-yellow-900">{highScore}</div>
          </div>
        )}

        {/* Daily Challenge */}
        {!dailyChallenge.completed && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onStart(true)}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl p-4 mb-3 transition-all shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Calendar className="w-6 h-6" />
                <div className="text-left">
                  <div className="font-bold">Daily Challenge</div>
                  <div className="text-sm opacity-90">{getDailyChallengeDescription()}</div>
                </div>
              </div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-sm font-bold">
                +100 pts
              </div>
            </div>
          </motion.button>
        )}

        {/* Play Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onStart(false)}
          className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-4 rounded-xl font-bold text-lg mb-3 transition-all shadow-lg flex items-center justify-center gap-3"
        >
          <Play className="w-6 h-6" />
          Start Game
        </motion.button>

        {/* Leaderboard Button */}
        <button
          onClick={onViewLeaderboard}
          className="w-full bg-gray-100 hover:bg-gray-200 text-gray-900 py-3 rounded-xl font-medium mb-4 transition-all flex items-center justify-center gap-2"
        >
          <Trophy className="w-5 h-5" />
          View Leaderboard
        </button>

        {/* Instructions Toggle */}
        <button
          onClick={() => setShowInstructions(!showInstructions)}
          className="w-full text-gray-600 hover:text-gray-900 py-2 font-medium transition-colors flex items-center justify-center gap-2"
        >
          <Info className="w-4 h-4" />
          {showInstructions ? 'Hide' : 'Show'} Instructions
        </button>

        {/* Instructions */}
        {showInstructions && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="mt-4 bg-gray-50 rounded-xl p-4 text-sm"
          >
            <h3 className="font-bold text-gray-900 mb-3">How to Play:</h3>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-xl">{TARGET_CONFIG.normal.emoji}</span>
                <span><strong>Normal Target:</strong> +10 points</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-xl">{TARGET_CONFIG.speed.emoji}</span>
                <span><strong>Speed Target:</strong> +20 points</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-xl">{TARGET_CONFIG.combo.emoji}</span>
                <span><strong>Combo Target:</strong> Increases multiplier!</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-xl">{TARGET_CONFIG.bomb.emoji}</span>
                <span><strong>Bomb:</strong> -15 points & resets combo</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-xl">{TARGET_CONFIG.golden.emoji}</span>
                <span><strong>Golden Target:</strong> Activates 10s bonus mode!</span>
              </li>
            </ul>
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-gray-600">
                <strong>Goal:</strong> Click as many targets as possible in 60 seconds! 
                Build combos for higher multipliers. Game gets harder over time! 🎮
              </p>
            </div>
          </motion.div>
        )}

        {/* Footer */}
        <div className="mt-6 text-center text-xs text-gray-500">
          <p>Version 1.0 • Tour Arcade</p>
        </div>
      </motion.div>
    </div>
  );
}
