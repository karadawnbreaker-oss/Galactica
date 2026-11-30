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
  private player!: Phaser.GameObjects.Container;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private playerBullets!: Phaser.Physics.Arcade.Group;
  private enemyBullets!: Phaser.Physics.Arcade.Group;
  private enemies!: Phaser.Physics.Arcade.Group;
  private score = 0;
  private hp = 100;
  private maxHp = 100;
  private wave = 0;
  private lastShot = 0;
  private nextDamageAt = 0;
  private specialReadyAt = 0;
  private paused = false;
  private gameEnded = false;
  private touchMode = false;
  private firePointers = new Set<number>();
  private joystickBase!: Phaser.GameObjects.Arc;
  private joystickKnob!: Phaser.GameObjects.Arc;
  private joystick = { active: false, id: -1, x: 0, y: 0, dx: 0, dy: 0 };
  private scoreText!: Phaser.GameObjects.Text;
  private waveText!: Phaser.GameObjects.Text;
  private hpText!: Phaser.GameObjects.Text;
  private hpBar!: Phaser.GameObjects.Rectangle;
  private specialText!: Phaser.GameObjects.Text;
  private queue: string[] = [];
  private spawning = false;
  private nextWaveAt = 0;
  private pauseShade?: Phaser.GameObjects.Rectangle;
  private pauseLabel?: Phaser.GameObjects.Text;

  constructor() { super("game"); }

  create() {
    new Starfield(this);
    this.physics.world.setBounds(30, 55, W - 60, H - 70);
    this.playerBullets = this.physics.add.group({ maxSize: 140 });
    this.enemyBullets = this.physics.add.group({ maxSize: 120 });
    this.enemies = this.physics.add.group({ maxSize: 36 });

    this.player = makeShip(this, W / 2, H - 120, 1.12);
    this.physics.add.existing(this.player);
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    playerBody.setCollideWorldBounds(true);
    playerBody.setSize(28, 38);

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys("W,A,S,D,SPACE,ESC") as Record<string, Phaser.Input.Keyboard.Key>;
    this.touchMode = this.sys.game.device.input.touch;
    if (this.touchMode) this.createTouchControls();

    this.add.rectangle(W / 2, 32, W, 64, 0x071225, .94).setDepth(20);
    this.add.text(28, 17, "GALACTICA  /  DEEP SPACE", { fontFamily: "Orbitron", fontSize: "13px", color: "#74eaff" }).setDepth(21);
    this.scoreText = this.add.text(450, 18, "SCORE  000000", { fontFamily: "Orbitron", fontSize: "13px", color: "#ffffff" }).setDepth(21);
    this.waveText = this.add.text(720, 18, "ENCOUNTER  01", { fontFamily: "Orbitron", fontSize: "13px", color: "#8cecff" }).setDepth(21);
    this.hpText = this.add.text(930, 16, "HULL", { fontFamily: "Orbitron", fontSize: "11px", color: "#ff8ca5" }).setDepth(21);
    this.add.rectangle(1000, 25, 150, 12, 0x26364c).setOrigin(0).setDepth(21);
    this.hpBar = this.add.rectangle(1000, 25, 150, 12, 0x5be6ff).setOrigin(0).setDepth(22);
    this.specialText = this.add.text(1170, 18, "SP READY", { fontFamily: "Orbitron", fontSize: "11px", color: "#a8eaff" }).setOrigin(1, 0).setDepth(21);
    this.add.text(28, H - 26, "WASD / ARROWS MOVE     MOUSE AIM + HOLD FIRE     SPACE SPECIAL     ESC PAUSE", {
      fontFamily: "Orbitron", fontSize: "9px", color: "#7893b6"
    }).setDepth(20);

    this.physics.add.overlap(this.playerBullets, this.enemies, (bullet, enemy) => this.hitEnemy(bullet as Phaser.GameObjects.GameObject, enemy as Phaser.GameObjects.Container));
    this.physics.add.overlap(this.enemyBullets, this.player, bullet => {
      const projectile = bullet as Phaser.GameObjects.GameObject;
      const damage = projectile.getData("damage") as number;
      projectile.destroy();
      this.damagePlayer(damage || 14);
    });
    this.physics.add.overlap(this.player, this.enemies, (_player, enemy) => {
      const target = enemy as Phaser.GameObjects.Container;
      this.destroyEnemy(target, false);
      this.damagePlayer(target.getData("type") === "heavy" ? 28 : 20);
    });

    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (!this.touchMode || this.gameEnded) return;
      if (pointer.y > H - 205 && pointer.x < W * .36) {
        this.joystick.active = true;
        this.joystick.id = pointer.id;
        this.joystick.x = pointer.x;
        this.joystick.y = pointer.y;
        this.joystick.dx = 0;
        this.joystick.dy = 0;
        this.joystickBase.setPosition(pointer.x, pointer.y);
        this.joystickKnob.setPosition(pointer.x, pointer.y);
      } else if (pointer.y > H - 190 && pointer.x > W * .83) {
        this.firePointers.add(pointer.id);
      } else if (pointer.y > H - 175 && pointer.x > W * .65 && pointer.x < W * .83) {
        this.activateSpecial();
      }
    });
    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (!this.joystick.active || pointer.id !== this.joystick.id) return;
      this.joystick.dx = Phaser.Math.Clamp((pointer.x - this.joystick.x) / 48, -1, 1);
      this.joystick.dy = Phaser.Math.Clamp((pointer.y - this.joystick.y) / 48, -1, 1);
      this.joystickKnob.setPosition(this.joystick.x + this.joystick.dx * 38, this.joystick.y + this.joystick.dy * 38);
    });
    const releasePointer = (pointer: Phaser.Input.Pointer) => {
      this.firePointers.delete(pointer.id);
      if (pointer.id === this.joystick.id) {
        this.joystick.active = false;
        this.joystick.dx = 0;
        this.joystick.dy = 0;
        this.joystickBase.setPosition(112, H - 108);
        this.joystickKnob.setPosition(112, H - 108);
      }
    };
    this.input.on("pointerup", releasePointer);
    this.input.on("pointerupoutside", releasePointer);
    this.input.on("gameout", () => {
      this.firePointers.clear();
      this.joystick.active = false;
      this.joystick.dx = 0;
      this.joystick.dy = 0;
      if (this.joystickKnob?.active) this.joystickKnob.setPosition(112, H - 108);
    });

    const pause = this.add.text(W - 28, 17, "Ⅱ", { fontFamily: "Orbitron", fontSize: "19px", color: "#8cecff" })
      .setOrigin(1, 0).setDepth(23).setInteractive({ useHandCursor: true });
    pause.on("pointerdown", () => this.togglePause());
    this.input.keyboard?.on("keydown-ESC", () => this.togglePause());
    this.input.keyboard?.on("keydown-SPACE", () => this.activateSpecial());

    this.startEncounter(1);
    this.cameras.main.fadeIn(350, 0, 0, 0);
    this.events.once("shutdown", () => {
      this.firePointers.clear();
      this.input.removeAllListeners();
    });
  }

  private createTouchControls() {
    this.input.addPointer(2);
    this.joystickBase = this.add.circle(112, H - 108, 62, 0x0b1d35, .58).setStrokeStyle(2, 0x68cfff, .7).setDepth(30).setScrollFactor(0);
    this.joystickKnob = this.add.circle(112, H - 108, 24, 0x28517a, .82).setStrokeStyle(2, 0x8deaff, .9).setDepth(31).setScrollFactor(0);
    this.add.circle(W - 112, H - 112, 53, 0x5a1938, .72).setStrokeStyle(3, 0xff7797, .95).setDepth(30).setScrollFactor(0);
    this.add.text(W - 112, H - 123, "FIRE", { fontFamily: "Orbitron", fontSize: "13px", color: "#ffffff" }).setOrigin(.5).setDepth(31).setScrollFactor(0);
    this.add.circle(W - 245, H - 100, 34, 0x152e55, .86).setStrokeStyle(2, 0x6c9dff, .95).setDepth(30).setScrollFactor(0);
    this.add.text(W - 245, H - 110, "SP", { fontFamily: "Orbitron", fontSize: "12px", color: "#b9d8ff" }).setOrigin(.5).setDepth(31).setScrollFactor(0);
  }

  update(time: number) {
    if (this.paused || this.gameEnded) return;
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const left = this.keys.A.isDown || this.cursors.left.isDown;
    const right = this.keys.D.isDown || this.cursors.right.isDown;
    const up = this.keys.W.isDown || this.cursors.up.isDown;
    const down = this.keys.S.isDown || this.cursors.down.isDown;
    let vx = (right ? 1 : 0) - (left ? 1 : 0) + this.joystick.dx;
    let vy = (down ? 1 : 0) - (up ? 1 : 0) + this.joystick.dy;
    const magnitude = Math.hypot(vx, vy) || 1;
    vx /= magnitude;
    vy /= magnitude;
    body.setVelocity(vx * 350, vy * 350);

    const pointer = this.input.activePointer;
    if (this.touchMode) {
      if (this.firePointers.size > 0) this.fire();
    } else if (pointer.leftButtonDown()) {
      this.fire(pointer.worldX, pointer.worldY);
    }

    this.updateEnemies(time);
    this.cleanupProjectiles();
    this.updateHud(time);

    if (!this.spawning && this.enemies.countActive(true) === 0 && this.nextWaveAt === 0) {
      this.nextWaveAt = time + 2400;
    }
    if (this.nextWaveAt > 0 && time >= this.nextWaveAt) {
      this.nextWaveAt = 0;
      this.startEncounter(this.wave + 1);
    }
  }

  private startEncounter(number: number) {
    this.wave = number;
    this.waveText.setText("ENCOUNTER  " + String(number).padStart(2, "0"));
    const patterns: string[][] = [
      ["scout", "scout", "scout", "scout"],
      ["scout", "interceptor", "scout", "interceptor", "scout"],
      ["interceptor", "interceptor", "scout", "heavy"],
      ["scout", "heavy", "interceptor", "interceptor", "scout", "heavy"],
      ["interceptor", "heavy", "interceptor", "scout", "heavy", "interceptor", "scout"]
    ];
    const base = patterns[Math.min(number - 1, patterns.length - 1)];
    this.queue = [...base, ...(number > 5 ? base.slice(0, Math.min(5, Math.floor(number / 2))) : [])];
    this.spawning = true;
    this.time.addEvent({
      delay: Math.max(440, 850 - number * 35),
      repeat: this.queue.length - 1,
      callback: () => {
        const type = this.queue.shift();
        if (type) this.spawnEnemy(type);
        if (this.queue.length === 0) this.spawning = false;
      }
    });
    const announcement = this.add.text(W / 2, 112, "ENCOUNTER " + String(number).padStart(2, "0"), {
      fontFamily: "Orbitron", fontSize: "19px", color: "#9cefff", backgroundColor: "#07162b", padding: { x: 16, y: 9 }
    }).setOrigin(.5).setDepth(25);
    this.tweens.add({ targets: announcement, alpha: 0, y: 85, delay: 950, duration: 500, onComplete: () => announcement.destroy() });
  }

  private spawnEnemy(type: string) {
    const x = Phaser.Math.Between(95, W - 95);
    const enemy = this.add.container(x, -40);
    const graphics = this.add.graphics();
    if (type === "scout") {
      graphics.fillStyle(0x9c6237, 1);
      graphics.fillTriangle(-25, -4, -8, -18, 0, -2);
      graphics.fillTriangle(25, -4, 8, -18, 0, -2);
      graphics.fillStyle(0xffc36b, 1);
      graphics.fillEllipse(0, 0, 34, 24);
      graphics.fillStyle(0xfff0bf, 1);
      graphics.fillCircle(0, 1, 5);
    } else if (type === "interceptor") {
      graphics.fillStyle(0x6d315d, 1);
      graphics.fillTriangle(-38, 10, -7, -18, 0, 8);
      graphics.fillTriangle(38, 10, 7, -18, 0, 8);
      graphics.fillStyle(0xf36caa, 1);
      graphics.fillTriangle(-25, 12, 0, -23, 25, 12);
      graphics.fillStyle(0xffd9eb, 1);
      graphics.fillCircle(0, 0, 5);
    } else {
      graphics.fillStyle(0x344b70, 1);
      graphics.fillRoundedRect(-38, -25, 76, 50, 8);
      graphics.fillStyle(0x829bbd, 1);
      graphics.fillTriangle(-45, 8, -30, -18, -18, 16);
      graphics.fillTriangle(45, 8, 30, -18, 18, 16);
      graphics.fillStyle(0xff805d, 1);
      graphics.fillRect(-25, 15, 15, 9);
      graphics.fillRect(10, 15, 15, 9);
      graphics.fillStyle(0xffd4a2, 1);
      graphics.fillEllipse(0, -2, 25, 14);
    }
    enemy.add(graphics);
    this.physics.add.existing(enemy);
    const body = enemy.body as Phaser.Physics.Arcade.Body;
    const stats = type === "scout" ? { hp: 2, speed: 145, points: 100, size: 32, fire: 1850 } :
      type === "interceptor" ? { hp: 4, speed: 205, points: 180, size: 44, fire: 1350 } :
      { hp: 13, speed: 78, points: 500, size: 78, fire: 1150 };
    body.setSize(stats.size, stats.size * .72);
    body.setVelocity(Phaser.Math.Between(-45, 45), stats.speed);
    enemy.setData("type", type);
    enemy.setData("hp", stats.hp);
    enemy.setData("maxHp", stats.hp);
    enemy.setData("points", stats.points);
    enemy.setData("fireRate", stats.fire);
    enemy.setData("nextShot", this.time.now + Phaser.Math.Between(600, 1300));
    enemy.setData("bornAt", this.time.now);
    this.enemies.add(enemy);
    if (type === "heavy") {
      this.tweens.add({ targets: enemy, angle: { from: -3, to: 3 }, duration: 900, yoyo: true, repeat: -1 });
    } else {
      this.tweens.add({ targets: enemy, angle: { from: -9, to: 9 }, duration: type === "scout" ? 420 : 280, yoyo: true, repeat: -1 });
    }
  }

  private updateEnemies(time: number) {
    this.enemies.getChildren().forEach(object => {
      const enemy = object as Phaser.GameObjects.Container;
      if (!enemy.active) return;
      const body = enemy.body as Phaser.Physics.Arcade.Body;
      const type = enemy.getData("type") as string;
      if (type === "interceptor" && enemy.y > 65 && enemy.y < H - 170) {
        body.velocity.x = Phaser.Math.Linear(body.velocity.x, Phaser.Math.Clamp((this.player.x - enemy.x) * .48, -175, 175), .035);
      } else if (type === "scout") {
        body.velocity.x = Math.sin((time + enemy.x * 8) / 420) * 95;
      } else {
        body.velocity.x = Math.sin((time + enemy.x * 3) / 1100) * 48;
      }
      const nextShot = enemy.getData("nextShot") as number;
      if (enemy.y > 45 && enemy.y < H - 95 && time >= nextShot) {
        this.enemyAttack(enemy, type);
        enemy.setData("nextShot", time + (enemy.getData("fireRate") as number) + Phaser.Math.Between(-180, 220));
      }
      if (enemy.y > H + 60) enemy.destroy();
    });
  }

  private enemyAttack(enemy: Phaser.GameObjects.Container, type: string) {
    const angle = Math.atan2(this.player.y - enemy.y, this.player.x - enemy.x);
    if (type === "interceptor") {
      this.spawnEnemyBullet(enemy.x, enemy.y + 12, angle - .13, 255, 10);
      this.spawnEnemyBullet(enemy.x, enemy.y + 12, angle + .13, 255, 10);
    } else if (type === "heavy") {
      for (const spread of [-.2, 0, .2]) this.spawnEnemyBullet(enemy.x, enemy.y + 18, angle + spread, 215, 16);
    } else {
      this.spawnEnemyBullet(enemy.x, enemy.y + 12, angle, 230, 9);
    }
  }

  private spawnEnemyBullet(x: number, y: number, angle: number, speed: number, damage: number) {
    const shot = this.add.circle(x, y, damage > 12 ? 7 : 5, damage > 12 ? 0xff916b : 0xff6c9b);
    shot.setStrokeStyle(2, 0xffd4dc, .9);
    this.physics.add.existing(shot);
    const body = shot.body as Phaser.Physics.Arcade.Body;
    body.setCircle(damage > 12 ? 7 : 5);
    body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    shot.setData("damage", damage);
    this.enemyBullets.add(shot);
  }

  private fire(targetX?: number, targetY?: number) {
    const now = this.time.now;
    if (now - this.lastShot < 145 || this.gameEnded || this.paused) return;
    this.lastShot = now;
    let angle = -Math.PI / 2;
    if (targetX !== undefined && targetY !== undefined) {
      angle = Math.atan2(targetY - this.player.y, targetX - this.player.x);
    } else if (this.touchMode) {
      let nearest: Phaser.GameObjects.Container | undefined;
      let nearestDistance = Infinity;
      this.enemies.getChildren().forEach(object => {
        const candidate = object as Phaser.GameObjects.Container;
        const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, candidate.x, candidate.y);
        if (candidate.active && distance < nearestDistance) { nearest = candidate; nearestDistance = distance; }
      });
      if (nearest) angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, nearest.x, nearest.y);
    }
    const shot = this.add.ellipse(this.player.x + Math.cos(angle) * 25, this.player.y + Math.sin(angle) * 25, 7, 17, 0x7cf4ff);
    shot.setStrokeStyle(2, 0x2a9dff, .95).setRotation(angle + Math.PI / 2);
    this.physics.add.existing(shot);
    const body = shot.body as Phaser.Physics.Arcade.Body;
    body.setCircle(5);
    body.setVelocity(Math.cos(angle) * 720, Math.sin(angle) * 720);
    shot.setData("damage", 1);
    this.playerBullets.add(shot);
  }

  private hitEnemy(bullet: Phaser.GameObjects.GameObject, enemy: Phaser.GameObjects.Container) {
    if (!bullet.active || !enemy.active) return;
    bullet.destroy();
    const hp = (enemy.getData("hp") as number) - 1;
    enemy.setData("hp", hp);
    const type = enemy.getData("type") as string;
    const flash = this.add.circle(enemy.x, enemy.y, type === "heavy" ? 17 : 11, 0xc8f8ff, .75).setDepth(10);
    this.tweens.add({ targets: flash, alpha: 0, scale: 2.2, duration: 130, onComplete: () => flash.destroy() });
    if (hp <= 0) this.destroyEnemy(enemy, true);
    else if (type === "heavy") {
      const ratio = hp / (enemy.getData("maxHp") as number);
      enemy.setAlpha(.65 + ratio * .35);
    }
  }

  private destroyEnemy(enemy: Phaser.GameObjects.Container, award: boolean) {
    if (!enemy.active) return;
    const x = enemy.x, y = enemy.y;
    const type = enemy.getData("type") as string;
    if (award) {
      this.score += enemy.getData("points") as number;
      this.scoreText.setText("SCORE  " + String(this.score).padStart(6, "0"));
    }
    enemy.destroy();
    const count = type === "heavy" ? 18 : type === "interceptor" ? 12 : 8;
    for (let i = 0; i < count; i++) {
      const particle = this.add.circle(x, y, Phaser.Math.Between(2, type === "heavy" ? 6 : 4), type === "heavy" ? 0xffa16c : 0x75eaff);
      this.tweens.add({
        targets: particle, x: x + Phaser.Math.Between(-62, 62), y: y + Phaser.Math.Between(-62, 62),
        alpha: 0, scale: .1, duration: Phaser.Math.Between(280, 560), onComplete: () => particle.destroy()
      });
    }
    if (type === "heavy") this.cameras.main.shake(120, .003);
  }

  private damagePlayer(amount: number) {
    const now = this.time.now;
    if (this.gameEnded || now < this.nextDamageAt) return;
    this.nextDamageAt = now + 850;
    this.hp = Math.max(0, this.hp - amount);
    this.cameras.main.shake(160, .006);
    this.player.setAlpha(.35);
    this.tweens.add({ targets: this.player, alpha: 1, duration: 100, yoyo: true, repeat: 4 });
    this.updateHud(now);
    if (this.hp <= 0) {
      this.gameEnded = true;
      this.physics.world.pause();
      this.time.delayedCall(350, () => this.scene.start("over", { score: this.score, wave: this.wave }));
    }
  }

  private activateSpecial() {
    if (this.gameEnded || this.paused || this.time.now < this.specialReadyAt) return;
    this.specialReadyAt = this.time.now + 8500;
    const ring = this.add.circle(this.player.x, this.player.y, 34, 0x65eaff, .2).setStrokeStyle(4, 0x8cecff, .95).setDepth(15);
    this.tweens.add({ targets: ring, scale: 7, alpha: 0, duration: 520, onComplete: () => ring.destroy() });
    this.cameras.main.flash(130, 35, 115, 160, false);
    this.enemyBullets.clear(true, true);
    this.enemies.getChildren().forEach(object => {
      const enemy = object as Phaser.GameObjects.Container;
      if (enemy.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y) < 270) {
        const remaining = (enemy.getData("hp") as number) - 5;
        if (remaining <= 0) this.destroyEnemy(enemy, true);
        else enemy.setData("hp", remaining);
      }
    });
    this.specialText.setText("SP  8.5s");
  }

  private cleanupProjectiles() {
    [this.playerBullets, this.enemyBullets].forEach(group => {
      group.getChildren().forEach(object => {
        const projectile = object as Phaser.GameObjects.GameObject & { x: number; y: number };
        if (projectile.active && (projectile.x < -40 || projectile.x > W + 40 || projectile.y < -60 || projectile.y > H + 60)) projectile.destroy();
      });
    });
  }

  private updateHud(time: number) {
    this.hpText.setText("HULL  " + this.hp + "%");
    this.hpBar.width = 150 * (this.hp / this.maxHp);
    this.hpBar.setFillStyle(this.hp > 55 ? 0x5be6ff : this.hp > 25 ? 0xffc36b : 0xff5577);
    if (time >= this.specialReadyAt) this.specialText.setText("SP READY").setColor("#a8eaff");
    else this.specialText.setText("SP  " + ((this.specialReadyAt - time) / 1000).toFixed(1) + "s").setColor("#ffca8b");
  }

  private togglePause() {
    if (this.gameEnded) return;
    this.paused = !this.paused;
    this.physics.world.isPaused = this.paused;
    this.time.paused = this.paused;
    if (this.paused) {
      this.pauseShade = this.add.rectangle(W / 2, H / 2, W, H, 0x020611, .82).setDepth(80).setInteractive();
      this.pauseLabel = this.add.text(W / 2, H / 2, "PAUSED\n\nPRESS ESC TO RESUME", {
        fontFamily: "Orbitron", fontSize: "25px", align: "center", color: "#8cecff", lineSpacing: 16
      }).setOrigin(.5).setDepth(81);
      this.pauseShade.on("pointerdown", () => this.togglePause());
    } else {
      this.pauseShade?.destroy();
      this.pauseLabel?.destroy();
    }
  }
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
