// 位置坐标
export interface Position {
  x: number;
  y: number;
}

// 敌人类型
export interface Enemy {
  id: string;
  type: EnemyType;
  position: Position;
  health: number;
  maxHealth: number;
  speed: number;
  pathIndex: number;
  reward: number;
  armor: number;
  magicResist: number;
  status: EnemyStatus[];
}

// 敌人状态效果
export interface EnemyStatus {
  type: 'slow' | 'poison' | 'freeze' | 'burn';
  duration: number;
  value: number;
}

// 敌人类型枚举
export enum EnemyType {
  BASIC = 'basic',
  FAST = 'fast',
  TANK = 'tank',
  FLYING = 'flying',
  BOSS = 'boss',
  MAGIC_IMMUNE = 'magic_immune',
  REGENERATING = 'regenerating'
}

// 塔类型
export interface Tower {
  id: string;
  type: TowerType;
  position: Position;
  level: number;
  damage: number;
  range: number;
  attackSpeed: number;
  cost: number;
  upgradeCost: number;
  lastAttackTime: number;
  target: string | null;
  specialAbility?: SpecialAbility;
}

// 塔类型枚举
export enum TowerType {
  BASIC = 'basic',
  SNIPER = 'sniper',
  SPLASH = 'splash',
  FREEZE = 'freeze',
  POISON = 'poison',
  LASER = 'laser',
  MISSILE = 'missile',
  ELECTRIC = 'electric'
}

// 特殊能力
export interface SpecialAbility {
  type: 'splash' | 'freeze' | 'poison' | 'chain' | 'pierce';
  value: number;
  radius?: number;
}

// 子弹
export interface Bullet {
  id: string;
  type: BulletType;
  position: Position;
  target: Position;
  damage: number;
  speed: number;
  specialEffect?: SpecialAbility;
  towerId: string;
}

export enum BulletType {
  NORMAL = 'normal',
  EXPLOSIVE = 'explosive',
  FREEZE = 'freeze',
  POISON = 'poison',
  LASER = 'laser',
  MISSILE = 'missile',
  ELECTRIC = 'electric'
}

// 难度等级
export enum DifficultyLevel {
  EASY = 'easy',
  NORMAL = 'normal',
  HARD = 'hard',
  NIGHTMARE = 'nightmare'
}

// 难度配置
export interface DifficultyConfig {
  name: string;
  description: string;
  healthMultiplier: number;
  speedMultiplier: number;
  rewardMultiplier: number;
  armorMultiplier: number;
  initialMoney: number;
  initialHealth: number;
  waveDelayMultiplier: number;
  spawnDelayMultiplier: number;
  scoreMultiplier: number;
}

// 游戏状态
export interface GameState {
  health: number;
  money: number;
  score: number;
  wave: number;
  enemies: Enemy[];
  towers: Tower[];
  bullets: Bullet[];
  selectedTower: string | null;
  gameStatus: 'playing' | 'paused' | 'game_over' | 'victory';
  waveInProgress: boolean;
  nextWaveCountdown: number;
  difficulty: DifficultyLevel;
}

// 波次配置
export interface WaveConfig {
  wave: number;
  enemies: {
    type: EnemyType;
    count: number;
    spawnDelay: number;
    healthMultiplier: number;
    speedMultiplier: number;
    rewardMultiplier: number;
  }[];
  totalEnemies: number;
}

// 塔升级配置
export interface TowerUpgrade {
  level: number;
  cost: number;
  damageIncrease: number;
  rangeIncrease: number;
  attackSpeedIncrease: number;
  newAbility?: SpecialAbility;
}

// 地图网格
export interface GridCell {
  x: number;
  y: number;
  type: 'path' | 'buildable' | 'blocked';
  tower?: Tower;
}

// 路径点
export interface PathPoint extends Position {
  index: number;
}

// 游戏配置
export interface GameConfig {
  gridSize: number;
  cellSize: number;
  initialHealth: number;
  initialMoney: number;
  path: PathPoint[];
  waveConfigs: WaveConfig[];
  towerConfigs: Record<TowerType, TowerConfig>;
  enemyConfigs: Record<EnemyType, EnemyConfig>;
}

// 塔配置
export interface TowerConfig {
  name: string;
  baseDamage: number;
  baseRange: number;
  baseAttackSpeed: number;
  baseCost: number;
  upgrades: TowerUpgrade[];
  description: string;
  specialAbility?: SpecialAbility;
}

// 敌人配置
export interface EnemyConfig {
  name: string;
  baseHealth: number;
  baseSpeed: number;
  baseReward: number;
  armor: number;
  magicResist: number;
  description: string;
  color: string;
  size: number;
} 