import Phaser from 'phaser';
import { attachSceneIdentity } from '../systems/designSystem.js';
import { attachAdaptiveViewport } from '../systems/viewport.js';
import { getGameSave, saveGame, clearGameSave } from '../systems/gameSave.js';
import { TOWER_DEFINITIONS, TOWER_SPECIALISATIONS } from '../data/towers.js';
import { ENEMY_DEFINITIONS } from '../data/enemies.js';
import { getBattlefield, CAMPAIGNS } from '../data/campaigns.js';
import { selectNearestTarget } from '../systems/targetingSystem.js';
import { createWavePlan, buildSpawnQueue } from '../systems/waveDirector.js';
import { calculateDamage, isTargetable } from '../systems/combatMath.js';
import { getEnemyDefensiveStats, getSpawnHealthScale } from '../systems/enemyScaling.js';
import { createTowerState, canAffordTower, getUpgradeCost, upgradeTower, specialiseTower, getTowerStats, getSellRefund } from '../systems/towerSystem.js';
import { recordProgressEvent, isTowerUnlocked, getTowerUnlockRequirement } from '../systems/progression.js';
import { getDifficulty, setDifficulty } from '../systems/difficulty.js';
import { shouldShowTutorial, markTutorialSeen } from '../systems/tutorial.js';
import { playCue } from '../systems/audio.js';
import { getBattlefieldProfile, getWeatherForWave, getHazardEffectAt, getBattlefieldRoute } from '../systems/battlefieldEffects.js';
import { applyCastleBreach } from '../systems/castleSystem.js';
import { generateTerrainDetails, getBattlefieldLegend, getBattlefieldBiomeStyle } from '../systems/battlefieldArt.js';
import { getCombatHudProgress } from '../systems/combatHud.js';

const W = 1000;
const H = 600;
const TOWER_IDS = Object.keys(TOWER_DEFINITIONS);

export class PlayScene extends Phaser.Scene {
  constructor() { super('PlayScene'); }

  init(data) {
    this.accessMode = data?.accessMode || 'guest';
    this.mode = data?.mode === 'endless' ? 'endless' : 'campaign';
    this.campaignId = data?.campaignId || (this.mode === 'endless' ? 'endless-frontier' : 'campaign-1');
    this.resumeRequested = Boolean(data?.resume);
    const savedGame = this.resumeRequested ? getGameSave() : null;
    if (savedGame && savedGame.mode === this.mode && savedGame.campaignId === this.campaignId && savedGame.difficultyId) {
      setDifficulty(savedGame.difficultyId);
    }
    this.battlefield = getBattlefield(this.mode, this.campaignId);
  }

  create() {
    attachAdaptiveViewport(this);
    attachSceneIdentity(this);
    this.difficulty = getDifficulty();
    this.credits = this.battlefield.baseCredits + this.difficulty.creditBonus;
    this.lives = this.battlefield.baseLives + this.difficulty.livesBonus;
    this.score = 0;
    this.wave = 0;
    this.wavePlan = null;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.waveActive = false;
    this.ended = false;
    this.isPaused = false;
    this.enemies = [];
    this.turrets = [];
    this.pads = [];
    this.panelObjects = [];
    this.pauseObjects = [];
    this.path = this.battlefield.path;
    this.environment = getBattlefieldProfile(this.battlefield);
    this.weather = getWeatherForWave(this.environment, 1);
    this.activePath = this.path;
    this.routeOverlay = null;

    this.drawBattlefield();
    this.makeHud();
    this.makePads();
    if (this.resumeRequested) this.restoreSavedGame();
    this.refreshHud();
    if (shouldShowTutorial()) this.showTutorial();
    this.setNotice(this.mode === 'campaign'
      ? `${this.battlefield.title.toUpperCase()} · PREPARE YOUR DEFENCES`
      : 'ENDLESS FRONTIER · SURVIVE AS LONG AS POSSIBLE');

    this.input.keyboard?.on('keydown-ESC', this.togglePause, this);
    this.input.keyboard?.on('keydown-P', this.togglePause, this);
    this.input.keyboard?.on('keydown-SPACE', this.startWave, this);
    this.events.once('shutdown', () => {
      this.input.keyboard?.off('keydown-ESC', this.togglePause, this);
      this.input.keyboard?.off('keydown-P', this.togglePause, this);
      this.input.keyboard?.off('keydown-SPACE', this.startWave, this);
    });
  }

  restoreSavedGame() {
    const snapshot = getGameSave();
    if (!snapshot || snapshot.mode !== this.mode || snapshot.campaignId !== this.campaignId) return false;
    this.credits = snapshot.credits;
    this.lives = snapshot.lives;
    this.score = snapshot.score;
    this.wave = snapshot.wave;
    for (const savedTower of snapshot.towers) {
      const pad = this.pads[savedTower.padIndex];
      if (!pad || pad.built || !TOWER_DEFINITIONS[savedTower.typeId]) continue;
      pad.built = true;
      [pad.ring, pad.core, pad.plus, pad.label, pad.zone].forEach(object => object?.destroy());
      const tower = createTowerState(savedTower.typeId, pad.x, pad.y);
      Object.assign(tower, { level: savedTower.level, specialisation: savedTower.specialisation || null, totalSpent: savedTower.totalSpent });
      tower.pad = pad;
      tower.cool = 0;
      tower.blockedEnemy = null;
      tower.visual = this.drawTower(tower);
      this.turrets.push(tower);
    }
    this.pendingSavedCastle = snapshot.castleState || null;
    this.setNotice('SAVED DEFENCE RESTORED · PREPARE YOUR NEXT WAVE');
    return true;
  }

  createSaveSnapshot() {
    return {
      version: 1,
      mode: this.mode,
      campaignId: this.campaignId,
      difficultyId: this.difficulty.id,
      credits: this.credits,
      lives: this.lives,
      score: this.score,
      wave: this.wave,
      towers: this.turrets.map(tower => ({
        padIndex: this.pads.indexOf(tower.pad),
        typeId: tower.typeId,
        level: tower.level,
        specialisation: tower.specialisation || null,
        totalSpent: tower.totalSpent
      })),
      castleState: this.castleState ? { ...this.castleState, lives: this.lives } : null
    };
  }

  saveCurrentGame() {
    if (this.waveActive || this.ended) return false;
    return saveGame(this.createSaveSnapshot());
  }

  drawBattlefield() {
    const p = this.battlefield.palette;
    const g = this.add.graphics().setDepth(0);
    g.fillGradientStyle(p.ground, p.ground, p.groundAlt, p.hill, 1).fillRect(0, 62, W, H - 62);
    g.fillStyle(p.hill, .34).fillPoints([
      {x:0,y:115},{x:115,y:80},{x:235,y:125},{x:370,y:75},{x:515,y:120},
      {x:655,y:77},{x:795,y:120},{x:915,y:75},{x:1000,y:105},{x:1000,y:535},{x:0,y:535}
    ], true);
    g.lineStyle(1, 0xdce7e9, .055);
    for (let x = 0; x <= W; x += 50) g.lineBetween(x, 65, x, 535);
    for (let y = 70; y <= 535; y += 50) g.lineBetween(0, y, W, y);

    if (this.battlefield.waterLine) {
      g.lineStyle(46, p.water, .78).beginPath();
      this.battlefield.waterLine.forEach((point, index) => index === 0 ? g.moveTo(point[0], point[1]) : g.lineTo(point[0], point[1]));
      g.strokePath();
      g.lineStyle(2, 0xb5e4e8, .24).beginPath();
      this.battlefield.waterLine.forEach((point, index) => index === 0 ? g.moveTo(point[0], point[1] - 6) : g.lineTo(point[0], point[1] - 6));
      g.strokePath();
    }

    this.drawTerrainDetails(g);
    this.drawScenery(g);
    g.lineStyle(56, p.roadEdge, 0.42).beginPath();
    this.path.forEach((point, index) => index === 0 ? g.moveTo(point[0], point[1]) : g.lineTo(point[0], point[1]));
    g.strokePath();
    g.lineStyle(50, p.roadEdge, 1).beginPath();
    this.path.forEach((point, index) => index === 0 ? g.moveTo(point[0], point[1]) : g.lineTo(point[0], point[1]));
    g.strokePath();
    g.lineStyle(42, p.road, 1).beginPath();
    this.path.forEach((point, index) => index === 0 ? g.moveTo(point[0], point[1]) : g.lineTo(point[0], point[1]));
    g.strokePath();
    g.lineStyle(2, p.center, .72).beginPath();
    this.path.forEach((point, index) => index === 0 ? g.moveTo(point[0], point[1]) : g.lineTo(point[0], point[1]));
    g.strokePath();
    this.drawRouteMarkers(g, this.path);

    this.environment.hazards.forEach(hazard => {
      g.fillStyle(hazard.color, .18).fillCircle(hazard.x, hazard.y, hazard.radius);
      g.lineStyle(2, hazard.color, .78).strokeCircle(hazard.x, hazard.y, hazard.radius);
      g.lineStyle(1, 0xf3e7c7, .45).strokeCircle(hazard.x, hazard.y, hazard.radius - 7);
    });
    this.weatherOverlay = this.add.rectangle(W / 2, 300, W, 480, this.weather.tint, this.weather.alpha).setDepth(2);
    g.fillStyle(0xd7ad62, 1).fillCircle(this.path[0][0] + 22, this.path[0][1], 13);
    g.fillStyle(0x172630, 1).fillCircle(this.path[0][0] + 22, this.path[0][1], 6);
    this.drawCommandBase(g);
    this.drawBattlefieldLegend();
    this.add.text(20, 578, `${this.battlefield.title.toUpperCase()}  /  ${this.battlefield.biome.toUpperCase()}`, {
      fontSize: '9px', color: '#d1e0e5', fontStyle: 'bold', letterSpacing: 1
    }).setDepth(3);
    this.add.text(980, 578, this.mode === 'endless' ? 'ENDLESS OPERATION' : `CAMPAIGN 0${this.battlefield.number}`, {
      fontSize: '9px', color: '#d7ad62', fontStyle: 'bold', letterSpacing: 1
    }).setOrigin(1, 0).setDepth(3);
  }

