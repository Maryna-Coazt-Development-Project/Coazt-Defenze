import Phaser from 'phaser';
import { TOWER_DEFINITIONS } from '../data/towers.js';
import { ENEMY_DEFINITIONS } from '../data/enemies.js';
import { selectNearestTarget } from '../systems/targetingSystem.js';
import { createWavePlan } from '../systems/waveDirector.js';
import { calculateDamage } from '../systems/combatMath.js';

const W = 1000, H = 600;
const MARKSMAN = TOWER_DEFINITIONS.marksman;

export class PlayScene extends Phaser.Scene {
  constructor() { super('PlayScene'); }
  init(data) { this.accessMode = data?.accessMode || 'guest'; }

  create() {
    this.credits=180; this.lives=15; this.score=0; this.wave=1;
    this.spawned=0; this.spawnTimer=1; this.enemies=[]; this.turrets=[]; this.pads=[];
    this.ended=false; this.isPaused=false; this.wavePlan=createWavePlan(this.wave);
    this.path=[[-25,300],[190,300],[190,170],[430,170],[430,445],[720,445],[720,300],[950,300]];
    this.drawMap(); this.makeHud(); this.makePads(); this.refresh();
    this.input.keyboard?.on('keydown-ESC', () => this.togglePause());
  }

  drawMap() {
    const g=this.add.graphics();
    g.fillStyle(0x0a1b2a).fillRect(0,0,W,H);
    g.fillStyle(0x10364a).fillRect(0,76,W,450);
    g.fillStyle(0x1c493f).fillRect(0,0,W,76).fillRect(0,526,W,74);
    g.lineStyle(1,0x28556a,.3);
    for(let x=0;x<W;x+=50) g.lineBetween(x,76,x,526);
    for(let y=100;y<526;y+=50) g.lineBetween(0,y,W,y);
    g.lineStyle(46,0x806d4b,.95).beginPath().moveTo(...this.path[0]);
    this.path.slice(1).forEach(p=>g.lineTo(...p)); g.strokePath();
    g.lineStyle(2,0xd7ad62,.4).beginPath().moveTo(...this.path[0]);
    this.path.slice(1).forEach(p=>g.lineTo(...p)); g.strokePath();
    g.fillStyle(0x142d40).fillRoundedRect(884,244,92,112,9);
    g.lineStyle(3,0xd7ad62).strokeRoundedRect(884,244,92,112,9);
    g.fillStyle(0xd7ad62).fillCircle(930,280,13);
    g.fillStyle(0x0a1b2a).fillRect(922,298,16,35);
    this.add.text(930,367,'COMMAND BASE',{fontSize:'10px',color:'#f1d9ad',fontStyle:'bold'}).setOrigin(.5);
    this.add.text(22,555,'COASTAL DEFENSE ZONE / SECTOR 01',{fontSize:'10px',color:'#9bb4c4'});
  }

  makeHud() {
    this.add.rectangle(W/2,28,W,56,0x07111d,.96);
    const s={fontSize:'13px',color:'#edf3fa',fontStyle:'bold'};
    this.hWave=this.add.text(22,17,'',s); this.hScore=this.add.text(245,17,'',s);
    this.hCredits=this.add.text(465,17,'',s); this.hLives=this.add.text(710,17,'',s);
    const pauseBg=this.add.rectangle(958,28,58,38,0x1b3447,1).setStrokeStyle(1,0xd7ad62).setInteractive({useHandCursor:true});
    this.add.text(958,28,'Ⅱ',{fontSize:'19px',color:'#f1d9ad'}).setOrigin(.5);
    pauseBg.on('pointerdown',()=>this.togglePause());
    this.notice=this.add.text(W/2,82,'SELECT A GOLD BUILD PAD · '+MARKSMAN.name.toUpperCase()+' COST: '+MARKSMAN.cost,{
      fontSize:'11px',color:'#f0d7aa',backgroundColor:'#0b1a28',padding:{x:10,y:7}
    }).setOrigin(.5,0);
  }

