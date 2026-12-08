import Phaser from 'phaser';

export class MainMenuScene extends Phaser.Scene {
  constructor() { super('MainMenuScene'); }

  create() {
    const w = 1000, h = 600;
    const g = this.add.graphics();
    g.fillGradientStyle(0x071522, 0x071522, 0x12364a, 0x0a2434, 1);
    g.fillRect(0, 0, w, h);
    // Distant coastal cliffs and sea bands.
    g.fillStyle(0x163e45, 1).fillPoints([
      {x:0,y:330},{x:100,y:270},{x:210,y:300},{x:330,y:215},{x:440,y:285},
      {x:570,y:235},{x:700,y:300},{x:830,y:220},{x:1000,y:285},{x:1000,y:600},{x:0,y:600}
    ], true);
    g.fillStyle(0x1a5260, .85).fillRect(0, 390, w, 210);
    g.fillStyle(0x24677a, .4).fillRect(0, 430, w, 5);
    g.fillStyle(0x24677a, .3).fillRect(0, 485, w, 4);
    g.fillStyle(0x24677a, .22).fillRect(0, 545, w, 4);
    // Coastal fort silhouette.
    g.fillStyle(0x102b37, 1).fillRect(760, 270, 135, 140);
    g.fillStyle(0x1d4550, 1).fillTriangle(745, 270, 827, 205, 910, 270);
    g.fillStyle(0xd5ad68, 1).fillRect(818, 320, 20, 90);
    g.fillStyle(0x0b1b28, 1).fillRect(800, 290, 22, 25);
    g.fillStyle(0x0b1b28, 1).fillRect(855, 290, 22, 25);

    this.add.rectangle(0, 0, w, h, 0x06111b, .24).setOrigin(0);
    this.add.text(56, 54, 'MARYNA COAZT DEVELOPMENT PROJECT', {
      fontFamily: 'Arial, sans-serif', fontSize: '11px', color: '#d7ad62',
      fontStyle: 'bold', letterSpacing: 2
    });
    this.add.text(52, 118, 'COAZT', {
      fontFamily: 'Arial, sans-serif', fontSize: '68px', color: '#f2f5f6',
      fontStyle: 'bold', letterSpacing: 1
    });
    this.add.text(54, 184, 'DEFENZE', {
      fontFamily: 'Arial, sans-serif', fontSize: '68px', color: '#d7ad62',
      fontStyle: 'bold', letterSpacing: 1
    });
    this.add.text(59, 274, 'HOLD THE SHORE. DEFEND YOUR FRONTIER.', {
      fontFamily: 'Arial, sans-serif', fontSize: '13px', color: '#d8e3e9',
      fontStyle: 'bold', letterSpacing: 1
    });
    this.add.text(59, 300, 'Build your defenses and survive the incoming waves.', {
      fontFamily: 'Arial, sans-serif', fontSize: '12px', color: '#b1c4cf'
    });

    this.makeButton(60, 365, 250, 54, 'DEPLOY AS GUEST', true, () => {
      this.scene.start('PlayScene', { accessMode: 'guest' });
    });
    this.makeButton(60, 430, 250, 48, 'REGISTERED PLAYER', false, () => {
      this.showAccountNotice();
    });
    this.add.text(60, 493, 'GUEST PROGRESS IS NOT SAVED.', {
      fontFamily: 'Arial, sans-serif', fontSize: '10px', color: '#e0bd7e',
      fontStyle: 'bold', letterSpacing: 1
    });
    this.add.text(60, 520, 'Accounts and cloud saves are planned for a later phase.', {
      fontFamily: 'Arial, sans-serif', fontSize: '10px', color: '#a9bbc5'
    });

    this.add.text(944, 566, 'BUILD 0.3 · PHASE 3', {
      fontFamily: 'Arial, sans-serif', fontSize: '9px', color: '#b4c5ce'
    }).setOrigin(1, .5);
    this.input.keyboard?.on('keydown-ENTER', () => this.scene.start('PlayScene', { accessMode: 'guest' }));
  }

  makeButton(x, y, width, height, label, primary, callback) {
    const fill = primary ? 0xd7ad62 : 0x102b3c;
    const stroke = primary ? 0xf1d39a : 0x7795a4;
    const bg = this.add.rectangle(x + width / 2, y + height / 2, width, height, fill, 1)
      .setStrokeStyle(1, stroke).setInteractive({ useHandCursor: true });
    const txt = this.add.text(x + width / 2, y + height / 2, label, {
      fontFamily: 'Arial, sans-serif', fontSize: '13px', color: primary ? '#101a20' : '#edf3f6',
      fontStyle: 'bold', letterSpacing: 1
    }).setOrigin(.5);
    bg.on('pointerover', () => bg.setAlpha(.82));
    bg.on('pointerout', () => bg.setAlpha(1));
    bg.on('pointerdown', callback);
    txt.setInteractive({ useHandCursor: true }).on('pointerdown', callback);
  }

  showAccountNotice() {
    const shade = this.add.rectangle(500, 300, 1000, 600, 0x02070c, .78).setDepth(20);
    const panel = this.add.rectangle(500, 300, 440, 220, 0x102638, 1).setStrokeStyle(2, 0xd7ad62).setDepth(21);
    const title = this.add.text(500, 240, 'REGISTERED ACCESS', {
      fontSize: '22px', color: '#e7c887', fontStyle: 'bold'
    }).setOrigin(.5).setDepth(22);
    const body = this.add.text(500, 292, 'Player accounts and cloud saving are scheduled\nfor Phase 6. Guest deployment is available now.', {
      fontSize: '13px', color: '#d4e0e7', align: 'center', lineSpacing: 8
    }).setOrigin(.5).setDepth(22);
    const close = this.add.text(500, 365, 'CLOSE', {
      fontSize: '13px', color: '#101a20', backgroundColor: '#d7ad62',
      padding: { x: 24, y: 10 }, fontStyle: 'bold'
    }).setOrigin(.5).setInteractive({ useHandCursor: true }).setDepth(22);
    close.on('pointerdown', () => [shade, panel, title, body, close].forEach(o => o.destroy()));
  }
}
