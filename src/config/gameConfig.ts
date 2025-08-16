import { GameConfig, TowerType, EnemyType, TowerConfig, EnemyConfig, WaveConfig, PathPoint, DifficultyLevel, DifficultyConfig } from '../types/game';

// 游戏路径配置
export const GAME_PATH: PathPoint[] = [
  { x: 0, y: 5, index: 0 },
  { x: 2, y: 5, index: 1 },
  { x: 2, y: 2, index: 2 },
  { x: 6, y: 2, index: 3 },
  { x: 6, y: 8, index: 4 },
  { x: 10, y: 8, index: 5 },
  { x: 10, y: 4, index: 6 },
  { x: 14, y: 4, index: 7 },
  { x: 14, y: 9, index: 8 },
  { x: 19, y: 9, index: 9 }
];

// 塔配置
export const TOWER_CONFIGS: Record<TowerType, TowerConfig> = {
  [TowerType.BASIC]: {
    name: '基础塔',
    baseDamage: 20,
    baseRange: 2,
    baseAttackSpeed: 1000, // 毫秒
    baseCost: 50,
    description: '基础防御塔，攻击单个目标',
    upgrades: [
      { level: 2, cost: 40, damageIncrease: 15, rangeIncrease: 0.5, attackSpeedIncrease: -100 },
      { level: 3, cost: 80, damageIncrease: 25, rangeIncrease: 0.5, attackSpeedIncrease: -150 },
      { level: 4, cost: 160, damageIncrease: 40, rangeIncrease: 1, attackSpeedIncrease: -200 }
    ]
  },
  [TowerType.SNIPER]: {
    name: '狙击塔',
    baseDamage: 80,
    baseRange: 5,
    baseAttackSpeed: 2000,
    baseCost: 120,
    description: '远程狙击塔，射程远但攻击速度慢',
    upgrades: [
      { level: 2, cost: 100, damageIncrease: 60, rangeIncrease: 1, attackSpeedIncrease: -200 },
      { level: 3, cost: 200, damageIncrease: 100, rangeIncrease: 1, attackSpeedIncrease: -300 },
      { level: 4, cost: 400, damageIncrease: 150, rangeIncrease: 2, attackSpeedIncrease: -400 }
    ]
  },
  [TowerType.SPLASH]: {
    name: '溅射塔',
    baseDamage: 40,
    baseRange: 2.5,
    baseAttackSpeed: 1500,
    baseCost: 100,
    description: '溅射伤害塔，对范围内所有敌人造成伤害',
    specialAbility: { type: 'splash', value: 0.7, radius: 1.5 },
    upgrades: [
      { level: 2, cost: 80, damageIncrease: 30, rangeIncrease: 0.5, attackSpeedIncrease: -150 },
      { level: 3, cost: 160, damageIncrease: 50, rangeIncrease: 0.5, attackSpeedIncrease: -200 },
      { level: 4, cost: 320, damageIncrease: 80, rangeIncrease: 1, attackSpeedIncrease: -250 }
    ]
  },
  [TowerType.FREEZE]: {
    name: '冰冻塔',
    baseDamage: 15,
    baseRange: 2.5,
    baseAttackSpeed: 800,
    baseCost: 80,
    description: '减速敌人并造成少量伤害',
    specialAbility: { type: 'freeze', value: 0.5, radius: 1 },
    upgrades: [
      { level: 2, cost: 60, damageIncrease: 10, rangeIncrease: 0.5, attackSpeedIncrease: -100 },
      { level: 3, cost: 120, damageIncrease: 20, rangeIncrease: 0.5, attackSpeedIncrease: -150 },
      { level: 4, cost: 240, damageIncrease: 35, rangeIncrease: 1, attackSpeedIncrease: -200 }
    ]
  },
  [TowerType.POISON]: {
    name: '毒液塔',
    baseDamage: 25,
    baseRange: 2,
    baseAttackSpeed: 1200,
    baseCost: 90,
    description: '对敌人施加持续伤害毒素',
    specialAbility: { type: 'poison', value: 10 },
    upgrades: [
      { level: 2, cost: 70, damageIncrease: 20, rangeIncrease: 0.5, attackSpeedIncrease: -150 },
      { level: 3, cost: 140, damageIncrease: 35, rangeIncrease: 0.5, attackSpeedIncrease: -200 },
      { level: 4, cost: 280, damageIncrease: 55, rangeIncrease: 1, attackSpeedIncrease: -250 }
    ]
  },
  [TowerType.LASER]: {
    name: '激光塔',
    baseDamage: 60,
    baseRange: 3,
    baseAttackSpeed: 500,
    baseCost: 150,
    description: '高频激光攻击，无视护甲',
    upgrades: [
      { level: 2, cost: 120, damageIncrease: 45, rangeIncrease: 0.5, attackSpeedIncrease: -50 },
      { level: 3, cost: 240, damageIncrease: 75, rangeIncrease: 0.5, attackSpeedIncrease: -100 },
      { level: 4, cost: 480, damageIncrease: 120, rangeIncrease: 1, attackSpeedIncrease: -150 }
    ]
  },
  [TowerType.MISSILE]: {
    name: '导弹塔',
    baseDamage: 120,
    baseRange: 4,
    baseAttackSpeed: 3000,
    baseCost: 200,
    description: '发射导弹造成巨大伤害',
    specialAbility: { type: 'splash', value: 0.8, radius: 2 },
    upgrades: [
      { level: 2, cost: 160, damageIncrease: 90, rangeIncrease: 1, attackSpeedIncrease: -300 },
      { level: 3, cost: 320, damageIncrease: 150, rangeIncrease: 1, attackSpeedIncrease: -500 },
      { level: 4, cost: 640, damageIncrease: 250, rangeIncrease: 2, attackSpeedIncrease: -700 }
    ]
  },
  [TowerType.ELECTRIC]: {
    name: '电击塔',
    baseDamage: 35,
    baseRange: 2.5,
    baseAttackSpeed: 1000,
    baseCost: 110,
    description: '连锁闪电攻击多个敌人',
    specialAbility: { type: 'chain', value: 3 },
    upgrades: [
      { level: 2, cost: 90, damageIncrease: 25, rangeIncrease: 0.5, attackSpeedIncrease: -100 },
      { level: 3, cost: 180, damageIncrease: 45, rangeIncrease: 0.5, attackSpeedIncrease: -150 },
      { level: 4, cost: 360, damageIncrease: 75, rangeIncrease: 1, attackSpeedIncrease: -200 }
    ]
  }
};