  drawActiveRoute() {
    this.routeOverlay?.destroy();
    if (!this.activePath || this.activePath === this.path) return;
    const graphics = this.add.graphics().setDepth(5);
    graphics.lineStyle(34, this.battlefield.palette.roadEdge, .92).beginPath();
    this.activePath.forEach((point, index) => index === 0 ? graphics.moveTo(point[0], point[1]) : graphics.lineTo(point[0], point[1]));
    graphics.strokePath();
    graphics.lineStyle(28, this.battlefield.palette.road, 1).beginPath();
    this.activePath.forEach((point, index) => index === 0 ? graphics.moveTo(point[0], point[1]) : graphics.lineTo(point[0], point[1]));
    graphics.strokePath();
    graphics.lineStyle(2, this.battlefield.palette.center, .9).beginPath();
    this.activePath.forEach((point, index) => index === 0 ? graphics.moveTo(point[0], point[1]) : graphics.lineTo(point[0], point[1]));
    graphics.strokePath();
    this.drawRouteMarkers(graphics, this.activePath, false);
    this.routeOverlay = graphics;
  }


  drawTerrainDetails(g) {
    const details = generateTerrainDetails(this.battlefield);
    const { biome, contourColor } = getBattlefieldBiomeStyle(this.battlefield);
    // Subtle elevation contours make the terrain read as a place, not a flat grid.
    for (let band = 0; band < 4; band += 1) {
      const baseY = 118 + band * 104;
      const points = [];
      for (let step = 0; step <= 12; step += 1) {
        const x = 12 + step * 81;
        const wave = Math.sin((step * 0.72) + band * 1.4 + this.battlefield.number) * (10 + band * 2);
        points.push([x, baseY + wave]);
      }
      g.lineStyle(1, contourColor, 0.13 - band * 0.015);
      for (let index = 1; index < points.length; index += 1) {
        g.lineBetween(points[index - 1][0], points[index - 1][1], points[index][0], points[index][1]);
      }
    }
    for (const mark of details) {
      const { x, y, size, tone } = mark;
      const alpha = [0.2, 0.3, 0.38][tone] || 0.25;
      if (biome === 'desert' && mark.type === 'dune') {
        g.lineStyle(2 * size, mark.color, alpha).beginPath().arc(x, y, 9 * size, 205, 335, false).strokePath();
      } else if (biome === 'frozen' && (mark.type === 'ice' || mark.type === 'crystal')) {
        g.fillStyle(mark.color, alpha).fillPoints([
          { x, y: y - 7 * size }, { x: x + 4 * size, y },
          { x, y: y + 7 * size }, { x: x - 4 * size, y }
        ], true);
      } else if (biome === 'ruins' && mark.type === 'rubble') {
        g.fillStyle(mark.color, alpha).fillPoints([
          { x: x - 5 * size, y: y + 3 * size }, { x: x - 2 * size, y: y - 4 * size },
          { x: x + 5 * size, y: y - 2 * size }, { x: x + 6 * size, y: y + 4 * size }
        ], true);
      } else if (mark.type === 'shell' || mark.type === 'pebble' || mark.type === 'tile') {
        g.fillStyle(mark.color, alpha).fillEllipse(x, y, 7 * size, 4 * size);
      } else {
        g.lineStyle(2 * size, mark.color, alpha).lineBetween(x - 4 * size, y + 2 * size, x + 4 * size, y - 2 * size);
        g.lineStyle(1 * size, mark.color, alpha * 0.8).lineBetween(x - 2 * size, y + 4 * size, x + 2 * size, y);
      }
    }
  }

  drawRouteMarkers(g, route, showLabels = true) {
    if (!Array.isArray(route) || route.length < 2) return;
    // Direction chevrons sit on the road centreline and follow the active route.
    for (let index = 1; index < route.length - 1; index += 1) {
      const [ax, ay] = route[index - 1];
      const [bx, by] = route[index];
      const t = 0.56;
      const x = ax + (bx - ax) * t;
      const y = ay + (by - ay) * t;
      const angle = Math.atan2(by - ay, bx - ax);
      const length = 8;
      const wing = 5;
      const tip = { x: x + Math.cos(angle) * length, y: y + Math.sin(angle) * length };
      const left = { x: x - Math.cos(angle) * length * 0.65 + Math.cos(angle + Math.PI / 2) * wing, y: y - Math.sin(angle) * length * 0.65 + Math.sin(angle + Math.PI / 2) * wing };
      const right = { x: x - Math.cos(angle) * length * 0.65 - Math.cos(angle + Math.PI / 2) * wing, y: y - Math.sin(angle) * length * 0.65 - Math.sin(angle + Math.PI / 2) * wing };
      g.fillStyle(this.battlefield.palette.center, 0.82).fillPoints([tip, left, right], true);
    }
    const [firstX, firstY] = route[0];
    const [nextX, nextY] = route[1];
    const startX = firstX + (nextX - firstX) * 0.18;
    const startY = firstY + (nextY - firstY) * 0.18;
    g.fillStyle(0x8fc4a5, 1).fillCircle(startX, startY, 7).lineStyle(2, 0x102638, 1).strokeCircle(startX, startY, 7);
    const [lastX, lastY] = route[route.length - 1];
    const [prevX, prevY] = route[route.length - 2];
    const endX = prevX + (lastX - prevX) * 0.78;
    const endY = prevY + (lastY - prevY) * 0.78;
    g.fillStyle(0xd7b477, 1).fillCircle(endX, endY, 7).lineStyle(2, 0x102638, 1).strokeCircle(endX, endY, 7);
    if (showLabels) {
      this.add.text(startX, startY - 17, 'ENTRY', { fontSize: '8px', color: '#d7f0d9', fontStyle: 'bold', stroke: '#102638', strokeThickness: 3 }).setOrigin(.5).setDepth(4);
      this.add.text(endX, endY - 17, 'EXIT', { fontSize: '8px', color: '#f2d9a7', fontStyle: 'bold', stroke: '#102638', strokeThickness: 3 }).setOrigin(.5).setDepth(4);
    }
  }

  drawBattlefieldLegend() {
    const legend = getBattlefieldLegend();
    const x = 20;
    const y = 536;
    this.add.rectangle(195, y + 7, 350, 24, 0x0a1d2b, 0.82)
      .setStrokeStyle(1, 0x82949e, 0.42).setDepth(3);
    legend.forEach((item, index) => {
      const itemX = x + index * 88;
      this.add.circle(itemX + 5, y + 7, item.id === 'build' ? 5 : 4, item.color)
        .setStrokeStyle(1, 0xe8eee9, 0.65).setDepth(4);
      this.add.text(itemX + 13, y + 2, item.label, {
        fontSize: '6px', color: '#e1e9e8', fontStyle: 'bold', letterSpacing: 0.3
      }).setDepth(4);
    });
  }

