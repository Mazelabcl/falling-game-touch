import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { GameState, GameConfig, FallingObject } from "../types";
import { getLocalStorage, setLocalStorage } from "../utils";

interface FallingGameStore extends GameState {
  config: GameConfig;
  
  // Actions
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  endGame: (won: boolean) => void;
  resetGame: () => void;
  updateBasketPosition: (x: number) => void;
  updateGameState: (deltaTime: number) => void;
  addFallingObject: (object: FallingObject) => void;
  removeFallingObject: (id: string) => void;
  updateScore: (points: number) => void;
  updateConfig: (newConfig: Partial<GameConfig>) => void;
  collectObject: (objectId: string) => void;
}

const defaultConfig: GameConfig = {
  gameSpeed: 5,
  playTime: 60,
  pointsToWin: 100,
  fallingSpeed: 5
};

const initialState: GameState = {
  phase: 'start',
  score: 0,
  timeRemaining: 60,
  basketX: 540, // center of 1080px screen
  fallingObjects: []
};

export const useFallingGame = create<FallingGameStore>()(
  subscribeWithSelector((set, get) => ({
    ...initialState,
    config: getLocalStorage('fallingGameConfig') || defaultConfig,
    
    startGame: () => {
      const { config } = get();
      set({
        phase: 'playing',
        score: 0,
        timeRemaining: config.playTime,
        fallingObjects: [],
        basketX: 540
      });
    },
    
    pauseGame: () => {
      set({ phase: 'paused' });
    },
    
    resumeGame: () => {
      set({ phase: 'playing' });
    },
    
    endGame: (won: boolean) => {
      set({ 
        phase: won ? 'won' : 'lost',
        fallingObjects: [] 
      });
    },
    
    resetGame: () => {
      const { config } = get();
      set({
        ...initialState,
        timeRemaining: config.playTime
      });
    },
    
    updateBasketPosition: (x: number) => {
      set({ basketX: Math.max(180, Math.min(900, x)) }); // Adjusted bounds for larger portal (360px wide)
    },
    
    updateGameState: (deltaTime: number) => {
      const state = get();
      if (state.phase !== 'playing') return;
      
      const newTimeRemaining = Math.max(0, state.timeRemaining - deltaTime);
      
      // Update falling objects positions
      const updatedObjects = state.fallingObjects
        .map(obj => ({
          ...obj,
          x: obj.x + obj.vx * deltaTime,
          y: obj.y + obj.vy * deltaTime
        }))
        .filter(obj => obj.y < 1920); // Remove objects that fell off screen
      
      set({
        timeRemaining: newTimeRemaining,
        fallingObjects: updatedObjects
      });
      
      // Check win/lose conditions
      if (newTimeRemaining <= 0) {
        if (state.score >= state.config.pointsToWin) {
          get().endGame(true);
        } else {
          get().endGame(false);
        }
      } else if (state.score >= state.config.pointsToWin) {
        get().endGame(true);
      }
    },
    
    addFallingObject: (object: FallingObject) => {
      set(state => ({
        fallingObjects: [...state.fallingObjects, object]
      }));
    },
    
    removeFallingObject: (id: string) => {
      set(state => ({
        fallingObjects: state.fallingObjects.filter(obj => obj.id !== id)
      }));
    },
    
    updateScore: (points: number) => {
      set(state => ({
        score: Math.max(0, state.score + points)
      }));
    },
    
    updateConfig: (newConfig: Partial<GameConfig>) => {
      set(state => {
        const updatedConfig = { ...state.config, ...newConfig };
        setLocalStorage('fallingGameConfig', updatedConfig);
        return { config: updatedConfig };
      });
    },
    
    collectObject: (objectId: string) => {
      const state = get();
      const object = state.fallingObjects.find(obj => obj.id === objectId);
      if (object) {
        const points = object.type === 'good' ? 10 : -5;
        get().updateScore(points);
        get().removeFallingObject(objectId);
      }
    }
  }))
);
