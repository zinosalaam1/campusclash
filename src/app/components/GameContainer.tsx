import React, { useReducer, useEffect, useRef, useCallback } from 'react';
import { GameState, GameStats, Target as TargetType, DailyChallenge } from '../types/game';
import { Target } from './Target';
import { ScoreBoard } from './ScoreBoard';
import { Timer } from './Timer';
import { ComboIndicator } from './ComboIndicator';
import { GameOverModal } from './GameOverModal';
import { 
  getRandomTargetType, 
  getRandomPosition, 
  GAME_CONFIG, 
  STORAGE_KEYS,
  calculateFinalScore,
  getTodaysDailyChallenge
} from '../utils/gameUtils';
import { motion } from 'motion/react';

interface GameContainerProps {
  onGameOver: (finalScore: number) => void;
  onViewLeaderboard: () => void;
  isDailyChallenge: boolean;
}

interface GameAction {
  type: 'START' | 'COUNTDOWN_TICK' | 'TICK' | 'SPAWN_TARGET' | 'TARGET_CLICKED' | 'TARGET_MISSED' | 
        'ACTIVATE_BONUS' | 'BONUS_TICK' | 'GAME_OVER' | 'RESET' | 'REGISTER_CLICK';
  payload?: any;
}

interface GameStateType {
  state: GameState;
  stats: GameStats;
  targets: TargetType[];
  countdownValue: number;
  clickTimestamps: number[];
}

const initialStats: GameStats = {
  score: 0,
  combo: 0,
  multiplier: 1,
  timeLeft: GAME_CONFIG.GAME_DURATION,
  difficultyLevel: 1,
  bonusMode: false,
  bonusTimeLeft: 0,
  successfulClicks: 0,
  totalClicks: 0,
  peakCombo: 0,
};

const initialState: GameStateType = {
  state: 'COUNTDOWN',
  stats: initialStats,
  targets: [],
  countdownValue: 3,
  clickTimestamps: [],
};

function gameReducer(state: GameStateType, action: GameAction): GameStateType {
  switch (action.type) {
    case 'START':
      return { ...initialState, state: 'COUNTDOWN' };

    case 'COUNTDOWN_TICK':
      if (state.countdownValue <= 1) {
        return { ...state, state: 'ACTIVE_GAME', countdownValue: 0 };
      }
      return { ...state, countdownValue: state.countdownValue - 1 };

    case 'TICK':
      const newTimeLeft = Math.max(0, state.stats.timeLeft - 1);
      if (newTimeLeft === 0) {
        return { ...state, state: 'GAME_OVER', stats: { ...state.stats, timeLeft: 0 } };
      }
      
      // Increase difficulty every 15 seconds
      const newDifficultyLevel = Math.floor((GAME_CONFIG.GAME_DURATION - newTimeLeft) / GAME_CONFIG.DIFFICULTY_INCREASE_INTERVAL) + 1;
      
      return {
        ...state,
        stats: {
          ...state.stats,
          timeLeft: newTimeLeft,
          difficultyLevel: newDifficultyLevel,
        },
      };

    case 'SPAWN_TARGET':
      const newTarget: TargetType = action.payload;
      return {
        ...state,
        targets: [...state.targets, newTarget],
      };

    case 'TARGET_CLICKED': {
      const { targetId, targetType } = action.payload;
      const clickTime = Date.now();
      
      // Remove target
      const updatedTargets = state.targets.filter(t => t.id !== targetId);
      
      // Anti-cheat: check reaction time
      const targetCreatedAt = state.targets.find(t => t.id === targetId)?.createdAt || clickTime;
      const reactionTime = clickTime - targetCreatedAt;
      
      if (reactionTime < GAME_CONFIG.MIN_HUMAN_REACTION_TIME) {
        // Suspicious click - ignore
        return state;
      }
      
      let newStats = { ...state.stats };
      newStats.successfulClicks += 1;
      
      // Calculate score based on target type
      switch (targetType) {
        case 'normal':
          newStats.score += 10 * (state.stats.bonusMode ? GAME_CONFIG.BONUS_MULTIPLIER : state.stats.multiplier);
          newStats.combo += 1;
          break;
          
        case 'speed':
          newStats.score += 20 * (state.stats.bonusMode ? GAME_CONFIG.BONUS_MULTIPLIER : state.stats.multiplier);
          newStats.combo += 1;
          break;
          
        case 'combo':
          newStats.combo += 1;
          if (!state.stats.bonusMode) {
            newStats.multiplier = 1 + (newStats.combo / 10);
          }
          break;
          
        case 'bomb':
          newStats.score = Math.max(0, newStats.score - 15);
          newStats.combo = 0;
          if (!state.stats.bonusMode) {
            newStats.multiplier = 1;
          }
          break;
          
        case 'golden':
          return {
            ...state,
            targets: updatedTargets,
            state: 'BONUS_MODE',
            stats: {
              ...newStats,
              bonusMode: true,
              bonusTimeLeft: GAME_CONFIG.BONUS_DURATION,
              combo: newStats.combo + 1,
            },
          };
      }
      
      // Update peak combo
      if (newStats.combo > newStats.peakCombo) {
        newStats.peakCombo = newStats.combo;
      }
      
      return {
        ...state,
        targets: updatedTargets,
        stats: newStats,
      };
    }

    case 'TARGET_MISSED': {
      const targetId = action.payload;
      return {
        ...state,
        targets: state.targets.filter(t => t.id !== targetId),
      };
    }

    case 'BONUS_TICK':
      const newBonusTimeLeft = Math.max(0, state.stats.bonusTimeLeft - 1);
      if (newBonusTimeLeft === 0) {
        return {
          ...state,
          state: 'ACTIVE_GAME',
          stats: {
            ...state.stats,
            bonusMode: false,
            bonusTimeLeft: 0,
          },
        };
      }
      return {
        ...state,
        stats: {
          ...state.stats,
          bonusTimeLeft: newBonusTimeLeft,
        },
      };

    case 'REGISTER_CLICK':
      // Anti-cheat: track click timestamps
      const now = Date.now();
      const recentClicks = state.clickTimestamps.filter(t => now - t < 1000);
      
      return {
        ...state,
        stats: {
          ...state.stats,
          totalClicks: state.stats.totalClicks + 1,
        },
        clickTimestamps: [...recentClicks, now],
      };

    case 'GAME_OVER':
      return { ...state, state: 'GAME_OVER' };

    case 'RESET':
      return initialState;

    default:
      return state;
  }
}

