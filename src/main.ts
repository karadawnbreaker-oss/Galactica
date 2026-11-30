import Phaser from "phaser";
import "./style.css";

const W = 1280, H = 720;
const C = { bg: 0x050816, cyan: 0x52e5ff, blue: 0x287bff, violet: 0x9b6cff, ink: 0x091326, white: 0xe8f3ff, muted: 0x7892b5, red: 0xff5577, gold: 0xffd36a };

class Starfield extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    for (let layer=0; layer<3; layer++) {
      const count=[95,55,28][layer];
      for(let i=0;i<count;i++){
        const x=Phaser.Math.Between(0,W), y=Phaser.Math.Between(0,H), r=[0.7,1.25,2][layer];
        const star=scene.add.circle(x,y,r,layer===2?0x9fcfff:0xffffff,Phaser.Math.FloatBetween(.22,.8));
        this.add(star);
        scene.tweens.add({targets:star,alpha:{from:.15,to:.9},duration:Phaser.Math.Between(900,2600),yoyo:true,repeat:-1,delay:Phaser.Math.Between(0,1800)});
        scene.tweens.add({targets:star,y:y+layer*7,duration:Phaser.Math.Between(9000,16000),yoyo:true,repeat:-1,ease:"Sine.inOut"});
      }
    }
    for(let i=0;i<5;i++){
      const nebula=scene.add.ellipse(Phaser.Math.Between(-100,W+100),Phaser.Math.Between(0,H),Phaser.Math.Between(220,430),Phaser.Math.Between(90,190),[0x183b78,0x40215f,0x123d58][i%3],.10);
      nebula.setRotation(Phaser.Math.FloatBetween(-.8,.8)); this.addAt(nebula,0);
      scene.tweens.add({targets:nebula,x:nebula.x+Phaser.Math.Between(-35,35),y:nebula.y+Phaser.Math.Between(-12,12),duration:Phaser.Math.Between(14000,22000),yoyo:true,repeat:-1,ease:"Sine.inOut"});
    }
    scene.add.existing(this);
  }
}

function ensurePixelTexture(scene:Phaser.Scene,key:string,rows:string[],palette:Record<string,number>){
  if(scene.textures.exists(key))return;
  const width=Math.max(...rows.map(row=>row.length));
  const graphics=scene.add.graphics({x:0,y:0});
  rows.forEach((row,y)=>{
    const offset=Math.floor((width-row.length)/2);
    [...row].forEach((pixel,x)=>{if(pixel!=="."){graphics.fillStyle(palette[pixel],1);graphics.fillRect(offset+x,y,1,1);}});
  });
  graphics.generateTexture(key,width,rows.length);
  graphics.destroy();
}

function makeShip(scene: Phaser.Scene, x:number, y:number, scale=1): Phaser.GameObjects.Container {
  ensurePixelTexture(scene,"vesper-01",[
    "..........C..........",".........CCC.........",".........BBB.........",
    "........BBBBB........",".......BBWWWBB.......","......BBWWDWWBB......",
    ".....BBWWDDDWWBB.....","....BBWWDDDDDWWBB....","...BBWWDDDDDDDWWBB...",
    "..BBWWDDDDDDDDDWWBB..",".BBWWDDDDDDDDDDDWWBB.","BBWWDDDDDDDDDDDDDWWBB",
    "BBWWDDDDDDDDDDDDDWWBB",".BBWWDDDDDDDDDDDWWBB.","..BBWWDDDDDDDWWBB..",
    "...BBWWDDDDDDDWWBB...","....BBWWDDDDDWWBB....",".....BBWWDDDWWBB.....",
    "......BBWWDWWBB......",".......BBWWWBB.......","........BBEBB........",
    ".........EEE.........",".........FFF........."
  ],{C:0x8df6ff,B:0x183d69,W:0xd9f5ff,D:0x4c9ed8,E:0xff925c,F:0xffd36a});
  const g=scene.add.container(x,y);
  const aura=scene.add.ellipse(0,5,66,82,0x36cfff,.10);
  const sprite=scene.add.image(0,0,"vesper-01").setScale(2);
  const engine=scene.add.ellipse(0,27,13,22,0x42cfff,.72);
  g.add([aura,engine,sprite]);g.setScale(scale);
  scene.tweens.add({targets:engine,scaleY:{from:.7,to:1.55},alpha:{from:.45,to:1},duration:170,yoyo:true,repeat:-1});
  scene.tweens.add({targets:aura,alpha:{from:.05,to:.2},scale:{from:.9,to:1.12},duration:900,yoyo:true,repeat:-1});
  return g;
}

