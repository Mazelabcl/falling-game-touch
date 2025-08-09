import React, { useRef, useEffect, useCallback } from 'react';
import { useFallingGame } from '../lib/stores/useFallingGame';
import { useAudio } from '../lib/stores/useAudio';
import { GameEngine } from '../lib/gameEngine';

const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameEngineRef = useRef<GameEngine>();
  const animationFrameRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  
  const { 
    phase, 
    basketX, 
    fallingObjects, 
    config,
    updateBasketPosition, 
    updateGameState,
    addFallingObject,
    collectObject
  } = useFallingGame();
  
  const { playHit, playSuccess } = useAudio();

  // Initialize game engine
  useEffect(() => {
    gameEngineRef.current = new GameEngine(config.gameSpeed);
  }, [config.gameSpeed]);

  // Mouse move handler
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (phase !== 'playing') return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    updateBasketPosition(mouseX);
  }, [phase, updateBasketPosition]);

  // Set up mouse event listener
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    canvas.addEventListener('mousemove', handleMouseMove);
    return () => canvas.removeEventListener('mousemove', handleMouseMove);
  }, [handleMouseMove]);

  // Game loop
  const gameLoop = useCallback((timestamp: number) => {
    if (phase !== 'playing') return;
    
    const deltaTime = timestamp - lastTimeRef.current;
    lastTimeRef.current = timestamp;
    
    if (deltaTime > 0) {
      // Update game state
      updateGameState(deltaTime / 1000); // Convert to seconds
      
      // Spawn new objects
      if (gameEngineRef.current?.shouldSpawnObject(deltaTime)) {
        const newObject = gameEngineRef.current.createFallingObject();
        addFallingObject(newObject);
      }
      
      // Check collisions
      const basketY = 520; // Fixed basket Y position
      const basketWidth = 80;
      const basketHeight = 40;
      
      fallingObjects.forEach(object => {
        if (gameEngineRef.current?.checkCollision(basketX, basketY, basketWidth, basketHeight, object)) {
          if (object.type === 'good') {
            playSuccess();
          } else {
            playHit();
          }
          collectObject(object.id);
        }
      });
    }
    
    draw();
    animationFrameRef.current = requestAnimationFrame(gameLoop);
  }, [phase, basketX, fallingObjects, updateGameState, addFallingObject, collectObject, playHit, playSuccess]);

  // Drawing function
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background
    ctx.fillStyle = '#87CEEB'; // Sky blue background
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw ground
    ctx.fillStyle = '#90EE90'; // Light green ground
    ctx.fillRect(0, canvas.height - 80, canvas.width, 80);
    
    // Draw basket
    ctx.fillStyle = '#8B4513'; // Brown basket
    ctx.fillRect(basketX - 40, 520, 80, 40);
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 2;
    ctx.strokeRect(basketX - 40, 520, 80, 40);
    
    // Draw basket handle
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(basketX, 510, 30, 0, Math.PI, true);
    ctx.stroke();
    
    // Draw falling objects
    fallingObjects.forEach(object => {
      if (object.type === 'good') {
        // Draw good object (green circle with plus)
        ctx.fillStyle = '#32CD32';
        ctx.beginPath();
        ctx.arc(object.x + object.size/2, object.y + object.size/2, object.size/2, 0, 2 * Math.PI);
        ctx.fill();
        ctx.strokeStyle = '#228B22';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Draw plus sign
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(object.x + object.size/2 - 8, object.y + object.size/2);
        ctx.lineTo(object.x + object.size/2 + 8, object.y + object.size/2);
        ctx.moveTo(object.x + object.size/2, object.y + object.size/2 - 8);
        ctx.lineTo(object.x + object.size/2, object.y + object.size/2 + 8);
        ctx.stroke();
      } else {
        // Draw bad object (red X)
        ctx.fillStyle = '#FF4444';
        ctx.beginPath();
        ctx.arc(object.x + object.size/2, object.y + object.size/2, object.size/2, 0, 2 * Math.PI);
        ctx.fill();
        ctx.strokeStyle = '#CC0000';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Draw X
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(object.x + object.size/2 - 8, object.y + object.size/2 - 8);
        ctx.lineTo(object.x + object.size/2 + 8, object.y + object.size/2 + 8);
        ctx.moveTo(object.x + object.size/2 + 8, object.y + object.size/2 - 8);
        ctx.lineTo(object.x + object.size/2 - 8, object.y + object.size/2 + 8);
        ctx.stroke();
      }
    });
  }, [basketX, fallingObjects]);

  // Start game loop when playing
  useEffect(() => {
    if (phase === 'playing') {
      lastTimeRef.current = performance.now();
      animationFrameRef.current = requestAnimationFrame(gameLoop);
    } else if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [phase, gameLoop]);

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={600}
      className="w-full h-full object-contain bg-blue-200"
      style={{ cursor: phase === 'playing' ? 'none' : 'default' }}
    />
  );
};

export default GameCanvas;
