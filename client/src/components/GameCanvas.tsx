import React, { useRef, useEffect, useCallback } from 'react';
import { useFallingGame } from '../lib/stores/useFallingGame';
import { useAudio } from '../lib/stores/useAudio';
import { GameEngine } from '../lib/gameEngine';

const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameEngineRef = useRef<GameEngine>();
  const animationFrameRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  const basketXRef = useRef<number>(540); // Use ref for basket position to avoid re-renders
  const gameBackgroundRef = useRef<HTMLImageElement>();
  const basketImageRef = useRef<HTMLImageElement>();
  const goodObjectImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const badObjectImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  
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
  
  // Keep basketXRef in sync
  useEffect(() => {
    basketXRef.current = basketX;
  }, [basketX]);
  
  const { playHit, playSuccess } = useAudio();

  // Initialize game engine and load images
  useEffect(() => {
    gameEngineRef.current = new GameEngine(config.gameSpeed);
    
    // Load game background image
    const gameBackground = new Image();
    gameBackground.src = '/images/game-background.png';
    gameBackgroundRef.current = gameBackground;
    
    // Load basket image
    const basketImage = new Image();
    basketImage.src = '/images/basket.png';
    basketImageRef.current = basketImage;

    // Pre-load good object images with proper error handling
    const goodNumbers = ['2', '3', '5', '7', '11', '13', '17', '19', '23', '29', '31', '37', '41', '43', '47', '53', '59', '83', '89', '97'];
    goodNumbers.forEach(number => {
      const image = new Image();
      const imageSrc = `/images/good-objects/${number}.png`;
      
      image.onload = () => {
        console.log(`Loaded good image: ${imageSrc}`);
      };
      
      image.onerror = () => {
        console.error(`Failed to load good image: ${imageSrc}`);
      };
      
      image.src = imageSrc;
      goodObjectImagesRef.current.set(imageSrc, image);
    });

    // Pre-load bad object images with proper error handling
    const badNumbers = ['1', '9', '15', '18', '21', '27', '33', '35', '39', '45', '49', '51', '57', '63', '93', '99'];
    badNumbers.forEach(number => {
      const image = new Image();
      const imageSrc = `/images/bad-objects/${number}.png`;
      
      image.onload = () => {
        console.log(`Loaded bad image: ${imageSrc}`);
      };
      
      image.onerror = () => {
        console.error(`Failed to load bad image: ${imageSrc}`);
      };
      
      image.src = imageSrc;
      badObjectImagesRef.current.set(imageSrc, image);
    });
  }, [config.gameSpeed]);

  // Mouse move handler with throttling to prevent performance issues
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (phase !== 'playing') return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const mouseX = (event.clientX - rect.left) * scaleX;
    // Allow basket to reach the very edges of the screen
    const clampedX = Math.max(0, Math.min(1080, mouseX)); // Allow basket to go to the very edges
    updateBasketPosition(clampedX);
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
      
      // Check collisions - adjust for larger portal, lower collision area
      const basketY = 1750; // Lower position so numbers can enter the basket
      const basketWidth = 360; // Twice as big
      const basketHeight = 120; // Smaller collision height so numbers enter the basket
      
      fallingObjects.forEach(object => {
        if (gameEngineRef.current?.checkCollision(basketXRef.current, basketY, basketWidth, basketHeight, object)) {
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
  }, [phase, fallingObjects, updateGameState, addFallingObject, collectObject, playHit, playSuccess]); // Remove basketX dependency

  // Drawing function
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background image scaled to cover full width
    if (gameBackgroundRef.current && gameBackgroundRef.current.complete) {
      // Scale the background to cover the full canvas width
      const imgWidth = gameBackgroundRef.current.naturalWidth;
      const imgHeight = gameBackgroundRef.current.naturalHeight;
      const imgAspectRatio = imgWidth / imgHeight;
      const canvasAspectRatio = canvas.width / canvas.height;
      
      let drawWidth, drawHeight, offsetX = 0, offsetY = 0;
      
      // Always fit to cover the entire canvas without letterboxing
      if (imgAspectRatio > canvasAspectRatio) {
        // Image is wider than canvas, fit to height and crop sides
        drawHeight = canvas.height;
        drawWidth = drawHeight * imgAspectRatio;
        offsetX = -(drawWidth - canvas.width) / 2;
        offsetY = 0;
      } else {
        // Image is taller than canvas, fit to width and crop top/bottom
        drawWidth = canvas.width;
        drawHeight = drawWidth / imgAspectRatio;
        offsetX = 0;
        offsetY = -(drawHeight - canvas.height) / 2;
      }
      
      ctx.drawImage(gameBackgroundRef.current, offsetX, offsetY, drawWidth, drawHeight);
    } else {
      // Fallback background
      ctx.fillStyle = '#1e3a8a'; // Dark blue background similar to the image
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    
    // Draw basket/portal image - made twice as big
    if (basketImageRef.current && basketImageRef.current.complete) {
      const basketWidth = 360; // Twice as big as before
      const basketHeight = 240; // Twice as big as before
      const basketX = basketXRef.current - basketWidth / 2;
      const basketY = 1680; // Adjusted position for larger portal
      
      ctx.drawImage(basketImageRef.current, basketX, basketY, basketWidth, basketHeight);
    } else {
      // Fallback basket if image doesn't load - also twice as big
      ctx.fillStyle = '#00BFFF'; // Cyan color similar to portal
      ctx.beginPath();
      ctx.ellipse(basketXRef.current, 1800, 180, 60, 0, 0, 2 * Math.PI);
      ctx.fill();
    }
    
    // Draw falling objects
    fallingObjects.forEach(object => {
      if (object.type === 'good' && object.imageSrc) {
        // Draw good object using number image
        const imageKey = object.imageSrc;
        let image = goodObjectImagesRef.current.get(imageKey);
        
        if (image && image.complete && image.naturalWidth > 0) {
          // Draw the number image with proper aspect ratio (30% taller)
          const width = object.width || object.size;
          const height = object.height || object.size;
          try {
            ctx.drawImage(image, object.x, object.y, width, height);
          } catch (e) {
            // Fallback if image fails to draw
            ctx.fillStyle = '#32CD32';
            ctx.beginPath();
            ctx.ellipse(object.x + width/2, object.y + height/2, width/2, height/2, 0, 0, 2 * Math.PI);
            ctx.fill();
          }
        } else {
          // Fallback while image loads or if image failed
          const width = object.width || object.size;
          const height = object.height || object.size;
          ctx.fillStyle = '#32CD32';
          ctx.beginPath();
          ctx.ellipse(object.x + width/2, object.y + height/2, width/2, height/2, 0, 0, 2 * Math.PI);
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
        }
      } else if (object.type === 'good') {
        // Fallback for good objects without image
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
      } else if (object.type === 'bad' && object.imageSrc) {
        // Draw bad object using composite number image
        const imageKey = object.imageSrc;
        let image = badObjectImagesRef.current.get(imageKey);
        
        if (image && image.complete && image.naturalWidth > 0) {
          // Draw the composite number image with proper aspect ratio (30% taller)
          const width = object.width || object.size;
          const height = object.height || object.size;
          try {
            ctx.drawImage(image, object.x, object.y, width, height);
          } catch (e) {
            // Fallback if image fails to draw
            ctx.fillStyle = '#FF4444';
            ctx.beginPath();
            ctx.ellipse(object.x + width/2, object.y + height/2, width/2, height/2, 0, 0, 2 * Math.PI);
            ctx.fill();
          }
        } else {
          // Fallback while image loads or if image failed
          const width = object.width || object.size;
          const height = object.height || object.size;
          ctx.fillStyle = '#FF4444';
          ctx.beginPath();
          ctx.ellipse(object.x + width/2, object.y + height/2, width/2, height/2, 0, 0, 2 * Math.PI);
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
      } else {
        // Fallback for bad objects without image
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
  }, [fallingObjects]); // Remove basketX dependency to prevent re-renders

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
      width={1080}
      height={1920}
      className="w-full h-full object-contain bg-blue-200"
      style={{ cursor: phase === 'playing' ? 'none' : 'default' }}
    />
  );
};

export default GameCanvas;
