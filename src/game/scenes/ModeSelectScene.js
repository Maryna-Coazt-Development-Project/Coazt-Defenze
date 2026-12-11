import Phaser from 'phaser';
import { attachSceneIdentity, createIdentityButton } from '../systems/designSystem.js';
import { attachAdaptiveViewport } from '../systems/viewport.js';
import { getDifficulty, setDifficulty, DIFFICULTIES } from '../systems/difficulty.js';
import { hasGameSave, getGameSave } from '../systems/gameSave.js';

export class ModeSelectScene extends Phaser.Scene {
  constructor() { super('ModeSelectScene'); }

  create() {
    attachAdaptiveViewport(this);
    attachSceneIdentity(this);
    this.drawBackdrop();
    this.add.text(500, 62, 'CHOOSE YOUR OPERATION', {
      fontSize: '28px', color: '#f1f5f7', fontStyle: 'bold', letterSpacing: 2
    }).setOrigin(.5);
    this.add.text(500, 101, 'Select a campaign journey or enter an endless frontier.', {
      fontSize: '13px', color: '#b9cbd4'
    }).setOrigin(.5);
    this.add.text(500, 145, 'COMMAND DIFFICULTY', { fontSize: '10px', color: '#d7ad62', fontStyle: 'bold', letterSpacing: 1 }).setOrigin(.5);
    this.drawDifficulty();
    this.makeModeCard(275, 355, 'CAMPAIGN', 'Explore five connected regions.\nComplete each operation to unlock\nthe next frontier.', 0xd7ad62, () => this.scene.start('CampaignMapScene'));
    this.makeModeCard(725, 355, 'ENDLESS', 'Choose a battlefield and survive.\nEnemy pressure keeps increasing.\nSet a new personal record.', 0x79b8c8, () => this.scene.start('EndlessSelectScene'));
    if (hasGameSave()) {
      const save = getGameSave();
      const resume = this.add.rectangle(500, 516, 270, 38, 0x1b493f).setStrokeStyle(1, 0x8fc4a5).setInteractive({ useHandCursor: true });
      this.add.text(500, 516, `CONTINUE SAVED ${save.mode.toUpperCase()} · WAVE ${save.wave + 1}`, {
        fontSize: '10px', color: '#e4f0e8', fontStyle: 'bold'
      }).setOrigin(.5);
      resume.on('pointerdown', () => this.scene.start('PlayScene', {
        accessMode: 'guest', mode: save.mode, campaignId: save.campaignId, resume: true
      }));
    }
    this.makeButton(500, 570, 180, 34, 'BACK TO HOMEPAGE', () => this.scene.start('MainMenuScene'));
    this.input.keyboard?.once('keydown-ESC', () => this.scene.start('MainMenuScene'));
  }

  drawDifficulty() {
    const selected = getDifficulty().id;
    ['easy', 'normal', 'hard'].forEach((id, index) => {
      const option = DIFFICULTIES[id];
      const x = 390 + index * 110;
      const active = selected === id;
      const button = this.add.rectangle(x, 175, 100, 30, active ? 0xd7ad62 : 0x1b394b).setStrokeStyle(1, 0x7795a4).setInteractive({ useHandCursor: true });
      this.add.text(x, 175, option.label.toUpperCase(), { fontSize: '10px', color: active ? '#101a20' : '#edf3f6', fontStyle: 'bold' }).setOrigin(.5);
      button.on('pointerdown', () => { setDifficulty(id); this.scene.restart(); });
    });
  }

  drawBackdrop() {
    const g = this.add.graphics();
    g.fillGradientStyle(0x071522, 0x071522, 0x12384a, 0x0a2432, 1).fillRect(0, 0, 1000, 600);
    g.fillStyle(0x153a42, .8).fillPoints([
      {x:0,y:410},{x:115,y:355},{x:225,y:390},{x:360,y:315},{x:520,y:385},
      {x:665,y:325},{x:810,y:390},{x:915,y:335},{x:1000,y:370},{x:1000,y:600},{x:0,y:600}
    ], true);
    g.fillStyle(0x164b5b, .65).fillRect(0, 470, 1000, 130);
    for (let i = 0; i < 7; i += 1) g.lineStyle(1, 0x4d8a98, .18).lineBetween(0, 480 + i * 18, 1000, 480 + i * 18);
    this.add.rectangle(500, 300, 1000, 600, 0x020912, .22);
  }

  makeModeCard(x, y, title, description, accent, callback) {
    const bg = this.add.rectangle(x, y, 390, 300, 0x0b1d2b, .96).setStrokeStyle(2, accent);
    this.add.rectangle(x, y - 116, 390, 4, accent, 1);
    this.add.circle(x, y - 55, 33, accent, .14).setStrokeStyle(2, accent, .9);
    if (title === 'CAMPAIGN') {
      const map = this.add.graphics();
      map.lineStyle(9, 0x625440, 1).beginPath().moveTo(x - 95, y - 55).lineTo(x - 35, y - 55).lineTo(x - 35, y - 87).lineTo(x + 35, y - 87).lineTo(x + 35, y - 28).lineTo(x + 95, y - 28).strokePath();
      map.lineStyle(2, accent, .8).beginPath().moveTo(x - 95, y - 55).lineTo(x - 35, y - 55).lineTo(x - 35, y - 87).lineTo(x + 35, y - 87).lineTo(x + 35, y - 28).lineTo(x + 95, y - 28).strokePath();
    } else {
      const icon = this.add.graphics();
      icon.lineStyle(5, accent, .9).strokeCircle(x, y - 55, 25);
      icon.lineStyle(3, accent, .65).lineBetween(x - 42, y - 55, x + 42, y - 55).lineBetween(x, y - 97, x, y - 13);
      icon.fillStyle(accent, .95).fillCircle(x, y - 55, 6);
    }
    this.add.text(x, y + 5, title, { fontSize: '20px', color: '#f3f5f6', fontStyle: 'bold', letterSpacing: 1 }).setOrigin(.5);
    this.add.text(x, y + 55, description, { fontSize: '13px', color: '#b8c8d1', align: 'center', lineSpacing: 8 }).setOrigin(.5);
    const button = this.add.rectangle(x, y + 125, 220, 42, accent).setInteractive({ useHandCursor: true });
    this.add.text(x, y + 125, 'SELECT MODE', { fontSize: '12px', color: '#101a20', fontStyle: 'bold', letterSpacing: 1 }).setOrigin(.5);
    button.on('pointerover', () => button.setAlpha(.82));
    button.on('pointerout', () => button.setAlpha(1));
    button.on('pointerdown', callback);
    bg.setInteractive({ useHandCursor: true }).on('pointerdown', callback);
  }

  makeButton(x, y, width, height, label, callback) {
    const button = createIdentityButton(this, x, y, width, label, callback, {
      height, fill: 0x193849, accent: 0x7795a4, darkText: false,
      textColor: '#edf3f6', fontSize: '10px',
      touch: this.registry.get('viewportProfile')?.inputMode === 'touch'
    });
    return button.container;
  }
}
