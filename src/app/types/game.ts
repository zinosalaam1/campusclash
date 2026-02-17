// Game Types and Interfaces

export type GameState = 
  | 'IDLE' 
  | 'COUNTDOWN' 
  | 'ACTIVE_GAME' 
  | 'BONUS_MODE' 
  | 'GAME_OVER' 
  | 'LEADERBOARD_DISPLAY';

export type TargetType = 'normal' | 'speed' | 'combo' | 'bomb' | 'golden';

export interface Target {
  id: string;
  type: TargetType;
  x: number;
  y: number;
  size: number;
  speed: number;
  active: boolean;
  createdAt: number;
}

export interface GameStats {
  score: number;
  combo: number;
  multiplier: number;
  timeLeft: number;
  difficultyLevel: number;
  bonusMode: boolean;
  bonusTimeLeft: number;
  successfulClicks: number;
  totalClicks: number;
  peakCombo: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  accuracy: number;
  comboPeak: number;
  createdAt: Date;
  rank?: string;
}

export interface DailyChallenge {
  modifier: 'double_bombs' | 'fast_spawn' | 'low_gravity' | 'speed_only';
  date: string;
  completed: boolean;
}

export type SubscriptionTier = 'free' | 'subscribed';

export interface UserProfile {
  name: string;
  totalPoints: number;
  rank: 'Rookie' | 'Gamer' | 'Elite' | 'Arcade Legend';
  subscription: SubscriptionTier;
  gamesPlayedToday: number;
  unlockedSkins: string[];
}