// 敌人配置
export const ENEMY_CONFIGS: Record<EnemyType, EnemyConfig> = {
  [EnemyType.BASIC]: {
    name: '基础敌人',
    baseHealth: 100,
    baseSpeed: 1,
    baseReward: 10,
    armor: 0,
    magicResist: 0,
    description: '普通的敌人单位',
    color: '#8B4513',
    size: 0.8
  },
  [EnemyType.FAST]: {
    name: '快速敌人',
    baseHealth: 60,
    baseSpeed: 2,
    baseReward: 15,
    armor: 0,
    magicResist: 0,
    description: '移动速度很快的敌人',
    color: '#32CD32',
    size: 0.6
  },
  [EnemyType.TANK]: {
    name: '重装敌人',
    baseHealth: 300,
    baseSpeed: 0.5,
    baseReward: 25,
    armor: 5,
    magicResist: 2,
    description: '拥有厚重护甲的敌人',
    color: '#696969',
    size: 1.2
  },
  [EnemyType.FLYING]: {
    name: '飞行敌人',
    baseHealth: 80,
    baseSpeed: 1.5,
    baseReward: 20,
    armor: 0,
    magicResist: 0,
    description: '可以飞行的敌人，某些塔无法攻击',
    color: '#87CEEB',
    size: 0.7
  },
  [EnemyType.BOSS]: {
    name: '首领',
    baseHealth: 1000,
    baseSpeed: 0.8,
    baseReward: 100,
    armor: 10,
    magicResist: 5,
    description: '强大的首领敌人',
    color: '#DC143C',
    size: 1.5
  },
  [EnemyType.MAGIC_IMMUNE]: {
    name: '魔法免疫',
    baseHealth: 150,
    baseSpeed: 1,
    baseReward: 30,
    armor: 2,
    magicResist: 100,
    description: '对魔法攻击免疫的敌人',
    color: '#9370DB',
    size: 0.9
  },
  [EnemyType.REGENERATING]: {
    name: '再生敌人',
    baseHealth: 200,
    baseSpeed: 0.8,
    baseReward: 35,
    armor: 3,
    magicResist: 0,
    description: '可以缓慢回复生命的敌人',
    color: '#228B22',
    size: 1.0
  }
};

