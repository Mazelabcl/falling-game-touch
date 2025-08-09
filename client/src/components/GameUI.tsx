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

      {/* Right side progress bar - vertical, thinner and more transparent */}
      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 w-8 pointer-events-auto" style={{ height: '75vh' }}>
        <div className="bg-black/20 p-2 rounded-lg h-full flex flex-col items-center">
          <div className="flex-1 w-3 bg-gray-800/30 rounded-full overflow-hidden relative border border-cyan-400/20">
            <div 
              className="absolute bottom-0 w-full bg-gradient-to-t from-cyan-400/80 to-cyan-200/60 transition-all duration-300 ease-out rounded-full shadow-lg shadow-cyan-400/30"
              style={{ height: `${progressPercentage}%` }}
            />
            
            {/* Progress markers */}
            <div className="absolute inset-0 flex flex-col-reverse">
              {[25, 50, 75].map(marker => (
                <div
                  key={marker}
                  className="absolute w-full border-t border-cyan-400/15"
                  style={{ bottom: `${marker}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Timer in top left */}
      <div className="absolute top-4 left-4 pointer-events-auto">
        <div className="bg-black/50 text-white px-4 py-2 rounded-lg border border-cyan-400/30">
          <div className="text-2xl font-bold text-cyan-400">
            {Math.ceil(timeRemaining)}
          </div>
        </div>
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