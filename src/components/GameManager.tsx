import React, { useState } from 'react';
import TowerDefenseGame from './TowerDefenseGame';
import DifficultySelector from './DifficultySelector';
import { DifficultyLevel } from '../types/game';
import { DIFFICULTY_CONFIGS } from '../config/gameConfig';
import './GameManager.css';

const GameManager: React.FC = () => {
  const [gameStarted, setGameStarted] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>(DifficultyLevel.NORMAL);
  const [showDifficultySelector, setShowDifficultySelector] = useState(false);

  const handleStartGame = () => {
    setGameStarted(true);
    setShowDifficultySelector(false);
  };

  const handleRestartGame = () => {
    setGameStarted(false);
    setShowDifficultySelector(true);
  };

  const handleDifficultyChange = (difficulty: DifficultyLevel) => {
    setSelectedDifficulty(difficulty);
  };

  if (!gameStarted) {
    return (
      <div className="game-manager">
        <div className="game-title-section">
          <h1 className="main-title">塔防大师</h1>
          <p className="game-subtitle">策略塔防游戏</p>
          
          {!showDifficultySelector ? (
            <div className="start-menu">
              <div className="current-difficulty">
                <h3>当前难度: {DIFFICULTY_CONFIGS[selectedDifficulty].name}</h3>
                <p>{DIFFICULTY_CONFIGS[selectedDifficulty].description}</p>
              </div>
              
              <div className="menu-buttons">
                <button 
                  className="start-button"
                  onClick={handleStartGame}
                >
                  开始游戏
                </button>
                
                <button 
                  className="difficulty-button"
                  onClick={() => setShowDifficultySelector(true)}
                >
                  选择难度
                </button>
              </div>
            </div>
          ) : (
            <DifficultySelector
              selectedDifficulty={selectedDifficulty}
              onDifficultyChange={handleDifficultyChange}
              onStartGame={handleStartGame}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="game-manager">
      <TowerDefenseGame 
        difficulty={selectedDifficulty}
        onRestart={handleRestartGame}
      />
    </div>
  );
};

export default GameManager;