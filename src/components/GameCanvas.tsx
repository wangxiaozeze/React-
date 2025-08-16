import React, { useRef, useEffect, useCallback, useState } from 'react';
import { GameState, Position } from '../types/game';
import { GAME_CONFIG, ENEMY_CONFIGS, TOWER_CONFIGS } from '../config/gameConfig';
import { gridToPixel, canBuildTowerAt } from '../utils/gameUtils';

interface GameCanvasProps {
  gameState: GameState;
  onCellClick: (position: Position) => void;
  hoveredCell: Position | null;
  setHoveredCell: (position: Position | null) => void;
  selectedTowerType: string | null;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ 
  gameState, 
  onCellClick, 
  hoveredCell, 
  setHoveredCell,
  selectedTowerType 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // 动态计算画布大小
  const getCanvasSize = useCallback(() => {
    if (!containerRef.current) {
      return {
        width: GAME_CONFIG.gridSize * GAME_CONFIG.cellSize,
        height: 15 * GAME_CONFIG.cellSize,
        cellSize: GAME_CONFIG.cellSize
      };
    }
    
    const container = containerRef.current;
    const containerWidth = container.clientWidth - 20; // 减去padding
    const containerHeight = container.clientHeight - 20;
    
    // 计算适合的单元格大小
    const maxCellWidth = Math.floor(containerWidth / GAME_CONFIG.gridSize);
    const maxCellHeight = Math.floor(containerHeight / 15);
    const cellSize = Math.min(maxCellWidth, maxCellHeight, GAME_CONFIG.cellSize);
    
    // 确保最小尺寸
    const finalCellSize = Math.max(cellSize, 20);
    
    return {
      width: GAME_CONFIG.gridSize * finalCellSize,
      height: 15 * finalCellSize,
      cellSize: finalCellSize
    };
  }, []);
  
  const [canvasSize, setCanvasSize] = useState(getCanvasSize());
  
  // 转换网格坐标到像素坐标（使用动态单元格大小）
  const gridToPixelDynamic = useCallback((gridPos: Position): Position => {
    return {
      x: gridPos.x * canvasSize.cellSize,
      y: gridPos.y * canvasSize.cellSize
    };
  }, [canvasSize.cellSize]);
  
  // 转换像素坐标到网格坐标
  const pixelToGrid = useCallback((pixelPos: Position): Position => {
    return {
      x: Math.floor(pixelPos.x / canvasSize.cellSize),
      y: Math.floor(pixelPos.y / canvasSize.cellSize)
    };
    }, [canvasSize.cellSize]);
  