// 波次配置
export const WAVE_CONFIGS: WaveConfig[] = [
  {
    wave: 1,
    enemies: [
      { type: EnemyType.BASIC, count: 10, spawnDelay: 1000, healthMultiplier: 1, speedMultiplier: 1, rewardMultiplier: 1 }
    ],
    totalEnemies: 10
  },
  {
    wave: 2,
    enemies: [
      { type: EnemyType.BASIC, count: 8, spawnDelay: 800, healthMultiplier: 1.1, speedMultiplier: 1, rewardMultiplier: 1 },
      { type: EnemyType.FAST, count: 3, spawnDelay: 1200, healthMultiplier: 1, speedMultiplier: 1, rewardMultiplier: 1 }
    ],
    totalEnemies: 11
  },
  {
    wave: 3,
    enemies: [
      { type: EnemyType.BASIC, count: 12, spawnDelay: 700, healthMultiplier: 1.2, speedMultiplier: 1.1, rewardMultiplier: 1 },
      { type: EnemyType.FAST, count: 5, spawnDelay: 1000, healthMultiplier: 1.1, speedMultiplier: 1.1, rewardMultiplier: 1 }
    ],
    totalEnemies: 17
  },
  {
    wave: 4,
    enemies: [
      { type: EnemyType.BASIC, count: 10, spawnDelay: 600, healthMultiplier: 1.3, speedMultiplier: 1.1, rewardMultiplier: 1 },
      { type: EnemyType.FAST, count: 6, spawnDelay: 800, healthMultiplier: 1.2, speedMultiplier: 1.1, rewardMultiplier: 1 },
      { type: EnemyType.TANK, count: 2, spawnDelay: 2000, healthMultiplier: 1, speedMultiplier: 1, rewardMultiplier: 1 }
    ],
    totalEnemies: 18
  },
  {
    wave: 5,
    enemies: [
      { type: EnemyType.BASIC, count: 15, spawnDelay: 500, healthMultiplier: 1.4, speedMultiplier: 1.2, rewardMultiplier: 1 },
      { type: EnemyType.FAST, count: 8, spawnDelay: 700, healthMultiplier: 1.3, speedMultiplier: 1.2, rewardMultiplier: 1 },
      { type: EnemyType.FLYING, count: 4, spawnDelay: 1500, healthMultiplier: 1.1, speedMultiplier: 1.1, rewardMultiplier: 1 },
      { type: EnemyType.BOSS, count: 1, spawnDelay: 5000, healthMultiplier: 1, speedMultiplier: 1, rewardMultiplier: 1 }
    ],
    totalEnemies: 28
  },
  // 继续添加更多波次...
  {
    wave: 6,
    enemies: [
      { type: EnemyType.BASIC, count: 20, spawnDelay: 400, healthMultiplier: 1.5, speedMultiplier: 1.3, rewardMultiplier: 1.1 },
      { type: EnemyType.FAST, count: 10, spawnDelay: 600, healthMultiplier: 1.4, speedMultiplier: 1.3, rewardMultiplier: 1.1 },
      { type: EnemyType.TANK, count: 4, spawnDelay: 1800, healthMultiplier: 1.2, speedMultiplier: 1.1, rewardMultiplier: 1.1 },
      { type: EnemyType.MAGIC_IMMUNE, count: 3, spawnDelay: 2500, healthMultiplier: 1.1, speedMultiplier: 1, rewardMultiplier: 1.2 }
    ],
    totalEnemies: 37
  },
  {
    wave: 7,
    enemies: [
      { type: EnemyType.FAST, count: 15, spawnDelay: 500, healthMultiplier: 1.5, speedMultiplier: 1.4, rewardMultiplier: 1.1 },
      { type: EnemyType.FLYING, count: 8, spawnDelay: 1000, healthMultiplier: 1.3, speedMultiplier: 1.2, rewardMultiplier: 1.2 },
      { type: EnemyType.REGENERATING, count: 5, spawnDelay: 2000, healthMultiplier: 1.2, speedMultiplier: 1, rewardMultiplier: 1.3 }
    ],
    totalEnemies: 28
  },
  {
    wave: 8,
    enemies: [
      { type: EnemyType.BASIC, count: 25, spawnDelay: 300, healthMultiplier: 1.8, speedMultiplier: 1.5, rewardMultiplier: 1.2 },
      { type: EnemyType.TANK, count: 8, spawnDelay: 1500, healthMultiplier: 1.5, speedMultiplier: 1.2, rewardMultiplier: 1.2 },
      { type: EnemyType.MAGIC_IMMUNE, count: 6, spawnDelay: 2000, healthMultiplier: 1.3, speedMultiplier: 1.1, rewardMultiplier: 1.3 },
      { type: EnemyType.BOSS, count: 2, spawnDelay: 8000, healthMultiplier: 1.3, speedMultiplier: 1.1, rewardMultiplier: 1.5 }
    ],
    totalEnemies: 41
  }
];

