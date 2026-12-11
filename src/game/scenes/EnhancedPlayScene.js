import { PlayScene } from './PlayScene.js';
import { TOWER_DEFINITIONS, TOWER_SPECIALISATIONS } from '../data/towers.js';
import { getTowerVisualProfile } from '../data/towerVisuals.js';
import { getTowerStats, getUpgradeCost, specialiseTower, getSellRefund } from '../systems/towerSystem.js';
import { createCastleState, getCastleUpgradeCost, upgradeCastle } from '../systems/castleSystem.js';
import { completeCampaign } from '../systems/campaignProgression.js';
import { clearGameSave } from '../systems/gameSave.js';

export class EnhancedPlayScene extends PlayScene {
  constructor() { super(); }

  create() {
    this.castleState = createCastleState();
    this.castleArt = null;
    this.castleLabel = null;
    this.castleButton = null;
    this.castleArcherCooldown = 0;
    this._frameDelta = 1 / 60;
    super.create();
    const bonusLives = this.difficulty?.livesBonus || 0;
    this.castleState = { ...this.castleState, bonusLives, maxLives: Math.max(1, this.castleState.maxLives + bonusLives), lives: Math.max(1, this.castleState.lives + bonusLives) };
    this.lives = this.castleState.lives;
    this.refreshHud();
    this.addCastleButton();
    if (this.pendingSavedCastle) {
      this.castleState = { ...this.castleState, ...this.pendingSavedCastle };
      this.lives = this.pendingSavedCastle.lives ?? this.lives;
    }
    this.redrawCastle();
  }

  drawCommandBase() {
    // Drawn separately so castle tiers can be replaced without repainting the map.
    this.redrawCastle();
  }