export function GameContainer({ onGameOver, onViewLeaderboard, isDailyChallenge }: GameContainerProps) {
  const [gameState, dispatch] = useReducer(gameReducer, initialState);
  const containerRef = useRef<HTMLDivElement>(null);
  const spawnIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const gameTickRef = useRef<NodeJS.Timeout | null>(null);
  const bonusTickRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const dailyChallengeRef = useRef<DailyChallenge | null>(null);

  useEffect(() => {
    if (isDailyChallenge) {
      dailyChallengeRef.current = getTodaysDailyChallenge();
    }
  }, [isDailyChallenge]);

  // Countdown timer
  useEffect(() => {
    if (gameState.state === 'COUNTDOWN') {
      countdownRef.current = setInterval(() => {
        dispatch({ type: 'COUNTDOWN_TICK' });
      }, 1000);
    } else {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
    }
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [gameState.state]);

  // Game timer
  useEffect(() => {
    if (gameState.state === 'ACTIVE_GAME' || gameState.state === 'BONUS_MODE') {
      gameTickRef.current = setInterval(() => {
        dispatch({ type: 'TICK' });
      }, 1000);
    } else {
      if (gameTickRef.current) {
        clearInterval(gameTickRef.current);
      }
    }
    return () => {
      if (gameTickRef.current) clearInterval(gameTickRef.current);
    };
  }, [gameState.state]);

  // Bonus mode timer
  useEffect(() => {
    if (gameState.state === 'BONUS_MODE') {
      bonusTickRef.current = setInterval(() => {
        dispatch({ type: 'BONUS_TICK' });
      }, 1000);
    } else {
      if (bonusTickRef.current) {
        clearInterval(bonusTickRef.current);
      }
    }
    return () => {
      if (bonusTickRef.current) clearInterval(bonusTickRef.current);
    };
  }, [gameState.state]);

  // Target spawning
  useEffect(() => {
    if (gameState.state === 'ACTIVE_GAME' || gameState.state === 'BONUS_MODE') {
      const spawnRate = Math.max(
        GAME_CONFIG.MIN_SPAWN_RATE,
        GAME_CONFIG.INITIAL_SPAWN_RATE - (gameState.stats.difficultyLevel * GAME_CONFIG.SPAWN_RATE_DECREASE)
      );

      spawnIntervalRef.current = setInterval(() => {
        if (containerRef.current) {
          const rect = containerRef.current.getBoundingClientRect();
          const targetSize = 60 + Math.random() * 40; // 60-100px
          const position = getRandomPosition(rect.width, rect.height, targetSize);
          
          // Don't spawn bombs during bonus mode
          let targetType = getRandomTargetType(dailyChallengeRef.current?.modifier);
          if (gameState.stats.bonusMode && targetType === 'bomb') {
            targetType = 'normal';
          }

          const newTarget: TargetType = {
            id: `target-${Date.now()}-${Math.random()}`,
            type: targetType,
            x: position.x,
            y: position.y,
            size: targetSize,
            speed: 1,
            active: true,
            createdAt: Date.now(),
          };

          dispatch({ type: 'SPAWN_TARGET', payload: newTarget });

          // Auto-remove targets after lifetime
          setTimeout(() => {
            dispatch({ type: 'TARGET_MISSED', payload: newTarget.id });
          }, GAME_CONFIG.TARGET_LIFETIME);
        }
      }, spawnRate);
    } else {
      if (spawnIntervalRef.current) {
        clearInterval(spawnIntervalRef.current);
      }
    }

    return () => {
      if (spawnIntervalRef.current) clearInterval(spawnIntervalRef.current);
    };
  }, [gameState.state, gameState.stats.difficultyLevel, gameState.stats.bonusMode]);

  // Handle game over
  useEffect(() => {
    if (gameState.state === 'GAME_OVER') {
      const finalScore = calculateFinalScore(gameState.stats);
      
      // Save high score
      const currentHighScore = parseInt(localStorage.getItem(STORAGE_KEYS.HIGH_SCORE) || '0');
      if (finalScore > currentHighScore) {
        localStorage.setItem(STORAGE_KEYS.HIGH_SCORE, finalScore.toString());
      }

      // Mark daily challenge as completed
      if (isDailyChallenge && dailyChallengeRef.current) {
        const challenge = { ...dailyChallengeRef.current, completed: true };
        localStorage.setItem(STORAGE_KEYS.DAILY_CHALLENGE, JSON.stringify(challenge));
      }

      onGameOver(finalScore);
    }
  }, [gameState.state, gameState.stats, onGameOver, isDailyChallenge]);

  const handleTargetClick = useCallback((targetId: string, targetType: TargetType['type']) => {
    dispatch({ type: 'REGISTER_CLICK' });
    dispatch({ type: 'TARGET_CLICKED', payload: { targetId, targetType } });
  }, []);

  const handleMissedClick = useCallback(() => {
    dispatch({ type: 'REGISTER_CLICK' });
  }, []);

  const handlePlayAgain = () => {
    dispatch({ type: 'RESET' });
    window.location.reload(); // Simple restart
  };

  const highScore = parseInt(localStorage.getItem(STORAGE_KEYS.HIGH_SCORE) || '0');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Countdown */}
        {gameState.state === 'COUNTDOWN' && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
            <motion.div
              key={gameState.countdownValue}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 2, opacity: 0 }}
              className="text-9xl font-black text-white"
            >
              {gameState.countdownValue === 0 ? 'GO!' : gameState.countdownValue}
            </motion.div>
          </div>
        )}

        {/* Game UI */}
        {(gameState.state === 'ACTIVE_GAME' || gameState.state === 'BONUS_MODE') && (
          <>
            <Timer
              timeLeft={gameState.stats.timeLeft}
              bonusMode={gameState.stats.bonusMode}
              bonusTimeLeft={gameState.stats.bonusTimeLeft}
            />
            <ScoreBoard stats={gameState.stats} />

            {/* Game Field */}
            <div
              ref={containerRef}
              onClick={handleMissedClick}
              className="relative bg-gradient-to-br from-blue-900/20 to-purple-900/20 rounded-2xl border-2 border-white/10 overflow-hidden shadow-2xl"
              style={{
                height: 'calc(100vh - 300px)',
                minHeight: '400px',
              }}
            >
              {/* Background pattern */}
              <div className="absolute inset-0 opacity-5" style={{
                backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
                backgroundSize: '30px 30px',
              }} />

              {/* Targets */}
              {gameState.targets.map(target => (
                <Target
                  key={target.id}
                  target={target}
                  onTargetClick={handleTargetClick}
                  bonusMode={gameState.stats.bonusMode}
                />
              ))}

              {/* Combo Indicator */}
              {gameState.stats.combo >= 5 && (
                <ComboIndicator
                  combo={gameState.stats.combo}
                  multiplier={gameState.stats.multiplier}
                />
              )}
            </div>
          </>
        )}

        {/* Game Over Modal */}
        {gameState.state === 'GAME_OVER' && (
          <GameOverModal
            stats={gameState.stats}
            highScore={highScore}
            onPlayAgain={handlePlayAgain}
            onViewLeaderboard={onViewLeaderboard}
          />
        )}
      </div>
    </div>
  );
}