// 难度配置
export const DIFFICULTY_CONFIGS: Record<DifficultyLevel, DifficultyConfig> = {
  [DifficultyLevel.EASY]: {
    name: '简单',
    description: '适合新手玩家，敌人较弱，资源充足',
    healthMultiplier: 0.8,
    speedMultiplier: 0.9,
    rewardMultiplier: 1.3,
    armorMultiplier: 0.7,
    initialMoney: 300,
    initialHealth: 30,
    waveDelayMultiplier: 1.5,
    spawnDelayMultiplier: 1.3,
    scoreMultiplier: 0.8
  },
  [DifficultyLevel.NORMAL]: {
    name: '普通',
    description: '标准难度，平衡的游戏体验',
    healthMultiplier: 1.0,
    speedMultiplier: 1.0,
    rewardMultiplier: 1.0,
    armorMultiplier: 1.0,
    initialMoney: 200,
    initialHealth: 20,
    waveDelayMultiplier: 1.0,
    spawnDelayMultiplier: 1.0,
    scoreMultiplier: 1.0
  },
  [DifficultyLevel.HARD]: {
    name: '困难',
    description: '挑战性难度，敌人更强，资源有限',
    healthMultiplier: 1.3,
    speedMultiplier: 1.2,
    rewardMultiplier: 0.8,
    armorMultiplier: 1.4,
    initialMoney: 150,
    initialHealth: 15,
    waveDelayMultiplier: 0.8,
    spawnDelayMultiplier: 0.7,
    scoreMultiplier: 1.5
  },
  [DifficultyLevel.NIGHTMARE]: {
    name: '噩梦',
    description: '极限挑战，只有高手才能通关',
    healthMultiplier: 1.8,
    speedMultiplier: 1.5,
    rewardMultiplier: 0.6,
    armorMultiplier: 2.0,
    initialMoney: 100,
    initialHealth: 10,
    waveDelayMultiplier: 0.6,
    spawnDelayMultiplier: 0.5,
    scoreMultiplier: 2.5
  }
};

// 主游戏配置
export const GAME_CONFIG: GameConfig = {
  gridSize: 20, // 20x15 网格
  cellSize: 40, // 每个格子40像素
  initialHealth: 20,
  initialMoney: 200,
  path: GAME_PATH,
  waveConfigs: WAVE_CONFIGS,
  towerConfigs: TOWER_CONFIGS,
  enemyConfigs: ENEMY_CONFIGS
}; 