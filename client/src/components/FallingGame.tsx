import React, { useState } from 'react';
import { useFallingGame } from '../lib/stores/useFallingGame';
import { useAudio } from '../lib/stores/useAudio';
import GameCanvas from './GameCanvas';
import GameUI from './GameUI';
import ConfigMenu from './ConfigMenu';
import { Button } from './ui/button';
import { Settings } from 'lucide-react';

const FallingGame: React.FC = () => {
  const { phase, startGame, resetGame } = useFallingGame();
  const [showConfig, setShowConfig] = useState(false);
  const { toggleMute, isMuted } = useAudio();

  const handleStartClick = () => {
    startGame();
  };

  const handleResetClick = () => {
    resetGame();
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
      
      {/* Make the clickable area more obvious */}
      <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 text-center text-white">
        <p className="text-sm opacity-75 mb-2">Click here to start</p>
        <div className="w-8 h-8 border-2 border-white rounded-full animate-pulse mx-auto"></div>
      </div>
    </div>
  );

  const renderGameOverScreen = () => {
    const { score, config } = useFallingGame();
    const won = phase === 'won';
    
    return (
      <div 
        className="w-full h-full flex flex-col items-center justify-center bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: "url('/images/background.png')",
          backgroundColor: '#4a90e2'
        }}
      >
        <div className="text-center text-white bg-black/50 p-8 rounded-lg">
          <h1 className="text-4xl font-bold mb-4">
            {won ? '🎉 You Won!' : '😔 Game Over'}
          </h1>
          <p className="text-lg mb-2">Final Score: {score}</p>
          <p className="text-md mb-6">Target: {config.pointsToWin} points</p>
          <div className="space-x-4">
            <Button 
              onClick={handleStartClick}
              size="lg"
              className="text-xl px-8 py-4"
            >
              Play Again
            </Button>
            <Button 
              onClick={handleResetClick}
              variant="outline"
              size="lg"
              className="text-xl px-8 py-4 bg-white/20 text-white border-white/30"
            >
              Main Menu
            </Button>
          </div>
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