  drawScenery(g) {
    for (const item of this.battlefield.scenery || []) {
      const [type, x, y, scale = 1] = item;
      if (type === 'tree' || type === 'palm') {
        g.fillStyle(0x352f27, 1).fillRect(x - 4 * scale, y, 8 * scale, 24 * scale);
        if (type === 'palm') {
          g.lineStyle(5 * scale, 0x5f8f64, 1).lineBetween(x, y + 3 * scale, x - 18 * scale, y - 14 * scale).lineBetween(x, y + 3 * scale, x + 20 * scale, y - 16 * scale).lineBetween(x, y + 3 * scale, x - 2 * scale, y - 24 * scale).lineBetween(x, y + 3 * scale, x + 8 * scale, y - 25 * scale);
        } else {
          g.fillStyle(0x183f32, 1).fillCircle(x, y - 10 * scale, 17 * scale);
          g.fillStyle(0x2e6747, 1).fillCircle(x - 8 * scale, y - 18 * scale, 11 * scale);
          g.fillStyle(0x447d54, .9).fillCircle(x + 8 * scale, y - 16 * scale, 10 * scale);
        }
      } else if (type === 'rock') {
        g.fillStyle(0x172a30, .35).fillEllipse(x + 2, y + 8, 38 * scale, 14 * scale);
        g.fillStyle(0x62716d, 1).fillPoints([{x:x-16*scale,y:y+4*scale},{x:x-12*scale,y:y-11*scale},{x:x+2*scale,y:y-20*scale},{x:x+16*scale,y:y-5*scale},{x:x+20*scale,y:y+7*scale}], true);
        g.lineStyle(1, 0xb1b9ab, .45).lineBetween(x - 8 * scale, y - 6 * scale, x + 3 * scale, y - 14 * scale);
      } else if (type === 'crystal') {
        g.fillStyle(0x377f9c, .9).fillPoints([{x:x,y:y-27*scale},{x:x+12*scale,y:y+6*scale},{x:x,y:y+15*scale},{x:x-10*scale,y:y+5*scale}], true);
        g.fillStyle(0x9adce5, .8).fillPoints([{x:x,y:y-27*scale},{x:x+2*scale,y:y+2*scale},{x:x-10*scale,y:y+5*scale}], true);
      } else if (type === 'ruin') {
        g.fillStyle(0x455152, 1).fillRect(x - 19 * scale, y - 20 * scale, 10 * scale, 42 * scale);
        g.fillStyle(0x69736c, 1).fillRect(x + 9 * scale, y - 20 * scale, 10 * scale, 42 * scale);
        g.fillStyle(0x8a8b78, 1).fillRect(x - 24 * scale, y - 25 * scale, 48 * scale, 8 * scale);
        g.fillStyle(0x1c3036, 1).fillRect(x - 7 * scale, y - 14 * scale, 14 * scale, 36 * scale);
      }
    }
  }

  drawCommandBase(g) {
    const [x, y] = this.path[this.path.length - 1];
    g.fillStyle(0x101f2a, 1).fillRoundedRect(x - 47, y - 48, 88, 94, 8);
    g.fillStyle(0x294757, 1).fillRect(x - 35, y - 38, 64, 76);
    g.lineStyle(3, this.battlefield.palette.accent, 1).strokeRoundedRect(x - 47, y - 48, 88, 94, 8);
    g.fillStyle(0xd7ad62, 1).fillTriangle(x - 44, y - 38, x - 3, y - 70, x + 37, y - 38);
    g.fillStyle(0x0b1a25, 1).fillRect(x - 11, y + 3, 22, 35);
    g.fillStyle(0xe2c27f, 1).fillCircle(x - 3, y - 17, 8);
    this.add.text(x - 3, y + 54, 'COMMAND BASE', { fontSize: '9px', color: '#f1d9ad', fontStyle: 'bold' }).setOrigin(.5).setDepth(4);
  }

  makeHud() {
    const ink = 0x071522;
    const trim = 0xd7b477;
    this.add.rectangle(W / 2, 34, W, 68, ink, .98).setDepth(30);
    this.add.rectangle(W / 2, 67, W, 2, trim, .52).setDepth(30);
    this.add.rectangle(16, 34, 3, 34, trim, .95).setDepth(31);

    this.hTitle = this.add.text(28, 12, this.mode === 'endless' ? 'ENDLESS DEFENCE' : this.battlefield.title.toUpperCase(), {
      fontSize: '12px', color: '#e7c887', fontStyle: 'bold', letterSpacing: 1
    }).setDepth(31);
    this.hMode = this.add.text(28, 34, this.mode === 'endless' ? 'SURVIVAL OPERATION' : `CAMPAIGN 0${this.battlefield.number}  ·  ${this.battlefield.biome.toUpperCase()}`, {
      fontSize: '8px', color: '#9fb4bd', fontStyle: 'bold', letterSpacing: .8
    }).setDepth(31);

    const metric = (x, label, value, color, width = 94) => {
      this.add.rectangle(x + width / 2, 31, width, 40, 0x102638, .94).setStrokeStyle(1, 0x557181, .62).setDepth(31);
      this.add.text(x + 9, 15, label, { fontSize: '7px', color: '#8fa8b4', fontStyle: 'bold', letterSpacing: 1 }).setDepth(32);
      return this.add.text(x + 9, 34, value, { fontSize: '13px', color, fontStyle: 'bold' }).setDepth(32);
    };
    this.hWave = metric(265, 'WAVE', '0', '#edf3fa', 72);
    this.hScore = metric(344, 'SCORE', '0', '#c7d6df', 94);
    this.hCredits = metric(445, 'GOLD', String(this.credits), '#e7c887', 92);
    this.hLives = metric(544, 'BASE', String(this.lives), '#e69b91', 82);

    this.waveButton = this.add.rectangle(790, 32, 148, 42, trim).setStrokeStyle(1, 0xf1d39a).setInteractive({ useHandCursor: true }).setDepth(32);
    this.waveButtonText = this.add.text(790, 32, 'START WAVE 1', { fontSize: '10px', color: '#101a20', fontStyle: 'bold', letterSpacing: .6 }).setOrigin(.5).setDepth(33);
    this.waveButton.on('pointerdown', () => this.startWave());
    this.pauseButton = this.add.rectangle(930, 32, 112, 42, 0x1b3447).setStrokeStyle(1, 0x7995a5).setInteractive({ useHandCursor: true }).setDepth(32);
    this.pauseButtonText = this.add.text(930, 32, 'Ⅱ  PAUSE', { fontSize: '10px', color: '#edf3f6', fontStyle: 'bold' }).setOrigin(.5).setDepth(33);
    this.pauseButton.on('pointerdown', () => this.togglePause());

    this.hWaveStatus = this.add.text(265, 56, 'FIELD READY', { fontSize: '7px', color: '#9fb4bd', fontStyle: 'bold', letterSpacing: .7 }).setDepth(33);
    this.hWaveProgress = this.add.graphics().setDepth(32);
    this.hHostiles = this.add.text(735, 56, 'HOSTILES 0', { fontSize: '8px', color: '#e6a69a', fontStyle: 'bold' }).setOrigin(1, 0).setDepth(33);
    this.notice = this.add.text(W / 2, 78, '', {
      fontSize: '10px', color: '#f0d7aa', backgroundColor: '#0b1a28', padding: { x: 12, y: 6 },
      fontStyle: 'bold', letterSpacing: .8
    }).setOrigin(.5, 0).setDepth(30);
    this.updateCombatHud();
  }

  updateCombatHud() {
    if (!this.hWaveProgress) return;
    const total = Math.max(0, this.wavePlan?.count || 0);
    const remaining = this.spawnQueue.length + this.enemies.filter(enemy => enemy.alive).length;
    const resolved = total > 0 ? Math.max(0, Math.min(total, total - remaining)) : 0;
    const progress = total > 0 ? resolved / total : 0;
    const barX = 265;
    const barY = 69;
    const barWidth = 440;
    this.hWaveProgress.clear();
    this.hWaveProgress.fillStyle(0x294351, .95).fillRoundedRect(barX, barY, barWidth, 4, 2);
    if (progress > 0) this.hWaveProgress.fillStyle(0xd7b477, 1).fillRoundedRect(barX, barY, Math.max(3, barWidth * progress), 4, 2);
    const hostileCount = this.enemies.filter(enemy => enemy.alive).length + this.spawnQueue.length;
    this.hHostiles?.setText(this.waveActive ? `HOSTILES ${hostileCount}` : 'HOSTILES 0');
    this.hWaveStatus?.setText(this.waveActive
      ? `WAVE PROGRESS  ${resolved}/${total}`
      : this.ended ? 'OPERATION COMPLETE' : 'FIELD READY  ·  DEFENCES MAY BE BUILT');
    this.hWave?.setText(String(this.wave));
    this.hScore?.setText(this.score.toLocaleString());
    this.hCredits?.setText(String(this.credits));
    this.hLives?.setText(String(this.lives));
  }

