import Phaser from 'phaser';
import { PlayScene } from './scenes/PlayScene.js';
export function createGame() {
  const mount = document.querySelector('#game-container');
  if (!mount || mount.dataset.gameInitialized) return;
  mount.dataset.gameInitialized = 'true';
  return new Phaser.Game({
    type: Phaser.AUTO, parent: mount, width: 1000, height: 600,
    backgroundColor: '#0a1b2a',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [PlayScene]
  });
}
