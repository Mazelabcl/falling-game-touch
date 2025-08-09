import React from 'react';
import { useFallingGame } from '../lib/stores/useFallingGame';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Pause, Play } from 'lucide-react';

const GameUI: React.FC = () => {
  const { 
    phase, 
    score, 
    timeRemaining, 
    config, 
    pauseGame, 
    resumeGame, 
    resetGame 
  } = useFallingGame();

  const progressPercentage = Math.max(0, Math.min(100, (score / config.pointsToWin) * 100));
  
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePauseToggle = () => {
    if (phase === 'playing') {
      pauseGame();
    } else if (phase === 'paused') {
      resumeGame();
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Top HUD */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center pointer-events-auto">
        <div className="bg-black/70 text-white px-4 py-2 rounded-lg">
          <span className="text-lg font-bold">Time: {formatTime(timeRemaining)}</span>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePauseToggle}
            className="bg-white/80 hover:bg-white/90"
          >
            {phase === 'playing' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={resetGame}
            className="bg-white/80 hover:bg-white/90"
          >
            Menu
          </Button>
        </div>
      </div>

      {/* Right side progress bar */}
      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 w-8 h-80 pointer-events-auto">
        <div className="bg-black/70 p-3 rounded-lg h-full flex flex-col items-center">
          <div className="text-white text-xs font-bold mb-2 transform -rotate-90 whitespace-nowrap">
            PROGRESS
          </div>
          
          <div className="flex-1 w-4 bg-gray-300 rounded-full overflow-hidden relative">
            <div 
              className="absolute bottom-0 w-full bg-gradient-to-t from-green-500 to-green-300 transition-all duration-300 ease-out"
              style={{ height: `${progressPercentage}%` }}
            />
            
            {/* Progress markers */}
            <div className="absolute inset-0 flex flex-col-reverse">
              {[25, 50, 75].map(marker => (
                <div
                  key={marker}
                  className="absolute w-full border-t border-black/30"
                  style={{ bottom: `${marker}%` }}
                />
              ))}
            </div>
          </div>
          
          <div className="text-white text-xs font-bold mt-2 text-center">
            <div>{score}</div>
            <div className="text-gray-300">/{config.pointsToWin}</div>
          </div>
        </div>
      </div>

      {/* Pause overlay */}
      {phase === 'paused' && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-auto">
          <div className="bg-white p-8 rounded-lg text-center">
            <h2 className="text-2xl font-bold mb-4">Game Paused</h2>
            <div className="space-x-4">
              <Button onClick={resumeGame}>Resume</Button>
              <Button variant="outline" onClick={resetGame}>Main Menu</Button>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="absolute bottom-4 left-4 bg-black/70 text-white px-4 py-2 rounded-lg text-sm">
        Move your mouse to control the basket
      </div>
    </div>
  );
};

export default GameUI;
