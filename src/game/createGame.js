import Phaser from 'phaser';
import { MainMenuScene } from './scenes/MainMenuScene.js';
import { ModeSelectScene } from './scenes/ModeSelectScene.js';
import { CampaignMapScene } from './scenes/CampaignMapScene.js';
import { MissionBriefingScene } from './scenes/MissionBriefingScene.js';
import { EndlessSelectScene } from './scenes/EndlessSelectScene.js';
import { EnhancedPlayScene } from './scenes/EnhancedPlayScene.js';

const GAME_WIDTH = 1000;
const GAME_HEIGHT = 600;

export function createGame() {
  const mount = document.querySelector('#game-container');
  if (!mount || mount.dataset.gameInitialized === 'true') return null;
  mount.dataset.gameInitialized = 'true';
  const resolution = Math.min(window.devicePixelRatio || 1, 2);

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: mount,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#071522',
    resolution,
    render: { antialias: true, pixelArt: false, roundPixels: true, powerPreference: 'high-performance' },
    input: { activePointers: 3, smoothFactor: 0 },
    scale: {
      // EXPAND fills the parent while preserving the logical world's ratio.
      // Scene adapters reveal additional world space around the legacy canvas.
      mode: Phaser.Scale.EXPAND,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_WIDTH,
      height: GAME_HEIGHT
    },
    scene: [MainMenuScene, ModeSelectScene, CampaignMapScene, MissionBriefingScene, EndlessSelectScene, EnhancedPlayScene]
  });
}
