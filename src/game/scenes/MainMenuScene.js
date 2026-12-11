import Phaser from 'phaser';
import { attachSceneIdentity, createIdentityButton, createIdentityPanel } from '../systems/designSystem.js';
import { attachAdaptiveViewport } from '../systems/viewport.js';
import { hasGameSave, getGameSave } from '../systems/gameSave.js';
import { getProgressSnapshot, ACHIEVEMENTS } from '../systems/progression.js';
import { getAudioSettings, updateAudioSettings, playCue } from '../systems/audio.js';

export class MainMenuScene extends Phaser.Scene {
  constructor() { super('MainMenuScene'); }

  create() {
    attachAdaptiveViewport(this);
    attachSceneIdentity(this);
    const W = 1000;
    const H = 600;
    const g = this.add.graphics();

    // Original coastal fortress artwork, drawn in Phaser so no external assets
    // or copyrighted Kingdom Rush artwork are required.
    g.fillGradientStyle(0x071522, 0x0b2434, 0x17495a, 0x0a2938, 1).fillRect(0, 0, W, H);
    this.drawSky(g);
    this.drawFarCoast(g);
    this.drawSea(g);
    this.drawNearCliffs(g);
    this.drawFortress(g);
    this.drawDefenceTower(g, 820, 350, 0xd8b477);
    this.drawDefenceTower(g, 914, 397, 0x8ab5a0);

    // Atmospheric dark veil keeps the title legible over the illustration.
    this.add.rectangle(0, 0, W, H, 0x04111c, .34).setOrigin(0);
    this.add.rectangle(0, 0, 520, H, 0x061522, .45).setOrigin(0);

    this.add.text(54, 38, 'MARYNA COAZT DEVELOPMENT PROJECT', {
      fontSize: '10px', color: '#d8b477', fontStyle: 'bold', letterSpacing: 2.4
    });
    this.add.text(946, 43, 'INDEPENDENT GAME PROJECT', {
      fontSize: '9px', color: '#a9c0ca', letterSpacing: 1.5
    }).setOrigin(1, 0);

    this.add.text(53, 116, 'THE FRONTIER', {
      fontSize: '12px', color: '#e2c58f', fontStyle: 'bold', letterSpacing: 4
    });
    this.add.text(48, 145, 'COAZT', {
      fontSize: '76px', color: '#f5f4ee', fontStyle: 'bold', letterSpacing: -1
    });
    this.add.text(51, 216, 'DEFENZE', {
      fontSize: '76px', color: '#d9b477', fontStyle: 'bold', letterSpacing: -1
    });
    this.add.rectangle(58, 312, 54, 3, 0xd9b477).setOrigin(0, .5);
    this.add.text(58, 335, 'HOLD THE SHORE. DEFEND YOUR FRONTIER.', {
      fontSize: '12px', color: '#edf2f1', fontStyle: 'bold', letterSpacing: 1
    });
    this.add.text(58, 361, 'Build your defences. Command the battlefield.\nStand against the coming waves.', {
      fontSize: '12px', color: '#b6c9d1', lineSpacing: 7
    });

    this.makeButton(60, 438, 250, 54, 'PLAY  →', true, () => this.scene.start('ModeSelectScene'));
    if (hasGameSave()) {
      this.makeButton(330, 438, 210, 54, 'RESUME SAVED GAME', false, () => {
        const save = getGameSave();
        if (save) this.scene.start('PlayScene', { accessMode: 'guest', mode: save.mode, campaignId: save.campaignId, resume: true });
      });
    }
    this.makeButton(60, 548, 190, 36, 'ACHIEVEMENTS', false, () => this.showAchievements());
    this.makeButton(265, 548, 190, 36, 'AUDIO SETTINGS', false, () => this.showAudioSettings());
    this.add.text(60, 516, 'CAMPAIGN  ·  ENDLESS  ·  FOUR TOWER CLASSES', {
      fontSize: '9px', color: '#c7d4d8', letterSpacing: 1.15
    });
    this.add.text(946, 566, 'A MARYNA COAZT DEVELOPMENT PROJECT', {
      fontSize: '8px', color: '#a9bdc5', letterSpacing: 1
    }).setOrigin(1, .5);

    this.input.keyboard?.on('keydown-ENTER', () => this.scene.start('ModeSelectScene'));
    this.input.keyboard?.on('keydown-SPACE', () => this.scene.start('ModeSelectScene'));
  }