  // 监听窗口大小变化
  useEffect(() => {
    const handleResize = () => {
      const newSize = getCanvasSize();
      setCanvasSize(newSize);
    };
    
    window.addEventListener('resize', handleResize);
    
    // 初始化时也调用一次
    setTimeout(handleResize, 100);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [getCanvasSize]);
 
  // 绘制网格
  const drawGrid = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 1;

    // 绘制垂直线
    for (let x = 0; x <= GAME_CONFIG.gridSize; x++) {
      ctx.beginPath();
      ctx.moveTo(x * canvasSize.cellSize, 0);
      ctx.lineTo(x * canvasSize.cellSize, canvasSize.height);
      ctx.stroke();
    }

    // 绘制水平线
    for (let y = 0; y <= 15; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * canvasSize.cellSize);
      ctx.lineTo(canvasSize.width, y * canvasSize.cellSize);
      ctx.stroke();
    }
  }, [canvasSize]);

  // 绘制路径
  const drawPath = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = '#8B4513';
    
    GAME_CONFIG.path.forEach((pathPoint, index) => {
      const x = pathPoint.x * canvasSize.cellSize;
      const y = pathPoint.y * canvasSize.cellSize;
      ctx.fillRect(x, y, canvasSize.cellSize, canvasSize.cellSize);
      
      // 绘制路径方向箭头
      if (index < GAME_CONFIG.path.length - 1) {
        const nextPoint = GAME_CONFIG.path[index + 1];
        const centerX = x + canvasSize.cellSize / 2;
        const centerY = y + canvasSize.cellSize / 2;
        
        ctx.fillStyle = '#654321';
        ctx.beginPath();
        
        if (nextPoint.x > pathPoint.x) {
          // 向右箭头
          ctx.moveTo(centerX - 5, centerY - 5);
          ctx.lineTo(centerX + 5, centerY);
          ctx.lineTo(centerX - 5, centerY + 5);
        } else if (nextPoint.x < pathPoint.x) {
          // 向左箭头
          ctx.moveTo(centerX + 5, centerY - 5);
          ctx.lineTo(centerX - 5, centerY);
          ctx.lineTo(centerX + 5, centerY + 5);
        } else if (nextPoint.y > pathPoint.y) {
          // 向下箭头
          ctx.moveTo(centerX - 5, centerY - 5);
          ctx.lineTo(centerX, centerY + 5);
          ctx.lineTo(centerX + 5, centerY - 5);
        } else if (nextPoint.y < pathPoint.y) {
          // 向上箭头
          ctx.moveTo(centerX - 5, centerY + 5);
          ctx.lineTo(centerX, centerY - 5);
          ctx.lineTo(centerX + 5, centerY + 5);
        }
        
        ctx.fill();
        ctx.fillStyle = '#8B4513';
      }
    });

    // 绘制起点和终点标记
    const startPoint = GAME_CONFIG.path[0];
    const endPoint = GAME_CONFIG.path[GAME_CONFIG.path.length - 1];
    
    // 起点
    ctx.fillStyle = '#00FF00';
    ctx.fillRect(
      startPoint.x * canvasSize.cellSize + 5,
      startPoint.y * canvasSize.cellSize + 5,
      canvasSize.cellSize - 10,
      canvasSize.cellSize - 10
    );
    
    // 终点
    ctx.fillStyle = '#FF0000';
    ctx.fillRect(
      endPoint.x * canvasSize.cellSize + 5,
      endPoint.y * canvasSize.cellSize + 5,
      canvasSize.cellSize - 10,
      canvasSize.cellSize - 10
    );
  }, [canvasSize]);

  // 绘制塔
  const drawTowers = useCallback((ctx: CanvasRenderingContext2D) => {
    gameState.towers.forEach(tower => {
      const pixelPos = gridToPixelDynamic(tower.position);
      const centerX = pixelPos.x + canvasSize.cellSize / 2;
      const centerY = pixelPos.y + canvasSize.cellSize / 2;
      
      // 绘制塔的射程（仅对选中的塔）
      if (gameState.selectedTower === tower.id) {
        ctx.strokeStyle = 'rgba(255, 215, 0, 0.8)';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 3]);
        ctx.beginPath();
        ctx.arc(centerX, centerY, tower.range * canvasSize.cellSize, 0, 2 * Math.PI);
        ctx.stroke();
        
        // 绘制范围填充
        ctx.fillStyle = 'rgba(255, 215, 0, 0.1)';
        ctx.beginPath();
        ctx.arc(centerX, centerY, tower.range * canvasSize.cellSize, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.setLineDash([]); // 重置虚线
      }
      
      // 绘制塔基座
      ctx.fillStyle = '#666';
      ctx.fillRect(
        pixelPos.x + canvasSize.cellSize / 6,
        pixelPos.y + canvasSize.cellSize / 6,
        canvasSize.cellSize * 2 / 3,
        canvasSize.cellSize * 2 / 3
      );
      
      // 绘制塔身
      let towerColor = '#999';
      switch (tower.type) {
        case 'basic': towerColor = '#8B8B8B'; break;
        case 'sniper': towerColor = '#2F4F4F'; break;
        case 'splash': towerColor = '#FF4500'; break;
        case 'freeze': towerColor = '#00BFFF'; break;
        case 'poison': towerColor = '#32CD32'; break;
        case 'laser': towerColor = '#FF1493'; break;
        case 'missile': towerColor = '#FFD700'; break;
        case 'electric': towerColor = '#9370DB'; break;
      }
      
      ctx.fillStyle = towerColor;
      ctx.beginPath();
      ctx.arc(centerX, centerY, canvasSize.cellSize / 4, 0, 2 * Math.PI);
      ctx.fill();
      
      // 绘制等级指示器
      if (tower.level > 1) {
        ctx.fillStyle = '#FFD700';
        ctx.font = `${Math.max(10, canvasSize.cellSize / 3)}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText(
          tower.level.toString(),
          centerX,
          centerY - canvasSize.cellSize / 3
        );
      }
      
      // 绘制选中状态
      if (gameState.selectedTower === tower.id) {
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(centerX, centerY, canvasSize.cellSize / 3, 0, 2 * Math.PI);
        ctx.stroke();
      }
    });
  }, [gameState.towers, gameState.selectedTower, gridToPixelDynamic, canvasSize.cellSize]);

  // 绘制敌人
  const drawEnemies = useCallback((ctx: CanvasRenderingContext2D) => {
    gameState.enemies.forEach(enemy => {
      const config = ENEMY_CONFIGS[enemy.type];
      const radius = config.size * canvasSize.cellSize / 4;
      
      // 绘制敌人身体
      ctx.fillStyle = config.color;
      ctx.beginPath();
      ctx.arc(enemy.position.x, enemy.position.y, radius, 0, 2 * Math.PI);
      ctx.fill();
      
      // 绘制生命条
      const healthBarWidth = radius * 2;
      const healthBarHeight = 4;
      const healthPercentage = enemy.health / enemy.maxHealth;
      
      // 生命条背景
      ctx.fillStyle = '#FF0000';
      ctx.fillRect(
        enemy.position.x - healthBarWidth / 2,
        enemy.position.y - radius - 8,
        healthBarWidth,
        healthBarHeight
      );
      
      // 生命条前景
      ctx.fillStyle = '#00FF00';
      ctx.fillRect(
        enemy.position.x - healthBarWidth / 2,
        enemy.position.y - radius - 8,
        healthBarWidth * healthPercentage,
        healthBarHeight
      );
      
      // 绘制状态效果指示器
      let statusY = enemy.position.y + radius + 5;
      enemy.status.forEach(status => {
        let statusColor = '#FFF';
        switch (status.type) {
          case 'slow': statusColor = '#00BFFF'; break;
          case 'poison': statusColor = '#32CD32'; break;
          case 'freeze': statusColor = '#87CEEB'; break;
          case 'burn': statusColor = '#FF4500'; break;
        }
        
        ctx.fillStyle = statusColor;
        ctx.beginPath();
        ctx.arc(enemy.position.x, statusY, 3, 0, 2 * Math.PI);
        ctx.fill();
        statusY += 8;
      });
      
      // 绘制护甲和魔法抗性指示器
      if (enemy.armor > 0) {
        ctx.fillStyle = '#C0C0C0';
        ctx.fillRect(enemy.position.x - radius, enemy.position.y - radius, 6, 6);
      }
      
      if (enemy.magicResist > 0) {
        ctx.fillStyle = '#9370DB';
        ctx.fillRect(enemy.position.x + radius - 6, enemy.position.y - radius, 6, 6);
      }
    });
  }, [gameState.enemies, canvasSize.cellSize]);

  // 绘制子弹
  const drawBullets = useCallback((ctx: CanvasRenderingContext2D) => {
    gameState.bullets.forEach(bullet => {
      let bulletColor = '#FFD700';
      let bulletSize = 3;
      
      switch (bullet.type) {
        case 'normal': bulletColor = '#FFD700'; break;
        case 'explosive': bulletColor = '#FF4500'; bulletSize = 5; break;
        case 'freeze': bulletColor = '#00BFFF'; break;
        case 'poison': bulletColor = '#32CD32'; break;
        case 'laser': bulletColor = '#FF1493'; bulletSize = 2; break;
        case 'missile': bulletColor = '#FF6347'; bulletSize = 6; break;
        case 'electric': bulletColor = '#9370DB'; break;
      }
      
      ctx.fillStyle = bulletColor;
      ctx.beginPath();
      ctx.arc(bullet.position.x, bullet.position.y, bulletSize, 0, 2 * Math.PI);
      ctx.fill();
      
      // 激光子弹的特殊效果
      if (bullet.type === 'laser') {
        ctx.strokeStyle = bulletColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bullet.position.x, bullet.position.y);
        ctx.lineTo(bullet.target.x, bullet.target.y);
        ctx.stroke();
      }
    });
  }, [gameState.bullets, canvasSize.cellSize]);

  // 绘制悬停效果和塔放置预览
  const drawHoverEffect = useCallback((ctx: CanvasRenderingContext2D) => {
    if (hoveredCell) {
      // 基本悬停效果
      if (selectedTowerType) {
        // 如果选择了塔类型，显示不同的悬停效果
        const canBuild = canBuildTowerAt(hoveredCell, gameState.towers);
        ctx.fillStyle = canBuild ? 'rgba(0, 255, 0, 0.3)' : 'rgba(255, 0, 0, 0.3)';
      } else {
        ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
      }
      
      ctx.fillRect(
        hoveredCell.x * canvasSize.cellSize,
        hoveredCell.y * canvasSize.cellSize,
        canvasSize.cellSize,
        canvasSize.cellSize
      );

      // 如果选择了塔类型，绘制塔预览和范围圈
      if (selectedTowerType) {
        const towerConfig = TOWER_CONFIGS[selectedTowerType as keyof typeof TOWER_CONFIGS];
        if (towerConfig) {
          const pixelPos = gridToPixelDynamic(hoveredCell);
          const centerX = pixelPos.x + canvasSize.cellSize / 2;
          const centerY = pixelPos.y + canvasSize.cellSize / 2;
          const canBuild = canBuildTowerAt(hoveredCell, gameState.towers);
          
          if (canBuild) {
            // 绘制范围圈
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 4]);
            ctx.beginPath();
            ctx.arc(centerX, centerY, towerConfig.baseRange * canvasSize.cellSize, 0, 2 * Math.PI);
            ctx.stroke();
            
            // 绘制范围圈填充
            ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.beginPath();
            ctx.arc(centerX, centerY, towerConfig.baseRange * canvasSize.cellSize, 0, 2 * Math.PI);
            ctx.fill();
            
            ctx.setLineDash([]); // 重置虚线
            
            // 绘制塔预览
            ctx.globalAlpha = 0.7;
            
            // 绘制塔基座
            ctx.fillStyle = '#666';
            ctx.fillRect(
              pixelPos.x + canvasSize.cellSize / 6,
              pixelPos.y + canvasSize.cellSize / 6,
              canvasSize.cellSize * 2 / 3,
              canvasSize.cellSize * 2 / 3
            );
            
            // 绘制塔身
            let towerColor = '#999';
            switch (selectedTowerType) {
              case 'basic': towerColor = '#8B8B8B'; break;
              case 'sniper': towerColor = '#2F4F4F'; break;
              case 'splash': towerColor = '#FF4500'; break;
              case 'freeze': towerColor = '#00BFFF'; break;
              case 'poison': towerColor = '#32CD32'; break;
              case 'laser': towerColor = '#FF1493'; break;
              case 'missile': towerColor = '#FFD700'; break;
              case 'electric': towerColor = '#9370DB'; break;
            }
            
            ctx.fillStyle = towerColor;
            ctx.beginPath();
            ctx.arc(centerX, centerY, canvasSize.cellSize / 4, 0, 2 * Math.PI);
            ctx.fill();
            
            ctx.globalAlpha = 1.0; // 重置透明度
            
            // 绘制塔信息（名称和价格）
            const infoWidth = Math.max(80, canvasSize.cellSize * 2);
            const infoHeight = Math.max(25, canvasSize.cellSize / 2);
            ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            ctx.fillRect(centerX - infoWidth/2, centerY - canvasSize.cellSize - 10, infoWidth, infoHeight);
            
            ctx.fillStyle = '#FFF';
            ctx.font = `${Math.max(10, canvasSize.cellSize / 4)}px Arial`;
            ctx.textAlign = 'center';
            ctx.fillText(towerConfig.name, centerX, centerY - canvasSize.cellSize + 5);
            ctx.fillStyle = '#2ed573';
            ctx.fillText(`$${towerConfig.baseCost}`, centerX, centerY - canvasSize.cellSize + 18);
          }
        }
      }
    }
  }, [hoveredCell, selectedTowerType, gameState.towers, canvasSize, gridToPixelDynamic]);

  // 主绘制函数
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // 清空画布
    ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);
    
    // 绘制背景
    ctx.fillStyle = '#90EE90';
    ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);
    
    // 按顺序绘制所有元素
    drawGrid(ctx);
    drawPath(ctx);
    drawHoverEffect(ctx);
    drawTowers(ctx);
    drawEnemies(ctx);
    drawBullets(ctx);
  }, [canvasSize, drawGrid, drawPath, drawHoverEffect, drawTowers, drawEnemies, drawBullets]);

  // 处理鼠标事件
  const handleMouseMove = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const gridPos = pixelToGrid({ x, y });
    
    if (gridPos.x >= 0 && gridPos.x < GAME_CONFIG.gridSize && gridPos.y >= 0 && gridPos.y < 15) {
      setHoveredCell(gridPos);
    } else {
      setHoveredCell(null);
    }
  }, [setHoveredCell, pixelToGrid]);

  const handleMouseLeave = useCallback(() => {
    setHoveredCell(null);
  }, [setHoveredCell]);
  
  // 触摸事件处理
  const touchStartTimeRef = useRef<number>(0);
  const touchStartPosRef = useRef<Position | null>(null);
  const longPressTimeoutRef = useRef<number | undefined>(undefined);
  
  const handleTouchStart = useCallback((event: React.TouchEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas || event.touches.length === 0) return;
    
    const rect = canvas.getBoundingClientRect();
    const touch = event.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    
    const gridPos = pixelToGrid({ x, y });
    
    if (gridPos.x >= 0 && gridPos.x < GAME_CONFIG.gridSize && gridPos.y >= 0 && gridPos.y < 15) {
      setHoveredCell(gridPos);
      touchStartTimeRef.current = Date.now();
      touchStartPosRef.current = gridPos;
      
      // 设置长按定时器（500ms）
      longPressTimeoutRef.current = window.setTimeout(() => {
        // 长按事件：选择塔
        const tower = gameState.towers.find(t => 
          t.position.x === gridPos.x && t.position.y === gridPos.y
        );
        if (tower) {
          onCellClick(gridPos); // 选择塔
        }
      }, 500);
    }
  }, [setHoveredCell, pixelToGrid, gameState.towers, onCellClick]);
  
  const handleTouchMove = useCallback((event: React.TouchEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas || event.touches.length === 0) return;
    
    // 如果移动距离超过阈值，取消长按
    if (longPressTimeoutRef.current && touchStartPosRef.current) {
      const rect = canvas.getBoundingClientRect();
      const touch = event.touches[0];
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      const gridPos = pixelToGrid({ x, y });
      
      if (gridPos.x !== touchStartPosRef.current.x || gridPos.y !== touchStartPosRef.current.y) {
        clearTimeout(longPressTimeoutRef.current);
        longPressTimeoutRef.current = undefined;
      }
    }
    
    const rect = canvas.getBoundingClientRect();
    const touch = event.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    
    const gridPos = pixelToGrid({ x, y });
    
    if (gridPos.x >= 0 && gridPos.x < GAME_CONFIG.gridSize && gridPos.y >= 0 && gridPos.y < 15) {
      setHoveredCell(gridPos);
    } else {
      setHoveredCell(null);
    }
  }, [setHoveredCell, pixelToGrid]);
  
  const handleTouchEnd = useCallback((event: React.TouchEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    
    // 清除长按定时器
    if (longPressTimeoutRef.current) {
      clearTimeout(longPressTimeoutRef.current);
      longPressTimeoutRef.current = undefined;
    }
    
    // 检查是否是快速点击（短于500ms且位置相同）
    const touchDuration = Date.now() - touchStartTimeRef.current;
    const isTap = touchDuration < 500 && 
                  touchStartPosRef.current && 
                  hoveredCell && 
                  touchStartPosRef.current.x === hoveredCell.x && 
                  touchStartPosRef.current.y === hoveredCell.y;
    
    if (isTap && hoveredCell) {
      onCellClick(hoveredCell);
    }
    
    setHoveredCell(null);
    touchStartPosRef.current = null;
    touchStartTimeRef.current = 0;
  }, [hoveredCell, onCellClick, setHoveredCell]);

  const handleClick = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const gridPos = pixelToGrid({ x, y });
    
    if (gridPos.x >= 0 && gridPos.x < GAME_CONFIG.gridSize && gridPos.y >= 0 && gridPos.y < 15) {
      onCellClick(gridPos);
    }
  }, [onCellClick, pixelToGrid]);

  // 使用 useEffect 来触发重绘
  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', minHeight: '400px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          border: '2px solid #333',
          cursor: 'pointer',
          display: 'block',
          maxWidth: '100%',
          maxHeight: '100%',
          touchAction: 'none' // 防止滚动和缩放
        }}
      />
    </div>
  );
};

export default GameCanvas; 