  redrawCastle() {
    if (!this.add || !this.path) return;
    this.castleArt?.destroy();
    this.castleLabel?.destroy();
    const [endX, y] = this.path[this.path.length - 1];
    const x = endX - 20;
    const tier = this.castleState?.tier || 1;
    const g = this.add.graphics().setDepth(14);
    g.fillStyle(0x07131d, .4).fillEllipse(x - 5, y + 36, tier === 3 ? 150 : 112, 26);

    if (tier === 1) {
      g.fillStyle(0x263e49, 1).fillRoundedRect(x - 62, y - 48, 94, 86, 5);
      g.fillStyle(0x718078, 1).fillRoundedRect(x - 54, y - 42, 78, 74, 4);
      g.lineStyle(3, 0xd5ad68, 1).strokeRoundedRect(x - 62, y - 48, 94, 86, 5);
      for (const tx of [x - 57, x + 2]) {
        g.fillStyle(0x425d62, 1).fillRect(tx, y - 67, 27, 90);
        g.fillStyle(0x1c3440, 1).fillTriangle(tx - 4, y - 66, tx + 13, y - 87, tx + 31, y - 66);
        g.fillStyle(0xd5ad68, 1).fillRect(tx + 11, y - 49, 4, 18);
      }
      g.fillStyle(0x10212b, 1).fillRoundedRect(x - 20, y + 1, 27, 31, 3);
    } else if (tier === 2) {
      g.fillStyle(0x1b303b, 1).fillRoundedRect(x - 73, y - 58, 119, 94, 6);
      g.fillStyle(0x78877d, 1).fillRoundedRect(x - 64, y - 50, 101, 80, 4);
      g.lineStyle(4, 0xd5ad68, 1).strokeRoundedRect(x - 73, y - 58, 119, 94, 6);
      for (const tx of [x - 69, x + 12]) {
        g.fillStyle(0x50686c, 1).fillRect(tx, y - 88, 32, 114);
        g.fillStyle(0x263e49, 1).fillTriangle(tx - 4, y - 87, tx + 16, y - 113, tx + 36, y - 87);
        g.fillStyle(0xe0c27f, 1).fillRect(tx + 13, y - 69, 5, 24);
      }
      g.fillStyle(0x132630, 1).fillRoundedRect(x - 22, y - 1, 34, 32, 3);
      g.fillStyle(0xd5ad68, 1).fillRect(x - 4, y - 47, 4, 22);
      for (let i = 0; i < 5; i += 1) g.fillStyle(0x526a6b, 1).fillRect(x - 57 + i * 21, y - 65, 11, 12);
    } else {
      g.fillStyle(0x172b37, 1).fillRoundedRect(x - 88, y - 70, 150, 106, 7);
      g.fillStyle(0x819087, 1).fillRoundedRect(x - 78, y - 61, 130, 90, 5);
      g.lineStyle(4, 0xe0bf7b, 1).strokeRoundedRect(x - 88, y - 70, 150, 106, 7);
      for (const tx of [x - 83, x - 7, x + 35]) {
        g.fillStyle(0x536b70, 1).fillRect(tx, y - 110, 31, 140);
        g.fillStyle(0x263e49, 1).fillTriangle(tx - 4, y - 109, tx + 15, y - 139, tx + 35, y - 109);
        g.fillStyle(0xe3c887, 1).fillRect(tx + 13, y - 88, 5, 25);
      }
      g.fillStyle(0x132630, 1).fillRoundedRect(x - 25, y - 1, 39, 31, 4);
      for (let i = 0; i < 7; i += 1) g.fillStyle(0x5a7273, 1).fillRect(x - 70 + i * 19, y - 78, 10, 13);
      // Archer and bow on the highest battlement.
      g.fillStyle(0x263b35, 1).fillCircle(x - 22, y - 104, 9);
      g.fillStyle(0xd8b477, 1).fillCircle(x - 22, y - 116, 6);
      g.lineStyle(3, 0xe5d6b5, 1).lineBetween(x - 16, y - 105, x + 1, y - 121);
      g.lineStyle(2, 0xe8d8b4, 1).strokeCircle(x + 3, y - 116, 10);
    }
    // Heraldic upgrades make the three castle stages visibly distinct.
    const bannerColor = tier === 1 ? 0x8b5145 : tier === 2 ? 0x3f7180 : 0xb88b45;
    g.fillStyle(0x172a35, 1).fillRect(x - 3, y - 83, 6, 34);
    g.fillStyle(bannerColor, 1).fillPoints([{x:x+3,y:y-81},{x:x+34,y:y-72},{x:x+3,y:y-61}], true);
    g.fillStyle(0xe8d4a7, .9).fillCircle(x + 13, y - 72, 3);
    g.lineStyle(tier === 3 ? 4 : 2, 0xe5c98a, .9).lineBetween(x - 48, y + 25, x + 28, y + 25);
    if (tier >= 2) {
      for (let i = 0; i < (tier === 3 ? 9 : 6); i += 1) {
        const crenelX = x - (tier === 3 ? 66 : 55) + i * (tier === 3 ? 16 : 19);
        g.fillStyle(0xb4b9a6, 1).fillRect(crenelX, y - (tier === 3 ? 76 : 62), 9, 12);
      }
    }
    if (tier === 3) {
      g.lineStyle(3, 0xe7d4a8, .9).strokeCircle(x - 22, y - 104, 13);
      g.fillStyle(0xd8b477, 1).fillCircle(x - 22, y - 104, 4);
      g.lineStyle(2, 0xe8d8b4, 1).lineBetween(x - 22, y - 104, x + 4, y - 122);
    }
    this.castleArt = g;
    this.castleLabel = this.add.text(x - 9, y + 49, tier === 1 ? 'DECENT CASTLE' : tier === 2 ? 'NORMAL CASTLE' : 'BIG CASTLE', {
      fontSize: '9px', color: '#f1d9ad', fontStyle: 'bold', letterSpacing: 1
    }).setOrigin(.5).setDepth(15);
  }

  addCastleButton() {
    this.hLives?.setX(645);
    this.castleButton = this.add.rectangle(750, 30, 48, 40, 0x294b43).setStrokeStyle(1, 0x9dc5a0).setDepth(32).setInteractive({ useHandCursor: true });
    this.add.text(750, 30, 'CASTLE', { fontSize: '7px', color: '#edf3f6', fontStyle: 'bold' }).setOrigin(.5).setDepth(33);
    this.castleButton.on('pointerdown', () => this.openCastleMenu());
  }