  makePads() {
    [[100,155],[300,105],[350,270],[565,105],[570,350],[835,170],[835,475],[260,500]].forEach(([x,y])=>{
      const ring=this.add.circle(x,y,20,0x172a38).setStrokeStyle(2,0xd7ad62);
      const plus=this.add.text(x,y-1,'+',{fontSize:'23px',color:'#f1d9ad'}).setOrigin(.5);
      const zone=this.add.zone(x,y,48,48).setInteractive({useHandCursor:true});
      const pad={x,y,ring,plus,zone,built:false};
      zone.on('pointerdown',()=>this.build(pad)); this.pads.push(pad);
    });
  }

  build(p) {
    if(this.ended||this.isPaused||p.built)return;
    if(this.credits<MARKSMAN.cost){this.message('NOT ENOUGH CREDITS');return;}
    this.credits-=MARKSMAN.cost; p.built=true; p.ring.destroy(); p.plus.destroy(); p.zone.disableInteractive();
    const base=this.add.circle(p.x,p.y,16,0x1b4056).setStrokeStyle(3,0x6db5d2);
    const barrel=this.add.rectangle(p.x+9,p.y-2,25,7,0xd7ad62).setOrigin(.15,.5);
    this.add.circle(p.x,p.y,5,0xe8f5ff);
    this.turrets.push({typeId:MARKSMAN.id,x:p.x,y:p.y,base,barrel,cool:0});
    this.message('MARKSMAN TOWER DEPLOYED'); this.refresh();
  }

  spawn() {
    const definition=ENEMY_DEFINITIONS[this.wavePlan.enemyTypeId];
    const [x,y]=this.path[0];
    const hp=Math.max(1,Math.ceil(definition.health*this.wavePlan.healthScale));
    const body=this.add.circle(x,y,13,0xc85c58).setStrokeStyle(2,0xffb4a7);
    const core=this.add.circle(x,y,4,0xffe3d9);
    const back=this.add.rectangle(x,y-21,30,4,0x401f24);
    const bar=this.add.rectangle(x-15,y-21,30,4,0xe87968).setOrigin(0,.5);
    this.enemies.push({typeId:definition.id,x,y,body,core,back,bar,hp,maxHp:hp,
      speed:definition.speed*this.wavePlan.speedScale,index:1,alive:true});
    if(++this.spawned>=this.wavePlan.count){
      this.spawned=0; this.wave++; this.wavePlan=createWavePlan(this.wave);
      this.message('INCOMING WAVE '+this.wave); this.refresh();
    }
  }

  update(_,delta) {
    if(this.ended||this.isPaused)return;
    const dt=Math.min(delta/1000,.05); this.spawnTimer-=dt;
    if(this.spawnTimer<=0){this.spawn();this.spawnTimer=this.wavePlan.spawnInterval;}
    for(const e of [...this.enemies]){
      const t=this.path[e.index]; if(!t)continue;
      const dx=t[0]-e.x,dy=t[1]-e.y,d=Math.hypot(dx,dy),step=e.speed*dt;
      if(d<=step+2){
        e.x=t[0];e.y=t[1];e.index++;
        if(e.index>=this.path.length){this.remove(e);this.lives--;this.refresh();if(this.lives<=0)this.gameOver();continue;}
      } else {e.x+=dx/d*step;e.y+=dy/d*step;}
      e.body.setPosition(e.x,e.y);e.core.setPosition(e.x,e.y);
      e.back.setPosition(e.x,e.y-21);e.bar.setPosition(e.x-15,e.y-21);
    }

    for(const turret of this.turrets){
      const definition=TOWER_DEFINITIONS[turret.typeId];
      turret.cool-=dt;
      const target=selectNearestTarget(turret,this.enemies,definition,ENEMY_DEFINITIONS);
      if(!target)continue;
      turret.barrel.rotation=Phaser.Math.Angle.Between(turret.x,turret.y,target.x,target.y);
      if(turret.cool<=0){
        turret.cool=definition.fireRate;
        const shot=this.add.circle(turret.x,turret.y,4,0xf4d58f);
        const impactX=target.x,impactY=target.y;
        this.tweens.add({targets:shot,x:impactX,y:impactY,duration:180,onComplete:()=>{
          shot.destroy();
          if(!target.alive||this.ended||this.isPaused)return;
          target.hp-=calculateDamage({baseDamage:definition.damage,armor:ENEMY_DEFINITIONS[target.typeId].armor});
          target.bar.width=Math.max(0,30*target.hp/target.maxHp);
          if(target.hp<=0){
            const reward=ENEMY_DEFINITIONS[target.typeId];
            this.remove(target);this.score+=reward.score;this.credits+=reward.reward;this.refresh();
          }
        }});
      }
    }
  }

