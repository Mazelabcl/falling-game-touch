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
    const isGood = Math.random() > 0.3; // 70% chance for good objects
    const x = Math.random() * 920 + 80; // Random x position within bounds (1080 - 160 padding)
    const trajectoryVariation = (Math.random() - 0.5) * 150; // Slight horizontal movement
    
    return {
      id: `obj_${Date.now()}_${Math.random()}`,
      x,
      y: -80,
      vx: trajectoryVariation,
      vy: 200 + (this.gameSpeed * 30), // Base falling speed + game speed modifier
      type: isGood ? 'good' : 'bad',
      size: 60 // Larger size for vertical screen
    };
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