  openCastleMenu() {
    if (this.ended || this.isPaused || this.waveActive) return;
    this.clearPanel();
    this.panelBox(520, 290, 300);
    const tier = this.castleState.tier;
    const names = { 1: 'DECENT CASTLE', 2: 'NORMAL CASTLE', 3: 'BIG CASTLE' };
    this.panelText(500, 190, `${names[tier]}  ·  LEVEL ${tier}`, { fontSize: '18px', color: '#e7c887', backgroundColor: '#102638', fontStyle: 'bold' });
    this.panelText(500, 232, `LIVES ${this.lives} / ${this.castleState.maxLives}`, { fontSize: '13px', backgroundColor: '#102638' });
    if (tier < 3) {
      const next = tier + 1;
      const cost = getCastleUpgradeCost(this.castleState);
      const label = next === 2
        ? `UPGRADE TO NORMAL CASTLE  ·  +3 LIVES  ·  ${cost} GOLD`
        : `UPGRADE TO BIG CASTLE  ·  +2 LIVES + ARCHER  ·  ${cost} GOLD`;
      this.panelButton(500, 315, 420, 50, label, () => this.purchaseCastleUpgrade(), this.credits >= cost ? 0x24513e : 0x303941, this.credits >= cost ? '#edf3fa' : '#9aa4aa');
    } else {
      this.panelText(500, 315, 'MAXIMUM CASTLE LEVEL · ARCHER ACTIVE', { color: '#a8d6ae', backgroundColor: '#102638' });
    }
    this.panelButton(500, 390, 130, 36, 'CLOSE', () => this.clearPanel(), 0x334b5b);
  }

  purchaseCastleUpgrade() {
    const cost = getCastleUpgradeCost(this.castleState);
    if (cost === null || this.credits < cost || this.waveActive || this.ended) {
      this.setNotice('NOT ENOUGH GOLD OR CASTLE IS MAX LEVEL');
      return;
    }
    this.credits -= cost;
    this.playAudioCue('upgrade');
    this.castleState = upgradeCastle({ ...this.castleState, lives: this.lives });
    this.lives = this.castleState.lives;
    this.clearPanel();
    this.redrawCastle();
    this.refreshHud();
    this.setNotice(`CASTLE UPGRADED · ${this.castleState.maxLives} MAX LIVES`);
  }

  refreshHud() {
    super.refreshHud();
    if (this.hLives) this.hLives.setText(`CASTLE ${this.lives}/${this.castleState?.maxLives || 5}`);
  }

  removeEnemy(enemy) {
    const breached = Boolean(enemy?.alive && enemy.pathIndex >= this.path.length);
    super.removeEnemy(enemy);
    if (breached && enemy.isBoss && !this.ended) {
      this.bossBreach = true;
      this.lives = 0;
      this.refreshHud();
      this.showDefeat();
    }
  }

  showDefeat() {
    if (this.ended) return;
    clearGameSave();
    if (this.bossBreach) {
      this.ended = true;
      this.waveActive = false;
      this.showResultPanel('THE BOSS BREACHED THE CASTLE', `COMMAND BASE DESTROYED  ·  REACHED WAVE ${this.wave}`, [
        { label: 'REDEPLOY', callback: () => this.scene.restart({ accessMode: this.accessMode, mode: this.mode, campaignId: this.campaignId }), primary: true },
        { label: 'OPERATIONS', callback: () => this.scene.start('ModeSelectScene') }
      ]);
      return;
    }
    super.showDefeat();
  }

  showVictory() {
    if (this.mode === 'campaign') completeCampaign(this.campaignId);
    super.showVictory();
  }

