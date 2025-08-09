import React, { useState, useEffect } from 'react';
import { useFallingGame } from '../lib/stores/useFallingGame';
import { useAudio } from '../lib/stores/useAudio';
import GameCanvas from './GameCanvas';
import GameUI from './GameUI';
import ConfigMenu from './ConfigMenu';
import { Button } from './ui/button';
import { Settings } from 'lucide-react';

const FallingGame: React.FC = () => {
  const { phase, startGame, resetGame, score, config } = useFallingGame();
  const [showConfig, setShowConfig] = useState(false);
  const { toggleMute, isMuted, playBackgroundMusic, stopBackgroundMusic, playWin, playLose } = useAudio();

  const handleStartClick = () => {
    startGame();
    // Start background music when game begins
    if (!isMuted) {
      playBackgroundMusic();
    }
  };

  const handleResetClick = () => {
    resetGame();
    // Stop background music when returning to menu
    stopBackgroundMusic();
  };

  const handleScreenClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const clickY = event.clientY - rect.top;
    const screenHeight = rect.height;
    
    // Only start game if clicked in bottom 60% of screen (center-down area)
    if (clickY > screenHeight * 0.4) {
      handleStartClick();
    }
  };

  // Play win/lose sounds when game ends
  useEffect(() => {
    if (phase === 'won') {
      stopBackgroundMusic();
      playWin();
    } else if (phase === 'lost') {
      stopBackgroundMusic();
      playLose();
    }
  }, [phase, playWin, playLose, stopBackgroundMusic]);

  const renderStartScreen = () => (
    <div 
      className="w-full h-full flex flex-col items-center justify-center bg-cover bg-center bg-no-repeat cursor-pointer"
      style={{ 
        backgroundImage: "url('/images/background.png')",
        backgroundColor: '#4a90e2' // Fallback color
      }}
      onClick={handleScreenClick}
    >
      <div className="absolute top-4 right-4 z-10">
        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation(); // Prevent triggering game start
            setShowConfig(true);
          }}
          className="bg-white/80 hover:bg-white/90"
        >
          <Settings className="w-4 h-4" />
        </Button>
      </div>
      
      {/* Remove all text - just make area clickable */}
    </div>
  );

  const renderGameOverScreen = () => {
    const won = phase === 'won';
    
    return (
      <div 
        className="w-full h-full flex flex-col items-center justify-center bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: "url('/images/background.png')",
          backgroundColor: '#4a90e2'
        }}
      >
        {/* Win/Lose graphics - clickable area to return to menu */}
        <div 
          className="w-full h-full flex items-center justify-center cursor-pointer"
          onClick={handleResetClick}
        >
          <img 
            src={won ? '/images/win.png' : '/images/lose.png'} 
            alt={won ? 'Victory' : 'Defeat'}
            className="max-w-full max-h-full object-contain"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-full relative">
      {phase === 'start' && renderStartScreen()}
      {(phase === 'playing' || phase === 'paused') && (
        <>
          <GameCanvas />
          <GameUI />
        </>
      )}
      {(phase === 'won' || phase === 'lost') && renderGameOverScreen()}
      
      {showConfig && (
        <ConfigMenu 
          isOpen={showConfig} 
          onClose={() => setShowConfig(false)} 
        />
      )}
    </div>
  );
};

export default FallingGame;