class MenuScene extends Phaser.Scene {
  private stars!: Starfield; private ship!: Phaser.GameObjects.Container; private selected="DEEP SPACE";
  constructor(){super("menu");}
  create(){
    this.stars=new Starfield(this);
    const planet=this.add.circle(1000,400,185,0x182b58,.9).setStrokeStyle(2,0x5a8bdb,.5);
    this.add.circle(1000,400,175,0x263d75,.22);
    this.add.ellipse(1000,420,480,90,0x6f80ff,.12).setRotation(-.25);
    this.add.circle(1080,340,48,0x8e6bc2,.85);
    this.ship=makeShip(this,940,510,2.25);
    this.tweens.add({targets:this.ship,y:490,duration:2200,yoyo:true,repeat:-1,ease:"Sine.inOut"});
    this.add.text(70,48,"G A L A C T I C A",{fontFamily:"Orbitron",fontSize:"17px",color:"#72eaff",fontStyle:"bold"});
    this.add.text(70,105,"THE FRONTIER\nDOESN'T END.",{fontFamily:"Orbitron",fontSize:"48px",fontStyle:"900",color:"#f0f7ff",lineSpacing:8});
    this.add.text(73,230,"A hostile signal. An endless frontier. Your ship is the last line.",{fontFamily:"Rajdhani",fontSize:"21px",color:"#91a9c8"});
    this.add.text(74,320,"SELECT OPERATION",{fontFamily:"Orbitron",fontSize:"13px",color:"#52e5ff",letterSpacing:3});
    this.makeButton(74,365,300,72,"DEEP SPACE","SECTOR 01  /  PLAYABLE",true,()=>this.startGame());
    this.makeButton(74,452,300,72,"DEEP SEA","SECTOR 02  /  IN DEVELOPMENT",false,()=>this.toast("DEEP SEA — coming in a future update"));
    this.makeButton(74,565,135,48,"HANGAR","",false,()=>this.openHangar());
    this.makeButton(220,565,135,48,"SHOP","",false,()=>this.toast("The armory opens when the run economy is introduced"));
    this.makeButton(366,565,135,48,"SETTINGS","",false,()=>this.openSettings());
    this.makeButton(512,565,135,48,"EXIT","",false,()=>this.toast("You can safely close this browser tab to exit"));
    this.add.text(74,650,"BUILD 0.1.0  •  DEEP SPACE PROTOTYPE",{fontFamily:"Orbitron",fontSize:"10px",color:"#526985"});
    this.add.text(875,635,"VESPER-01  /  RECON FIGHTER",{fontFamily:"Orbitron",fontSize:"11px",color:"#7bdfff"}).setOrigin(.5);
    this.input.keyboard?.on("keydown-ENTER",()=>this.startGame());
    this.cameras.main.fadeIn(450,0,0,0);
  }
  private makeButton(x:number,y:number,w:number,h:number,title:string,sub:string,active:boolean,fn:()=>void){
    const bg=this.add.rectangle(x,y,w,h,active?0x102d4c:0x0b1428,.94).setOrigin(0).setStrokeStyle(1,active?C.cyan:0x304361,active?1:.8).setInteractive({useHandCursor:true});
    const bar=this.add.rectangle(x,y,4,h,active?C.cyan:0x425571).setOrigin(0);
    const t=this.add.text(x+20,y+(sub?13:15),title,{fontFamily:"Orbitron",fontSize:sub?"17px":"13px",color:active?"#eafaff":"#b4c6dc",fontStyle:"bold"});
    if(sub)this.add.text(x+20,y+43,sub,{fontFamily:"Rajdhani",fontSize:"12px",color:active?"#70dfff":"#7086a3"});
    bg.on("pointerover",()=>{bg.setFillStyle(0x17395b);bar.setFillStyle(C.cyan);}); bg.on("pointerout",()=>{bg.setFillStyle(active?0x102d4c:0x0b1428);bar.setFillStyle(active?C.cyan:0x425571);}); bg.on("pointerdown",fn);
    return [bg,bar,t];
  }
  private toast(message:string){const t=this.add.text(W/2,H-65,message,{fontFamily:"Orbitron",fontSize:"13px",color:"#8cecff",backgroundColor:"#101d34",padding:{x:18,y:12}}).setOrigin(.5);this.time.delayedCall(1800,()=>t.destroy());}
  private openHangar(){
    const shade=this.add.rectangle(W/2,H/2,W,H,0x020611,.88).setInteractive();
    const title=this.add.text(W/2,180,"SHIP HANGAR",{fontFamily:"Orbitron",fontSize:"28px",color:"#8beeff"}).setOrigin(.5);
    const ship=makeShip(this,W/2,340,3);
    const name=this.add.text(W/2,440,"VESPER-01  /  RECON FIGHTER",{fontFamily:"Orbitron",fontSize:"17px",color:"#ffffff"}).setOrigin(.5);
    const stats=this.add.text(W/2,480,"SPEED  ■■■■□     ARMOR  ■■■□□     CLASS  /  BALANCED",{fontFamily:"Rajdhani",fontSize:"19px",color:"#91b4d8"}).setOrigin(.5);
    const close=this.add.text(W/2,570,"[ RETURN TO BRIDGE ]",{fontFamily:"Orbitron",fontSize:"14px",color:"#60e8ff"}).setOrigin(.5).setInteractive({useHandCursor:true});
    close.on("pointerdown",()=>[shade,title,ship,name,stats,close].forEach(o=>o.destroy()));
  }
  private openSettings(){
    const parts:Phaser.GameObjects.GameObject[]=[];
    const add=(o:Phaser.GameObjects.GameObject)=>{parts.push(o);return o;};
    add(this.add.rectangle(W/2,H/2,W,H,0x020611,.9).setInteractive());
    add(this.add.rectangle(W/2,H/2,620,430,0x0b1830,.98).setStrokeStyle(2,0x4b9bc2,.9));
    add(this.add.text(W/2,190,"SYSTEM SETTINGS",{fontFamily:"Orbitron",fontSize:"25px",color:"#8beeff"}).setOrigin(.5));
    add(this.add.text(W/2,255,"DISPLAY",{fontFamily:"Orbitron",fontSize:"12px",color:"#61dfff"}).setOrigin(.5));
    const fullscreen=add(this.add.text(W/2,295,"[ TOGGLE FULLSCREEN ]",{fontFamily:"Orbitron",fontSize:"15px",color:"#ffffff",backgroundColor:"#17395b",padding:{x:18,y:12}}).setOrigin(.5).setInteractive({useHandCursor:true}));
    fullscreen.on("pointerdown",()=>{if(this.scale.isFullscreen)this.scale.stopFullscreen();else this.scale.startFullscreen();});
    add(this.add.text(W/2,365,"CONTROLS",{fontFamily:"Orbitron",fontSize:"12px",color:"#61dfff"}).setOrigin(.5));
    add(this.add.text(W/2,405,"MOVE  WASD / ARROWS     AIM  MOUSE     FIRE  LEFT CLICK",{fontFamily:"Rajdhani",fontSize:"17px",color:"#c4d8ed"}).setOrigin(.5));
    add(this.add.text(W/2,438,"PAUSE  ESC     SPECIAL  SPACEBAR (TOUCH: SP BUTTON)",{fontFamily:"Rajdhani",fontSize:"16px",color:"#91aac7"}).setOrigin(.5));
    add(this.add.text(W/2,480,"AUDIO CONTROLS WILL APPEAR WHEN GAME AUDIO IS ADDED",{fontFamily:"Rajdhani",fontSize:"14px",color:"#7088a8"}).setOrigin(.5));
    const close=add(this.add.text(W/2,545,"[ RETURN TO BRIDGE ]",{fontFamily:"Orbitron",fontSize:"14px",color:"#60e8ff"}).setOrigin(.5).setInteractive({useHandCursor:true}));
    close.on("pointerdown",()=>parts.forEach(o=>o.destroy()));
  }
  private startGame(){this.scene.start("game");}
}