  drawTower(tower) {
    const level = Math.min(3, Math.max(1, tower.level));
    const container = this.add.container(tower.x, tower.y).setDepth(12);
    const shadow = this.add.ellipse(0, 15, 52 + level * 5, 19 + level * 2, 0x000000, .32);
    const foundation = this.add.circle(0, 6, 18 + level * 4, level === 1 ? 0x263a43 : level === 2 ? 0x536b70 : 0x75827a).setStrokeStyle(level === 3 ? 4 : 2, 0xd3b778);
    const body = this.add.graphics();
    const detail = this.add.graphics();
    let barrelColor = 0xe1d2ad;
    let barrelLength = 22;

    if (tower.typeId === 'marksman') {
      if (level === 1) {
        body.fillStyle(0x76543b, 1).fillRect(-13, -17, 26, 25);
        body.fillStyle(0x315e50, 1).fillTriangle(-18, -16, 0, -34, 18, -16);
        body.lineStyle(3, 0xb58c59, 1).lineBetween(-10, -9, 10, -9);
        detail.fillStyle(0xe2c78f, 1).fillCircle(0, -4, 5);
      } else if (level === 2) {
        body.fillStyle(0x526a68, 1).fillRoundedRect(-17, -23, 34, 32, 3);
        body.fillStyle(0x294e4a, 1).fillTriangle(-22, -22, 0, -43, 22, -22);
        body.fillStyle(0xd7c69f, 1).fillRect(-20, -7, 40, 5);
        detail.lineStyle(2, 0xe5d6b5, 1).lineBetween(-8, -15, 8, -15).strokeCircle(0, -6, 8);
      } else {
        body.fillStyle(0x61766d, 1).fillRoundedRect(-22, -28, 44, 38, 4);
        body.fillStyle(0x203e43, 1).fillTriangle(-27, -27, 0, -51, 27, -27);
        body.fillStyle(0x314f50, 1).fillRect(-30, -12, 60, 8);
        body.fillStyle(0xd7c69f, 1).fillRect(-27, -2, 54, 5);
        detail.fillStyle(0xe2c78f, 1).fillCircle(-10, -15, 5);
        detail.lineStyle(3, 0xe6d9bd, 1).lineBetween(-18, -12, -4, -26).lineBetween(4, -12, 18, -26);
      }
      barrelLength = level === 3 ? 31 : 23;
    } else if (tower.typeId === 'artillery') {
      if (level === 1) {
        body.fillStyle(0x76543b, 1).fillRoundedRect(-17, -15, 34, 20, 3);
        body.lineStyle(3, 0xb58c59, 1).strokeRect(-17, -15, 34, 20);
        detail.fillStyle(0x343c3c, 1).fillCircle(0, -13, 8);
      } else if (level === 2) {
        body.fillStyle(0x66766f, 1).fillRoundedRect(-21, -20, 42, 28, 4);
        body.fillStyle(0x435a5d, 1).fillRect(-24, -22, 48, 7);
        detail.lineStyle(3, 0xd7c69f, 1).strokeCircle(0, -12, 11);
      } else {
        body.fillStyle(0x718078, 1).fillRoundedRect(-26, -25, 52, 35, 5);
        body.fillStyle(0x314d53, 1).fillRect(-31, -28, 62, 9);
        body.fillStyle(0xd7b778, 1).fillRect(-25, -4, 50, 5);
        detail.lineStyle(3, 0xe4d1a6, 1).strokeCircle(0, -15, 15);
        detail.lineStyle(2, 0xe4d1a6, .8).lineBetween(-24, 4, 24, 4);
      }
      barrelLength = level === 3 ? 38 : level === 2 ? 30 : 25;
      barrelColor = 0xd9c7a0;
    } else if (tower.typeId === 'arcane') {
      if (level === 1) {
        body.fillStyle(0x51447c, 1).fillTriangle(-18, 2, 0, -31, 18, 2);
        body.fillStyle(0x352f58, 1).fillRect(-12, 0, 24, 10);
        detail.fillStyle(0xc7b8ff, .95).fillPoints([{x:0,y:-37},{x:8,y:-19},{x:0,y:-10},{x:-8,y:-19}], true);
      } else if (level === 2) {
        body.fillStyle(0x5b5685, 1).fillRect(-17, -8, 34, 19);
        body.fillStyle(0x423b70, 1).fillTriangle(-22, -8, 0, -43, 22, -8);
        detail.lineStyle(3, 0xbeb3ee, .9).strokeCircle(0, -19, 16);
        detail.fillStyle(0xd9d0ff, 1).fillPoints([{x:0,y:-43},{x:9,y:-22},{x:0,y:-10},{x:-9,y:-22}], true);
      } else {
        body.fillStyle(0x625b91, 1).fillRect(-21, -9, 42, 20);
        body.fillStyle(0x403b70, 1).fillTriangle(-27, -8, 0, -52, 27, -8);
        detail.lineStyle(3, 0xc7b8ff, .9).strokeCircle(0, -24, 21);
        detail.fillStyle(0xe0d9ff, 1).fillPoints([{x:0,y:-57},{x:10,y:-31},{x:0,y:-16},{x:-10,y:-31}], true);
        detail.fillStyle(0xa997ed, 1).fillPoints([{x:-27,y:-29},{x:-20,y:-18},{x:-27,y:-8},{x:-34,y:-18}], true);
        detail.fillStyle(0xa997ed, 1).fillPoints([{x:27,y:-29},{x:34,y:-18},{x:27,y:-8},{x:20,y:-18}], true);
      }
      barrelLength = 18;
      barrelColor = 0xded5ff;
    } else if (tower.typeId === 'barracks') {
      if (level === 1) {
        body.fillStyle(0x76543b, 1).fillRect(-18, -17, 36, 26);
        body.fillStyle(0x456d4c, 1).fillTriangle(-22, -16, 0, -37, 22, -16);
        detail.fillStyle(0xe3c27c, 1).fillRect(9, -28, 3, 16);
        detail.fillStyle(0xa74e43, 1).fillTriangle(12, -27, 25, -23, 12, -17);
      } else if (level === 2) {
        body.fillStyle(0x64776a, 1).fillRect(-21, -22, 42, 31);
        body.fillStyle(0x355748, 1).fillTriangle(-25, -21, 0, -43, 25, -21);
        body.fillStyle(0xd8c59c, 1).fillRect(-25, -4, 50, 5);
        detail.fillStyle(0xe3c27c, 1).fillRect(12, -32, 4, 20);
        detail.fillStyle(0xa74e43, 1).fillTriangle(16, -31, 31, -26, 16, -20);
      } else {
        body.fillStyle(0x75867a, 1).fillRect(-26, -26, 52, 36);
        body.fillStyle(0x355748, 1).fillTriangle(-31, -25, 0, -50, 31, -25);
        body.fillStyle(0x304d45, 1).fillRect(-32, -5, 64, 8);
        detail.fillStyle(0xe3c27c, 1).fillRect(17, -38, 5, 24);
        detail.fillStyle(0xa74e43, 1).fillTriangle(22, -37, 39, -31, 22, -24);
        detail.fillStyle(0xe2d0a6, 1).fillRect(-18, -17, 9, 19).fillRect(9, -17, 9, 19);
      }
      barrelLength = 17;
    } else if (tower.typeId === 'frost') {
      const ice = level === 1 ? 0x83cfe0 : level === 2 ? 0xa8e5f2 : 0xd2f8ff;
      body.fillStyle(0x304c60, 1).fillRoundedRect(-17 - level * 2, -5, 34 + level * 4, 17, 4);
      body.fillStyle(0x547f94, 1).fillTriangle(-20 - level * 2, -5, 0, -31 - level * 8, 20 + level * 2, -5);
      detail.fillStyle(ice, .95).fillPoints([{x:0,y:-43-level*5},{x:11,y:-19},{x:0,y:-8},{x:-11,y:-19}], true);
      detail.lineStyle(2 + level, 0xcaf5ff, .9).strokeCircle(0, -17, 13 + level * 3);
      if (level >= 2) {
        detail.fillStyle(ice, .8).fillPoints([{x:-25,y:-17},{x:-18,y:-30},{x:-12,y:-17}], true);
        detail.fillStyle(ice, .8).fillPoints([{x:25,y:-17},{x:18,y:-30},{x:12,y:-17}], true);
      }
      barrelLength = 18;
      barrelColor = ice;
    } else if (tower.typeId === 'tesla') {
      const charge = level === 1 ? 0xd9b95f : level === 2 ? 0xf0d77b : 0xffed9b;
      body.fillStyle(0x4d5352, 1).fillRoundedRect(-18 - level * 2, -8, 36 + level * 4, 20, 4);
      body.fillStyle(0x9b7541, 1).fillRect(-13 - level, -19 - level * 2, 26 + level * 2, 12);
      detail.lineStyle(3, 0xb98342, 1).strokeCircle(0, -22 - level * 3, 12 + level * 3);
      detail.lineStyle(2, charge, .95).lineBetween(0, -39 - level * 5, -9, -23).lineBetween(0, -39 - level * 5, 10, -23);
      detail.fillStyle(charge, 1).fillCircle(0, -28 - level * 4, 6 + level);
      if (level >= 2) {
        detail.lineStyle(3, charge, .85).lineBetween(-20, -4, -27, -19).lineBetween(20, -4, 27, -19);
      }
      barrelLength = 18;
      barrelColor = charge;
    }

    const barrel = this.add.rectangle(8, -8, barrelLength, tower.typeId === 'artillery' ? 10 : 6, barrelColor)
      .setOrigin(.12, .5).setStrokeStyle(1, 0x30353a);
    container.add([shadow, foundation, body, detail, barrel]);
    if (tower.typeId === 'marksman' && level === 3) {
      const secondArcher = this.add.container(22, -17);
      const bow = this.add.graphics();
      bow.lineStyle(2, 0xe8d8b4, 1).strokeCircle(7, 5, 9);
      secondArcher.add([this.add.circle(0, 0, 5, 0xd9b477), this.add.rectangle(0, 8, 7, 12, 0x315e50), bow]);
      container.add(secondArcher);
    }
    if (tower.typeId === 'barracks') {
      const soldierCount = level;
      for (let index = 0; index < soldierCount; index += 1) {
        const soldier = this.add.container(-11 + index * 11, 13);
        soldier.add([this.add.circle(0, 0, 4, 0x9bc18a).setStrokeStyle(1, 0x283d33), this.add.circle(0, -5, 3, 0xe6c98d), this.add.rectangle(5, 2, 7, 2, 0xd3c69d)]);
        container.add(soldier);
      }
    }
    if (tower.specialisation) {
      const branchColor = tower.typeId === 'frost' ? 0x9be8ff
        : tower.typeId === 'tesla' ? 0xf5d76e
        : tower.typeId === 'arcane' ? 0xc9a9ff
        : tower.typeId === 'artillery' ? 0xffa66d
        : tower.typeId === 'barracks' ? 0xa9d69a : 0xe7d4a8;
      container.add(this.add.circle(0, -39, 9, branchColor, .2).setStrokeStyle(2, branchColor, .95));
      container.add(this.add.star(0, -39, 4, 3, 7, branchColor));
      if (tower.specialisation === 'sniper' || tower.specialisation === 'capacitor') {
        container.add(this.add.line(0, 0, -17, -31, 17, -31, branchColor, .9).setLineWidth(2));
      } else if (tower.specialisation === 'rapid' || tower.specialisation === 'overload') {
        container.add(this.add.arc(0, -12, 20, 205, 335, false).setStrokeStyle(2, branchColor, .9));
      }
    }
    const hitZone = this.add.zone(tower.x, tower.y, 54, 54).setInteractive({ useHandCursor: true }).setDepth(25);
    hitZone.on('pointerdown', () => this.openTowerMenu(tower));
    return { container, barrel, hitZone };
  }

