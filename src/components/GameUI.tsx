import React from 'react';
import { GameState, TowerType } from '../types/game';
import { TOWER_CONFIGS } from '../config/gameConfig';
import { calculateUpgradedTowerStats } from '../utils/gameUtils';
import './GameUI.css';

interface GameUIProps {
  gameState: GameState;
  onBuyTower: (towerType: TowerType) => void;
  onUpgradeTower: () => void;
  onSellTower: () => void;
  onStartWave: () => void;
  onPauseGame: () => void;
  selectedTowerType: TowerType | null;
  setSelectedTowerType: (type: TowerType | null) => void;
}

const GameUI: React.FC<GameUIProps> = ({
  gameState,
  onBuyTower,
  onUpgradeTower,
  onSellTower,
  onStartWave,
  onPauseGame,
  selectedTowerType,
  setSelectedTowerType
}) => {
  const selectedTower = gameState.selectedTower 
    ? gameState.towers.find(t => t.id === gameState.selectedTower)
    : null;

  const renderTowerShop = () => {
    const towerTypes = Object.values(TowerType);
    
    return (
      <div className="tower-shop">
        <h3>塔商店</h3>
        <div className="tower-grid">
          {towerTypes.map(type => {
            const config = TOWER_CONFIGS[type];
            const canAfford = gameState.money >= config.baseCost;
            
            return (
              <div
                key={type}
                className={`tower-item ${selectedTowerType === type ? 'selected' : ''} ${!canAfford ? 'disabled' : ''}`}
                onClick={() => canAfford && setSelectedTowerType(type)}
              >
                <div className={`tower-icon tower-${type}`}></div>
                <div className="tower-info">
                  <div className="tower-name">{config.name}</div>
                  <div className="tower-cost">${config.baseCost}</div>
                  <div className="tower-stats">
                    <div>伤害: {config.baseDamage}</div>
                    <div>射程: {config.baseRange}</div>
                    <div>攻速: {(1000 / config.baseAttackSpeed).toFixed(1)}/s</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {selectedTowerType && (
          <div className="tower-description">
            <h4>{TOWER_CONFIGS[selectedTowerType].name}</h4>
            <p>{TOWER_CONFIGS[selectedTowerType].description}</p>
            <button 
              className="buy-button"
              onClick={() => onBuyTower(selectedTowerType)}
              disabled={gameState.money < TOWER_CONFIGS[selectedTowerType].baseCost}
            >
              购买 (${TOWER_CONFIGS[selectedTowerType].baseCost})
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderTowerDetails = () => {
    if (!selectedTower) return null;

    const config = TOWER_CONFIGS[selectedTower.type];
    const upgradedStats = calculateUpgradedTowerStats(selectedTower);
    const canUpgrade = selectedTower.level < 4 && gameState.money >= upgradedStats.cost;
    const sellValue = Math.floor(selectedTower.cost * 0.7);

    return (
      <div className="tower-details">
        <h3>{config.name} (等级 {selectedTower.level})</h3>
        <div className="tower-stats">
          <div>伤害: {selectedTower.damage}</div>
          <div>射程: {selectedTower.range.toFixed(1)}</div>
          <div>攻速: {(1000 / selectedTower.attackSpeed).toFixed(1)}/s</div>
        </div>
        
        {selectedTower.level < 4 && (
          <div className="upgrade-section">
            <h4>升级预览</h4>
            <div className="upgrade-stats">
              <div>伤害: {selectedTower.damage} → {upgradedStats.damage}</div>
              <div>射程: {selectedTower.range.toFixed(1)} → {upgradedStats.range.toFixed(1)}</div>
              <div>攻速: {(1000 / selectedTower.attackSpeed).toFixed(1)} → {(1000 / upgradedStats.attackSpeed).toFixed(1)}/s</div>
            </div>
            <button 
              className="upgrade-button"
              onClick={onUpgradeTower}
              disabled={!canUpgrade}
            >
              升级 (${upgradedStats.cost})
            </button>
          </div>
        )}
        
        <button 
          className="sell-button"
          onClick={onSellTower}
        >
          出售 (${sellValue})
        </button>
      </div>
    );
  };

  const renderGameStatus = () => {
    return (
      <div className="game-status">
        <div className="status-bar">
          <div className="status-item">
            <span className="status-label">生命:</span>
            <span className="status-value health">{gameState.health}</span>
          </div>
          <div className="status-item">
            <span className="status-label">金钱:</span>
            <span className="status-value money">${gameState.money}</span>
          </div>
          <div className="status-item">
            <span className="status-label">分数:</span>
            <span className="status-value score">{gameState.score}</span>
          </div>
          <div className="status-item">
            <span className="status-label">波次:</span>
            <span className="status-value wave">{gameState.wave}</span>
          </div>
        </div>
        
        <div className="wave-info">
          {gameState.waveInProgress ? (
            <div className="wave-progress">
              <div>敌人剩余: {gameState.enemies.length}</div>
              <div className="wave-status">波次进行中...</div>
            </div>
          ) : (
            <div className="wave-ready">
              {gameState.nextWaveCountdown > 0 ? (
                <div>下一波倒计时: {Math.ceil(gameState.nextWaveCountdown / 1000)}s</div>
              ) : (
                <button 
                  className="start-wave-button"
                  onClick={onStartWave}
                >
                  开始下一波
                </button>
              )}
            </div>
          )}
        </div>
        
        <div className="game-controls">
          <button 
            className="pause-button"
            onClick={onPauseGame}
          >
            {gameState.gameStatus === 'paused' ? '继续' : '暂停'}
          </button>
        </div>
      </div>
    );
  };

  const renderGameOver = () => {
    if (gameState.gameStatus !== 'game_over' && gameState.gameStatus !== 'victory') {
      return null;
    }

    return (
      <div className="game-over-overlay">
        <div className="game-over-modal">
          <h2>{gameState.gameStatus === 'victory' ? '胜利！' : '游戏结束'}</h2>
          <div className="final-stats">
            <div>最终分数: {gameState.score}</div>
            <div>到达波次: {gameState.wave}</div>
          </div>
          <button 
            className="restart-button"
            onClick={() => window.location.reload()}
          >
            重新开始
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="game-ui">
      {renderGameStatus()}
      
      <div className="ui-panels">
        <div className="left-panel">
          {renderTowerShop()}
        </div>
        
        <div className="right-panel">
          {selectedTower ? renderTowerDetails() : (
            <div className="no-selection">
              <h3>选择一个塔</h3>
              <p>点击地图上的塔来查看详情和升级选项</p>
            </div>
          )}
        </div>
      </div>
      
      {renderGameOver()}
    </div>
  );
};

export default GameUI;