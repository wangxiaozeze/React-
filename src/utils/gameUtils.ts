import { Position, Enemy, Tower, Bullet, EnemyStatus, EnemyType } from '../types/game';
import { GAME_CONFIG } from '../config/gameConfig';

// 计算两点之间的距离
export const calculateDistance = (pos1: Position, pos2: Position): number => {
  const dx = pos1.x - pos2.x;
  const dy = pos1.y - pos2.y;
  return Math.sqrt(dx * dx + dy * dy);
};

// 将网格坐标转换为像素坐标
export const gridToPixel = (gridPos: Position): Position => {
  return {
    x: gridPos.x * GAME_CONFIG.cellSize + GAME_CONFIG.cellSize / 2,
    y: gridPos.y * GAME_CONFIG.cellSize + GAME_CONFIG.cellSize / 2
  };
};

// 将像素坐标转换为网格坐标
export const pixelToGrid = (pixelPos: Position): Position => {
  return {
    x: Math.floor(pixelPos.x / GAME_CONFIG.cellSize),
    y: Math.floor(pixelPos.y / GAME_CONFIG.cellSize)
  };
};

// 检查位置是否在网格范围内
export const isValidGridPosition = (pos: Position): boolean => {
  return pos.x >= 0 && pos.x < GAME_CONFIG.gridSize && pos.y >= 0 && pos.y < 15;
};

// 获取敌人在路径上的下一个目标位置
export const getNextPathTarget = (enemy: Enemy): Position => {
  if (enemy.pathIndex >= GAME_CONFIG.path.length - 1) {
    return GAME_CONFIG.path[GAME_CONFIG.path.length - 1];
  }
  return GAME_CONFIG.path[enemy.pathIndex + 1];
};

// 移动敌人沿路径
export const moveEnemyAlongPath = (enemy: Enemy, deltaTime: number): Enemy => {
  const target = getNextPathTarget(enemy);
  const targetPixel = gridToPixel(target);
  
  const dx = targetPixel.x - enemy.position.x;
  const dy = targetPixel.y - enemy.position.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  if (distance < 5) {
    // 到达当前路径点，移动到下一个
    if (enemy.pathIndex < GAME_CONFIG.path.length - 1) {
      return {
        ...enemy,
        pathIndex: enemy.pathIndex + 1,
        position: targetPixel
      };
    }
    return enemy;
  }
  
  // 计算移动速度（考虑状态效果）
  let effectiveSpeed = enemy.speed;
  enemy.status.forEach(status => {
    if (status.type === 'slow' || status.type === 'freeze') {
      effectiveSpeed *= (1 - status.value);
    }
  });
  
  const moveDistance = effectiveSpeed * GAME_CONFIG.cellSize * deltaTime / 1000;
  const moveX = (dx / distance) * moveDistance;
  const moveY = (dy / distance) * moveDistance;
  
  return {
    ...enemy,
    position: {
      x: enemy.position.x + moveX,
      y: enemy.position.y + moveY
    }
  };
};

// 在范围内寻找最近的敌人
export const findNearestEnemyInRange = (tower: Tower, enemies: Enemy[]): Enemy | null => {
  let nearestEnemy: Enemy | null = null;
  let minDistance = Infinity;
  
  const towerPixelPos = gridToPixel(tower.position);
  const rangeInPixels = tower.range * GAME_CONFIG.cellSize;
  
  enemies.forEach(enemy => {
    // 检查飞行敌人和特定塔类型的兼容性
    if (enemy.type === EnemyType.FLYING && 
        (tower.type === 'basic' || tower.type === 'splash')) {
      return; // 某些塔无法攻击飞行敌人
    }
    
    const distance = calculateDistance(towerPixelPos, enemy.position);
    if (distance <= rangeInPixels && distance < minDistance) {
      nearestEnemy = enemy;
      minDistance = distance;
    }
  });
  
  return nearestEnemy;
};

// 移动子弹向目标
export const moveBullet = (bullet: Bullet, deltaTime: number): Bullet => {
  const dx = bullet.target.x - bullet.position.x;
  const dy = bullet.target.y - bullet.position.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  if (distance < 5) {
    return bullet; // 到达目标
  }
  
  const moveDistance = bullet.speed * deltaTime / 1000;
  const moveX = (dx / distance) * moveDistance;
  const moveY = (dy / distance) * moveDistance;
  
  return {
    ...bullet,
    position: {
      x: bullet.position.x + moveX,
      y: bullet.position.y + moveY
    }
  };
};

// 检查子弹是否击中目标
export const checkBulletHit = (bullet: Bullet, enemy: Enemy): boolean => {
  const distance = calculateDistance(bullet.position, enemy.position);
  return distance < 20; // 20像素的击中范围
};

// 计算伤害（考虑护甲和魔法抗性）
export const calculateDamage = (baseDamage: number, enemy: Enemy, isMagicDamage: boolean = false): number => {
  let damage = baseDamage;
  
  if (isMagicDamage) {
    // 魔法伤害受魔法抗性影响
    damage = Math.max(1, damage * (1 - enemy.magicResist / 100));
  } else {
    // 物理伤害受护甲影响
    damage = Math.max(1, damage - enemy.armor);
  }
  
  return Math.floor(damage);
};