  openTowerMenu(tower) {
    if (this.ended || this.isPaused || this.waveActive) return;
    this.clearPanel();
    const definition = TOWER_DEFINITIONS[tower.typeId];
    const stats = getTowerStats(tower);
    const levelName = getTowerVisualProfile(tower.typeId, tower.level).designName.toUpperCase();
    const rangeCircle = this.add.circle(tower.x, tower.y, stats.range, 0xd7ad62, .055).setStrokeStyle(1, definition.color, .72).setDepth(5);
    this.panelObjects.push(rangeCircle);
    this.panelBox(560, 345, 300);
    this.panelText(500, 160, `${definition.fullName.toUpperCase()}  ·  LEVEL ${tower.level}`, { fontSize: '16px', color: '#e7c887', backgroundColor: '#102638', fontStyle: 'bold' });
    this.panelText(500, 194, levelName, { fontSize: '10px', color: '#a9c7b5', backgroundColor: '#102638', fontStyle: 'bold' });
    this.panelText(500, 225, `DAMAGE ${stats.damage.toFixed(1)}   RANGE ${Math.round(stats.range)}   ATTACK ${stats.fireRate.toFixed(2)}s`, { fontSize: '10px', backgroundColor: '#102638' });
    if (tower.level === 1) {
      const cost = getUpgradeCost(tower);
      this.panelButton(500, 290, 330, 42, `UPGRADE TO GOOD DESIGN  ·  ${cost} GOLD`, () => this.upgrade(tower), this.credits >= cost ? 0x24513e : 0x303941, this.credits >= cost ? '#edf3fa' : '#9aa4aa');
    } else if (tower.level === 2) {
      const cost = getUpgradeCost(tower);
      const choices = TOWER_SPECIALISATIONS[tower.typeId] || [];
      choices.forEach((choice, index) => this.panelButton(500, 285 + index * 54, 390, 44,
        `${choice.name.toUpperCase()}  ·  ${cost} GOLD\n${choice.description}`,
        () => this.specialise(tower, choice.id), this.credits >= cost ? 0x244455 : 0x303941, this.credits >= cost ? '#edf3fa' : '#9aa4aa'));
    } else {
      this.panelText(500, 286, `SPECIALISATION: ${(tower.specialisation || '').toUpperCase()}`, { color: '#e7c887', backgroundColor: '#102638' });
    }
    this.panelButton(500, 425, 180, 36, `SELL  ·  +${getSellRefund(tower)} GOLD`, () => this.sellTower(tower), 0x704033);
    this.panelButton(500, 466, 110, 28, 'CLOSE', () => this.clearPanel(), 0x334b5b);
  }