  makePads() {
    this.battlefield.pads.forEach(([x, y]) => {
      const pad = { x, y, built: false, ring: null, core: null, plus: null, label: null, zone: null };
      this.createPadVisual(pad);
      this.pads.push(pad);
    });
  }

  createPadVisual(pad) {
    pad.ring = this.add.circle(pad.x, pad.y, 23, 0x071b25, .72).setStrokeStyle(2, 0xe5c985, .92).setDepth(6);
    pad.core = this.add.circle(pad.x, pad.y, 15, 0x214b50, .98).setStrokeStyle(2, 0x9fc9b6, .9).setDepth(7);
    pad.plus = this.add.text(pad.x, pad.y - 2, '+', { fontSize: '21px', color: '#fff0c9', fontStyle: 'bold', stroke: '#102638', strokeThickness: 3 }).setOrigin(.5).setDepth(8);
    pad.label = this.add.text(pad.x, pad.y + 28, 'BUILD', { fontSize: '7px', color: '#f5e6bf', fontStyle: 'bold', stroke: '#102638', strokeThickness: 3, letterSpacing: 0.5 }).setOrigin(.5).setDepth(8);
    pad.zone = this.add.zone(pad.x, pad.y, 54, 54).setInteractive({ useHandCursor: true }).setDepth(12);
    pad.zone.on('pointerdown', () => this.openBuildMenu(pad));
  }

  clearPanel() {
    this.panelObjects.forEach(object => object?.destroy());
    this.panelObjects = [];
  }

  panelObject(object) {
    object.setDepth(50);
    this.panelObjects.push(object);
    return object;
  }

  panelText(x, y, text, style = {}) {
    return this.panelObject(this.add.text(x, y, text, {
      fontSize: '12px', color: '#edf3fa', backgroundColor: '#183246', padding: { x: 9, y: 7 },
      align: 'center', ...style
    }).setOrigin(.5));
  }

  panelButton(x, y, width, height, label, callback, color = 0x25465a, textColor = '#edf3fa') {
    const button = this.panelObject(this.add.rectangle(x, y, width, height, color).setStrokeStyle(1, 0x8ca9b6).setInteractive({ useHandCursor: true }));
    this.panelText(x, y, label, { fontSize: '11px', color: textColor, backgroundColor: 'rgba(0,0,0,0)', fontStyle: 'bold' });
    button.on('pointerdown', callback);
    return button;
  }

  panelBox(width = 570, height = 300, y = 300) {
    this.panelObject(this.add.rectangle(W / 2, y, width, height, 0x071522, .98).setStrokeStyle(2, 0xd7ad62));
  }

  openBuildMenu(pad) {
    if (this.ended || this.isPaused || this.waveActive || pad.built) return;
    this.clearPanel();
    this.panelBox(650, 390, 300);
    this.panelText(500, 115, 'SELECT A DEFENCE TOWER', { fontSize: '18px', color: '#e7c887', backgroundColor: '#102638', fontStyle: 'bold' });
    TOWER_IDS.forEach((id, index) => {
      const definition = TOWER_DEFINITIONS[id];
      const unlocked = isTowerUnlocked(id);
      const requirement = getTowerUnlockRequirement(id);
      const x = index % 2 === 0 ? 350 : 650;
      const y = 195 + Math.floor(index / 2) * 90;
      const canBuy = unlocked && canAffordTower(this.credits, id);
      const detail = unlocked ? `${definition.role}\nDMG ${definition.damage}  ·  RANGE ${definition.range}` : `LOCKED · ${requirement}`;
      this.panelButton(x, y, 260, 82,
        `${definition.name.toUpperCase()}  ·  ${unlocked ? definition.cost + ' GOLD' : 'LOCKED'}\n${detail}`,
        () => { if (unlocked) this.buildTower(pad, id); }, canBuy ? 0x1c4050 : 0x303941, canBuy ? '#edf3fa' : '#8f9ba2');
    });
    this.panelButton(500, 455, 140, 34, 'CLOSE', () => this.clearPanel(), 0x5a4034);
  }

  buildTower(pad, typeId) {
    if (!pad || pad.built || this.ended || this.isPaused || this.waveActive) return;
    const definition = TOWER_DEFINITIONS[typeId];
    if (!isTowerUnlocked(typeId)) {
      this.setNotice(`TOWER LOCKED · ${getTowerUnlockRequirement(typeId) || 'UNAVAILABLE'}`);
      return;
    }
    if (!canAffordTower(this.credits, typeId)) {
      this.setNotice('NOT ENOUGH GOLD');
      return;
    }
    this.credits -= definition.cost;
    this.playAudioCue('build');
    pad.built = true;
    [pad.ring, pad.core, pad.plus, pad.zone].forEach(object => object?.destroy());
    const tower = createTowerState(typeId, pad.x, pad.y);
    tower.pad = pad;
    tower.cool = 0;
    tower.blockedEnemy = null;
    tower.visual = this.drawTower(tower);
    this.turrets.push(tower);
    recordProgressEvent({ type: 'tower-built', towerId: typeId });
    this.clearPanel();
    this.setNotice(`${definition.name.toUpperCase()} DEPLOYED`);
    this.refreshHud();
  }

  drawTower(tower) {
    const definition = TOWER_DEFINITIONS[tower.typeId];
    const color = definition.color;
    const container = this.add.container(tower.x, tower.y).setDepth(12);
    const shadow = this.add.ellipse(1, 13, 43, 17, 0x000000, .32);
    const platform = this.add.circle(0, 5, 19, 0x152b38).setStrokeStyle(3, 0xd3b778);
    const body = this.add.rectangle(0, -2, 22, 24, color).setStrokeStyle(2, 0x15212a);
    const roof = this.add.graphics();
    const detail = this.add.graphics();
    if (tower.typeId === 'marksman') {
      roof.fillStyle(0x315e50, 1).fillTriangle(-15, -12, 0, -29, 15, -12);
      detail.lineStyle(2, 0xd9e2cf, .8).lineBetween(-7, -1, 7, -1).lineBetween(0, -9, 0, 7);
    } else if (tower.typeId === 'artillery') {
      roof.fillStyle(0x6d5140, 1).fillRoundedRect(-15, -13, 30, 9, 3);
      detail.lineStyle(2, 0xf2c08b, .9).strokeCircle(0, -1, 7);
      detail.fillStyle(0x3b3029, 1).fillCircle(0, -1, 3);
    } else if (tower.typeId === 'frost') {
      roof.fillStyle(0x3b7386, 1).fillTriangle(-16, -13, 0, -34, 16, -13);
      detail.fillStyle(0xbceefa, .95).fillPoints([{x:0,y:-27},{x:7,y:-5},{x:0,y:5},{x:-7,y:-5}], true);
      detail.lineStyle(2, 0xc8f4ff, .8).strokeCircle(0, -5, 13);
    } else if (tower.typeId === 'tesla') {
      roof.fillStyle(0x6c5b32, 1).fillRect(-12, -13, 24, 8);
      detail.lineStyle(3, 0xffe79b, .95).lineBetween(0, -30, -7, -14).lineBetween(-7, -14, 7, -6).lineBetween(7, -6, 0, 8);
      detail.fillStyle(0xf6dc83, 1).fillCircle(0, -28, 5);
    } else if (tower.typeId === 'arcane') {
      roof.fillStyle(0x51447c, 1).fillTriangle(-16, -13, 0, -33, 16, -13);
      detail.fillStyle(0xc7b8ff, .95).fillPoints([{x:0,y:-23},{x:8,y:-5},{x:0,y:5},{x:-8,y:-5}], true);
      detail.lineStyle(2, 0xd6ccff, .75).strokeCircle(0, -5, 14);
    } else {
      roof.fillStyle(0x456d4c, 1).fillTriangle(-16, -13, 0, -30, 16, -13);
      detail.fillStyle(0xe3c27c, 1).fillRect(8, -27, 3, 18);
      detail.fillStyle(0xa74e43, 1).fillTriangle(11, -26, 25, -22, 11, -16);
      detail.fillStyle(0xe4d3a8, 1).fillRect(-4, -7, 8, 13);
    }
    const barrel = this.add.rectangle(8, -7, tower.typeId === 'artillery' ? 26 : 21, tower.typeId === 'artillery' ? 9 : 6, 0xe1d2ad).setOrigin(.12, .5).setStrokeStyle(1, 0x30353a);
    container.add([shadow, platform, body, roof, detail, barrel]);
    if (tower.typeId === 'barracks') {
      const soldier = this.add.container(24, 2);
      soldier.add([this.add.circle(0, 1, 7, 0x9bc18a).setStrokeStyle(1, 0x283d33), this.add.circle(0, -5, 4, 0xe6c98d), this.add.rectangle(5, 3, 9, 3, 0xd3c69d)]);
      container.add(soldier);
    }
    if (tower.level >= 2) {
      container.add(this.add.circle(0, -25, 3, 0xf3d58c));
      container.add(this.add.circle(-10, 11, 2, 0xf3d58c));
      container.add(this.add.circle(10, 11, 2, 0xf3d58c));
    }
    if (tower.specialisation) {
      container.add(this.add.star(0, -34, 4, 3, 7, 0xf4d58c));
    }
    const hitZone = this.add.zone(tower.x, tower.y, 48, 48).setInteractive({ useHandCursor: true }).setDepth(25);
    hitZone.on('pointerdown', () => this.openTowerMenu(tower));
    return { container, barrel, hitZone };
  }