  remove(e){e.alive=false;[e.body,e.core,e.back,e.bar].forEach(o=>o.destroy());this.enemies=this.enemies.filter(v=>v!==e);}
  message(txt){
    this.notice.setText(txt);
    this.time.delayedCall(1800,()=>{
      if(this.notice?.active&&!this.ended&&!this.isPaused)
        this.notice.setText('SELECT A GOLD BUILD PAD · '+MARKSMAN.name.toUpperCase()+' COST: '+MARKSMAN.cost);
    });
  }
  refresh(){
    this.hWave?.setText('WAVE '+this.wave);this.hScore?.setText('SCORE '+this.score);
    this.hCredits?.setText('CREDITS '+this.credits);this.hLives?.setText('BASE INTEGRITY '+this.lives);
  }
  togglePause(){if(this.ended)return;if(this.isPaused){this.closePause();return;}this.openPause();}
  openPause(){
    if(this.isPaused)return;this.isPaused=true;this.pauseObjects=[];
    const add=o=>{o.setDepth(50);this.pauseObjects.push(o);return o;};
    add(this.add.rectangle(W/2,H/2,W,H,0x02080e,.78));
    add(this.add.rectangle(W/2,H/2,390,260,0x102638,1).setStrokeStyle(2,0xd7ad62));
    add(this.add.text(W/2,220,'BATTLE PAUSED',{fontSize:'27px',color:'#e7c887',fontStyle:'bold'}).setOrigin(.5));
    const resume=add(this.add.text(W/2,300,'RESUME BATTLE',{fontSize:'14px',color:'#101a20',backgroundColor:'#d7ad62',padding:{x:24,y:12},fontStyle:'bold'}).setOrigin(.5).setInteractive({useHandCursor:true}));
    resume.on('pointerdown',()=>this.closePause());
    const quit=add(this.add.text(W/2,360,'RETURN TO MAIN MENU',{fontSize:'13px',color:'#edf3f6',backgroundColor:'#29465a',padding:{x:20,y:11},fontStyle:'bold'}).setOrigin(.5).setInteractive({useHandCursor:true}));
    quit.on('pointerdown',()=>this.scene.start('MainMenuScene'));
  }
  closePause(){this.isPaused=false;this.pauseObjects?.forEach(o=>o.destroy());this.pauseObjects=[];}
  gameOver(){
    this.ended=true;this.add.rectangle(W/2,H/2,W,H,0x050b12,.84).setDepth(60);
    this.add.text(W/2,210,'COMMAND BASE LOST',{fontSize:'34px',color:'#f1d9ad',fontStyle:'bold'}).setOrigin(.5).setDepth(61);
    this.add.text(W/2,265,'FINAL SCORE '+this.score+' · WAVE '+this.wave,{fontSize:'16px',color:'#edf3fa'}).setOrigin(.5).setDepth(61);
    const retry=this.add.text(W/2,345,'REDEPLOY ↻',{fontSize:'15px',color:'#081321',backgroundColor:'#d7ad62',padding:{x:22,y:13},fontStyle:'bold'}).setOrigin(.5).setInteractive({useHandCursor:true}).setDepth(61);
    retry.on('pointerdown',()=>this.scene.restart({accessMode:this.accessMode}));
    const menu=this.add.text(W/2,405,'MAIN MENU',{fontSize:'13px',color:'#edf3fa',backgroundColor:'#29465a',padding:{x:22,y:11},fontStyle:'bold'}).setOrigin(.5).setInteractive({useHandCursor:true}).setDepth(61);
    menu.on('pointerdown',()=>this.scene.start('MainMenuScene'));
  }
}
