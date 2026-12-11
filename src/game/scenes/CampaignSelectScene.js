import Phaser from 'phaser';
import { attachSceneIdentity } from '../systems/designSystem.js';
import { CAMPAIGNS } from '../data/campaigns.js';

export class CampaignSelectScene extends Phaser.Scene {
  constructor() { super('CampaignSelectScene'); }

  create() {
    attachSceneIdentity(this);
    const backdrop = this.add.graphics();
    backdrop.fillGradientStyle(0x071522, 0x071522, 0x143647, 0x0a2632, 1).fillRect(0, 0, 1000, 600);
    this.add.text(500, 54, 'CAMPAIGN OPERATIONS', { fontSize: '27px', color: '#f1f5f7', fontStyle: 'bold', letterSpacing: 2 }).setOrigin(.5);
    this.add.text(500, 88, 'Choose one of five original battlefields. Every campaign contains 10 waves.', { fontSize: '12px', color: '#b7c9d3' }).setOrigin(.5);

    const cardWidth = 174;
    const gap = 17;
    const startX = 46 + cardWidth / 2;
    CAMPAIGNS.forEach((campaign, index) => this.makeCampaignCard(startX + index * (cardWidth + gap), campaign));

    this.add.text(500, 548, 'WAVE 5  ·  MASS ASSAULT                         WAVE 10  ·  BOSS + ESCORT', {
      fontSize: '11px', color: '#e2c27f', fontStyle: 'bold', letterSpacing: 1
    }).setOrigin(.5);
    const back = this.add.rectangle(500, 580, 150, 32, 0x1b394b).setStrokeStyle(1, 0x7795a4).setInteractive({ useHandCursor: true });
    this.add.text(500, 580, 'BACK', { fontSize: '11px', color: '#edf3f6', fontStyle: 'bold' }).setOrigin(.5);
    back.on('pointerdown', () => this.scene.start('ModeSelectScene'));
    this.input.keyboard?.once('keydown-ESC', () => this.scene.start('ModeSelectScene'));
  }

  makeCampaignCard(x, campaign) {
    const y = 315;
    const card = this.add.rectangle(x, y, 174, 390, 0x0b1c29, .97).setStrokeStyle(1, campaign.palette.accent).setInteractive({ useHandCursor: true });
    this.add.rectangle(x, 129, 174, 4, campaign.palette.accent);
    this.add.text(x, 153, `CAMPAIGN 0${campaign.number}`, { fontSize: '10px', color: '#d7ad62', fontStyle: 'bold', letterSpacing: 1 }).setOrigin(.5);
    this.add.text(x, 183, campaign.title, { fontSize: '13px', color: '#f1f5f7', fontStyle: 'bold', align: 'center', wordWrap: { width: 152 } }).setOrigin(.5);
    this.add.text(x, 211, campaign.biome.toUpperCase(), { fontSize: '8px', color: '#9eb3bf', letterSpacing: 1 }).setOrigin(.5);

    const preview = this.add.graphics();
    preview.fillStyle(campaign.palette.ground, 1).fillRoundedRect(x - 75, 235, 150, 106, 6);
    preview.lineStyle(11, campaign.palette.roadEdge, 1).beginPath();
    campaign.path.forEach((point, index) => index === 0 ? preview.moveTo(x - 75 + (point[0] + 35) / 990 * 150, 235 + point[1] / 600 * 106) : preview.lineTo(x - 75 + (point[0] + 35) / 990 * 150, 235 + point[1] / 600 * 106));
    preview.strokePath();
    preview.lineStyle(6, campaign.palette.road, 1).beginPath();
    campaign.path.forEach((point, index) => index === 0 ? preview.moveTo(x - 75 + (point[0] + 35) / 990 * 150, 235 + point[1] / 600 * 106) : preview.lineTo(x - 75 + (point[0] + 35) / 990 * 150, 235 + point[1] / 600 * 106));
    preview.strokePath();
    campaign.pads.forEach(([px, py]) => preview.fillStyle(campaign.palette.accent, .95).fillCircle(x - 75 + (px + 35) / 990 * 150, 235 + py / 600 * 106, 2.5));

    this.add.text(x, 365, campaign.briefing, { fontSize: '10px', color: '#b5c6cf', align: 'center', wordWrap: { width: 150 }, lineSpacing: 5 }).setOrigin(.5, 0);
    this.add.text(x, 427, `FINAL BOSS\n${campaign.boss.name}`, { fontSize: '10px', color: '#e7c887', fontStyle: 'bold', align: 'center', lineSpacing: 4, wordWrap: { width: 154 } }).setOrigin(.5, 0);
    const deploy = this.add.rectangle(x, 480, 132, 38, campaign.palette.accent).setInteractive({ useHandCursor: true });
    this.add.text(x, 480, 'DEPLOY', { fontSize: '11px', color: '#111a20', fontStyle: 'bold', letterSpacing: 1 }).setOrigin(.5);
    const start = () => this.scene.start('PlayScene', { accessMode: 'guest', mode: 'campaign', campaignId: campaign.id });
    card.on('pointerdown', start);
    deploy.on('pointerdown', start);
  }
}