  showAudioSettings() {
    const panel = this.add.container(500, 300).setDepth(110);
    const backdrop = this.add.rectangle(0, 0, 1000, 600, 0x020912, .84).setInteractive();
    const card = createIdentityPanel(this, 0, 0, 560, 430, { accent: 0xd8b477, fill: 0x0b1d2b, strokeWidth: 2 });
    const title = this.add.text(0, -180, 'AUDIO SETTINGS', { fontSize: '23px', color: '#e7c887', fontStyle: 'bold' }).setOrigin(.5);
    const subtitle = this.add.text(0, -145, 'Changes are saved automatically.', { fontSize: '11px', color: '#b6c9d1' }).setOrigin(.5);
    panel.add([backdrop, card, title, subtitle]);

    const rows = [
      ['master', 'MASTER VOLUME'],
      ['music', 'MUSIC VOLUME'],
      ['effects', 'SOUND EFFECTS'],
      ['ambient', 'AMBIENT AUDIO']
    ];
    const values = getAudioSettings();
    const controls = new Map();
    rows.forEach(([key, label], index) => {
      const y = -82 + index * 62;
      const name = this.add.text(-205, y, label, { fontSize: '12px', color: '#edf3f6', fontStyle: 'bold' }).setOrigin(0, .5);
      const value = this.add.text(165, y, Math.round(values[key] * 100) + '%', { fontSize: '13px', color: '#e7c887', fontStyle: 'bold' }).setOrigin(1, .5);
      const minus = this.add.text(45, y, '−', { fontSize: '22px', color: '#edf3f6', backgroundColor: '#29465a', padding: { x: 12, y: 3 } }).setOrigin(.5).setInteractive({ useHandCursor: true });
      const plus = this.add.text(205, y, '+', { fontSize: '22px', color: '#edf3f6', backgroundColor: '#29465a', padding: { x: 12, y: 3 } }).setOrigin(.5).setInteractive({ useHandCursor: true });
      const refresh = () => {
        const current = getAudioSettings()[key];
        value.setText(Math.round(current * 100) + '%');
      };
      minus.on('pointerdown', () => { updateAudioSettings({ [key]: Math.max(0, getAudioSettings()[key] - .1) }); refresh(); playCue(this.sound, 'ui'); });
      plus.on('pointerdown', () => { updateAudioSettings({ [key]: Math.min(1, getAudioSettings()[key] + .1) }); refresh(); playCue(this.sound, 'ui'); });
      controls.set(key, { value, refresh });
      panel.add([name, value, minus, plus]);
    });

    const mute = this.add.text(0, 135, values.muted ? 'UNMUTE ALL AUDIO' : 'MUTE ALL AUDIO', {
      fontSize: '12px', color: '#101a20', backgroundColor: '#d8b477',
      padding: { x: 22, y: 10 }, fontStyle: 'bold'
    }).setOrigin(.5).setInteractive({ useHandCursor: true });
    mute.on('pointerdown', () => {
      const next = updateAudioSettings({ muted: !getAudioSettings().muted });
      mute.setText(next.muted ? 'UNMUTE ALL AUDIO' : 'MUTE ALL AUDIO');
    });
    const close = this.add.text(0, 190, 'CLOSE', {
      fontSize: '12px', color: '#edf3f6', backgroundColor: '#29465a',
      padding: { x: 28, y: 9 }, fontStyle: 'bold'
    }).setOrigin(.5).setInteractive({ useHandCursor: true });
    close.on('pointerdown', () => panel.destroy());
    panel.add([mute, close]);
  }