  refreshTowerVisual(tower) {
    tower.visual?.container?.destroy();
    tower.visual?.hitZone?.destroy();
    tower.visual = this.drawTower(tower);
  }

  openTowerMenu(tower) {
    if (this.ended || this.isPaused || this.waveActive) return;
    this.clearPanel();
    const definition = TOWER_DEFINITIONS[tower.typeId];
    const stats = getTowerStats(tower);
    const rangeCircle = this.add.circle(tower.x, tower.y, stats.range, 0xd7ad62, .055).setStrokeStyle(1, definition.color, .72).setDepth(5);
    this.panelObjects.push(rangeCircle);
    this.panelBox(560, 330, 300);
    this.panelText(500, 167, `${definition.fullName.toUpperCase()}  ·  LEVEL ${tower.level}`, { fontSize: '17px', color: '#e7c887', backgroundColor: '#102638', fontStyle: 'bold' });
    this.panelText(500, 207, `DAMAGE ${stats.damage.toFixed(1)}   RANGE ${Math.round(stats.range)}   ATTACK ${stats.fireRate.toFixed(2)}s`, { fontSize: '11px', backgroundColor: '#102638' });
    if (tower.level === 1) {
      const cost = getUpgradeCost(tower);
      this.panelButton(500, 275, 300, 44, `UPGRADE TO LEVEL 2  ·  ${cost} GOLD`, () => this.upgrade(tower), this.credits >= cost ? 0x24513e : 0x303941, this.credits >= cost ? '#edf3fa' : '#9aa4aa');
    } else if (tower.level === 2) {
      const choices = TOWER_SPECIALISATIONS[tower.typeId] || [];
      choices.forEach((choice, index) => this.panelButton(500, 265 + index * 60, 380, 48,
        `${choice.name.toUpperCase()}\n${choice.description}`, () => this.specialise(tower, choice.id), 0x244455));
    } else {
      this.panelText(500, 277, `SPECIALISATION: ${(tower.specialisation || '').toUpperCase()}`, { color: '#e7c887', backgroundColor: '#102638' });
    }
    const sellY = tower.level === 2 ? 405 : 385;
    this.panelButton(500, sellY, 180, 38, `SELL  ·  +${getSellRefund(tower)} GOLD`, () => this.sellTower(tower), 0x704033);
    this.panelButton(500, 445, 110, 30, 'CLOSE', () => this.clearPanel(), 0x334b5b);
  }

  upgrade(tower) {
    const cost = getUpgradeCost(tower);
    if (cost === null || this.credits < cost) {
      this.setNotice('NOT ENOUGH GOLD TO UPGRADE');
      return;
    }
    this.credits -= cost;
    Object.assign(tower, upgradeTower(tower));
    this.playAudioCue('upgrade');
    this.clearPanel();
    this.refreshTowerVisual(tower);
    this.openTowerMenu(tower);
    this.refreshHud();
  }

  specialise(tower, specialisationId) {
    const cost = getUpgradeCost(tower);
    if (cost === null || this.credits < cost) {
      this.setNotice('NOT ENOUGH GOLD TO SPECIALISE');
      return;
    }
    const next = specialiseTower(tower, specialisationId);
    if (!next) return;
    this.credits -= cost;
    Object.assign(tower, next);
    this.playAudioCue('upgrade');
    this.clearPanel();
    this.refreshTowerVisual(tower);
    this.openTowerMenu(tower);
    this.setNotice(`${TOWER_SPECIALISATIONS[tower.typeId].find(choice => choice.id === specialisationId).name.toUpperCase()} SELECTED`);
  }

  sellTower(tower) {
    this.playAudioCue('sell');
    this.credits += getSellRefund(tower);
    tower.visual?.container?.destroy();
    tower.visual?.hitZone?.destroy();
    if (tower.blockedEnemy?.blockedBy === tower) tower.blockedEnemy.blockedBy = null;
    tower.pad.built = false;
    this.createPadVisual(tower.pad);
    this.turrets = this.turrets.filter(item => item !== tower);
    this.clearPanel();
    this.refreshHud();
    this.setNotice('TOWER SOLD · REFUND ADDED');
  }

  startWave() {
    if (this.ended || this.isPaused || this.waveActive) return;
    if (this.mode === 'campaign' && this.wave >= this.battlefield.waves) return;
    this.clearPanel();
    this.wave += 1;
    this.playAudioCue('wave');
    this.wavePlan = createWavePlan(this.wave, this.mode, this.campaignId);
    this.activePath = getBattlefieldRoute(this.battlefield, this.environment, this.wave);
    this.drawActiveRoute();
    this.spawnQueue = buildSpawnQueue(this.wavePlan);
    this.spawnTimer = .55;
    this.weather = getWeatherForWave(this.environment, this.wave);
    this.weatherOverlay?.setFillStyle(this.weather.tint, this.weather.alpha);
    this.waveActive = true;
    this.waveButtonText.setText('WAVE ACTIVE');
    this.waveButton.setFillStyle(0x344554);
    this.setNotice(`${this.wavePlan.eventLabel}  ·  ${this.weather.label}  ·  ${this.wavePlan.count} HOSTILES INBOUND`);
    this.refreshHud();
  }

  spawnEnemy(typeId, position = null, summoned = false) {
    const baseDefinition = ENEMY_DEFINITIONS[typeId] || ENEMY_DEFINITIONS.infantry;
    const isBoss = typeId === 'boss';
    const isMiniBoss = Boolean(baseDefinition.miniBoss);
    const definition = isBoss ? { ...baseDefinition, ...this.battlefield.boss, name: this.battlefield.boss.name, layer: 'ground' } : baseDefinition;
    const enemyPath = this.activePath || this.path;
    const [startX, startY] = enemyPath[0];
    const x = position?.x ?? startX;
    const y = position?.y ?? startY;
    const scale = this.wavePlan?.healthScale || 1;
    const healthScale = getSpawnHealthScale({ waveHealthScale: scale, difficultyMultiplier: this.difficulty?.healthMultiplier || 1, isBoss, isMiniBoss });
    const hp = Math.max(1, Math.ceil(definition.health * healthScale));
    const defensiveStats = getEnemyDefensiveStats(definition, healthScale);
    const enemy = {
      typeId, definition, x, y,
      hp, maxHp: hp,
      speed: definition.speed * (this.wavePlan?.speedScale || 1),
      path: enemyPath,
      pathIndex: position?.pathIndex ?? 1,
      alive: true,
      isBoss,
      isMiniBoss,
      summoned,
      bossAbilityTimer: isMiniBoss ? 5 : 6,
      supportTimer: 1.4,
      regenTimer: 1.1,
      shieldHp: defensiveStats.shieldHp,
      regenAmount: defensiveStats.regenAmount,
      healAmount: defensiveStats.healAmount,
      raiderAbilityTimer: 3,
      slowTimer: 0,
      hazardTimer: 0,
      speedBoostTimer: 0,
      armorBoostTimer: 0,
      blockedBy: null,
      visual: null
    };
    enemy.visual = this.drawEnemy(enemy);
    this.enemies.push(enemy);
    return enemy;
  }

