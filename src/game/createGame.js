import Phaser from 'phaser';
import { MainMenuScene } from './scenes/MainMenuScene.js';
import { PlayScene } from './scenes/PlayScene.js';

export function createGame() {
  const mount = document.querySelector('#game-container');
  if (!mount || mount.dataset.gameInitialized) return null;
  mount.dataset.gameInitialized = 'true';

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: mount,
    width: 1000,
    height: 600,
    backgroundColor: '#071522',
    render: { antialias: true, pixelArt: false, roundPixels: true },
    scale: {
      // EXPAND uses the available parent area instead of leaving FIT letterboxing.
      // Phaser 3.90 supports this mode. It responds to orientation and viewport changes.
      mode: Phaser.Scale.EXPAND,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: 1000,
      height: 600
    },
    scene: [MainMenuScene, PlayScene]
  });
}