  specialise(tower, specialisationId) {
    const cost = getUpgradeCost(tower);
    if (cost === null || this.credits < cost) {
      this.setNotice('NOT ENOUGH GOLD TO REACH GREAT DESIGN');
      return;
    }
    const next = specialiseTower(tower, specialisationId);
    if (!next) return;
    this.credits -= cost;
    Object.assign(tower, next);
    if (tower.typeId === 'barracks') {
      const defenderHp = Math.max(3, Math.ceil(3 * (getTowerStats(tower)?.defenderHp || 1)));
      tower.knights?.forEach(knight => {
        const hpGain = Math.max(0, defenderHp - (knight.maxHp || 3));
        knight.maxHp = defenderHp;
        knight.hp = Math.min(defenderHp, knight.hp + hpGain);
      });
    }
    this.clearPanel();
    this.refreshTowerVisual(tower);
    this.openTowerMenu(tower);
    const choice = TOWER_SPECIALISATIONS[tower.typeId].find(item => item.id === specialisationId);
    this.setNotice(`${choice.name.toUpperCase()} · GREAT DESIGN UNLOCKED`);
    this.refreshHud();
  }

  sellTower(tower) {
    tower.knights?.forEach(knight => knight.visual?.destroy());
    super.sellTower(tower);
  }

