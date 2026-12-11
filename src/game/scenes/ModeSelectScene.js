import Phaser from 'phaser';
import { getDifficulty, setDifficulty, DIFFICULTIES } from '../systems/difficulty.js';

export class ModeSelectScene extends Phaser.Scene {
  constructor() { super('ModeSelectScene'); }

  create() {
    this.drawBackdrop();
    this.add.text(500, 76, 'SELECT YOUR OPERATION', {
      fontFamily: 'Arial, sans-serif', fontSize: '28px', color: '#f1f5f7',
      fontStyle: 'bold', letterSpacing: 2
    }).setOrigin(.5);
    this.add.text(500, 116, 'Choose a campaign mission or test your limits in endless defence.', {
      fontSize: '13px', color: '#b9cbd4'
    }).setOrigin(.5);

    this.makeModeCard(270, 350, 'CAMPAIGN MODE', 'Five handcrafted battlefields.\nEach operation has 10 waves.\nWave 5: mass assault. Wave 10: boss.', 0xd7ad62, () => {
      this.scene.start('CampaignSelectScene');
    });
    this.makeModeCard(730, 350, 'ENDLESS MODE', 'One frontier. No final wave.\nEnemy pressure keeps increasing.\nFace a boss every 10 waves.', 0x79b8c8, () => {
      this.scene.start('PlayScene', { accessMode: 'guest', mode: 'endless' });
    });

    this.makeButton(500, 548, 180, 42, 'BACK TO TITLE', false, () => this.scene.start('MainMenuScene'));
    this.input.keyboard?.once('keydown-ESC', () => this.scene.start('MainMenuScene'));
  }

  drawBackdrop() {
    const g = this.add.graphics();
    g.fillGradientStyle(0x071522, 0x071522, 0x12384a, 0x0a2432, 1).fillRect(0, 0, 1000, 600);
    g.fillStyle(0x153a42, .8).fillPoints([
      {x:0,y:410},{x:115,y:355},{x:225,y:390},{x:360,y:315},{x:520,y:385},
      {x:665,y:325},{x:810,y:390},{x:915,y:335},{x:1000,y:370},{x:1000,y:600},{x:0,y:600}
    ], true);
    g.fillStyle(0x164b5b, .65).fillRect(0, 470, 1000, 130);
    for (let i = 0; i < 7; i += 1) {
      g.lineStyle(1, 0x4d8a98, .18).lineBetween(0, 480 + i * 18, 1000, 480 + i * 18);
    }
    this.add.rectangle(500, 300, 1000, 600, 0x020912, .22);
  }

  makeModeCard(x, y, title, description, accent, callback) {
    const bg = this.add.rectangle(x, y, 390, 300, 0x0b1d2b, .96).setStrokeStyle(2, accent);
    this.add.rectangle(x, y - 116, 390, 4, accent, 1);
    this.add.circle(x, y - 55, 33, accent, .14).setStrokeStyle(2, accent, .9);
    if (title.includes('CAMPAIGN')) {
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

  makeButton(x, y, width, height, label, primary, callback) {
    const color = primary ? 0xd7ad62 : 0x1c394c;
    const button = this.add.rectangle(x, y, width, height, color).setStrokeStyle(1, primary ? 0xf1d39a : 0x7795a4).setInteractive({ useHandCursor: true });
    this.add.text(x, y, label, { fontSize: '11px', color: primary ? '#101a20' : '#edf3f6', fontStyle: 'bold', letterSpacing: 1 }).setOrigin(.5);
    button.on('pointerdown', callback);
  }
}