  showAchievements() {
    const progress = getProgressSnapshot();
    const unlocked = new Set(progress.unlocked);
    const panel = this.add.container(500, 300).setDepth(100);
    const backdrop = this.add.rectangle(0, 0, 1000, 600, 0x020912, .82).setInteractive();
    const card = this.add.rectangle(0, 0, 620, 470, 0x0b1d2b, .99).setStrokeStyle(2, 0xd8b477);
    const title = this.add.text(0, -205, 'FIELD RECORDS & ACHIEVEMENTS', { fontSize: '21px', color: '#e7c887', fontStyle: 'bold' }).setOrigin(.5);
    const statsText = 'ENEMIES DEFEATED  ' + progress.totalKills + '     TOWERS BUILT  ' + progress.towersBuilt + '\nWAVES CLEARED  ' + progress.wavesCleared + '       BOSSES DEFEATED  ' + progress.bossesDefeated + '\nCAMPAIGNS COMPLETED  ' + progress.campaignsCompleted + '   BEST ENDLESS WAVE  ' + progress.highestEndlessWave;
    const stats = this.add.text(-270, -160, statsText, { fontSize: '11px', color: '#c5d5dc', lineSpacing: 8 });
    const rows = ACHIEVEMENTS.map(achievement => (unlocked.has(achievement.id) ? '✓  ' : '○  ') + achievement.title + ' — ' + achievement.description).join('\n');
    const list = this.add.text(-270, -65, rows, { fontSize: '12px', color: '#edf3f6', lineSpacing: 13, wordWrap: { width: 540 } });
    const close = this.add.text(0, 202, 'CLOSE', { fontSize: '13px', color: '#101a20', backgroundColor: '#d8b477', padding: { x: 30, y: 10 }, fontStyle: 'bold' }).setOrigin(.5).setInteractive({ useHandCursor: true });
    close.on('pointerdown', () => panel.destroy());
    panel.add([backdrop, card, title, stats, list, close]);
  }

  drawSky(g) {
    g.fillStyle(0xb2c4bf, .08).fillEllipse(740, 112, 280, 48);
    g.fillStyle(0xd7c49b, .12).fillCircle(810, 150, 55);
    for (let i = 0; i < 5; i += 1) {
      const x = 600 + i * 85;
      g.lineStyle(1, 0xe2d5b8, .16).lineBetween(x, 0, x - 90, 250);
    }
    // Small distant birds.
    for (const [x, y] of [[690, 100], [730, 125], [770, 93], [860, 175]]) {
      g.lineStyle(2, 0xbed0ca, .65).beginPath().moveTo(x - 7, y + 2).lineTo(x, y - 3).lineTo(x + 7, y + 2).strokePath();
    }
  }

  drawFarCoast(g) {
    g.fillStyle(0x173b43, 1).fillPoints([
      {x:430,y:330},{x:505,y:275},{x:570,y:293},{x:642,y:225},{x:705,y:264},
      {x:765,y:218},{x:830,y:270},{x:910,y:245},{x:1000,y:285},{x:1000,y:480},{x:430,y:480}
    ], true);
    g.fillStyle(0x28534f, .85).fillPoints([
      {x:520,y:340},{x:600,y:295},{x:670,y:320},{x:735,y:270},{x:805,y:305},
      {x:875,y:270},{x:950,y:320},{x:1000,y:305},{x:1000,y:470},{x:520,y:470}
    ], true);
  }

  drawSea(g) {
    g.fillStyle(0x164b5c, .92).fillRect(420, 390, 580, 210);
    for (let i = 0; i < 8; i += 1) {
      const y = 415 + i * 22;
      g.lineStyle(2, 0x8db9b8, .17).beginPath().moveTo(440 + (i % 3) * 20, y).lineTo(985, y - 5).strokePath();
    }
    g.fillStyle(0x2c7180, .2).fillEllipse(740, 482, 400, 44);
  }

