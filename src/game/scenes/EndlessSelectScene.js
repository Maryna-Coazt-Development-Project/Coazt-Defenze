import Phaser from 'phaser';
import { attachSceneIdentity } from '../systems/designSystem.js';
import { attachAdaptiveViewport } from '../systems/viewport.js';
import { ENDLESS_MAPS } from '../data/campaigns.js';
import { getProgressSnapshot } from '../systems/progression.js';
import { getDifficulty, setDifficulty, DIFFICULTIES } from '../systems/difficulty.js';

export class EndlessSelectScene extends Phaser.Scene {
  constructor() { super('EndlessSelectScene'); }

  create() {
    attachAdaptiveViewport(this);
    attachSceneIdentity(this);
    const g = this.add.graphics();
    g.fillGradientStyle(0x071522, 0x0c2938, 0x174456, 0x071522, 1).fillRect(0, 0, 1000, 600);
    this.add.text(500, 52, 'ENDLESS FRONTIERS', { fontSize: '27px', color: '#f1f5f7', fontStyle: 'bold', letterSpacing: 2 }).setOrigin(.5);
    this.add.text(500, 88, 'Choose an arena. Survive escalating waves and set a new command record.', { fontSize: '12px', color: '#b7c9d3' }).setOrigin(.5);
    this.add.text(500, 130, 'DIFFICULTY', { fontSize: '10px', color: '#d7ad62', fontStyle: 'bold' }).setOrigin(.5);
    this.drawDifficulty();

    const record = getProgressSnapshot().highestEndlessWave;
    this.add.text(500, 174, `PERSONAL BEST  ·  WAVE ${record}`, { fontSize: '10px', color: '#e3c486', fontStyle: 'bold' }).setOrigin(.5);
    ENDLESS_MAPS.forEach((map, index) => this.makeMapCard(map, 210 + index * 265));
    const back = this.add.rectangle(500, 566, 160, 34, 0x1b394b).setStrokeStyle(1, 0x7795a4).setInteractive({ useHandCursor: true });
    this.add.text(500, 566, 'BACK TO PLAY', { fontSize: '10px', color: '#edf3f6', fontStyle: 'bold' }).setOrigin(.5);
    back.on('pointerdown', () => this.scene.start('ModeSelectScene'));
    this.input.keyboard?.once('keydown-ESC', () => this.scene.start('ModeSelectScene'));
  }

  drawDifficulty() {
    const selected = getDifficulty().id;
    ['easy', 'normal', 'hard'].forEach((id, index) => {
      const x = 390 + index * 110;
      const active = selected === id;
      const bg = this.add.rectangle(x, 153, 100, 30, active ? 0xd7ad62 : 0x1b394b).setStrokeStyle(1, 0x7795a4).setInteractive({ useHandCursor: true });
      this.add.text(x, 153, DIFFICULTIES[id].label.toUpperCase(), { fontSize: '9px', color: active ? '#101a20' : '#edf3f6', fontStyle: 'bold' }).setOrigin(.5);
      bg.on('pointerdown', () => { setDifficulty(id); this.scene.restart(); });
    });
  }

  makeMapCard(map, x) {
    const accent = map.palette.accent;
    const bg = this.add.rectangle(x, 365, 235, 300, 0x0b1d2b, .97).setStrokeStyle(2, accent);
    this.add.rectangle(x, 218, 235, 4, accent);
    this.add.text(x, 246, map.title.toUpperCase(), { fontSize: '13px', color: '#f1f5f7', fontStyle: 'bold', align: 'center', wordWrap: { width: 205 } }).setOrigin(.5);
    this.add.text(x, 273, map.biome.toUpperCase(), { fontSize: '8px', color: '#a9bdc5', letterSpacing: 1 }).setOrigin(.5);
    const preview = this.add.graphics();
    preview.fillStyle(map.palette.ground, 1).fillRoundedRect(x - 98, 296, 196, 102, 5);
    preview.lineStyle(11, map.palette.roadEdge, 1).beginPath();
    map.path.forEach(([px, py], index) => index === 0
      ? preview.moveTo(x - 98 + (px + 35) / 990 * 196, 296 + py / 600 * 102)
      : preview.lineTo(x - 98 + (px + 35) / 990 * 196, 296 + py / 600 * 102));
    preview.strokePath();
    preview.lineStyle(6, map.palette.road, 1).beginPath();
    map.path.forEach(([px, py], index) => index === 0
      ? preview.moveTo(x - 98 + (px + 35) / 990 * 196, 296 + py / 600 * 102)
      : preview.lineTo(x - 98 + (px + 35) / 990 * 196, 296 + py / 600 * 102));
    preview.strokePath();
    this.add.text(x, 420, 'NO FINAL WAVE  ·  BOSS EVERY 10 WAVES', {
      fontSize: '8px', color: '#c1d0d6', align: 'center'
    }).setOrigin(.5);
    const select = this.add.rectangle(x, 470, 155, 38, accent).setInteractive({ useHandCursor: true });
    this.add.text(x, 470, 'ENTER FRONTIER', { fontSize: '10px', color: '#14232b', fontStyle: 'bold' }).setOrigin(.5);
    const launch = () => this.scene.start('PlayScene', { accessMode: 'guest', mode: 'endless', campaignId: map.id });
    select.on('pointerdown', launch);
    bg.setInteractive({ useHandCursor: true }).on('pointerdown', launch);
  }
}
