import Phaser from 'phaser';
import { attachSceneIdentity } from '../systems/designSystem.js';
import { attachAdaptiveViewport } from '../systems/viewport.js';
import { getCampaign } from '../data/campaigns.js';
import { getCampaignProgress } from '../systems/campaignProgression.js';

export class MissionBriefingScene extends Phaser.Scene {
  constructor() { super('MissionBriefingScene'); }

  init(data) {
    this.campaignId = data?.campaignId || 'campaign-1';
    this.campaign = getCampaign(this.campaignId);
  }

  create() {
    attachAdaptiveViewport(this);
    attachSceneIdentity(this);
    const campaign = this.campaign;
    const progress = getCampaignProgress();
    if (!progress.unlocked.includes(campaign.id)) {
      this.scene.start('CampaignMapScene');
      return;
    }
    const g = this.add.graphics();
    g.fillGradientStyle(0x071522, 0x102b3a, campaign.palette.ground, 0x071522, 1).fillRect(0, 0, 1000, 600);
    g.fillStyle(campaign.palette.accent, .12).fillCircle(790, 280, 210);
    this.add.rectangle(500, 300, 1000, 600, 0x04111b, .46);
    this.add.text(58, 48, 'MISSION BRIEFING  /  FRONTIER COMMAND', {
      fontSize: '10px', color: '#e1c184', fontStyle: 'bold', letterSpacing: 2
    });
    this.add.text(58, 105, campaign.title.toUpperCase(), {
      fontSize: '36px', color: '#f2f3ef', fontStyle: 'bold', letterSpacing: 1
    });
    this.add.text(60, 157, `REGION 0${campaign.number}  ·  ${campaign.biome.toUpperCase()}`, {
      fontSize: '11px', color: '#c3d1d5', letterSpacing: 1.5
    });
    this.add.rectangle(60, 195, 54, 3, campaign.palette.accent).setOrigin(0, .5);
    this.add.text(60, 222, 'COMMAND OBJECTIVE', { fontSize: '10px', color: '#e1c184', fontStyle: 'bold', letterSpacing: 1.5 });
    this.add.text(60, 249, campaign.briefing, {
      fontSize: '15px', color: '#e5edf0', wordWrap: { width: 490 }, lineSpacing: 8
    });
    this.add.text(60, 335, 'OPERATION STRUCTURE', { fontSize: '10px', color: '#e1c184', fontStyle: 'bold', letterSpacing: 1.5 });
    this.add.text(60, 365, '10 waves  ·  Mass assault at wave 5  ·  Regional boss at wave 10', {
      fontSize: '12px', color: '#c4d3d9'
    });
    this.add.text(60, 405, `FINAL ENCOUNTER  ·  ${campaign.boss.name.toUpperCase()}`, {
      fontSize: '12px', color: '#f0d49b', fontStyle: 'bold'
    });
    this.add.text(60, 445, 'Build, upgrade and specialise your towers between enemy waves.', {
      fontSize: '11px', color: '#aebfc7'
    });

    const card = this.add.rectangle(760, 300, 330, 350, 0x0a1d2b, .92).setStrokeStyle(2, campaign.palette.accent);
    this.add.text(760, 165, 'DEPLOYMENT DATA', { fontSize: '14px', color: '#e7c887', fontStyle: 'bold', letterSpacing: 1 }).setOrigin(.5);
    this.add.text(760, 235, `STARTING GOLD\n${campaign.baseCredits}\n\nBASE INTEGRITY\n${campaign.baseLives}\n\nWAVES\n10`, {
      fontSize: '13px', color: '#edf3f6', align: 'center', lineSpacing: 9
    }).setOrigin(.5);
    this.add.text(760, 382, 'PROGRESS SAVES AUTOMATICALLY\nBETWEEN COMPLETED CAMPAIGNS', {
      fontSize: '9px', color: '#a8bdc7', align: 'center', lineSpacing: 5
    }).setOrigin(.5);

    const deploy = this.add.rectangle(760, 465, 220, 48, campaign.palette.accent).setInteractive({ useHandCursor: true });
    this.add.text(760, 465, 'DEPLOY TO BATTLE', { fontSize: '12px', color: '#14232b', fontStyle: 'bold', letterSpacing: 1 }).setOrigin(.5);
    deploy.on('pointerdown', () => this.scene.start('PlayScene', {
      accessMode: 'guest', mode: 'campaign', campaignId: campaign.id
    }));
    const back = this.add.text(60, 548, '← RETURN TO CAMPAIGN MAP', {
      fontSize: '11px', color: '#edf3f6', backgroundColor: '#29465a',
      padding: { x: 18, y: 10 }, fontStyle: 'bold'
    }).setInteractive({ useHandCursor: true });
    back.on('pointerdown', () => this.scene.start('CampaignMapScene'));
    this.input.keyboard?.once('keydown-ESC', () => this.scene.start('CampaignMapScene'));
  }
}
