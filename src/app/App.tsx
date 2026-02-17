import React, { useState, useEffect } from 'react';
import { StartScreen } from './components/StartScreen';
import { GameContainer } from './components/GameContainer';
import { Leaderboard } from './components/Leaderboard';
import { STORAGE_KEYS } from './utils/gameUtils';

type AppState = 'start' | 'playing' | 'leaderboard';

export default function App() {
  const [appState, setAppState] = useState<AppState>('start');
  const [highScore, setHighScore] = useState(0);
  const [isDailyChallenge, setIsDailyChallenge] = useState(false);

  useEffect(() => {
    // Load high score
    const savedHighScore = localStorage.getItem(STORAGE_KEYS.HIGH_SCORE);
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore));
    }
  }, []);

  const handleStartGame = (isDaily: boolean) => {
    setIsDailyChallenge(isDaily);
    setAppState('playing');
  };

  const handleGameOver = (finalScore: number) => {
    // High score is already saved in GameContainer
    const savedHighScore = localStorage.getItem(STORAGE_KEYS.HIGH_SCORE);
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore));
    }
  };

  const handleViewLeaderboard = () => {
    setAppState('leaderboard');
  };

  const handleBackToStart = () => {
    setAppState('start');
  };

  return (
    <>
      {appState === 'start' && (
        <StartScreen
          onStart={handleStartGame}
          onViewLeaderboard={handleViewLeaderboard}
          highScore={highScore}
        />
      )}

      {appState === 'playing' && (
        <GameContainer
          onGameOver={handleGameOver}
          onViewLeaderboard={handleViewLeaderboard}
          isDailyChallenge={isDailyChallenge}
        />
      )}

      {appState === 'leaderboard' && (
        <Leaderboard
          onClose={handleBackToStart}
          currentScore={highScore}
        />
      )}
    </>
  );
}