class GameScene extends Phaser.Scene {
  private player!:Phaser.GameObjects.Container; private keys!:Record<string,Phaser.Input.Keyboard.Key>; private cursors!:Phaser.Types.Input.Keyboard.CursorKeys;
  private playerBullets!:Phaser.Physics.Arcade.Group; private enemyBullets!:Phaser.Physics.Arcade.Group; private enemies!:Phaser.Physics.Arcade.Group; private asteroids!:Phaser.Physics.Arcade.Group;
  private boss?:Phaser.GameObjects.Container; private score=0; private hp=100; private maxHp=100; private wave=1; private cycle=1; private currency=0;
  private armorLevel=0; private weaponLevel=0; private specialLevel=0; private lastShot=0; private nextDamageAt=0; private specialReadyAt=0;
  private paused=false; private gameEnded=false; private touchMode=false; private firePointers=new Set<number>();
  private joystickBase!:Phaser.GameObjects.Arc; private joystickKnob!:Phaser.GameObjects.Arc; private joystick={active:false,id:-1,x:0,y:0,dx:0,dy:0};
  private scoreText!:Phaser.GameObjects.Text; private waveText!:Phaser.GameObjects.Text; private hpText!:Phaser.GameObjects.Text; private hpBar!:Phaser.GameObjects.Rectangle;
  private specialText!:Phaser.GameObjects.Text; private currencyText!:Phaser.GameObjects.Text; private queue:string[]=[]; private spawning=false; private stage="combat";
  private stageStartedAt=0; private stageDuration=0; private transitionPending=false; private pauseShade?:Phaser.GameObjects.Rectangle; private pauseLabel?:Phaser.GameObjects.Text;
  private bossBar?:Phaser.GameObjects.Rectangle; private bossBarBack?:Phaser.GameObjects.Rectangle; private bossHp=0; private bossMaxHp=0; private bossNextAttack=0; private bossAttackIndex=0;
  private workshopObjects:Phaser.GameObjects.GameObject[]=[]; private asteroidTimer?:Phaser.Time.TimerEvent; private spawnTimer?:Phaser.Time.TimerEvent; private spawnRunId=0; private savedRunKey="galactica-run-v1"; private resumeWorkshop=false;
  constructor(){super("game");}
  create(){
    new Starfield(this);this.physics.world.setBounds(30,55,W-60,H-70);
    this.playerBullets=this.physics.add.group({maxSize:160});this.enemyBullets=this.physics.add.group({maxSize:150});this.enemies=this.physics.add.group({maxSize:48});this.asteroids=this.physics.add.group({maxSize:42});
    this.player=makeShip(this,W/2,H-120,1.12);this.physics.add.existing(this.player);const pb=this.player.body as Phaser.Physics.Arcade.Body;pb.setCollideWorldBounds(true);pb.setSize(28,38);
    this.cursors=this.input.keyboard!.createCursorKeys();this.keys=this.input.keyboard!.addKeys("W,A,S,D,SPACE,ESC") as Record<string,Phaser.Input.Keyboard.Key>;
    this.touchMode=this.sys.game.device.input.touch;if(this.touchMode)this.createTouchControls();
    this.add.rectangle(W/2,32,W,64,0x071225,.94).setDepth(20);
    this.add.text(28,17,"GALACTICA / DEEP SPACE",{fontFamily:"Orbitron",fontSize:"13px",color:"#74eaff"}).setDepth(21);
    this.scoreText=this.add.text(350,18,"SCORE 000000",{fontFamily:"Orbitron",fontSize:"12px",color:"#fff"}).setDepth(21);
    this.waveText=this.add.text(590,18,"CYCLE 01 / WAVE 01",{fontFamily:"Orbitron",fontSize:"12px",color:"#8cecff"}).setDepth(21);
    this.hpText=this.add.text(855,16,"HULL 100%",{fontFamily:"Orbitron",fontSize:"11px",color:"#ff8ca5"}).setDepth(21);
    this.add.rectangle(940,25,125,12,0x26364c).setOrigin(0).setDepth(21);this.hpBar=this.add.rectangle(940,25,125,12,0x5be6ff).setOrigin(0).setDepth(22);
    this.currencyText=this.add.text(1080,17,"CR 000",{fontFamily:"Orbitron",fontSize:"12px",color:"#ffd77b"}).setDepth(21);
    this.specialText=this.add.text(1248,18,"SP READY",{fontFamily:"Orbitron",fontSize:"10px",color:"#a8eaff"}).setOrigin(1,0).setDepth(21);
    this.add.text(28,H-26,"WASD / ARROWS MOVE   MOUSE AIM + HOLD FIRE   SPACE SPECIAL   ESC PAUSE",{fontFamily:"Orbitron",fontSize:"9px",color:"#7893b6"}).setDepth(20);
    this.physics.add.overlap(this.playerBullets,this.enemies,(b,e)=>this.hitEnemy(b as Phaser.GameObjects.GameObject,e as Phaser.GameObjects.Container));
    this.physics.add.overlap(this.enemyBullets,this.player,b=>{const p=b as Phaser.GameObjects.GameObject;const d=p.getData("damage") as number;p.destroy();this.damagePlayer(d||10);});
    this.physics.add.overlap(this.player,this.enemies,(_p,e)=>{const t=e as Phaser.GameObjects.Container;const type=t.getData("type") as string;this.destroyEnemy(t,false);this.damagePlayer(type==="heavy"?26:18);});
    this.physics.add.overlap(this.player,this.asteroids,(_p,a)=>{const r=a as Phaser.GameObjects.Container;if(!r.active)return;this.damagePlayer(r.getData("large")?25:14);this.burst(r.x,r.y,0xb4a9a0,10);r.destroy();});
    this.physics.add.overlap(this.playerBullets,this.asteroids,(b,a)=>{const bullet=b as Phaser.GameObjects.GameObject,r=a as Phaser.GameObjects.Container;if(!bullet.active||!r.active||!r.getData("destructible"))return;bullet.destroy();const n=(r.getData("hp") as number)-1;r.setData("hp",n);if(n<=0){this.currency+=r.getData("large")?4:2;this.score+=50;this.updateHud(this.time.now);this.burst(r.x,r.y,0xb9c8d4,12);r.destroy();}});
    this.input.on("pointerdown",(p:Phaser.Input.Pointer)=>{if(!this.touchMode||this.gameEnded||this.stage==="workshop"||this.stage==="results")return;
      if(p.y>H-205&&p.x<W*.36){this.joystick.active=true;this.joystick.id=p.id;this.joystick.x=p.x;this.joystick.y=p.y;this.joystick.dx=0;this.joystick.dy=0;this.joystickBase.setPosition(p.x,p.y);this.joystickKnob.setPosition(p.x,p.y);}
      else if(p.y>H-190&&p.x>W*.83)this.firePointers.add(p.id);else if(p.y>H-175&&p.x>W*.65&&p.x<W*.83)this.activateSpecial();});
    this.input.on("pointermove",(p:Phaser.Input.Pointer)=>{if(!this.joystick.active||p.id!==this.joystick.id)return;this.joystick.dx=Phaser.Math.Clamp((p.x-this.joystick.x)/48,-1,1);this.joystick.dy=Phaser.Math.Clamp((p.y-this.joystick.y)/48,-1,1);this.joystickKnob.setPosition(this.joystick.x+this.joystick.dx*38,this.joystick.y+this.joystick.dy*38);});
    const release=(p:Phaser.Input.Pointer)=>{this.firePointers.delete(p.id);if(p.id===this.joystick.id){this.joystick.active=false;this.joystick.dx=0;this.joystick.dy=0;this.joystickBase.setPosition(112,H-108);this.joystickKnob.setPosition(112,H-108);}};
    this.input.on("pointerup",release);this.input.on("pointerupoutside",release);this.input.on("gameout",()=>{this.firePointers.clear();this.joystick.active=false;this.joystick.dx=0;this.joystick.dy=0;});
    const pause=this.add.text(W-28,17,"Ⅱ",{fontFamily:"Orbitron",fontSize:"19px",color:"#8cecff"}).setOrigin(1,0).setDepth(23).setInteractive({useHandCursor:true});pause.on("pointerdown",()=>this.togglePause());
    this.input.keyboard?.on("keydown-ESC",()=>this.togglePause());this.input.keyboard?.on("keydown-SPACE",()=>this.activateSpecial());
    this.restoreRun();if(this.resumeWorkshop)this.openWorkshop();else this.startWave(this.wave);this.cameras.main.fadeIn(350,0,0,0);
    this.events.once("shutdown",()=>{this.spawnRunId++;this.spawnTimer?.remove(false);this.asteroidTimer?.remove(false);this.firePointers.clear();this.input.removeAllListeners();});
  }
  private createTouchControls(){this.input.addPointer(2);this.joystickBase=this.add.circle(112,H-108,62,0x0b1d35,.58).setStrokeStyle(2,0x68cfff,.7).setDepth(30).setScrollFactor(0);
    this.joystickKnob=this.add.circle(112,H-108,24,0x28517a,.82).setStrokeStyle(2,0x8deaff,.9).setDepth(31).setScrollFactor(0);
    this.add.circle(W-112,H-112,53,0x5a1938,.72).setStrokeStyle(3,0xff7797,.95).setDepth(30).setScrollFactor(0);this.add.text(W-112,H-123,"FIRE",{fontFamily:"Orbitron",fontSize:"13px",color:"#fff"}).setOrigin(.5).setDepth(31).setScrollFactor(0);
    this.add.circle(W-245,H-100,34,0x152e55,.86).setStrokeStyle(2,0x6c9dff,.95).setDepth(30).setScrollFactor(0);this.add.text(W-245,H-110,"SP",{fontFamily:"Orbitron",fontSize:"12px",color:"#b9d8ff"}).setOrigin(.5).setDepth(31).setScrollFactor(0);}
  update(time:number){
    if(this.paused||this.gameEnded||this.stage==="workshop"||this.stage==="results")return;
    const b=this.player.body as Phaser.Physics.Arcade.Body,left=this.keys.A.isDown||this.cursors.left.isDown,right=this.keys.D.isDown||this.cursors.right.isDown;
    const up=this.keys.W.isDown||this.cursors.up.isDown,down=this.keys.S.isDown||this.cursors.down.isDown;let vx=(right?1:0)-(left?1:0)+this.joystick.dx,vy=(down?1:0)-(up?1:0)+this.joystick.dy;
    const mag=Math.hypot(vx,vy)||1;b.setVelocity(vx/mag*350,vy/mag*350);
    const p=this.input.activePointer;if(this.touchMode){if(this.firePointers.size)this.fire();}else if(p.leftButtonDown())this.fire(p.worldX,p.worldY);
    this.updateEnemies(time);this.updateAsteroids();this.updateBoss(time);this.cleanupProjectiles();this.updateHud(time);
    if(this.stage==="asteroids"&&time-this.stageStartedAt>=this.stageDuration)this.finishStage();
    if(this.stage==="combat"&&!this.spawning&&this.enemies.countActive(true)===0&&!this.transitionPending){this.transitionPending=true;this.time.delayedCall(1400,()=>this.finishStage());}
    if(this.stage==="boss"&&this.boss&&this.bossHp<=0)this.finishBoss();
  }
  private startWave(n:number){
    this.spawnRunId++;this.spawnTimer?.remove(false);this.spawnTimer=undefined;this.spawning=false;this.queue=[];
    this.wave=n;this.transitionPending=false;this.stageStartedAt=this.time.now;this.enemyBullets.clear(true,true);this.playerBullets.clear(true,true);this.enemies.clear(true,true);this.asteroids.clear(true,true);
    this.boss?.destroy();this.boss=undefined;this.bossBar?.destroy();this.bossBarBack?.destroy();this.stage=n===7?"asteroids":n===10?"boss":"combat";
    this.waveText.setText("CYCLE "+String(this.cycle).padStart(2,"0")+" / WAVE "+String(n).padStart(2,"0"));this.announce(n===7?"ASTEROID FIELD":n===10?"BOSS: VOID HARVESTER":"WAVE "+n);this.saveRun();
    if(n===7){this.stageDuration=19000;this.spawnAsteroidField();return;}if(n===10){this.openBoss();return;}this.spawnWaveEnemies(n);
  }
  private announce(label:string){const t=this.add.text(W/2,115,label.toUpperCase(),{fontFamily:"Orbitron",fontSize:"21px",color:"#9cefff",backgroundColor:"#07162b",padding:{x:18,y:10},letterSpacing:2}).setOrigin(.5).setDepth(40);
    this.tweens.add({targets:t,alpha:0,y:82,delay:1000,duration:500,onComplete:()=>t.destroy()});}
  private spawnWaveEnemies(n:number){
    const patterns:string[][]=[["scout","scout","scout","scout"],["scout","interceptor","scout","interceptor","scout"],["interceptor","interceptor","scout","heavy"],
      ["scout","heavy","interceptor","interceptor","scout","heavy"],["interceptor","heavy","interceptor","scout","heavy","interceptor","scout"],["heavy","interceptor","heavy","scout","interceptor","heavy","scout","interceptor"]];
    const waveId=++this.spawnRunId;
    const queue=[...patterns[n-1],...(this.cycle>1?patterns[n-1].slice(0,Math.min(4,this.cycle-1)):[])];
    this.queue=[...queue];this.spawning=true;
    const delay=Math.max(380,780-n*45-(this.cycle-1)*18);
    let index=0;
    const spawnNext=()=>{
      if(waveId!==this.spawnRunId||this.stage!=="combat"||this.wave!==n)return;
      const type=queue[index++];
      if(type)this.spawnEnemy(type,n>=8);
      if(index>=queue.length){this.spawning=false;this.spawnTimer=undefined;this.queue=[];return;}
      this.spawnTimer=this.time.delayedCall(delay,spawnNext);
    };
    // Spawn the first enemy immediately; subsequent spawns use individually
    // tracked timers so a wave transition cannot leave an old timer running.
    spawnNext();
  }
  private spawnEnemy(type:string,horizontal:boolean){
    const fromLeft=horizontal?Math.random()<.5:false,x=horizontal?(fromLeft?-55:W+55):Phaser.Math.Between(95,W-95),y=horizontal?Phaser.Math.Between(125,470):-45;
    const e=this.add.container(x,y),g=this.add.graphics();
    if(type==="scout"){g.fillStyle(0x9c6237,1);g.fillTriangle(-25,-4,-8,-18,0,-2);g.fillTriangle(25,-4,8,-18,0,-2);g.fillStyle(0xffc36b,1);g.fillEllipse(0,0,34,24);g.fillStyle(0xfff0bf,1);g.fillCircle(0,1,5);}
    else if(type==="interceptor"){g.fillStyle(0x6d315d,1);g.fillTriangle(-38,10,-7,-18,0,8);g.fillTriangle(38,10,7,-18,0,8);g.fillStyle(0xf36caa,1);g.fillTriangle(-25,12,0,-23,25,12);g.fillStyle(0xffd9eb,1);g.fillCircle(0,0,5);}
    else{g.fillStyle(0x344b70,1);g.fillRoundedRect(-38,-25,76,50,8);g.fillStyle(0x829bbd,1);g.fillTriangle(-45,8,-30,-18,-18,16);g.fillTriangle(45,8,30,-18,18,16);g.fillStyle(0xff805d,1);g.fillRect(-25,15,15,9);g.fillRect(10,15,15,9);g.fillStyle(0xffd4a2,1);g.fillEllipse(0,-2,25,14);}
    e.add(g);this.physics.add.existing(e);const scale=this.cycle-1;
    const s=type==="scout"?{hp:2+scale,speed:horizontal?130:145,points:100,size:32,fire:1850}:type==="interceptor"?{hp:4+scale,speed:horizontal?175:205,points:180,size:44,fire:1350}:{hp:13+scale*3,speed:horizontal?95:78,points:500,size:78,fire:1150};
    const b=e.body as Phaser.Physics.Arcade.Body;b.setSize(s.size,s.size*.72);b.setVelocity(horizontal?(fromLeft?s.speed:-s.speed):Phaser.Math.Between(-45,45),horizontal?Phaser.Math.Between(-35,35):s.speed);
    e.setData("type",type);e.setData("hp",s.hp);e.setData("maxHp",s.hp);e.setData("points",s.points);e.setData("fireRate",s.fire);e.setData("nextShot",this.time.now+Phaser.Math.Between(600,1300));e.setData("horizontal",horizontal);this.enemies.add(e);
    this.tweens.add({targets:e,angle:{from:-8,to:8},duration:type==="heavy"?900:360,yoyo:true,repeat:-1});
  }
  private updateEnemies(time:number){this.enemies.getChildren().forEach(o=>{const e=o as Phaser.GameObjects.Container;if(!e.active)return;const b=e.body as Phaser.Physics.Arcade.Body,t=e.getData("type") as string;
    if(e.getData("horizontal")){b.velocity.y=Math.sin((time+e.x*4)/420)*75;if((e.x<-100||e.x>W+100)&&!e.getData("escaped")){e.setData("escaped",true);e.destroy();}}
    else if(t==="interceptor"&&e.y>65&&e.y<H-170)b.velocity.x=Phaser.Math.Linear(b.velocity.x,Phaser.Math.Clamp((this.player.x-e.x)*.48,-175,175),.035);
    else if(t==="scout")b.velocity.x=Math.sin((time+e.x*8)/420)*95;else b.velocity.x=Math.sin((time+e.x*3)/1100)*48;
    if(time>=(e.getData("nextShot") as number)){this.enemyAttack(e,t);e.setData("nextShot",time+(e.getData("fireRate") as number)+Phaser.Math.Between(-180,220));}
    if(!e.getData("horizontal")&&e.y>H+60)e.destroy();});}
  private enemyAttack(e:Phaser.GameObjects.Container,t:string){const a=Math.atan2(this.player.y-e.y,this.player.x-e.x);if(t==="interceptor"){this.spawnEnemyBullet(e.x,e.y,a-.13,255,10);this.spawnEnemyBullet(e.x,e.y,a+.13,255,10);}else if(t==="heavy"){for(const s of [-.2,0,.2])this.spawnEnemyBullet(e.x,e.y,a+s,215,16);}else this.spawnEnemyBullet(e.x,e.y,a,230,9);}
  private spawnEnemyBullet(x:number,y:number,a:number,s:number,d:number){const o=this.add.circle(x,y,d>12?7:5,d>12?0xff916b:0xff6c9b).setStrokeStyle(2,0xffd4dc,.9);this.physics.add.existing(o);const b=o.body as Phaser.Physics.Arcade.Body;b.setCircle(d>12?7:5);b.setVelocity(Math.cos(a)*s,Math.sin(a)*s);o.setData("damage",d);this.enemyBullets.add(o);}
  private spawnAsteroidField(){
    this.add.text(W/2,75,"SURVIVE THE FIELD • 19 SECONDS",{fontFamily:"Orbitron",fontSize:"13px",color:"#ffcf8b"}).setOrigin(.5).setDepth(25);
    this.asteroidTimer=this.time.addEvent({delay:Math.max(270,460-(this.cycle-1)*28),loop:true,callback:()=>{if(this.stage!=="asteroids")return;const large=Math.random()<.28,side=Math.random()<.82,fromLeft=Math.random()<.5;
      const x=side?(fromLeft?-45:W+45):Phaser.Math.Between(80,W-80),y=side?Phaser.Math.Between(100,H-100):-45,size=large?Phaser.Math.Between(28,42):Phaser.Math.Between(11,20);
      const r=this.add.container(x,y),g=this.add.graphics(),sides=Phaser.Math.Between(7,10),pts:Phaser.Geom.Point[]=[];for(let i=0;i<sides;i++){const a=i/sides*Math.PI*2,rad=size*Phaser.Math.FloatBetween(.78,1.12);pts.push(new Phaser.Geom.Point(Math.cos(a)*rad,Math.sin(a)*rad));}
      g.fillStyle(large?0x777d89:0x9a8d82,1);g.fillPoints(pts,true);g.lineStyle(2,0xc4b8a9,.45);g.strokePoints(pts,true);g.fillStyle(0x343c4b,.65);g.fillCircle(-size*.2,-size*.12,size*.18);g.fillCircle(size*.28,size*.2,size*.12);
      r.add(g);this.physics.add.existing(r);const b=r.body as Phaser.Physics.Arcade.Body;b.setCircle(size*.78);b.setVelocity(side?(fromLeft?1:-1)*Phaser.Math.Between(160,large?260:340)*(1+(this.cycle-1)*.08):Phaser.Math.Between(-90,90),side?Phaser.Math.Between(-70,70):Phaser.Math.Between(150,large?230:310));
      r.setData("large",large);r.setData("destructible",!large&&Math.random()<.3);r.setData("hp",2);this.asteroids.add(r);this.tweens.add({targets:r,angle:Phaser.Math.Between(-180,180),duration:Phaser.Math.Between(1400,3600),repeat:-1});}});
  }
  private updateAsteroids(){this.asteroids.getChildren().forEach(o=>{const r=o as Phaser.GameObjects.Container;if(r.active&&(r.x<-100||r.x>W+100||r.y>H+100))r.destroy();});}
  private openBoss(){
    this.stage="boss";this.bossMaxHp=900+(this.cycle-1)*220;this.bossHp=this.bossMaxHp;this.bossAttackIndex=0;this.bossNextAttack=this.time.now+1400;
    const boss=this.add.container(W/2,175),g=this.add.graphics();g.fillStyle(0x182844,1);g.fillRoundedRect(-190,-65,380,130,22);g.fillStyle(0x344e77,1);g.fillTriangle(-210,30,-160,-70,-75,40);g.fillTriangle(210,30,160,-70,75,40);
    g.fillStyle(0x713d82,1);g.fillTriangle(-150,-30,-85,-112,0,-48);g.fillTriangle(150,-30,85,-112,0,-48);g.fillStyle(0xff5d8b,1);g.fillEllipse(0,5,110,48);g.fillStyle(0xffd1e4,1);g.fillEllipse(0,5,48,16);g.lineStyle(5,0x7e9fc5,.8);g.strokeRoundedRect(-190,-65,380,130,22);
    boss.add(g);this.physics.add.existing(boss);(boss.body as Phaser.Physics.Arcade.Body).setSize(330,105);(boss.body as Phaser.Physics.Arcade.Body).setImmovable(true);this.boss=boss;
    this.physics.add.overlap(this.playerBullets,boss,b=>{const shot=b as Phaser.GameObjects.GameObject;if(!shot.active||!this.boss?.active)return;shot.destroy();this.bossHp=Math.max(0,this.bossHp-(12+this.weaponLevel*4));this.updateBossBar();});
    this.bossBarBack=this.add.rectangle(W/2,82,430,16,0x2b1c36).setDepth(26);this.bossBar=this.add.rectangle(W/2-213,82,426,10,0xff5e91).setOrigin(0).setDepth(27);
    this.add.text(W/2,55,"VOID HARVESTER / CAPITAL THREAT",{fontFamily:"Orbitron",fontSize:"12px",color:"#ff9fbe"}).setOrigin(.5).setDepth(27);
    this.tweens.add({targets:boss,x:{from:W/2-40,to:W/2+40},y:{from:160,to:205},duration:2400,yoyo:true,repeat:-1,ease:"Sine.inOut"});
  }
  private updateBoss(time:number){if(this.stage!=="boss"||!this.boss?.active||time<this.bossNextAttack)return;const a=Math.atan2(this.player.y-this.boss.y,this.player.x-this.boss.x),phase=this.bossHp/this.bossMaxHp,p=this.bossAttackIndex++%3;
    if(p===0){for(let i=-3;i<=3;i++)this.spawnEnemyBullet(this.boss.x,this.boss.y+55,Math.PI/2+i*.16,235+(this.cycle-1)*8,12);}
    else if(p===1){for(const s of [-.16,0,.16])this.spawnEnemyBullet(this.boss.x,this.boss.y+55,a+s,290,15);}
    else{const x=Phaser.Math.Clamp(this.player.x,120,W-120),warning=this.add.rectangle(x,H/2,32,H-130,0xff426f,.18).setDepth(12);this.tweens.add({targets:warning,alpha:.65,duration:500,yoyo:true,repeat:1,onComplete:()=>{if(this.stage==="boss"&&Math.abs(this.player.x-x)<58)this.damagePlayer(phase<.35?34:22);warning.destroy();}});}
    if(phase<.35)for(let i=0;i<5;i++)this.spawnEnemyBullet(this.boss.x,this.boss.y+55,a+(i-2)*.24,320,13);this.bossNextAttack=time+(phase<.35?1000:1450);}
  private updateBossBar(){if(this.bossBar)this.bossBar.width=426*(this.bossHp/this.bossMaxHp);}
  private finishBoss(){if(this.stage!=="boss"||this.transitionPending)return;this.transitionPending=true;this.boss?.destroy();this.boss=undefined;this.enemyBullets.clear(true,true);this.bossBar?.destroy();this.bossBarBack?.destroy();
    this.cameras.main.shake(550,.012);this.cameras.main.flash(350,120,210,255);this.burst(W/2,180,0x9cefff,48);this.score+=5000;this.currency+=80;this.updateHud(this.time.now);this.stage="results";
    const shade=this.add.rectangle(W/2,H/2,W,H,0x020611,.88).setDepth(90),title=this.add.text(W/2,185,"SECTOR CLEARED",{fontFamily:"Orbitron",fontSize:"38px",color:"#8ff4ff"}).setOrigin(.5).setDepth(91);
    const info=this.add.text(W/2,265,"CYCLE "+this.cycle+" COMPLETE\nSCORE "+this.score.toLocaleString()+"\nSALVAGE BONUS +80 CR",{fontFamily:"Orbitron",fontSize:"16px",color:"#dcecff",align:"center",lineSpacing:13}).setOrigin(.5).setDepth(91);
    const btn=this.add.text(W/2,420,"[ CONTINUE TO NEXT CYCLE ]",{fontFamily:"Orbitron",fontSize:"16px",color:"#72eaff",backgroundColor:"#102d4c",padding:{x:24,y:16}}).setOrigin(.5).setDepth(91).setInteractive({useHandCursor:true});
    btn.on("pointerdown",()=>{[shade,title,info,btn].forEach(o=>o.destroy());this.cycle++;this.hp=Math.min(this.maxHp,this.hp+20);this.startWave(1);});}
  private finishStage(){if(this.gameEnded||this.stage==="workshop"||this.stage==="results"||(this.transitionPending&&this.stage!=="combat"))return;this.transitionPending=true;if(this.stage==="asteroids"){this.asteroidTimer?.remove();this.asteroids.clear(true,true);this.currency+=15;this.score+=750;this.updateHud(this.time.now);}
    if(this.wave===9){this.openWorkshop();return;}this.time.delayedCall(750,()=>this.startWave(this.wave+1));}
  private openWorkshop(){
    this.stage="workshop";this.saveRun();this.enemyBullets.clear(true,true);this.playerBullets.clear(true,true);this.workshopObjects=[];
    const add=(o:Phaser.GameObjects.GameObject)=>{o.setDepth(100);this.workshopObjects.push(o);return o;};
    add(this.add.rectangle(W/2,H/2,W,H,0x030918,.96));add(this.add.text(W/2,85,"FIELD WORKSHOP",{fontFamily:"Orbitron",fontSize:"30px",color:"#8beeff"}).setOrigin(.5));
    add(this.add.text(W/2,125,"REARM • REPAIR • PREPARE FOR THE VOID HARVESTER",{fontFamily:"Orbitron",fontSize:"11px",color:"#8ca9c9"}).setOrigin(.5));
    const stats=add(this.add.text(W/2,180,this.workshopStats(),{fontFamily:"Rajdhani",fontSize:"19px",color:"#f3f7ff"}).setOrigin(.5)) as Phaser.GameObjects.Text;
    const items=[{name:"HULL REPAIR",desc:"Restore 35 hull points",cost:18,apply:()=>{if(this.hp>=this.maxHp)return false;this.hp=Math.min(this.maxHp,this.hp+35);return true;}},
      {name:"REINFORCED ARMOR",desc:"Reduce incoming damage by 12%",cost:35,apply:()=>{if(this.armorLevel>=3)return false;this.armorLevel++;return true;}},
      {name:"WEAPON OVERCHARGE",desc:"Increase primary weapon damage",cost:40,apply:()=>{if(this.weaponLevel>=4)return false;this.weaponLevel++;return true;}},
      {name:"SPECIAL CAPACITOR",desc:"Increase pulse damage and radius",cost:32,apply:()=>{if(this.specialLevel>=3)return false;this.specialLevel++;return true;}}];
    items.forEach((item,i)=>{const y=245+i*72;add(this.add.rectangle(W/2,y,650,58,0x0d1d36,.98).setStrokeStyle(1,0x315575,.9));
      add(this.add.text(360,y-13,item.name,{fontFamily:"Orbitron",fontSize:"13px",color:"#dff8ff"}).setOrigin(0,.5));add(this.add.text(360,y+11,item.desc+" • "+item.cost+" CR",{fontFamily:"Rajdhani",fontSize:"15px",color:"#91aac7"}).setOrigin(0,.5));
      const button=add(this.add.text(830,y,"PURCHASE",{fontFamily:"Orbitron",fontSize:"11px",color:"#72eaff",backgroundColor:"#15395a",padding:{x:14,y:10}}).setOrigin(.5).setInteractive({useHandCursor:true})) as Phaser.GameObjects.Text;
      button.on("pointerdown",()=>{if(this.currency<item.cost){this.workshopMessage("NOT ENOUGH CREDITS");return;}if(!item.apply()){this.workshopMessage("UPGRADE MAXED / NOT NEEDED");return;}
        this.currency-=item.cost;stats.setText(this.workshopStats());this.currencyText.setText("CR "+String(this.currency).padStart(3,"0"));this.saveRun();this.workshopMessage(item.name+" INSTALLED");});});
    const launch=add(this.add.text(W/2,610,"[ LAUNCH WAVE 10 / VOID HARVESTER ]",{fontFamily:"Orbitron",fontSize:"15px",color:"#061321",backgroundColor:"#76eaff",padding:{x:24,y:16}}).setOrigin(.5).setInteractive({useHandCursor:true}));
    launch.on("pointerdown",()=>{this.workshopObjects.forEach(o=>o.destroy());this.workshopObjects=[];this.startWave(10);});}
  private workshopStats(){return "CREDITS "+this.currency+"   HULL "+this.hp+"/"+this.maxHp+"   ARMOR "+this.armorLevel+"   WEAPON "+this.weaponLevel+"   SPECIAL "+this.specialLevel;}
  private workshopMessage(m:string){const t=this.add.text(W/2,675,m,{fontFamily:"Orbitron",fontSize:"12px",color:"#ffd77b",backgroundColor:"#111e34",padding:{x:12,y:8}}).setOrigin(.5).setDepth(120);this.time.delayedCall(1300,()=>t.destroy());}
  private fire(tx?:number,ty?:number){const now=this.time.now;if(now-this.lastShot<145||this.gameEnded||this.paused)return;this.lastShot=now;let a=-Math.PI/2;
    if(tx!==undefined&&ty!==undefined)a=Math.atan2(ty-this.player.y,tx-this.player.x);else if(this.touchMode){let target:Phaser.GameObjects.Container|undefined,d=Infinity;
      this.enemies.getChildren().forEach(o=>{const e=o as Phaser.GameObjects.Container,dist=Phaser.Math.Distance.Between(this.player.x,this.player.y,e.x,e.y);if(e.active&&dist<d){target=e;d=dist;}});
      if(this.boss?.active&&Phaser.Math.Distance.Between(this.player.x,this.player.y,this.boss.x,this.boss.y)<d)target=this.boss;if(target)a=Phaser.Math.Angle.Between(this.player.x,this.player.y,target.x,target.y);}
    const shot=this.add.ellipse(this.player.x+Math.cos(a)*25,this.player.y+Math.sin(a)*25,7,17,0x7cf4ff).setStrokeStyle(2,0x2a9dff,.95).setRotation(a+Math.PI/2);
    this.physics.add.existing(shot);const b=shot.body as Phaser.Physics.Arcade.Body;b.setCircle(5);b.setVelocity(Math.cos(a)*720,Math.sin(a)*720);shot.setData("damage",1+this.weaponLevel);this.playerBullets.add(shot);}
  private hitEnemy(bullet:Phaser.GameObjects.GameObject,e:Phaser.GameObjects.Container){if(!bullet.active||!e.active)return;bullet.destroy();const hp=(e.getData("hp") as number)-(bullet.getData("damage") as number||1);e.setData("hp",hp);
    const f=this.add.circle(e.x,e.y,11,0xc8f8ff,.75).setDepth(10);this.tweens.add({targets:f,alpha:0,scale:2.2,duration:130,onComplete:()=>f.destroy()});if(hp<=0)this.destroyEnemy(e,true);}
  private destroyEnemy(e:Phaser.GameObjects.Container,award:boolean){if(!e.active)return;const x=e.x,y=e.y,t=e.getData("type") as string;if(award){this.score+=e.getData("points") as number;this.currency+=t==="heavy"?8:t==="interceptor"?4:2;this.updateHud(this.time.now);}e.destroy();this.burst(x,y,t==="heavy"?0xffa16c:0x75eaff,t==="heavy"?18:10);if(t==="heavy")this.cameras.main.shake(120,.003);}
  private burst(x:number,y:number,c:number,n:number){for(let i=0;i<n;i++){const p=this.add.circle(x,y,Phaser.Math.Between(2,5),c);this.tweens.add({targets:p,x:x+Phaser.Math.Between(-65,65),y:y+Phaser.Math.Between(-65,65),alpha:0,scale:.1,duration:Phaser.Math.Between(280,560),onComplete:()=>p.destroy()});}}
  private damagePlayer(amount:number){const now=this.time.now;if(this.gameEnded||now<this.nextDamageAt)return;this.nextDamageAt=now+850;const reduction=Math.min(.36,this.armorLevel*.12);
    this.hp=Math.max(0,this.hp-Math.max(1,Math.round(amount*(1-reduction))));this.cameras.main.shake(160,.006);this.player.setAlpha(.35);this.tweens.add({targets:this.player,alpha:1,duration:100,yoyo:true,repeat:4});this.updateHud(now);
    if(this.hp<=0){this.gameEnded=true;this.physics.world.pause();try{localStorage.removeItem(this.savedRunKey);}catch{}this.time.delayedCall(350,()=>this.scene.start("over",{score:this.score,wave:this.wave,cycle:this.cycle}));}}
  private activateSpecial(){if(this.gameEnded||this.paused||this.stage==="workshop"||this.time.now<this.specialReadyAt)return;this.specialReadyAt=this.time.now+8500;const radius=270+this.specialLevel*45;
    const ring=this.add.circle(this.player.x,this.player.y,34,0x65eaff,.2).setStrokeStyle(4,0x8cecff,.95).setDepth(15);this.tweens.add({targets:ring,scale:7+this.specialLevel,alpha:0,duration:520,onComplete:()=>ring.destroy()});
    this.cameras.main.flash(130,35,115,160,false);this.enemyBullets.clear(true,true);this.enemies.getChildren().forEach(o=>{const e=o as Phaser.GameObjects.Container;if(e.active&&Phaser.Math.Distance.Between(this.player.x,this.player.y,e.x,e.y)<radius){const hp=(e.getData("hp") as number)-(5+this.specialLevel*3);if(hp<=0)this.destroyEnemy(e,true);else e.setData("hp",hp);}});
    if(this.boss?.active&&Phaser.Math.Distance.Between(this.player.x,this.player.y,this.boss.x,this.boss.y)<radius+180){this.bossHp=Math.max(0,this.bossHp-90-this.specialLevel*45);this.updateBossBar();}}
  private cleanupProjectiles(){[this.playerBullets,this.enemyBullets].forEach(g=>g.getChildren().forEach(o=>{const p=o as Phaser.GameObjects.GameObject&{x:number;y:number};if(p.active&&(p.x<-40||p.x>W+40||p.y<-60||p.y>H+60))p.destroy();}));}
  private updateHud(t:number){this.scoreText.setText("SCORE "+String(this.score).padStart(6,"0"));this.hpText.setText("HULL "+this.hp+"%");this.hpBar.width=125*(this.hp/this.maxHp);
    this.hpBar.setFillStyle(this.hp>55?0x5be6ff:this.hp>25?0xffc36b:0xff5577);this.currencyText.setText("CR "+String(this.currency).padStart(3,"0"));
    if(t>=this.specialReadyAt)this.specialText.setText("SP READY").setColor("#a8eaff");else this.specialText.setText("SP "+((this.specialReadyAt-t)/1000).toFixed(1)+"s").setColor("#ffca8b");}
  private togglePause(){if(this.gameEnded||this.stage==="workshop"||this.stage==="results")return;this.paused=!this.paused;this.physics.world.isPaused=this.paused;this.time.paused=this.paused;
    if(this.paused){this.pauseShade=this.add.rectangle(W/2,H/2,W,H,0x020611,.82).setDepth(80).setInteractive();this.pauseLabel=this.add.text(W/2,H/2,"PAUSED\n\nPRESS ESC TO RESUME",{fontFamily:"Orbitron",fontSize:"25px",align:"center",color:"#8cecff",lineSpacing:16}).setOrigin(.5).setDepth(81);this.pauseShade.on("pointerdown",()=>this.togglePause());}
    else{this.pauseShade?.destroy();this.pauseLabel?.destroy();}}
  private saveRun(){try{localStorage.setItem(this.savedRunKey,JSON.stringify({cycle:this.cycle,wave:this.wave,stage:this.stage,score:this.score,currency:this.currency,hp:this.hp,armorLevel:this.armorLevel,weaponLevel:this.weaponLevel,specialLevel:this.specialLevel}));}catch{}}
  private restoreRun(){try{const raw=localStorage.getItem(this.savedRunKey);if(!raw)return;const d=JSON.parse(raw);if(!d||typeof d!=="object"||!Number.isFinite(d.cycle)||!Number.isFinite(d.wave)||d.wave<1||d.wave>10)return;
      this.cycle=Math.max(1,Math.floor(d.cycle));this.wave=Phaser.Math.Clamp(Math.floor(Number(d.wave)||1),1,10);this.resumeWorkshop=d.stage==="workshop";this.score=Math.max(0,Number(d.score)||0);this.currency=Math.max(0,Number(d.currency)||0);this.hp=Phaser.Math.Clamp(Number(d.hp)||100,1,100);
      this.armorLevel=Phaser.Math.Clamp(Number(d.armorLevel)||0,0,3);this.weaponLevel=Phaser.Math.Clamp(Number(d.weaponLevel)||0,0,4);this.specialLevel=Phaser.Math.Clamp(Number(d.specialLevel)||0,0,3);}
    catch{try{localStorage.removeItem(this.savedRunKey);}catch{}}}
}
class OverScene extends Phaser.Scene {
  constructor() { super("over"); }
  create(data: { score: number; wave: number }) {
    new Starfield(this);
    this.add.text(W / 2, 190, "SIGNAL LOST", { fontFamily: "Orbitron", fontSize: "42px", color: "#ff6684" }).setOrigin(.5);
    this.add.text(W / 2, 270, "FINAL SCORE  " + String(data.score ?? 0).padStart(6, "0"), {
      fontFamily: "Orbitron", fontSize: "19px", color: "#dcecff"
    }).setOrigin(.5);
    this.add.text(W / 2, 315, "ENCOUNTER REACHED  " + String(data.wave ?? 1).padStart(2, "0"), {
      fontFamily: "Orbitron", fontSize: "13px", color: "#91aac7"
    }).setOrigin(.5);
    const makeAction = (y: number, label: string, action: () => void) => {
      const button = this.add.text(W / 2, y, label, {
        fontFamily: "Orbitron", fontSize: "15px", color: "#65eaff", backgroundColor: "#10233d", padding: { x: 24, y: 15 }
      }).setOrigin(.5).setInteractive({ useHandCursor: true });
      button.on("pointerover", () => button.setColor("#ffffff"));
      button.on("pointerout", () => button.setColor("#65eaff"));
      button.on("pointerdown", action);
    };
    makeAction(405, "[ RETRY RUN ]", () => this.scene.start("game"));
    makeAction(480, "[ RETURN TO MAIN MENU ]", () => this.scene.start("menu"));
  }
}

new Phaser.Game({type:Phaser.AUTO,parent:"game",width:W,height:H,backgroundColor:"#050816",physics:{default:"arcade",arcade:{debug:false}},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:false,pixelArt:true,roundPixels:true},scene:[MenuScene,GameScene,OverScene]});