// 应用状态效果到敌人
export const applyStatusEffect = (enemy: Enemy, statusType: 'slow' | 'poison' | 'freeze' | 'burn', value: number, duration: number): Enemy => {
  const newStatus: EnemyStatus = {
    type: statusType,
    value,
    duration
  };
  
  // 检查是否已有相同类型的状态效果
  const existingStatusIndex = enemy.status.findIndex(s => s.type === statusType);
  
  let updatedStatus: EnemyStatus[];
  if (existingStatusIndex !== -1) {
    // 更新现有状态效果
    updatedStatus = [...enemy.status];
    updatedStatus[existingStatusIndex] = {
      ...updatedStatus[existingStatusIndex],
      duration: Math.max(updatedStatus[existingStatusIndex].duration, duration),
      value: Math.max(updatedStatus[existingStatusIndex].value, value)
    };
  } else {
    // 添加新状态效果
    updatedStatus = [...enemy.status, newStatus];
  }
  
  return {
    ...enemy,
    status: updatedStatus
  };
};

// 更新敌人状态效果
export const updateEnemyStatus = (enemy: Enemy, deltaTime: number): Enemy => {
  let updatedEnemy = { ...enemy };
  let damageFromStatus = 0;
  
  // 更新状态效果持续时间并应用效果
  const updatedStatus = enemy.status
    .map(status => {
      const newDuration = status.duration - deltaTime;
      
      // 应用持续伤害效果
      if (status.type === 'poison' || status.type === 'burn') {
        damageFromStatus += status.value * deltaTime / 1000;
      }
      
      return {
        ...status,
        duration: newDuration
      };
    })
    .filter(status => status.duration > 0);
  
  // 应用持续伤害
  if (damageFromStatus > 0) {
    updatedEnemy.health = Math.max(0, updatedEnemy.health - damageFromStatus);
  }
  
  updatedEnemy.status = updatedStatus;
  
  // 再生敌人的生命回复
  if (enemy.type === EnemyType.REGENERATING && updatedEnemy.health > 0 && updatedEnemy.health < updatedEnemy.maxHealth) {
    const regenAmount = updatedEnemy.maxHealth * 0.02 * deltaTime / 1000; // 每秒回复2%最大生命
    updatedEnemy.health = Math.min(updatedEnemy.maxHealth, updatedEnemy.health + regenAmount);
  }
  
  return updatedEnemy;
};

// 获取溅射范围内的敌人
export const getEnemiesInSplashRange = (center: Position, radius: number, enemies: Enemy[]): Enemy[] => {
  const radiusInPixels = radius * GAME_CONFIG.cellSize;
  return enemies.filter(enemy => {
    const distance = calculateDistance(center, enemy.position);
    return distance <= radiusInPixels;
  });
};

// 获取连锁攻击的目标
export const getChainTargets = (startEnemy: Enemy, enemies: Enemy[], maxTargets: number, chainRange: number = 2): Enemy[] => {
  const targets: Enemy[] = [startEnemy];
  const rangeInPixels = chainRange * GAME_CONFIG.cellSize;
  
  for (let i = 0; i < maxTargets - 1; i++) {
    const currentTarget = targets[targets.length - 1];
    let nextTarget: Enemy | null = null;
    let minDistance = Infinity;
    
    enemies.forEach(enemy => {
      if (!targets.includes(enemy)) {
        const distance = calculateDistance(currentTarget.position, enemy.position);
        if (distance <= rangeInPixels && distance < minDistance) {
          nextTarget = enemy;
          minDistance = distance;
        }
      }
    });
    
    if (nextTarget) {
      targets.push(nextTarget);
    } else {
      break;
    }
  }
  
  return targets;
};

// 生成唯一ID
export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

// 检查位置是否可以建造塔
export const canBuildTowerAt = (position: Position, towers: Tower[]): boolean => {
  // 检查是否在路径上
  const isOnPath = GAME_CONFIG.path.some(pathPoint => 
    pathPoint.x === position.x && pathPoint.y === position.y
  );
  
  if (isOnPath) return false;
  
  // 检查是否已有塔
  const hasTower = towers.some(tower => 
    tower.position.x === position.x && tower.position.y === position.y
  );
  
  return !hasTower && isValidGridPosition(position);
};

// 计算塔的升级后属性
export const calculateUpgradedTowerStats = (tower: Tower): { damage: number; range: number; attackSpeed: number; cost: number } => {
  const config = GAME_CONFIG.towerConfigs[tower.type];
  const upgrade = config.upgrades.find(u => u.level === tower.level + 1);
  
  if (!upgrade) {
    return {
      damage: tower.damage,
      range: tower.range,
      attackSpeed: tower.attackSpeed,
      cost: 0
    };
  }
  
  return {
    damage: tower.damage + upgrade.damageIncrease,
    range: tower.range + upgrade.rangeIncrease,
    attackSpeed: tower.attackSpeed + upgrade.attackSpeedIncrease,
    cost: upgrade.cost
  };
}; 