  update(delta) {
    this._frameDelta = Math.min(delta / 1000, .05);
    super.update(delta);
    if (this.ended || this.isPaused) return;
    this.updateCastleArcher(this._frameDelta);
  }

  updateBarracks(tower, stats) {
    const dt = this._frameDelta || 1 / 60;
    tower.knights ||= [];
    while (tower.knights.length < tower.level) tower.knights.push(this.createKnightSlot(tower));

    const blockRange = 64;
    let blocked = tower.blockedEnemy;
    if (!blocked || !blocked.alive || Math.hypot(blocked.x - tower.x, blocked.y - tower.y) > blockRange + 12) {
      if (blocked?.blockedBy === tower) blocked.blockedBy = null;
      tower.blockedEnemy = null;
      blocked = this.enemies.find(enemy => enemy.alive && enemy.definition.layer === 'ground' && !enemy.blockedBy && Math.hypot(enemy.x - tower.x, enemy.y - tower.y) <= blockRange) || null;
      if (blocked) { tower.blockedEnemy = blocked; blocked.blockedBy = tower; }
    }

    for (const knight of tower.knights) {
      if (!knight.alive) {
        knight.respawn -= dt;
        if (knight.respawn <= 0) this.respawnKnight(knight, tower);
        continue;
      }
      knight.cooldown = Math.max(0, knight.cooldown - dt);
      knight.enemyAttackTimer = Math.max(0, knight.enemyAttackTimer - dt);
      let target = this.enemies
        .filter(enemy => enemy.alive && enemy.definition.layer === 'ground')
        .sort((a, b) => Math.hypot(a.x - knight.x, a.y - knight.y) - Math.hypot(b.x - knight.x, b.y - knight.y))[0] || null;
      if (target && Math.hypot(target.x - knight.x, target.y - knight.y) > 135) target = null;

      if (target) {
        const distance = Math.hypot(target.x - knight.x, target.y - knight.y) || 1;
        if (distance > 19) {
          const step = Math.min(distance - 18, 76 * dt);
          knight.x += (target.x - knight.x) / distance * step;
          knight.y += (target.y - knight.y) / distance * step;
        } else if (knight.cooldown <= 0) {
          knight.cooldown = Math.max(.38, stats.fireRate * .9);
          this.hitEnemy(target, tower, stats.damage * 1.45, 'physical');
        }
        if (target.alive && distance <= 22 && knight.enemyAttackTimer <= 0) {
          knight.enemyAttackTimer = 1.4;
          knight.hp -= 1;
          if (knight.hp <= 0) {
            knight.alive = false;
            knight.respawn = 5;
            knight.visual?.destroy();
            knight.visual = null;
            continue;
          }
        }
      } else {
        const distance = Math.hypot(knight.homeX - knight.x, knight.homeY - knight.y) || 1;
        if (distance > 2) {
          const step = Math.min(distance, 52 * dt);
          knight.x += (knight.homeX - knight.x) / distance * step;
          knight.y += (knight.homeY - knight.y) / distance * step;
        }
      }
      knight.visual?.setPosition(knight.x, knight.y);
    }
  }