  drawEnemy(enemy) {
    const isBoss = enemy.isBoss;
    const isMiniBoss = enemy.isMiniBoss;
    const radius = isBoss ? 24 : isMiniBoss ? 19 : enemy.typeId === 'elite' ? 16 : 11;
    const container = this.add.container(0, 0).setDepth(enemy.definition.layer === 'air' ? 24 : 18);
    const shadow = this.add.ellipse(0, 13, radius * 2.3, radius * .85, 0x000000, .28);
    const color = enemy.definition.color || 0xc85c58;
    const body = this.add.circle(0, 0, radius, color).setStrokeStyle(isBoss || isMiniBoss ? 3 : 2, isBoss || isMiniBoss ? 0xf0d394 : 0x263440);
    const detail = this.add.graphics();
    if (enemy.typeId === 'scout') {
      detail.fillStyle(0x3a3030, 1).fillTriangle(-6, 5, 0, -8, 7, 5);
    } else if (enemy.typeId === 'armored' || enemy.typeId === 'elite' || isBoss || isMiniBoss) {
      detail.lineStyle(isBoss ? 3 : 2, 0xe7d5b1, .85).strokeCircle(0, 0, radius - 4);
      detail.fillStyle(0x293642, .8).fillRect(-4, -2, 8, 4);
      if (isBoss || isMiniBoss) {
        detail.fillStyle(0xe2c27f, 1).fillTriangle(-16, -radius + 8, -9, -radius - 8, -2, -radius + 8);
        detail.fillStyle(0xe2c27f, 1).fillTriangle(2, -radius + 8, 9, -radius - 8, 16, -radius + 8);
      }
    } else if (enemy.typeId === 'flyer') {
      detail.lineStyle(3, 0xd6c7f3, .9).lineBetween(-18, 0, -7, -4).lineBetween(18, 0, 7, -4);
      detail.fillStyle(0xe6def8, 1).fillTriangle(-5, 7, 0, -10, 6, 7);
    } else if (enemy.typeId === 'shieldbearer') {
      detail.lineStyle(3, 0xc9edf4, .95).strokeCircle(0, 0, radius + 5);
      detail.fillStyle(0xd4e9ef, .9).fillRect(-3, -7, 6, 14);
    } else if (enemy.typeId === 'regenerator') {
      detail.lineStyle(2, 0xe4f2d5, .9).strokeCircle(0, 0, radius - 3);
      detail.fillStyle(0xe4f2d5, 1).fillRect(-2, -7, 4, 14);
      detail.fillRect(-7, -2, 14, 4);
    } else if (enemy.typeId === 'support') {
      detail.lineStyle(3, 0xe2f1d9, 1).lineBetween(-7, 0, 7, 0).lineBetween(0, -7, 0, 7);
    } else {
      detail.fillStyle(0xe8d8bd, 1).fillCircle(0, -3, 3);
      detail.fillStyle(0x293642, .8).fillRect(-5, 5, 10, 3);
    }
    container.add([shadow, body, detail]);
    const barWidth = isBoss ? 68 : isMiniBoss ? 56 : 34;
    const barY = isBoss ? -radius - 14 : isMiniBoss ? -radius - 12 : -radius - 10;
    const barHeight = isBoss || isMiniBoss ? 7 : 5;
    const barBack = this.add.rectangle(enemy.x, enemy.y + (enemy.definition.layer === 'air' ? -24 : 0) + barY, barWidth, barHeight, 0x351f25).setDepth(27);
    const bar = this.add.rectangle(enemy.x - barWidth / 2, enemy.y + (enemy.definition.layer === 'air' ? -24 : 0) + barY, barWidth, barHeight, isBoss || isMiniBoss ? 0xf0c66d : 0xe87968).setOrigin(0, .5).setDepth(28);
    const label = isBoss || isMiniBoss ? this.add.text(enemy.x, enemy.y - radius - 28, enemy.definition.name.toUpperCase(), { fontSize: '8px', color: '#f3d69b', fontStyle: 'bold' }).setOrigin(.5).setDepth(29) : null;
    const visual = { container, barBack, bar, label, barWidth, barY };
    this.positionEnemyVisual(enemy, visual);
    return visual;
  }

  positionEnemyVisual(enemy, visual) {
    const offsetY = enemy.definition.layer === 'air' ? -28 : 0;
    visual.container.setPosition(enemy.x, enemy.y + offsetY);
    visual.barBack.setPosition(enemy.x, enemy.y + offsetY + visual.barY);
    visual.bar.setPosition(enemy.x - visual.barWidth / 2, enemy.y + offsetY + visual.barY);
    visual.bar.width = Math.max(0, visual.barWidth * enemy.hp / enemy.maxHp);
    if (visual.label) visual.label.setPosition(enemy.x, enemy.y - 53);
  }

  update(delta) {
    if (this.ended || this.isPaused) return;
    const dt = Math.min(delta / 1000, .05);
    this.updateSpawning(dt);
    this.updateEnemies(dt);
    if (this.ended) return;
    this.updateTowers(dt);
    if (this.waveActive && this.spawnQueue.length === 0 && this.enemies.length === 0) this.completeWave();
  }

  updateSpawning(dt) {
    if (!this.waveActive || this.spawnQueue.length === 0) return;
    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;
    const next = this.spawnQueue.shift();
    this.spawnEnemy(next.typeId);
    this.spawnTimer = this.wavePlan.spawnInterval;
    if (this.spawnQueue.length === 0) this.setNotice('ALL ENEMIES DEPLOYED · ELIMINATE THE REMAINING HOSTILES');
  }

  updateEnemies(dt) {
    for (const enemy of [...this.enemies]) {
      if (!enemy.alive) continue;
      this.updateEnemyAbilities(enemy, dt);
      if (enemy.blockedBy && enemy.blockedBy.blockedEnemy === enemy) continue;
      if (enemy.blockedBy) enemy.blockedBy = null;

      const hazardEffect = getHazardEffectAt(this.environment.hazards, enemy.x, enemy.y);
      if (hazardEffect.damage > 0) {
        enemy.hazardTimer -= dt;
        if (enemy.hazardTimer <= 0) {
          enemy.hazardTimer = .8;
          enemy.hp -= hazardEffect.damage;
          if (enemy.hp <= 0) { this.defeatEnemy(enemy); continue; }
          this.positionEnemyVisual(enemy, enemy.visual);
        }
      }
      let distanceLeft = enemy.speed * (this.weather?.speedMultiplier || 1) * hazardEffect.slowMultiplier * (enemy.slowTimer > 0 ? .58 : 1) * (enemy.speedBoostTimer > 0 ? 1.35 : 1) * dt;
      enemy.slowTimer = Math.max(0, enemy.slowTimer - dt);
      enemy.speedBoostTimer = Math.max(0, enemy.speedBoostTimer - dt);
      enemy.armorBoostTimer = Math.max(0, enemy.armorBoostTimer - dt);
      const enemyPath = enemy.path || this.activePath || this.path;
      while (distanceLeft > 0 && enemy.pathIndex < enemyPath.length) {
        const point = enemyPath[enemy.pathIndex];
        const dx = point[0] - enemy.x;
        const dy = point[1] - enemy.y;
        const distance = Math.hypot(dx, dy);
        if (distance <= distanceLeft + .5) {
          enemy.x = point[0];
          enemy.y = point[1];
          distanceLeft -= distance;
          enemy.pathIndex += 1;
        } else {
          enemy.x += dx / distance * distanceLeft;
          enemy.y += dy / distance * distanceLeft;
          distanceLeft = 0;
        }
      }
      if (enemy.pathIndex >= enemyPath.length) {
        this.removeEnemy(enemy);
        const breach = applyCastleBreach(
          { ...(this.castleState || {}), lives: this.lives },
          enemy.isBoss ? 4 : enemy.isMiniBoss ? 2 : 1
        );
        this.lives = breach.lives;
        if (this.castleState) this.castleState = { ...this.castleState, ...breach };
        this.refreshHud();
        if (this.lives <= 0) this.showDefeat();
        continue;
      }
      this.positionEnemyVisual(enemy, enemy.visual);
    }
  }

