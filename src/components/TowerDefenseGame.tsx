import React, { useState, useCallback } from 'react';
import GameCanvas from './GameCanvas';
import GameUI from './GameUI';
import { useGameEngine } from '../hooks/useGameEngine';
import { TowerType, Position, DifficultyLevel } from '../types/game';
import { canBuildTowerAt, calculateUpgradedTowerStats } from '../utils/gameUtils';
import { TOWER_CONFIGS, DIFFICULTY_CONFIGS } from '../config/gameConfig';
import './TowerDefenseGame.css';

interface TowerDefenseGameProps {
  difficulty: DifficultyLevel;
  onRestart: () => void;
}

const TowerDefenseGame: React.FC<TowerDefenseGameProps> = ({ difficulty, onRestart }) => {
  const {
    gameState,
    buyTower,
    upgradeTower,
    sellTower,
    startNextWave,
    selectTower,
    pauseGame
  } = useGameEngine(difficulty);

  const [selectedTowerType, setSelectedTowerType] = useState<TowerType | null>(null);
  const [hoveredCell, setHoveredCell] = useState<Position | null>(null);
  const [showInstructions, setShowInstructions] = useState<boolean>(true);

  // 处理画布点击
  const handleCellClick = useCallback((position: Position) => {
    // 检查是否点击了现有的塔
    const clickedTower = gameState.towers.find(
      tower => tower.position.x === position.x && tower.position.y === position.y
    );

    if (clickedTower) {
      // 选择塔
      selectTower(gameState.selectedTower === clickedTower.id ? null : clickedTower.id);
      setSelectedTowerType(null);
    } else if (selectedTowerType) {
      // 尝试建造塔
      if (canBuildTowerAt(position, gameState.towers)) {
        const success = buyTower(selectedTowerType, position);
        if (success) {
          setSelectedTowerType(null);
        }
      }
    } else {
      // 取消选择
      selectTower(null);
    }
  }, [gameState.towers, gameState.selectedTower, selectedTowerType, selectTower, buyTower]);

  // 处理购买塔
  const handleBuyTower = useCallback((towerType: TowerType) => {
    setSelectedTowerType(towerType);
    selectTower(null);
  }, [selectTower]);

  // 处理升级塔
  const handleUpgradeTower = useCallback(() => {
    if (gameState.selectedTower) {
      upgradeTower(gameState.selectedTower);
    }
  }, [gameState.selectedTower, upgradeTower]);

  // 处理出售塔
  const handleSellTower = useCallback(() => {
    if (gameState.selectedTower) {
      sellTower(gameState.selectedTower);
    }
  }, [gameState.selectedTower, sellTower]);

  // 处理开始波次
  const handleStartWave = useCallback(() => {
    startNextWave();
    setSelectedTowerType(null);
    selectTower(null);
  }, [startNextWave, selectTower]);

  // 处理暂停游戏
  const handlePauseGame = useCallback(() => {
    pauseGame();
  }, [pauseGame]);

  return (
    <div className="tower-defense-game">
      <div className="game-header">
        <h1>塔防大师</h1>
        <div className="game-info">
          <p>一个具有深度策略的塔防游戏</p>
          <div className="game-difficulty">
            <span className="difficulty-label">当前难度: </span>
            <span className="difficulty-name">{DIFFICULTY_CONFIGS[difficulty].name}</span>
            <button className="restart-game-button" onClick={onRestart}>
              重新开始
            </button>
          </div>
          <div className="game-tips">
            <span>💡 提示: 不同的塔对不同类型的敌人有不同的效果</span>
          </div>
        </div>
      </div>

      {/* 游戏说明和控制提示 */}
      <div className="game-instructions">
        <div className="instructions-panel">
          <div className="instructions-header">
            <h3>游戏说明</h3>
            <button 
              className="toggle-instructions-button"
              onClick={() => setShowInstructions(!showInstructions)}
            >
              {showInstructions ? '隐藏说明 ▲' : '显示说明 ▼'}
            </button>
          </div>
          {showInstructions && (
            <div className="instructions-content">
            <div className="instruction-section">
              <h4>🎯 游戏目标</h4>
              <p>阻止敌人到达终点，保护你的基地！</p>
            </div>
            
            <div className="instruction-section">
              <h4>🏗️ 建造塔</h4>
              <p>从商店选择塔类型，移动鼠标到地图上查看攻击范围，然后点击绿色区域建造塔</p>
            </div>
            
            <div className="instruction-section">
              <h4>⬆️ 升级策略</h4>
              <p>点击塔来选择它，然后升级以增强威力</p>
            </div>
            
            <div className="instruction-section">
              <h4>👾 敌人类型</h4>
              <ul>
                <li><span className="enemy-basic">🟤</span> 基础敌人 - 普通单位</li>
                <li><span className="enemy-fast">🟢</span> 快速敌人 - 移动迅速</li>
                <li><span className="enemy-tank">⚫</span> 重装敌人 - 高护甲高生命</li>
                <li><span className="enemy-flying">🔵</span> 飞行敌人 - 某些塔无法攻击</li>
                <li><span className="enemy-boss">🔴</span> 首领 - 强大的敌人</li>
                <li><span className="enemy-magic">🟣</span> 魔法免疫 - 抵抗魔法攻击</li>
                <li><span className="enemy-regen">🟢</span> 再生敌人 - 缓慢回复生命</li>
              </ul>
            </div>
            
            <div className="instruction-section">
              <h4>🏰 塔类型</h4>
              <ul>
                <li><span className="tower-basic">⚪</span> 基础塔 - 平衡的攻击力</li>
                <li><span className="tower-sniper">⚫</span> 狙击塔 - 远程高伤害</li>
                <li><span className="tower-splash">🟠</span> 溅射塔 - 范围伤害</li>
                <li><span className="tower-freeze">🔵</span> 冰冻塔 - 减速敌人</li>
                <li><span className="tower-poison">🟢</span> 毒液塔 - 持续伤害</li>
                <li><span className="tower-laser">🔴</span> 激光塔 - 无视护甲</li>
                <li><span className="tower-missile">🟡</span> 导弹塔 - 巨大爆炸伤害</li>
                <li><span className="tower-electric">🟣</span> 电击塔 - 连锁攻击</li>
              </ul>
            </div>
          </div>
          )}
        </div>
      </div>

      {/* 游戏状态栏 */}
      <div className="game-status-section">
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
        
        <div className="wave-controls">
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
                  onClick={handleStartWave}
                >
                  开始下一波
                </button>
              )}
            </div>
          )}
          
          <button 
            className="pause-button"
            onClick={handlePauseGame}
          >
            {gameState.gameStatus === 'paused' ? '继续' : '暂停'}
          </button>
        </div>
      </div>

      {/* 游戏主要内容区域 */}
      <div className="game-main-content">
        <div className="game-canvas-container">
          <GameCanvas
            gameState={gameState}
            onCellClick={handleCellClick}
            hoveredCell={hoveredCell}
            setHoveredCell={setHoveredCell}
            selectedTowerType={selectedTowerType}
          />
          
          {/* 游戏状态覆盖层 */}
          {gameState.gameStatus === 'paused' && (
            <div className="game-overlay">
              <div className="pause-message">
                <h2>游戏已暂停</h2>
                <p>点击继续按钮恢复游戏</p>
              </div>
            </div>
          )}
        </div>

        {/* 塔详情面板 */}
        <div className="tower-details-panel">
          {gameState.selectedTower ? (
            (() => {
              const selectedTower = gameState.towers.find(t => t.id === gameState.selectedTower);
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
                        onClick={handleUpgradeTower}
                        disabled={!canUpgrade}
                      >
                        升级 (${upgradedStats.cost})
                      </button>
                    </div>
                  )}
                  
                  <button 
                    className="sell-button"
                    onClick={handleSellTower}
                  >
                    出售 (${sellValue})
                  </button>
                </div>
              );
            })()
          ) : (
            <div className="no-selection">
              <h3>选择一个塔</h3>
              <p>点击地图上的塔来查看详情和升级选项</p>
            </div>
          )}
        </div>
      </div>

      {/* 塔商店 */}
      <div className="tower-shop-section">
        <h3>塔商店</h3>
        <div className="tower-grid">
          {Object.values(TowerType).map(type => {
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
              onClick={() => handleBuyTower(selectedTowerType)}
              disabled={gameState.money < TOWER_CONFIGS[selectedTowerType].baseCost}
            >
              购买 (${TOWER_CONFIGS[selectedTowerType].baseCost})
            </button>
          </div>
        )}
      </div>

      {/* 游戏结束覆盖层 */}
      {(gameState.gameStatus === 'game_over' || gameState.gameStatus === 'victory') && (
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
      )}
    </div>
  );
};

export default TowerDefenseGame; 