import Phaser from 'phaser';

// Phaser configuration is prepared in Phase 1.
// The playable scenes and game systems will be added in Phase 2.
export const gameConfig = {
  type: Phaser.AUTO,
  width: 1280,
  height: 720,
  backgroundColor: '#081321',
  parent: 'game-container',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  physics: {
    default: 'arcade',
    arcade: { debug: false }
  },
  scene: []
};
