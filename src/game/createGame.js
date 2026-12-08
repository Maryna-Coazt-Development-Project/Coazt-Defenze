import Phaser from 'phaser';
import { MainMenuScene } from './scenes/MainMenuScene.js';
import { PlayScene } from './scenes/PlayScene.js';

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
    render: {
      antialias: true,
      pixelArt: false,
      roundPixels: true,
      powerPreference: 'high-performance'
    },
    input: {
      activePointers: 3,
      smoothFactor: 0
    },
    scale: {
      // FIT preserves the 5:3 game-world proportions on every screen.
      // EXPAND was removed because it enlarged the visible world without
      // reflowing the scenes' fixed-coordinate HUD and battlefield.
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_WIDTH,
      height: GAME_HEIGHT
    },
    scene: [MainMenuScene, PlayScene]
  });
}
