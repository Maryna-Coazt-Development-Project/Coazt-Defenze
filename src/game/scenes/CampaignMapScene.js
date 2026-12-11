import Phaser from 'phaser';
import { attachSceneIdentity, createIdentityButton } from '../systems/designSystem.js';
import { attachAdaptiveViewport } from '../systems/viewport.js';
import { CAMPAIGNS } from '../data/campaigns.js';
import { getCampaignProgress } from '../systems/campaignProgression.js';

const REGION_POSITIONS = [
  [145, 270], [325, 170], [510, 300], [695, 175], [855, 315]
];

export class CampaignMapScene extends Phaser.Scene {
  constructor() { super('CampaignMapScene'); }

  create() {
    attachAdaptiveViewport(this);
    attachSceneIdentity(this);
    this.progress = getCampaignProgress();
    this.drawWorld();
    this.add.text(48, 35, 'THE FRONTIER CAMPAIGN', {
      fontSize: '25px', color: '#f2f4f2', fontStyle: 'bold', letterSpacing: 2
    });
    this.add.text(50, 70, 'Five regions. One advancing front. Complete each operation to open the next.', {
      fontSize: '11px', color: '#b6c8d0'
    });
    const completed = this.progress.completed.length;
    this.add.text(950, 48, `REGIONS SECURED  ${completed}/${CAMPAIGNS.length}`, {
      fontSize: '10px', color: '#e5c486', fontStyle: 'bold', letterSpacing: 1
    }).setOrigin(1, .5);

    const route = this.add.graphics().setDepth(2);
    route.lineStyle(7, 0x263f49, .95).beginPath();
    REGION_POSITIONS.forEach(([x, y], index) => index === 0 ? route.moveTo(x, y) : route.lineTo(x, y));
    route.strokePath();
    route.lineStyle(2, 0xd7b477, .75).beginPath();
    REGION_POSITIONS.forEach(([x, y], index) => index === 0 ? route.moveTo(x, y) : route.lineTo(x, y));
    route.strokePath();

    CAMPAIGNS.forEach((campaign, index) => {
      const [x, y] = REGION_POSITIONS[index];
      const unlocked = this.progress.unlocked.includes(campaign.id);
      const completedRegion = this.progress.completed.includes(campaign.id);
      const accent = unlocked ? campaign.palette.accent : 0x52636c;
      const marker = this.add.container(x, y).setDepth(5);
      marker.add(this.add.circle(0, 0, 31, unlocked ? 0x102b38 : 0x17232b, .98).setStrokeStyle(3, accent));
      marker.add(this.add.circle(0, 0, 22, campaign.palette.ground, .95).setStrokeStyle(1, accent, .8));
      marker.add(this.add.text(0, 0, completedRegion ? '✓' : unlocked ? String(index + 1).padStart(2, '0') : '🔒', {
        fontSize: completedRegion ? '22px' : '13px', color: unlocked ? '#f2d79f' : '#9aa8ae', fontStyle: 'bold'
      }).setOrigin(.5));
      const name = this.add.text(x, y + 48, campaign.title.toUpperCase(), {
        fontSize: '10px', color: unlocked ? '#f0f2ef' : '#87969e', fontStyle: 'bold',
        align: 'center', wordWrap: { width: 150 }
      }).setOrigin(.5, 0);
      const state = this.add.text(x, y + 68, completedRegion ? 'SECURED' : unlocked ? 'OPERATION AVAILABLE' : 'FRONT LOCKED', {
        fontSize: '8px', color: completedRegion ? '#9bcba4' : unlocked ? '#e1c183' : '#82919a',
        letterSpacing: .8
      }).setOrigin(.5, 0);
      const hit = this.add.circle(x, y, 39, 0xffffff, 0).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => this.showRegion(index));
      // Name and status labels are already positioned in world coordinates.
    });