  createKnightSlot(tower) {
    const home = this.nearestPointOnPath(tower.x, tower.y);
    const slot = { homeX: home.x, homeY: home.y, x: home.x, y: home.y, hp: Math.max(3, Math.ceil(3 * (getTowerStats(tower)?.defenderHp || 1))), maxHp: Math.max(3, Math.ceil(3 * (getTowerStats(tower)?.defenderHp || 1))), alive: true, cooldown: .4, enemyAttackTimer: 1, respawn: 0, visual: null };
    slot.visual = this.makeKnightVisual(slot.x, slot.y);
    return slot;
  }

  nearestPointOnPath(x, y) {
    let best = { x: this.path[0][0], y: this.path[0][1], distance: Infinity };
    for (let index = 1; index < this.path.length; index += 1) {
      const [ax, ay] = this.path[index - 1];
      const [bx, by] = this.path[index];
      const dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      const px = ax + dx * t, py = ay + dy * t;
      const distance = Math.hypot(x - px, y - py);
      if (distance < best.distance) best = { x: px, y: py, distance };
    }
    return best;
  }

  makeKnightVisual(x, y) {
    const knight = this.add.container(x, y).setDepth(23);
    knight.add([
      this.add.ellipse(0, 8, 20, 7, 0x000000, .25),
      this.add.circle(0, 0, 7, 0x8a9da5).setStrokeStyle(1, 0x263b45),
      this.add.circle(0, -7, 5, 0xd7bd8c).setStrokeStyle(1, 0x3b3328),
      this.add.rectangle(7, 1, 12, 3, 0xd9d2bd).setStrokeStyle(1, 0x404b50),
      this.add.rectangle(-5, 3, 5, 10, 0x425e55)
    ]);
    return knight;
  }

  respawnKnight(knight, tower) {
    knight.x = knight.homeX;
    knight.y = knight.homeY;
    knight.hp = knight.maxHp || 3;
    knight.alive = true;
    knight.cooldown = .5;
    knight.enemyAttackTimer = 1;
    knight.visual = this.makeKnightVisual(knight.x, knight.y);
    this.setNotice('BARRACKS REINFORCEMENTS HAVE RESPAWNED');
  }

  updateCastleArcher(dt) {
    if (this.castleState.tier < 3) return;
    this.castleArcherCooldown = Math.max(0, this.castleArcherCooldown - dt);
    if (this.castleArcherCooldown > 0) return;
    const [x, y] = this.path[this.path.length - 1];
    const archer = { x: x - 22, y: y - 104 };
    const target = this.enemies
      .filter(enemy => enemy.alive && Math.hypot(enemy.x - archer.x, enemy.y - archer.y) <= 255)
      .sort((a, b) => Math.hypot(a.x - archer.x, a.y - archer.y) - Math.hypot(b.x - archer.x, b.y - archer.y))[0];
    if (!target) return;
    this.castleArcherCooldown = .95;
    const arrow = this.add.rectangle(archer.x, archer.y, 15, 3, 0xf0dfbd).setDepth(28);
    this.tweens.add({ targets: arrow, x: target.x, y: target.y, duration: 180, onComplete: () => {
      arrow.destroy();
      if (target.alive && !this.ended) this.hitEnemy(target, { typeId: 'castle-archer' }, 2.5, 'physical');
    } });
  }
}
