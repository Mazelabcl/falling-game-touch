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

  const handlePauseToggle = () => {
    if (phase === 'playing') {
      pauseGame();
    } else if (phase === 'paused') {
      resumeGame();
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Minimal controls - only icons */}
      <div className="absolute top-4 right-4 flex gap-2 pointer-events-auto">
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
          ⌂
        </Button>
      </div>

      {/* Minimal progress bar - no text */}
      <div className="absolute top-4 left-4 w-80 pointer-events-auto">
        <Progress value={progressPercentage} className="h-4 bg-black/20" />
      </div>

      {/* Pause overlay - minimal */}
      {phase === 'paused' && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-auto">
          <Button onClick={resumeGame} size="lg" className="text-3xl px-8 py-4">
            ▶
          </Button>
        </div>
      )}
    </div>
  );
};

export default GameUI;