  drawNearCliffs(g) {
    g.fillStyle(0x172f32, 1).fillPoints([
      {x:455,y:600},{x:470,y:465},{x:530,y:425},{x:590,y:460},{x:640,y:420},
      {x:700,y:465},{x:760,y:430},{x:820,y:465},{x:900,y:445},{x:1000,y:480},{x:1000,y:600}
    ], true);
    g.fillStyle(0x315747, .9).fillPoints([
      {x:520,y:600},{x:555,y:490},{x:610,y:470},{x:670,y:495},{x:730,y:465},
      {x:790,y:500},{x:860,y:475},{x:930,y:510},{x:1000,y:500},{x:1000,y:600}
    ], true);
    for (let i = 0; i < 11; i += 1) {
      const x = 550 + i * 39;
      const y = 520 + (i % 3) * 15;
      g.fillStyle(i % 2 ? 0x254936 : 0x3c6749, .95).fillCircle(x, y, 13 + (i % 3) * 3);
    }
  }

  drawFortress(g) {
    // Outer wall and gatehouse.
    g.fillStyle(0x142b35, 1).fillRoundedRect(745, 265, 188, 150, 5);
    g.fillStyle(0x53645b, 1).fillRect(757, 279, 164, 125);
    g.fillStyle(0x263f46, 1).fillRect(772, 294, 134, 110);
    g.fillStyle(0x0a1a25, 1).fillRoundedRect(820, 340, 40, 64, 4);
    g.lineStyle(3, 0xd8b477, .9).strokeRoundedRect(745, 265, 188, 150, 5);

    // Towers and crenellations.
    for (const x of [755, 882]) {
      g.fillStyle(0x233e47, 1).fillRect(x, 224, 42, 184);
      g.fillStyle(0x66776d, 1).fillRect(x + 6, 232, 30, 166);
      g.fillStyle(0x1a303b, 1).fillTriangle(x - 4, 230, x + 21, 194, x + 46, 230);
      g.fillStyle(0xd8b477, .9).fillRect(x + 19, 257, 4, 26);
    }
    for (let i = 0; i < 6; i += 1) g.fillStyle(0x263e46, 1).fillRect(775 + i * 23, 258, 12, 15);
    g.fillStyle(0xd9b477, 1).fillTriangle(832, 209, 832, 164, 832, 209);
    g.lineStyle(2, 0xd9b477, .9).lineBetween(832, 168, 832, 232);
    g.fillStyle(0xd9b477, 1).fillTriangle(834, 170, 877, 183, 834, 194);
    g.fillStyle(0x101f2a, 1).fillCircle(840, 372, 5);
  }

  drawDefenceTower(g, x, y, accent) {
    g.fillStyle(0x07131c, .38).fillEllipse(x + 3, y + 18, 66, 22);
    g.fillStyle(0x172d38, 1).fillCircle(x, y + 4, 24);
    g.lineStyle(3, accent, .9).strokeCircle(x, y + 4, 20);
    g.fillStyle(0x45675d, 1).fillRoundedRect(x - 14, y - 23, 28, 30, 5);
    g.fillStyle(0x243d48, 1).fillTriangle(x - 19, y - 20, x, y - 43, x + 19, y - 20);
    g.fillStyle(accent, .9).fillCircle(x, y - 27, 4);
    g.lineStyle(4, 0xd6d0b7, .9).lineBetween(x + 1, y - 5, x + 24, y - 17);
  }

  makeButton(x, y, width, height, label, primary, callback) {
    const fill = primary ? 0xd8b477 : 0x102b3c;
    const stroke = primary ? 0xf3d9a7 : 0x7795a4;
    const button = createIdentityButton(this, x + width / 2, y + height / 2, width, label, () => {
      playCue(this.sound, 'ui');
      callback();
    }, {
      height, fill, accent: stroke, darkText: primary,
      textColor: primary ? '#111d25' : '#edf3f6', fontSize: '13px', letterSpacing: 1.5,
      touch: this.registry.get('viewportProfile')?.inputMode === 'touch'
    });
    button.surface.on('pointerover', () => button.text.setScale(1.025));
    button.surface.on('pointerout', () => button.text.setScale(1));
  }
}