  updateEnemyAbilities(enemy, dt) {
    if (enemy.typeId === 'raider') {
      enemy.raiderAbilityTimer -= dt;
      if (enemy.raiderAbilityTimer <= 0) {
        enemy.raiderAbilityTimer = enemy.definition.burstCooldown;
        enemy.speedBoostTimer = enemy.definition.burstDuration;
        this.setNotice('RAIDER · SPRINT BURST');
      }
    }
    if (enemy.typeId === 'regenerator') {
      enemy.regenTimer -= dt;
      if (enemy.regenTimer <= 0) {
        enemy.regenTimer = enemy.definition.regenCooldown;
        enemy.hp = Math.min(enemy.maxHp, enemy.hp + enemy.regenAmount);
        this.positionEnemyVisual(enemy, enemy.visual);
      }
    }
    if (enemy.typeId === 'support') {
      enemy.supportTimer -= dt;
      if (enemy.supportTimer <= 0) {
        enemy.supportTimer = 1.4;
        this.enemies.forEach(ally => {
          if (ally !== enemy && ally.alive && Math.hypot(ally.x - enemy.x, ally.y - enemy.y) <= enemy.definition.healRadius) {
            ally.hp = Math.min(ally.maxHp, ally.hp + enemy.healAmount);
            this.positionEnemyVisual(ally, ally.visual);
          }
        });
      }
    }
    if (!enemy.isBoss && !enemy.isMiniBoss) return;
    enemy.bossAbilityTimer -= dt;
    if (enemy.bossAbilityTimer > 0) return;
    enemy.bossAbilityTimer = enemy.isMiniBoss ? 8 : 7;
    const ability = enemy.definition.ability;
    if ((ability === 'reinforce' || ability === 'summon') && this.enemies.length < 52) {
      const summonCount = enemy.isMiniBoss ? 2 : ability === 'reinforce' ? 3 : 2;
      for (let i = 0; i < summonCount; i += 1) {
        this.spawnEnemy('scout', { x: enemy.x - 12 * (i + 1), y: enemy.y, pathIndex: enemy.pathIndex }, true);
      }
      this.setNotice(`${enemy.definition.name.toUpperCase()} ${enemy.definition.abilityLabel.toUpperCase()}`);
    } else if (ability === 'heal') {
      this.enemies.forEach(ally => {
        if (ally !== enemy && ally.alive && Math.hypot(ally.x - enemy.x, ally.y - enemy.y) < (enemy.isMiniBoss ? 105 : 135)) {
          ally.hp = Math.min(ally.maxHp, ally.hp + ally.maxHp * (enemy.isMiniBoss ? .07 : .12));
          this.positionEnemyVisual(ally, ally.visual);
        }
      });
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + enemy.maxHp * (enemy.isMiniBoss ? .02 : .035));
      this.positionEnemyVisual(enemy, enemy.visual);
      this.setNotice(`${enemy.definition.name.toUpperCase()} · RESTORATION PULSE`);
    } else if (ability === 'armor') {
      enemy.armorBoostTimer = enemy.isMiniBoss ? 2.5 : 3.5;
      this.setNotice(`${enemy.definition.name.toUpperCase()} · ARMOURED SHELL`);
    } else if (ability === 'frost') {
      enemy.speedBoostTimer = 2.8;
      this.setNotice('FROST WYRM · GLACIAL SURGE');
    }
  }

  updateTowers(dt) {
    for (const tower of this.turrets) {
      const definition = TOWER_DEFINITIONS[tower.typeId];
      const stats = getTowerStats(tower);
      tower.cool = Math.max(0, tower.cool - dt);
      if (tower.typeId === 'barracks') {
        this.updateBarracks(tower, stats);
        continue;
      }
      const weatherRange = stats.range * (this.weather?.rangeMultiplier || 1);
      const target = selectNearestTarget(tower, this.enemies, { ...definition, range: weatherRange }, ENEMY_DEFINITIONS);
      if (!target) continue;
      tower.visual.barrel.rotation = Phaser.Math.Angle.Between(tower.x, tower.y, target.x, target.y);
      if (tower.cool <= 0) this.fireTower(tower, target, stats, definition);
    }
  }

  updateBarracks(tower, stats) {
    const blockRange = 64;
    let target = tower.blockedEnemy;
    if (!target || !target.alive || Math.hypot(target.x - tower.x, target.y - tower.y) > blockRange + 12) {
      if (target?.blockedBy === tower) target.blockedBy = null;
      tower.blockedEnemy = null;
      target = this.enemies.find(enemy => enemy.alive && enemy.definition.layer === 'ground' && !enemy.blockedBy && Math.hypot(enemy.x - tower.x, enemy.y - tower.y) <= blockRange) || null;
      if (target) {
        tower.blockedEnemy = target;
        target.blockedBy = tower;
      }
    }
    if (!target) return;
    tower.visual.barrel.rotation = Phaser.Math.Angle.Between(tower.x, tower.y, target.x, target.y);
    if (tower.cool <= 0) {
      tower.cool = stats.fireRate;
      this.hitEnemy(target, tower, stats.damage, 'physical');
    }
  }

  fireTower(tower, target, stats, definition) {
    tower.cool = stats.fireRate;
    const projectileColor = definition.color;
    const projectile = this.add.circle(tower.x, tower.y - 9, tower.typeId === 'artillery' ? 6 : 4, projectileColor).setStrokeStyle(1, 0xf1dfbd).setDepth(26);
    const destination = { x: target.x, y: target.y - (target.definition.layer === 'air' ? 28 : 0) };
    this.tweens.add({
      targets: projectile,
      x: destination.x,
      y: destination.y,
      duration: tower.typeId === 'artillery' ? 320 : 170,
      onComplete: () => {
        projectile.destroy();
        if (this.ended || !target.alive) return;
        if (tower.typeId === 'artillery') {
          const radius = Math.max(40, stats.splashRadius || 62);
          const blast = this.add.circle(target.x, target.y, radius * .45, 0xe3a15d, .3).setStrokeStyle(2, 0xf5d5a0, .75).setDepth(25);
          this.tweens.add({ targets: blast, scale: 1.6, alpha: 0, duration: 260, onComplete: () => blast.destroy() });
          this.enemies.filter(enemy => enemy.alive && isTargetable(definition, enemy.definition) && Math.hypot(enemy.x - target.x, enemy.y - target.y) <= radius)
            .forEach(enemy => this.hitEnemy(enemy, tower, stats.damage, definition.damageType));
        } else if (tower.typeId === 'tesla') {
          this.hitEnemy(target, tower, stats.damage, definition.damageType);
          const chainCount = stats.chainCount || definition.chainCount || 2;
          const chained = this.enemies.filter(enemy => enemy !== target && enemy.alive && Math.hypot(enemy.x - target.x, enemy.y - target.y) <= 86)
            .sort((a, b) => Math.hypot(a.x - target.x, a.y - target.y) - Math.hypot(b.x - target.x, b.y - target.y)).slice(0, chainCount);
          chained.forEach(enemy => {
            const arc = this.add.line(0, 0, target.x, target.y, enemy.x, enemy.y, 0xf6dc83, .9).setLineWidth(2).setDepth(27);
            this.time.delayedCall(110, () => arc.destroy());
            this.hitEnemy(enemy, tower, stats.damage * (stats.chainDamage || definition.chainDamage || .65), definition.damageType);
          });
        } else {
          const shatterBonus = tower.typeId === 'frost' && tower.specialisation === 'shatter' && target.slowTimer > 0
            ? (stats.shatterMultiplier || 1.65) : 1;
          this.hitEnemy(target, tower, stats.damage * shatterBonus, definition.damageType);
          if (stats.slow && target.alive) target.slowTimer = Math.max(target.slowTimer || 0, stats.slowDuration || 2.2);
        }
      }
    });
  }

  hitEnemy(enemy, tower, damage, damageType) {
    if (!enemy?.alive) return;
    const armor = enemy.definition.armor + (enemy.armorBoostTimer > 0 ? 4 : 0);
    const stats = tower?.typeId && tower.typeId !== 'castle-archer' ? getTowerStats(tower) : null;
    const critical = stats?.criticalChance && Math.random() < stats.criticalChance ? stats.criticalMultiplier : 1;
    const dealt = calculateDamage({
      baseDamage: damage * critical,
      armor: Math.max(0, armor - (stats?.armorPierce || 0)),
      resistance: enemy.definition.magicResistance,
      damageType
    });
    let remainingDamage = Math.max(.25, dealt);
    if (enemy.shieldHp > 0) {
      const absorbed = Math.min(enemy.shieldHp, remainingDamage);
      enemy.shieldHp -= absorbed;
      remainingDamage -= absorbed;
    }
    enemy.hp -= remainingDamage;
    this.positionEnemyVisual(enemy, enemy.visual);
    if (enemy.hp <= 0) this.defeatEnemy(enemy);
  }

  defeatEnemy(enemy) {
    if (!enemy?.alive) return;
    recordProgressEvent({ type: 'enemy-killed', boss: enemy.isBoss });
    this.score += enemy.definition.score;
    this.credits += enemy.definition.reward;
    this.removeEnemy(enemy);
    this.refreshHud();
  }

  removeEnemy(enemy) {
    enemy.alive = false;
    if (enemy.blockedBy?.blockedEnemy === enemy) enemy.blockedBy.blockedEnemy = null;
    enemy.blockedBy = null;
    [enemy.visual?.container, enemy.visual?.barBack, enemy.visual?.bar, enemy.visual?.label].forEach(object => object?.destroy());
    this.enemies = this.enemies.filter(item => item !== enemy);
  }

  completeWave() {
    this.waveActive = false;
    this.playAudioCue('clear');
    recordProgressEvent({ type: 'wave-cleared', wave: this.wave, mode: this.mode });
    const waveReward = Math.round(this.wavePlan.reward * (this.difficulty?.rewardMultiplier || 1));
    this.credits += waveReward;
    this.refreshHud();
    if (this.mode === 'campaign' && this.wave >= this.battlefield.waves) {
      this.showVictory();
      return;
    }
    this.waveButtonText.setText(`START WAVE ${this.wave + 1}`);
    this.waveButton.setFillStyle(0xd7ad62);
    this.setNotice(`WAVE ${this.wave} CLEARED · +${waveReward} GOLD · PREPARE THE NEXT DEFENCE`);
  }

  refreshHud() {
    this.hWave?.setText(`WAVE ${this.wave}`);
    this.hScore?.setText(`SCORE ${this.score}`);
    this.hCredits?.setText(`GOLD ${this.credits}`);
    this.hLives?.setText(`BASE ${this.lives}`);
    if (this.waveButtonText && !this.waveActive && !this.ended) this.waveButtonText.setText(`START WAVE ${this.wave + 1}`);
  }

  playAudioCue(cue) {
    return playCue(this.sound, cue);
  }

  setNotice(text) {
    if (this.notice?.active) this.notice.setText(text);
  }

  showTutorial() {
    const overlay = this.add.container(W / 2, H / 2).setDepth(90);
    const backdrop = this.add.rectangle(0, 0, W, H, 0x020912, .78).setInteractive();
    const card = this.add.rectangle(0, 0, 540, 330, 0x0b1d2b, .99).setStrokeStyle(2, 0xd7ad62);
    const title = this.add.text(0, -125, 'FIELD MANUAL', { fontSize: '24px', color: '#e7c887', fontStyle: 'bold' }).setOrigin(.5);
    const instructions = this.add.text(-225, -75, '1. Tap an empty build pad to choose a tower.\\n\\n2. Select a tower between waves to upgrade, specialise, or sell it.\\n\\n3. Press START WAVE when your defences are ready.\\n\\n4. Match tower damage types to enemy armour and air units.', { fontSize: '13px', color: '#edf3f6', lineSpacing: 5, wordWrap: { width: 450 } });
    const close = this.add.text(0, 125, 'UNDERSTOOD · DEPLOY', { fontSize: '12px', color: '#101a20', backgroundColor: '#d7ad62', padding: { x: 22, y: 12 }, fontStyle: 'bold' }).setOrigin(.5).setInteractive({ useHandCursor: true });
    close.on('pointerdown', () => { markTutorialSeen(); overlay.destroy(); });
    overlay.add([backdrop, card, title, instructions, close]);
  }

  togglePause() {
    if (this.ended) return;
    if (this.isPaused) this.closePause();
    else this.openPause();
  }

  openPause() {
    if (this.isPaused) return;
    this.isPaused = true;
    this.clearPanel();
    this.pauseObjects = [];
    const add = object => { object.setDepth(60); this.pauseObjects.push(object); return object; };
    add(this.add.rectangle(W / 2, H / 2, W, H, 0x02080e, .8));
    add(this.add.rectangle(W / 2, H / 2, 400, 270, 0x102638, 1).setStrokeStyle(2, 0xd7ad62));
    add(this.add.text(W / 2, 220, 'BATTLE PAUSED', { fontSize: '27px', color: '#e7c887', fontStyle: 'bold' }).setOrigin(.5));
    const resume = add(this.add.text(W / 2, 300, 'RESUME BATTLE', { fontSize: '14px', color: '#101a20', backgroundColor: '#d7ad62', padding: { x: 24, y: 12 }, fontStyle: 'bold' }).setOrigin(.5).setInteractive({ useHandCursor: true }));
    resume.on('pointerdown', () => this.closePause());
    const saveLabel = this.waveActive ? 'SAVE AVAILABLE BETWEEN WAVES' : 'SAVE & RETURN TO OPERATIONS';
    const save = add(this.add.text(W / 2, 355, saveLabel, { fontSize: '12px', color: this.waveActive ? '#82939b' : '#101a20', backgroundColor: this.waveActive ? '#253744' : '#d7ad62', padding: { x: 18, y: 10 }, fontStyle: 'bold' }).setOrigin(.5).setInteractive({ useHandCursor: !this.waveActive }));
    if (!this.waveActive) save.on('pointerdown', () => {
      if (this.saveCurrentGame()) this.scene.start('ModeSelectScene');
      else this.setNotice('SAVE FAILED · BROWSER STORAGE UNAVAILABLE');
    });
    const quit = add(this.add.text(W / 2, 415, 'RETURN TO OPERATIONS', { fontSize: '13px', color: '#edf3f6', backgroundColor: '#29465a', padding: { x: 20, y: 11 }, fontStyle: 'bold' }).setOrigin(.5).setInteractive({ useHandCursor: true }));
    quit.on('pointerdown', () => this.scene.start('ModeSelectScene'));
    this.tweens.pauseAll();
  }

  closePause() {
    this.isPaused = false;
    this.tweens.resumeAll();
    this.pauseObjects.forEach(object => object.destroy());
    this.pauseObjects = [];
  }

  showDefeat() {
    if (this.ended) return;
    this.playAudioCue('defeat');
    this.ended = true;
    this.waveActive = false;
    clearGameSave();
    this.showResultPanel('COMMAND BASE LOST', `FINAL SCORE ${this.score}  ·  REACHED WAVE ${this.wave}`, [
      { label: 'REDEPLOY', callback: () => this.scene.restart({ accessMode: this.accessMode, mode: this.mode, campaignId: this.campaignId }), primary: true },
      { label: 'OPERATIONS', callback: () => this.scene.start('ModeSelectScene') }
    ]);
  }

  showVictory() {
    if (this.ended) return;
    this.playAudioCue('victory');
    recordProgressEvent({ type: 'campaign-completed', campaignId: this.campaignId });
    clearGameSave();
    this.ended = true;
    const next = CAMPAIGNS.find(campaign => campaign.number === this.battlefield.number + 1);
    const actions = [];
    if (next) actions.push({ label: 'NEXT CAMPAIGN', callback: () => this.scene.start('PlayScene', { accessMode: this.accessMode, mode: 'campaign', campaignId: next.id }), primary: true });
    actions.push({ label: 'CAMPAIGN MAP', callback: () => this.scene.start('CampaignMapScene') });
    actions.push({ label: 'MAIN MENU', callback: () => this.scene.start('MainMenuScene') });
    this.showResultPanel('CAMPAIGN COMPLETED', `${this.battlefield.title.toUpperCase()}  ·  SCORE ${this.score}  ·  BASE ${this.lives}`, actions);
  }

  showResultPanel(title, subtitle, actions) {
    this.clearPanel();
    this.add.rectangle(W / 2, H / 2, W, H, 0x02080e, .84).setDepth(70);
    this.add.rectangle(W / 2, H / 2, 560, 330, 0x102638, 1).setStrokeStyle(2, 0xd7ad62).setDepth(71);
    this.add.text(W / 2, 205, title, { fontSize: '27px', color: '#e7c887', fontStyle: 'bold' }).setOrigin(.5).setDepth(72);
    this.add.text(W / 2, 260, subtitle, { fontSize: '12px', color: '#d4e0e7' }).setOrigin(.5).setDepth(72);
    const count = actions.length;
    const width = Math.min(210, 560 / count - 18);
    actions.forEach((action, index) => {
      const x = W / 2 + (index - (count - 1) / 2) * (width + 15);
      const button = this.add.rectangle(x, 355, width, 48, action.primary ? 0xd7ad62 : 0x29465a).setDepth(72).setInteractive({ useHandCursor: true });
      this.add.text(x, 355, action.label, { fontSize: '10px', color: action.primary ? '#101a20' : '#edf3f6', fontStyle: 'bold' }).setOrigin(.5).setDepth(73);
      button.on('pointerdown', action.callback);
    });
  }
}
