import { FallingObject } from './types';

export class GameEngine {
  private lastTime: number = 0;
  private spawnTimer: number = 0;
  private spawnInterval: number = 2000; // 2 seconds
  
  constructor(private gameSpeed: number = 5) {
    this.updateSpawnInterval();
  }
  
  updateSpeed(speed: number) {
    this.gameSpeed = speed;
    this.updateSpawnInterval();
  }
  
  private updateSpawnInterval() {
    // Faster game speed = more frequent spawning
    this.spawnInterval = Math.max(500, 3000 - (this.gameSpeed * 250));
  }
  
  shouldSpawnObject(deltaTime: number): boolean {
    this.spawnTimer += deltaTime;
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0;
      return true;
    }
    return false;
  }
  
  createFallingObject(): FallingObject {
    const isGood = Math.random() > 0.6; // 40% chance for good objects (more balanced)
    const x = Math.random() * 760 + 160; // Random x position within bounds (1080 - 320 padding for larger objects)
    const trajectoryVariation = (Math.random() - 0.5) * 400; // Much more horizontal movement for difficulty
    
    // Array of prime numbers for good objects
    const goodNumbers = ['2', '3', '5', '7', '11', '13', '17', '19', '23', '29', '31', '37', '41', '43', '47', '53', '59', '83', '89', '97'];
    // Array of composite numbers for bad objects
    const badNumbers = ['1', '9', '15', '18', '21', '27', '33', '35', '39', '45', '49', '51', '57', '63', '93', '99'];
    
    const baseObject = {
      id: `obj_${Date.now()}_${Math.random()}`,
      x,
      y: -80,
      vx: trajectoryVariation,
      vy: 150 + Math.random() * 200 + (this.gameSpeed * 40), // Variable falling speed for more difficulty
      type: isGood ? 'good' as const : 'bad' as const,
      size: 320 // Extra large size for maximum readability of number images
    };

    if (isGood) {
      const randomNumber = goodNumbers[Math.floor(Math.random() * goodNumbers.length)];
      return {
        ...baseObject,
        imageSrc: `/images/good-objects/${randomNumber}.png`
      };
    } else {
      const randomNumber = badNumbers[Math.floor(Math.random() * badNumbers.length)];
      return {
        ...baseObject,
        imageSrc: `/images/bad-objects/${randomNumber}.png`
      };
    }
  }
  
  checkCollision(
    basketX: number, 
    basketY: number, 
    basketWidth: number, 
    basketHeight: number,
    object: FallingObject
  ): boolean {
    return (
      object.x < basketX + basketWidth &&
      object.x + object.size > basketX &&
      object.y < basketY + basketHeight &&
      object.y + object.size > basketY
    );
  }
  
  update(deltaTime: number) {
    // Update any engine-specific logic here
  }
}
