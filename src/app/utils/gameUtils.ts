import { GameStats, Target, TargetType, DailyChallenge } from '../types/game';

// Local Storage Keys
export const STORAGE_KEYS = {
  HIGH_SCORE: 'campus_clash_high_score',
  USER_PROFILE: 'campus_clash_user_profile',
  LEADERBOARD: 'campus_clash_leaderboard',
  DAILY_CHALLENGE: 'campus_clash_daily_challenge',
};

// Target Configuration
export const TARGET_CONFIG = {
  normal: {
    points: 10,
    color: '#3b82f6', // blue
    emoji: '🎯',
    weight: 50,
  },
  speed: {
    points: 20,
    color: '#f59e0b', // amber
    emoji: '⚡',
    weight: 25,
  },
  combo: {
    points: 0,
    color: '#8b5cf6', // purple
    emoji: '🔥',
    weight: 15,
  },
  bomb: {
    points: -15,
    color: '#ef4444', // red
    emoji: '💣',
    weight: 8,
  },
  golden: {
    points: 0,
    color: '#fbbf24', // yellow
    emoji: '⭐',
    weight: 2,
  },
};

// Game Constants
export const GAME_CONFIG = {
  GAME_DURATION: 60,
  INITIAL_SPAWN_RATE: 800,
  MIN_SPAWN_RATE: 300,
  SPAWN_RATE_DECREASE: 50,
  DIFFICULTY_INCREASE_INTERVAL: 15,
  BONUS_DURATION: 10,
  BONUS_MULTIPLIER: 2,
  TARGET_LIFETIME: 3000, // Targets disappear after 3 seconds
  MIN_HUMAN_REACTION_TIME: 100,
  MAX_CLICKS_PER_SECOND: 15,
};

// Rank Thresholds
export const RANK_THRESHOLDS = {
  'Rookie': 0,
  'Gamer': 1000,
  'Elite': 5000,
  'Arcade Legend': 10000,
};

// Daily Challenge Modifiers
export const DAILY_MODIFIERS: DailyChallenge['modifier'][] = [
  'double_bombs',
  'fast_spawn',
  'low_gravity',
  'speed_only',
];

// Get random target type based on weights
export const getRandomTargetType = (dailyModifier?: DailyChallenge['modifier']): TargetType => {
  // Apply daily challenge modifiers
  if (dailyModifier === 'speed_only') {
    return 'speed';
  }

  const types: TargetType[] = [];
  Object.entries(TARGET_CONFIG).forEach(([type, config]) => {
    let weight = config.weight;
    
    // Double bomb spawn rate for double_bombs modifier
    if (dailyModifier === 'double_bombs' && type === 'bomb') {
      weight *= 2;
    }
    
    for (let i = 0; i < weight; i++) {
      types.push(type as TargetType);
    }
  });

  return types[Math.floor(Math.random() * types.length)];
};

// Get random position within game area
export const getRandomPosition = (containerWidth: number, containerHeight: number, targetSize: number) => {
  const x = Math.random() * (containerWidth - targetSize);
  const y = Math.random() * (containerHeight - targetSize);
  return { x, y };
};

// Calculate accuracy
export const calculateAccuracy = (successfulClicks: number, totalClicks: number): number => {
  if (totalClicks === 0) return 0;
  return Math.round((successfulClicks / totalClicks) * 100);
};

// Calculate final score with bonuses
export const calculateFinalScore = (stats: GameStats): number => {
  const { score, peakCombo, successfulClicks, totalClicks } = stats;
  let finalScore = score;

  // Combo bonus
  finalScore += peakCombo * 5;

  // Accuracy bonus
  const accuracy = calculateAccuracy(successfulClicks, totalClicks);
  if (accuracy > 80) {
    finalScore += 50;
  }

  return Math.max(0, finalScore);
};

// Get user rank based on total points
export const getUserRank = (totalPoints: number): 'Rookie' | 'Gamer' | 'Elite' | 'Arcade Legend' => {
  if (totalPoints >= RANK_THRESHOLDS['Arcade Legend']) return 'Arcade Legend';
  if (totalPoints >= RANK_THRESHOLDS['Elite']) return 'Elite';
  if (totalPoints >= RANK_THRESHOLDS['Gamer']) return 'Gamer';
  return 'Rookie';
};

// Generate daily challenge for today
export const getTodaysDailyChallenge = (): DailyChallenge => {
  const today = new Date().toDateString();
  const stored = localStorage.getItem(STORAGE_KEYS.DAILY_CHALLENGE);
  
  if (stored) {
    const challenge = JSON.parse(stored);
    if (challenge.date === today) {
      return challenge;
    }
  }

  // Generate new challenge for today
  const dayIndex = new Date().getDay();
  const modifier = DAILY_MODIFIERS[dayIndex % DAILY_MODIFIERS.length];
  const newChallenge: DailyChallenge = {
    modifier,
    date: today,
    completed: false,
  };

  localStorage.setItem(STORAGE_KEYS.DAILY_CHALLENGE, JSON.stringify(newChallenge));
  return newChallenge;
};

// Mock leaderboard data
export const getMockLeaderboard = () => {
  return [
    { id: '1', name: 'ProGamer_X', score: 2847, accuracy: 94, comboPeak: 45 },
    { id: '2', name: 'ClickMaster', score: 2645, accuracy: 89, comboPeak: 38 },
    { id: '3', name: 'ReflexKing', score: 2431, accuracy: 92, comboPeak: 41 },
    { id: '4', name: 'SpeedDemon', score: 2289, accuracy: 87, comboPeak: 35 },
    { id: '5', name: 'ArcadeLegend', score: 2156, accuracy: 91, comboPeak: 39 },
    { id: '6', name: 'TargetSniper', score: 2034, accuracy: 95, comboPeak: 42 },
    { id: '7', name: 'ComboChaser', score: 1923, accuracy: 88, comboPeak: 33 },
    { id: '8', name: 'GoldenShot', score: 1845, accuracy: 90, comboPeak: 36 },
    { id: '9', name: 'QuickClick', score: 1756, accuracy: 86, comboPeak: 31 },
    { id: '10', name: 'PrecisionPro', score: 1678, accuracy: 93, comboPeak: 37 },
  ];
};
