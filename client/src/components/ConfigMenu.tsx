import React from 'react';
import { useFallingGame } from '../lib/stores/useFallingGame';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { Card, CardContent } from './ui/card';

interface ConfigMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const ConfigMenu: React.FC<ConfigMenuProps> = ({ isOpen, onClose }) => {
  const { config, updateConfig } = useFallingGame();

  const handleGameSpeedChange = (value: number[]) => {
    updateConfig({ gameSpeed: value[0] });
  };

  const handlePlayTimeChange = (value: number[]) => {
    updateConfig({ playTime: value[0] });
  };

  const handlePointsToWinChange = (value: number[]) => {
    updateConfig({ pointsToWin: value[0] });
  };

  const handleFallingSpeedChange = (value: number[]) => {
    updateConfig({ fallingSpeed: value[0] });
  };

  const resetToDefaults = () => {
    updateConfig({
      gameSpeed: 5,
      playTime: 60,
      pointsToWin: 100,
      fallingSpeed: 5
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-white text-black border-2 border-gray-300 shadow-xl" aria-describedby="config-description">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center text-black">Game Configuration</DialogTitle>
        </DialogHeader>
        <div id="config-description" className="sr-only">
          Configure game settings including speed, time, and points to win
        </div>
        
        <div className="space-y-6 py-4">
          <Card className="bg-gray-50 border-gray-200">
            <CardContent className="pt-6">
              <div className="space-y-6">
                {/* Game Speed */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold text-black">
                    Game Speed: {config.gameSpeed}/10
                  </Label>
                  <Slider
                    value={[config.gameSpeed]}
                    onValueChange={handleGameSpeedChange}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <p className="text-sm text-gray-700">
                    Controls how fast objects fall and how frequently they spawn
                  </p>
                </div>

                {/* Play Time */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold text-black">
                    Play Time: {config.playTime} seconds
                  </Label>
                  <Slider
                    value={[config.playTime]}
                    onValueChange={handlePlayTimeChange}
                    max={180}
                    min={30}
                    step={15}
                    className="w-full"
                  />
                  <p className="text-sm text-gray-700">
                    How long each game lasts (30 to 180 seconds)
                  </p>
                </div>

                {/* Points to Win */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold text-black">
                    Points to Win: {config.pointsToWin}
                  </Label>
                  <Slider
                    value={[config.pointsToWin]}
                    onValueChange={handlePointsToWinChange}
                    max={300}
                    min={50}
                    step={25}
                    className="w-full"
                  />
                  <p className="text-sm text-gray-700">
                    Target score needed to win the game
                  </p>
                </div>

                {/* Falling Speed */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold text-black">
                    Object Speed: {config.fallingSpeed}/10
                  </Label>
                  <Slider
                    value={[config.fallingSpeed]}
                    onValueChange={handleFallingSpeedChange}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <p className="text-sm text-gray-700">
                    Base speed at which objects fall from the top
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={resetToDefaults} className="bg-white text-black border-gray-300 hover:bg-gray-100">
              Reset to Defaults
            </Button>
            <Button onClick={onClose} className="bg-blue-600 text-white hover:bg-blue-700">
              Save & Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConfigMenu;