    this.add.text(50, 548, 'SELECT A REGION TO VIEW ITS CONNECTED OPERATION NODE.', {
      fontSize: '10px', color: '#a9bdc5', letterSpacing: 1
    });
    this.makeButton(880, 555, 130, 34, 'BACK', () => this.scene.start('ModeSelectScene'));
    this.input.keyboard?.once('keydown-ESC', () => this.scene.start('ModeSelectScene'));
    const nextIndex = this.progress.completed.length;
    if (nextIndex < CAMPAIGNS.length) this.time.delayedCall(180, () => this.showRegion(nextIndex));
  }

  drawWorld() {
    const g = this.add.graphics();
    g.fillGradientStyle(0x071522, 0x0b2634, 0x164354, 0x0a2632, 1).fillRect(0, 0, 1000, 600);
    g.fillStyle(0x1b4a4c, .45).fillPoints([
      {x:0,y:185},{x:130,y:115},{x:250,y:150},{x:370,y:85},{x:500,y:145},
      {x:635,y:90},{x:760,y:150},{x:900,y:95},{x:1000,y:145},{x:1000,y:520},{x:0,y:520}
    ], true);
    g.fillStyle(0x174354, .35).fillEllipse(500, 380, 1100, 240);
    for (let i = 0; i < 22; i += 1) {
      const x = (i * 137) % 980 + 10;
      const y = 105 + (i * 83) % 380;
      g.fillStyle(i % 2 ? 0x759a7c : 0xb2a078, .14).fillCircle(x, y, 8 + (i % 4) * 3);
    }
    this.add.rectangle(500, 300, 1000, 600, 0x06131e, .18);
  }

  showRegion(index) {
    this.regionPanel?.destroy();
    const campaign = CAMPAIGNS[index];
    const unlocked = this.progress.unlocked.includes(campaign.id);
    const completed = this.progress.completed.includes(campaign.id);
    const panel = this.add.container(500, 300).setDepth(30);
    this.regionPanel = panel;
    panel.add(this.add.rectangle(0, 0, 1000, 600, 0x020912, .72).setInteractive());
    panel.add(this.add.rectangle(0, 0, 600, 430, 0x0a1d2b, .99).setStrokeStyle(2, campaign.palette.accent));
    panel.add(this.add.rectangle(0, -211, 596, 4, campaign.palette.accent));
    panel.add(this.add.text(0, -180, `REGION 0${campaign.number}  ·  ${campaign.title.toUpperCase()}`, {
      fontSize: '20px', color: '#f0d49b', fontStyle: 'bold', letterSpacing: 1
    }).setOrigin(.5));
    panel.add(this.add.text(0, -148, campaign.biome.toUpperCase(), {
      fontSize: '9px', color: '#a8bdc7', letterSpacing: 2
    }).setOrigin(.5));

    const preview = this.add.graphics();
    preview.fillStyle(campaign.palette.ground, 1).fillRoundedRect(-245, -112, 490, 112, 7);
    const points = campaign.path.map(([x, y]) => [-245 + (x + 35) / 990 * 490, -112 + y / 600 * 112]);
    preview.lineStyle(15, campaign.palette.roadEdge, 1).beginPath();
    points.forEach(([x, y], i) => i === 0 ? preview.moveTo(x, y) : preview.lineTo(x, y));
    preview.strokePath();
    preview.lineStyle(8, campaign.palette.road, 1).beginPath();
    points.forEach(([x, y], i) => i === 0 ? preview.moveTo(x, y) : preview.lineTo(x, y));
    preview.strokePath();
    panel.add(preview);

    panel.add(this.add.text(-235, 24, campaign.briefing, {
      fontSize: '11px', color: '#d0dce1', wordWrap: { width: 450 }, lineSpacing: 4
    }));
    panel.add(this.add.text(-235, 73, `FINAL ENCOUNTER  ·  ${campaign.boss.name.toUpperCase()}`, {
      fontSize: '10px', color: '#e5c486', fontStyle: 'bold'
    }));

    // This region currently contains one fully playable 10-wave operation.
    // The node data is intentionally kept aligned with the existing campaign
    // battlefield model so older campaign saves remain valid.
    const node = this.add.container(0, 135);
    node.add(this.add.line(0, 0, -175, 0, 175, 0, 0xd7b477, .8).setLineWidth(4));
    node.add(this.add.circle(0, 0, 22, unlocked ? 0xd7b477 : 0x45545d).setStrokeStyle(2, 0xf0d49b));
    node.add(this.add.text(0, 0, completed ? '✓' : unlocked ? '01' : '🔒', {
      fontSize: '13px', color: '#14232b', fontStyle: 'bold'
    }).setOrigin(.5));
    node.add(this.add.text(0, 35, 'OPERATION 01  ·  TEN WAVES', {
      fontSize: '9px', color: unlocked ? '#e7d3a8' : '#82919a', fontStyle: 'bold', letterSpacing: .8
    }).setOrigin(.5));
    panel.add(node);

    if (unlocked) {
      const deploy = this.add.rectangle(0, 185, 180, 38, campaign.palette.accent).setInteractive({ useHandCursor: true });
      const label = this.add.text(0, 185, completed ? 'REPLAY OPERATION' : 'VIEW BRIEFING', {
        fontSize: '10px', color: '#14232b', fontStyle: 'bold', letterSpacing: .7
      }).setOrigin(.5);
      deploy.on('pointerdown', () => this.scene.start('MissionBriefingScene', { campaignId: campaign.id }));
      panel.add([deploy, label]);
    } else {
      panel.add(this.add.text(0, 185, `COMPLETE REGION 0${index} TO UNLOCK`, {
        fontSize: '9px', color: '#8999a1'
      }).setOrigin(.5));
    }
    const close = this.add.text(0, 232, 'CLOSE MAP DETAIL', {
      fontSize: '10px', color: '#e7edf0', backgroundColor: '#29465a',
      padding: { x: 18, y: 8 }, fontStyle: 'bold'
    }).setOrigin(.5).setInteractive({ useHandCursor: true });
    close.on('pointerdown', () => panel.destroy());
    panel.add(close);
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
