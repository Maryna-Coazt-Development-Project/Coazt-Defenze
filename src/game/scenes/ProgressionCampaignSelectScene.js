import Phaser from 'phaser';
import { attachSceneIdentity } from '../systems/designSystem.js';
import { CAMPAIGNS } from '../data/campaigns.js';
import { getCampaignProgress } from '../systems/campaignProgression.js';

export class ProgressionCampaignSelectScene extends Phaser.Scene {
  constructor() { super('CampaignSelectScene'); }

  create() {
    attachSceneIdentity(this);
    const progress = getCampaignProgress();
    const g = this.add.graphics();
    g.fillGradientStyle(0x071522, 0x071522, 0x143647, 0x0a2632, 1).fillRect(0, 0, 1000, 600);
    g.fillStyle(0x153a42, .52).fillPoints([
      {x:0,y:390},{x:110,y:340},{x:245,y:380},{x:390,y:320},{x:540,y:375},
      {x:700,y:330},{x:850,y:380},{x:1000,y:335},{x:1000,y:600},{x:0,y:600}
    ], true);
    this.add.text(500, 48, 'CAMPAIGN OPERATIONS', { fontSize: '27px', color: '#f1f5f7', fontStyle: 'bold', letterSpacing: 2 }).setOrigin(.5);
    this.add.text(500, 82, 'Complete all 10 waves to unlock the next battlefield.', { fontSize: '12px', color: '#b7c9d3' }).setOrigin(.5);

    const cardWidth = 174;
    const gap = 17;
    const startX = 46 + cardWidth / 2;
    CAMPAIGNS.forEach((campaign, index) => {
      const unlocked = progress.unlocked.includes(campaign.id);
      const completed = progress.completed.includes(campaign.id);
      this.makeCampaignCard(startX + index * (cardWidth + gap), campaign, { unlocked, completed });
    });

    this.add.text(500, 548, 'WAVE 5  ·  MASS ASSAULT                         WAVE 10  ·  BOSS + ESCORT', {
      fontSize: '11px', color: '#e2c27f', fontStyle: 'bold', letterSpacing: 1
    }).setOrigin(.5);
    const back = this.add.rectangle(500, 580, 150, 32, 0x1b394b).setStrokeStyle(1, 0x7795a4).setInteractive({ useHandCursor: true });
    this.add.text(500, 580, 'BACK', { fontSize: '11px', color: '#edf3f6', fontStyle: 'bold' }).setOrigin(.5);
    back.on('pointerdown', () => this.scene.start('ModeSelectScene'));
    this.input.keyboard?.once('keydown-ESC', () => this.scene.start('ModeSelectScene'));
  }

  makeCampaignCard(x, campaign, status) {
    const y = 315;
    const accent = status.unlocked ? campaign.palette.accent : 0x52616a;
    const card = this.add.rectangle(x, y, 174, 390, status.unlocked ? 0x0b1c29 : 0x101a22, .98)
      .setStrokeStyle(status.unlocked ? 2 : 1, accent);
    this.add.rectangle(x, 129, 174, 4, accent);
    this.add.text(x, 153, `CAMPAIGN 0${campaign.number}`, { fontSize: '10px', color: status.unlocked ? '#d7ad62' : '#82919a', fontStyle: 'bold', letterSpacing: 1 }).setOrigin(.5);
    this.add.text(x, 183, campaign.title, { fontSize: '13px', color: status.unlocked ? '#f1f5f7' : '#a0adb4', fontStyle: 'bold', align: 'center', wordWrap: { width: 152 } }).setOrigin(.5);
    this.add.text(x, 211, campaign.biome.toUpperCase(), { fontSize: '8px', color: '#9eb3bf', letterSpacing: 1 }).setOrigin(.5);

    const preview = this.add.graphics();
    preview.fillStyle(campaign.palette.ground, 1).fillRoundedRect(x - 75, 235, 150, 106, 6);
    preview.lineStyle(11, campaign.palette.roadEdge, 1).beginPath();
    campaign.path.forEach((point, index) => index === 0
      ? preview.moveTo(x - 75 + (point[0] + 35) / 990 * 150, 235 + point[1] / 600 * 106)
      : preview.lineTo(x - 75 + (point[0] + 35) / 990 * 150, 235 + point[1] / 600 * 106));
    preview.strokePath();
    preview.lineStyle(6, campaign.palette.road, 1).beginPath();
    campaign.path.forEach((point, index) => index === 0
      ? preview.moveTo(x - 75 + (point[0] + 35) / 990 * 150, 235 + point[1] / 600 * 106)
      : preview.lineTo(x - 75 + (point[0] + 35) / 990 * 150, 235 + point[1] / 600 * 106));
    preview.strokePath();
    if (!status.unlocked) this.add.rectangle(x, 288, 150, 106, 0x07111b, .66);
    campaign.pads.forEach(([px, py]) => preview.fillStyle(campaign.palette.accent, .95).fillCircle(x - 75 + (px + 35) / 990 * 150, 235 + py / 600 * 106, 2.5));

    this.add.text(x, 365, campaign.briefing, { fontSize: '10px', color: status.unlocked ? '#b5c6cf' : '#82919a', align: 'center', wordWrap: { width: 150 }, lineSpacing: 5 }).setOrigin(.5, 0);
    this.add.text(x, 427, `FINAL BOSS\n${campaign.boss.name}`, { fontSize: '10px', color: status.unlocked ? '#e7c887' : '#84939b', fontStyle: 'bold', align: 'center', lineSpacing: 4, wordWrap: { width: 154 } }).setOrigin(.5, 0);

    const statusText = status.completed ? 'COMPLETED' : status.unlocked ? 'AVAILABLE' : 'LOCKED';
    this.add.text(x, 458, statusText, { fontSize: '9px', color: status.completed ? '#9ed0a5' : status.unlocked ? '#e7c887' : '#a1abb0', fontStyle: 'bold', letterSpacing: 1 }).setOrigin(.5);
    if (status.unlocked) {
      const deploy = this.add.rectangle(x, 493, 132, 34, campaign.palette.accent).setInteractive({ useHandCursor: true });
      this.add.text(x, 493, status.completed ? 'REPLAY' : 'DEPLOY', { fontSize: '11px', color: '#111a20', fontStyle: 'bold', letterSpacing: 1 }).setOrigin(.5);
      const start = () => this.scene.start('PlayScene', { accessMode: 'guest', mode: 'campaign', campaignId: campaign.id });
      deploy.on('pointerdown', start);
      card.setInteractive({ useHandCursor: true }).on('pointerdown', start);
    } else {
      this.add.circle(x, 493, 16, 0x293842).setStrokeStyle(1, 0x74838b);
      this.add.text(x, 493, '🔒', { fontSize: '15px', color: '#a4b0b5' }).setOrigin(.5);
      this.add.text(x, 520, `Complete Campaign 0${campaign.number - 1}`, { fontSize: '8px', color: '#8d9aa1' }).setOrigin(.5);
    }
  }
}
