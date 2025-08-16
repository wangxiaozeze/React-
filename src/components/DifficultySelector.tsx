import React from 'react';
import { DifficultyLevel } from '../types/game';
import { DIFFICULTY_CONFIGS } from '../config/gameConfig';
import './DifficultySelector.css';

interface DifficultySelectorProps {
  selectedDifficulty: DifficultyLevel;
  onDifficultyChange: (difficulty: DifficultyLevel) => void;
  onStartGame: () => void;
  showStartButton?: boolean;
}

const DifficultySelector: React.FC<DifficultySelectorProps> = ({
  selectedDifficulty,
  onDifficultyChange,
  onStartGame,
  showStartButton = true
}) => {
  const difficulties = Object.values(DifficultyLevel);

  const getDifficultyIcon = (difficulty: DifficultyLevel): string => {
    switch (difficulty) {
      case DifficultyLevel.EASY: return '🟢';
      case DifficultyLevel.NORMAL: return '🟡';
      case DifficultyLevel.HARD: return '🟠';
      case DifficultyLevel.NIGHTMARE: return '🔴';
      default: return '⚪';
    }
  };

  const getDifficultyColor = (difficulty: DifficultyLevel): string => {
    switch (difficulty) {
      case DifficultyLevel.EASY: return '#4CAF50';
      case DifficultyLevel.NORMAL: return '#FF9800';
      case DifficultyLevel.HARD: return '#FF5722';
      case DifficultyLevel.NIGHTMARE: return '#F44336';
      default: return '#9E9E9E';
    }
  };

  return (
    <div className="difficulty-selector">
      <h2>选择难度</h2>
      <div className="difficulty-grid">
        {difficulties.map(difficulty => {
          const config = DIFFICULTY_CONFIGS[difficulty];
          const isSelected = selectedDifficulty === difficulty;
          
          return (
            <div
              key={difficulty}
              className={`difficulty-card ${isSelected ? 'selected' : ''}`}
              onClick={() => onDifficultyChange(difficulty)}
              style={{
                borderColor: isSelected ? getDifficultyColor(difficulty) : 'transparent'
              }}
            >
              <div className="difficulty-header">
                <span className="difficulty-icon">{getDifficultyIcon(difficulty)}</span>
                <h3 style={{ color: getDifficultyColor(difficulty) }}>
                  {config.name}
                </h3>
              </div>
              
              <p className="difficulty-description">{config.description}</p>
              
              <div className="difficulty-stats">
                <div className="stat-row">
                  <span>初始生命:</span>
                  <span className="stat-value">{config.initialHealth}</span>
                </div>
                <div className="stat-row">
                  <span>初始金钱:</span>
                  <span className="stat-value">${config.initialMoney}</span>
                </div>
                <div className="stat-row">
                  <span>敌人生命:</span>
                  <span className="stat-value">×{config.healthMultiplier}</span>
                </div>
                <div className="stat-row">
                  <span>敌人速度:</span>
                  <span className="stat-value">×{config.speedMultiplier}</span>
                </div>
                <div className="stat-row">
                  <span>金钱奖励:</span>
                  <span className="stat-value">×{config.rewardMultiplier}</span>
                </div>
                <div className="stat-row">
                  <span>分数倍率:</span>
                  <span className="stat-value">×{config.scoreMultiplier}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {showStartButton && (
        <div className="start-game-section">
          <button 
            className="start-game-button"
            onClick={onStartGame}
          >
            开始游戏 - {DIFFICULTY_CONFIGS[selectedDifficulty].name}难度
          </button>
        </div>
      )}
    </div>
  );
};

export default DifficultySelector;