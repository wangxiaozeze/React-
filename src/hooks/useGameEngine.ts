import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  GameState, 
  Enemy, 
  Tower, 
  Bullet, 
  TowerType, 
  EnemyType, 
  Position,
  BulletType,
  DifficultyLevel
} from '../types/game';
import { GAME_CONFIG, ENEMY_CONFIGS, TOWER_CONFIGS, DIFFICULTY_CONFIGS } from '../config/gameConfig';
import { 
  generateId, 
  moveEnemyAlongPath, 
  findNearestEnemyInRange,
  moveBullet,
  checkBulletHit,
  calculateDamage,
  applyStatusEffect,
  updateEnemyStatus,
  getEnemiesInSplashRange,
  getChainTargets,
  gridToPixel,
  canBuildTowerAt,
  calculateUpgradedTowerStats
} from '../utils/gameUtils';

export const useGameEngine = (difficulty: DifficultyLevel = DifficultyLevel.NORMAL) => {
  const difficultyConfig = DIFFICULTY_CONFIGS[difficulty];
  
  const [gameState, setGameState] = useState<GameState>({
    health: difficultyConfig.initialHealth,
    money: difficultyConfig.initialMoney,
    score: 0,
    wave: 1,
    enemies: [],
    towers: [],
    bullets: [],
    selectedTower: null,
    gameStatus: 'playing',
    waveInProgress: false,
    nextWaveCountdown: 0,
    difficulty: difficulty
  });

  const gameLoopRef = useRef<number | undefined>(undefined);
  const lastTimeRef = useRef<number>(0);
  const enemySpawnRef = useRef<{ 
    waveIndex: number; 
    enemyTypeIndex: number; 
    spawnedCount: number; 
    lastSpawnTime: number;
    totalSpawned: number;
  }>({
    waveIndex: 0,
    enemyTypeIndex: 0,
    spawnedCount: 0,
    lastSpawnTime: 0,
    totalSpawned: 0
  });

  // 创建敌人
  const createEnemy = useCallback((type: EnemyType, waveMultipliers: any): Enemy => {
    const config = ENEMY_CONFIGS[type];
    const startPos = gridToPixel(GAME_CONFIG.path[0]);
    
    // 应用难度修正
    const finalHealth = config.baseHealth * waveMultipliers.healthMultiplier * difficultyConfig.healthMultiplier;
    const finalSpeed = config.baseSpeed * waveMultipliers.speedMultiplier * difficultyConfig.speedMultiplier;
    const finalReward = Math.floor(config.baseReward * waveMultipliers.rewardMultiplier * difficultyConfig.rewardMultiplier);
    const finalArmor = Math.floor(config.armor * difficultyConfig.armorMultiplier);
    
    return {
      id: generateId(),
      type,
      position: startPos,
      health: finalHealth,
      maxHealth: finalHealth,
      speed: finalSpeed,
      pathIndex: 0,
      reward: finalReward,
      armor: finalArmor,
      magicResist: config.magicResist,
      status: []
    };
  }, [difficultyConfig]);

  // 创建塔
  const createTower = useCallback((type: TowerType, position: Position): Tower => {
    const config = TOWER_CONFIGS[type];
    
    return {
      id: generateId(),
      type,
      position,
      level: 1,
      damage: config.baseDamage,
      range: config.baseRange,
      attackSpeed: config.baseAttackSpeed,
      cost: config.baseCost,
      upgradeCost: config.upgrades[0]?.cost || 0,
      lastAttackTime: 0,
      target: null,
      specialAbility: config.specialAbility
    };
  }, []);

  // 创建子弹
  const createBullet = useCallback((tower: Tower, target: Enemy): Bullet => {
    const towerPos = gridToPixel(tower.position);
    let bulletType: BulletType = BulletType.NORMAL;
    
    switch (tower.type) {
      case TowerType.SNIPER: bulletType = BulletType.NORMAL; break;
      case TowerType.SPLASH: bulletType = BulletType.EXPLOSIVE; break;
      case TowerType.FREEZE: bulletType = BulletType.FREEZE; break;
      case TowerType.POISON: bulletType = BulletType.POISON; break;
      case TowerType.LASER: bulletType = BulletType.LASER; break;
      case TowerType.MISSILE: bulletType = BulletType.MISSILE; break;
      case TowerType.ELECTRIC: bulletType = BulletType.ELECTRIC; break;
    }
    
    return {
      id: generateId(),
      type: bulletType,
      position: { ...towerPos },
      target: { ...target.position },
      damage: tower.damage,
      speed: 300, // 像素每秒
      specialEffect: tower.specialAbility,
      towerId: tower.id
    };
  }, []);

  // 生成敌人波次
  const spawnEnemies = useCallback((deltaTime: number) => {
    if (!gameState.waveInProgress) return;

    const currentWave = GAME_CONFIG.waveConfigs[gameState.wave - 1];
    if (!currentWave) return;

    const spawn = enemySpawnRef.current;
    
    if (spawn.enemyTypeIndex >= currentWave.enemies.length) {
      // 当前波次的所有敌人类型都已生成完毕
      return;
    }

    const currentEnemyGroup = currentWave.enemies[spawn.enemyTypeIndex];
    const timeSinceLastSpawn = Date.now() - spawn.lastSpawnTime;
    const adjustedSpawnDelay = currentEnemyGroup.spawnDelay * difficultyConfig.spawnDelayMultiplier;

    if (timeSinceLastSpawn >= adjustedSpawnDelay && 
        spawn.spawnedCount < currentEnemyGroup.count) {
      
      // 生成敌人
      const enemy = createEnemy(currentEnemyGroup.type, currentEnemyGroup);
      
      setGameState(prev => ({
        ...prev,
        enemies: [...prev.enemies, enemy]
      }));

      spawn.spawnedCount++;
      spawn.totalSpawned++;
      spawn.lastSpawnTime = Date.now();

      // 检查当前敌人类型是否生成完毕
      if (spawn.spawnedCount >= currentEnemyGroup.count) {
        spawn.enemyTypeIndex++;
        spawn.spawnedCount = 0;
      }
    }
  }, [gameState.waveInProgress, gameState.wave, createEnemy]);

  // 更新敌人
  const updateEnemies = useCallback((deltaTime: number) => {
    setGameState(prev => {
      const updatedEnemies = prev.enemies
        .map(enemy => {
          // 更新敌人状态效果
          let updatedEnemy = updateEnemyStatus(enemy, deltaTime);
          
          // 移动敌人
          if (updatedEnemy.health > 0) {
            updatedEnemy = moveEnemyAlongPath(updatedEnemy, deltaTime);
          }
          
          return updatedEnemy;
        })
        .filter(enemy => {
          // 移除死亡的敌人
          if (enemy.health <= 0) {
            return false;
          }
          
          // 检查敌人是否到达终点
          if (enemy.pathIndex >= GAME_CONFIG.path.length - 1) {
            const endPos = gridToPixel(GAME_CONFIG.path[GAME_CONFIG.path.length - 1]);
            const distance = Math.sqrt(
              Math.pow(enemy.position.x - endPos.x, 2) + 
              Math.pow(enemy.position.y - endPos.y, 2)
            );
            
            if (distance < 10) {
              // 敌人到达终点，扣除生命值
              return false;
            }
          }
          
          return true;
        });

      // 计算被击败的敌人奖励
      const reachedEnd = prev.enemies.filter(enemy => {
        if (enemy.health <= 0) return false;
        if (enemy.pathIndex >= GAME_CONFIG.path.length - 1) {
          const endPos = gridToPixel(GAME_CONFIG.path[GAME_CONFIG.path.length - 1]);
          const distance = Math.sqrt(
            Math.pow(enemy.position.x - endPos.x, 2) + 
            Math.pow(enemy.position.y - endPos.y, 2)
          );
          return distance < 10;
        }
        return false;
      });

      let newMoney = prev.money;
      let newScore = prev.score;
      let newHealth = prev.health;

      // 计算击败敌人的奖励
      prev.enemies.forEach(enemy => {
        if (enemy.health <= 0) {
          newMoney += enemy.reward;
          newScore += Math.floor(enemy.reward * 10 * difficultyConfig.scoreMultiplier);
        }
      });

      // 扣除到达终点的敌人造成的伤害
      newHealth -= reachedEnd.length;

      return {
        ...prev,
        enemies: updatedEnemies,
        money: newMoney,
        score: newScore,
        health: Math.max(0, newHealth)
      };
    });
  }, []);

  // 塔攻击逻辑
  const updateTowerAttacks = useCallback((currentTime: number) => {
    setGameState(prev => {
      const newBullets: Bullet[] = [];

      const updatedTowers = prev.towers.map(tower => {
        if (currentTime - tower.lastAttackTime >= tower.attackSpeed) {
          const target = findNearestEnemyInRange(tower, prev.enemies);
          
          if (target) {
            const bullet = createBullet(tower, target);
            newBullets.push(bullet);
            
            return {
              ...tower,
              lastAttackTime: currentTime,
              target: target.id
            };
          }
        }
        
        return tower;
      });

      return {
        ...prev,
        towers: updatedTowers,
        bullets: [...prev.bullets, ...newBullets]
      };
    });
  }, [createBullet]);

  // 更新子弹和处理伤害
  const updateBullets = useCallback((deltaTime: number) => {
    setGameState(prev => {
      const updatedBullets: Bullet[] = [];
      const bulletsToRemove: string[] = [];

      // 更新子弹位置和检查碰撞
      prev.bullets.forEach(bullet => {
        const updatedBullet = moveBullet(bullet, deltaTime);
        
        // 检查是否击中敌人
        let hitEnemy: Enemy | null = null;
        for (const enemy of prev.enemies) {
          if (checkBulletHit(updatedBullet, enemy)) {
            hitEnemy = enemy;
            break;
          }
        }

        if (hitEnemy) {
          bulletsToRemove.push(bullet.id);
        } else {
          updatedBullets.push(updatedBullet);
        }
      });

      // 应用伤害和特殊效果
      let updatedEnemies = [...prev.enemies];
      
      prev.bullets.forEach(bullet => {
        if (bulletsToRemove.includes(bullet.id)) {
          // 找到被击中的敌人
          const hitEnemyIndex = updatedEnemies.findIndex(enemy => 
            checkBulletHit(bullet, enemy)
          );

          if (hitEnemyIndex !== -1) {
            const hitEnemy = updatedEnemies[hitEnemyIndex];
            
            // 计算伤害
            const isMagicDamage = bullet.type === BulletType.LASER || 
                                 bullet.type === BulletType.FREEZE || 
                                 bullet.type === BulletType.POISON ||
                                 bullet.type === BulletType.ELECTRIC;
            
            let damage = calculateDamage(bullet.damage, hitEnemy, isMagicDamage);
            
            // 应用伤害
            updatedEnemies[hitEnemyIndex] = {
              ...hitEnemy,
              health: Math.max(0, hitEnemy.health - damage)
            };

            // 应用特殊效果
            if (bullet.specialEffect) {
              switch (bullet.specialEffect.type) {
                case 'splash':
                  // 溅射伤害
                  const splashEnemies = getEnemiesInSplashRange(
                    hitEnemy.position, 
                    bullet.specialEffect.radius || 1.5, 
                    updatedEnemies
                  );
                  
                  splashEnemies.forEach(enemy => {
                    if (enemy.id !== hitEnemy.id) {
                      const splashDamage = Math.floor(damage * bullet.specialEffect!.value);
                      const enemyIndex = updatedEnemies.findIndex(e => e.id === enemy.id);
                      if (enemyIndex !== -1) {
                        updatedEnemies[enemyIndex] = {
                          ...updatedEnemies[enemyIndex],
                          health: Math.max(0, updatedEnemies[enemyIndex].health - splashDamage)
                        };
                      }
                    }
                  });
                  break;

                case 'freeze':
                  // 冰冻效果
                  updatedEnemies[hitEnemyIndex] = applyStatusEffect(
                    updatedEnemies[hitEnemyIndex], 
                    'freeze', 
                    bullet.specialEffect.value, 
                    3000
                  );
                  break;

                case 'poison':
                  // 毒素效果
                  updatedEnemies[hitEnemyIndex] = applyStatusEffect(
                    updatedEnemies[hitEnemyIndex], 
                    'poison', 
                    bullet.specialEffect.value, 
                    5000
                  );
                  break;

                case 'chain':
                  // 连锁攻击
                  const chainTargets = getChainTargets(
                    hitEnemy, 
                    updatedEnemies, 
                    bullet.specialEffect.value
                  );
                  
                  chainTargets.forEach((target, index) => {
                    if (index > 0) { // 跳过第一个目标（已经受到伤害）
                      const chainDamage = Math.floor(damage * (0.8 ** index));
                      const targetIndex = updatedEnemies.findIndex(e => e.id === target.id);
                      if (targetIndex !== -1) {
                        updatedEnemies[targetIndex] = {
                          ...updatedEnemies[targetIndex],
                          health: Math.max(0, updatedEnemies[targetIndex].health - chainDamage)
                        };
                      }
                    }
                  });
                  break;
              }
            }
          }
        }
      });

      return {
        ...prev,
        bullets: updatedBullets,
        enemies: updatedEnemies
      };
    });
  }, []);

  // 检查波次状态
  const checkWaveStatus = useCallback(() => {
    setGameState(prev => {
      if (prev.waveInProgress && prev.enemies.length === 0) {
        const spawn = enemySpawnRef.current;
        const currentWave = GAME_CONFIG.waveConfigs[prev.wave - 1];
        
        if (currentWave && spawn.totalSpawned >= currentWave.totalEnemies) {
          // 波次完成
          const waveBonus = Math.floor(50 * difficultyConfig.rewardMultiplier);
          const waveDelay = Math.floor(10000 * difficultyConfig.waveDelayMultiplier);
          
          return {
            ...prev,
            waveInProgress: false,
            nextWaveCountdown: waveDelay,
            money: prev.money + waveBonus
          };
        }
      }
      
      return prev;
    });
  }, []);

  // 游戏主循环
  const gameLoop = useCallback((currentTime: number) => {
    if (gameState.gameStatus !== 'playing') return;

    const deltaTime = currentTime - lastTimeRef.current;
    lastTimeRef.current = currentTime;

    if (deltaTime > 0) {
      spawnEnemies(deltaTime);
      updateEnemies(deltaTime);
      updateTowerAttacks(currentTime);
      updateBullets(deltaTime);
      checkWaveStatus();
    }

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [gameState.gameStatus, spawnEnemies, updateEnemies, updateTowerAttacks, updateBullets, checkWaveStatus]);

  // 启动游戏循环
  useEffect(() => {
    if (gameState.gameStatus === 'playing') {
      lastTimeRef.current = performance.now();
      gameLoopRef.current = requestAnimationFrame(gameLoop);
    }

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameLoop]);

  // 更新倒计时
  useEffect(() => {
    if (gameState.nextWaveCountdown > 0 && !gameState.waveInProgress) {
      const timer = setTimeout(() => {
        setGameState(prev => ({
          ...prev,
          nextWaveCountdown: Math.max(0, prev.nextWaveCountdown - 100)
        }));
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [gameState.nextWaveCountdown, gameState.waveInProgress]);

  // 检查游戏结束条件
  useEffect(() => {
    if (gameState.health <= 0) {
      setGameState(prev => ({
        ...prev,
        gameStatus: 'game_over'
      }));
    }
  }, [gameState.health, gameState.gameStatus]);

  // 游戏操作函数
  const buyTower = useCallback((towerType: TowerType, position: Position) => {
    const config = TOWER_CONFIGS[towerType];
    
    if (gameState.money >= config.baseCost && canBuildTowerAt(position, gameState.towers)) {
      const newTower = createTower(towerType, position);
      
      setGameState(prev => ({
        ...prev,
        towers: [...prev.towers, newTower],
        money: prev.money - config.baseCost
      }));
      
      return true;
    }
    
    return false;
  }, [gameState.money, gameState.towers, createTower]);

  const upgradeTower = useCallback((towerId: string) => {
    setGameState(prev => {
      const towerIndex = prev.towers.findIndex(t => t.id === towerId);
      if (towerIndex === -1) return prev;

      const tower = prev.towers[towerIndex];
      const upgradedStats = calculateUpgradedTowerStats(tower);
      
      if (tower.level >= 4 || prev.money < upgradedStats.cost) {
        return prev;
      }

      const updatedTowers = [...prev.towers];
      updatedTowers[towerIndex] = {
        ...tower,
        level: tower.level + 1,
        damage: upgradedStats.damage,
        range: upgradedStats.range,
        attackSpeed: upgradedStats.attackSpeed,
        cost: tower.cost + upgradedStats.cost
      };

      return {
        ...prev,
        towers: updatedTowers,
        money: prev.money - upgradedStats.cost
      };
    });
  }, []);

  const sellTower = useCallback((towerId: string) => {
    setGameState(prev => {
      const towerIndex = prev.towers.findIndex(t => t.id === towerId);
      if (towerIndex === -1) return prev;

      const tower = prev.towers[towerIndex];
      const sellValue = Math.floor(tower.cost * 0.7);

      return {
        ...prev,
        towers: prev.towers.filter(t => t.id !== towerId),
        money: prev.money + sellValue,
        selectedTower: prev.selectedTower === towerId ? null : prev.selectedTower
      };
    });
  }, []);

  const startNextWave = useCallback(() => {
    if (!gameState.waveInProgress && gameState.nextWaveCountdown <= 0) {
      // 重置生成状态
      enemySpawnRef.current = {
        waveIndex: gameState.wave - 1,
        enemyTypeIndex: 0,
        spawnedCount: 0,
        lastSpawnTime: Date.now(),
        totalSpawned: 0
      };

      setGameState(prev => ({
        ...prev,
        waveInProgress: true,
        wave: prev.wave + 1,
        nextWaveCountdown: 0
      }));
    }
  }, [gameState.waveInProgress, gameState.nextWaveCountdown, gameState.wave]);

  const selectTower = useCallback((towerId: string | null) => {
    setGameState(prev => ({
      ...prev,
      selectedTower: towerId
    }));
  }, []);

  const pauseGame = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      gameStatus: prev.gameStatus === 'paused' ? 'playing' : 'paused'
    }));
  }, []);

  return {
    gameState,
    buyTower,
    upgradeTower,
    sellTower,
    startNextWave,
    selectTower,
    pauseGame
  };
}; 