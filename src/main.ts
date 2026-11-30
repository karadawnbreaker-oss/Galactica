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
  const graphics=scene.make.graphics({x:0,y:0,add:false});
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
  private player!: Phaser.GameObjects.Container; private keys!:Record<string,Phaser.Input.Keyboard.Key>;
  private bullets!:Phaser.Physics.Arcade.Group; private enemies!:Phaser.Physics.Arcade.Group;
  private cursors!:Phaser.Types.Input.Keyboard.CursorKeys; private score=0; private hp=3; private scoreText!:Phaser.GameObjects.Text; private hpText!:Phaser.GameObjects.Text;
  private lastShot=0; private paused=false; private touchMode=false; private firePointers=new Set<number>(); private spawnCount=0; private joystickBase!:Phaser.GameObjects.Arc; private joystickKnob!:Phaser.GameObjects.Arc; private joystick={active:false,id:-1,x:0,y:0,dx:0,dy:0};
  constructor(){super("game");}
  create(){
    new Starfield(this);
    this.add.circle(1030,170,120,0x24406e,.2); this.add.ellipse(1030,170,310,55,0x6c8fff,.12).setRotation(-.4);
    this.physics.world.setBounds(30,55,W-60,H-70);
    this.bullets=this.physics.add.group({defaultKey:"bullet",maxSize:100});
    this.enemies=this.physics.add.group({defaultKey:"enemy",maxSize:30});
    this.player=makeShip(this,W/2,H-115,1.15); this.physics.add.existing(this.player);
    const body=this.player.body as Phaser.Physics.Arcade.Body; body.setCollideWorldBounds(true); body.setSize(24,36);
    this.cursors=this.input.keyboard!.createCursorKeys();
    this.touchMode=this.sys.game.device.input.touch;
    if(this.touchMode){
      this.input.addPointer(2);
      this.joystickBase=this.add.circle(112,H-108,62,0x0b1d35,.55).setStrokeStyle(2,0x68cfff,.6).setScrollFactor(0);
      this.joystickKnob=this.add.circle(112,H-108,24,0x28517a,.75).setStrokeStyle(2,0x8deaff,.8).setScrollFactor(0);
      this.add.circle(W-112,H-112,53,0x5a1938,.68).setStrokeStyle(3,0xff7797,.9).setScrollFactor(0);
      this.add.text(W-112,H-123,"FIRE",{fontFamily:"Orbitron",fontSize:"13px",color:"#ffffff"}).setOrigin(.5).setScrollFactor(0);
      this.add.circle(W-245,H-100,34,0x152e55,.8).setStrokeStyle(2,0x6c9dff,.9).setScrollFactor(0);
      this.add.text(W-245,H-110,"SP",{fontFamily:"Orbitron",fontSize:"12px",color:"#b9d8ff"}).setOrigin(.5).setScrollFactor(0);
    }
    const pauseButton=this.add.text(W-34,18,"Ⅱ",{fontFamily:"Orbitron",fontSize:"20px",color:"#8cecff"}).setOrigin(1,0).setInteractive({useHandCursor:true});
    pauseButton.on("pointerdown",()=>this.togglePause());
    this.keys=this.input.keyboard!.addKeys("W,A,S,D,SPACE,ESC") as Record<string,Phaser.Input.Keyboard.Key>;
    this.add.rectangle(W/2,32,W,64,0x071225,.92);
    this.add.text(30,18,"GALACTICA  /  DEEP SPACE",{fontFamily:"Orbitron",fontSize:"14px",color:"#74eaff"});
    this.scoreText=this.add.text(W-270,18,"SCORE  000000",{fontFamily:"Orbitron",fontSize:"13px",color:"#ffffff"});
    this.hpText=this.add.text(W-165,18,"♥ ♥ ♥",{fontFamily:"Orbitron",fontSize:"15px",color:"#ff6684"});
    this.add.text(30,H-28,"WASD / ARROWS  MOVE     MOUSE / SPACE  FIRE     ESC  PAUSE",{fontFamily:"Orbitron",fontSize:"10px",color:"#7893b6"});
    this.physics.add.overlap(this.bullets,this.enemies,(b,e)=>{(b as Phaser.GameObjects.Arc).destroy();(e as Phaser.GameObjects.Container).destroy();this.score+=100;this.scoreText.setText("SCORE  "+String(this.score).padStart(6,"0"));this.burst((e as Phaser.GameObjects.Container).x,(e as Phaser.GameObjects.Container).y);});
    this.physics.add.overlap(this.player,this.enemies,(_p,e)=>{(e as Phaser.GameObjects.Container).destroy();this.damage();});
    this.time.addEvent({delay:1050,loop:true,callback:()=>this.spawnEnemy()});
    this.input.on("pointerdown",(p:Phaser.Input.Pointer)=>{
      if(this.touchMode && p.y>H-190 && p.x<W*.36){this.joystick.active=true;this.joystick.id=p.id;this.joystick.x=p.x;this.joystick.y=p.y;this.joystick.dx=0;this.joystick.dy=0;this.joystickBase.setPosition(p.x,p.y);this.joystickKnob.setPosition(p.x,p.y);}
      else if(this.touchMode && p.y>H-190 && p.x>W*.82){this.firePointers.add(p.id);}
      else if(this.touchMode && p.y>H-155 && p.x>W*.68){this.activateSpecial();}
    });
    this.input.on("pointermove",(p:Phaser.Input.Pointer)=>{if(this.joystick.active&&p.id===this.joystick.id){this.joystick.dx=Phaser.Math.Clamp((p.x-this.joystick.x)/48,-1,1);this.joystick.dy=Phaser.Math.Clamp((p.y-this.joystick.y)/48,-1,1);this.joystickKnob.setPosition(this.joystick.x+this.joystick.dx*38,this.joystick.y+this.joystick.dy*38);}});
    this.input.on("pointerup",(p:Phaser.Input.Pointer)=>{this.firePointers.delete(p.id);if(p.id===this.joystick.id){this.joystick.active=false;this.joystick.dx=0;this.joystick.dy=0;this.joystickBase.setPosition(112,H-108);this.joystickKnob.setPosition(112,H-108);}});
    this.input.on("gameout",()=>{this.firePointers.clear();this.joystick.active=false;this.joystick.dx=0;this.joystick.dy=0;this.joystickKnob?.setPosition(112,H-108);});
    this.input.keyboard?.on("keydown-ESC",()=>this.togglePause());
    this.cameras.main.fadeIn(350,0,0,0);
  }
  update(time:number){
    if(this.paused)return;
    const body=this.player.body as Phaser.Physics.Arcade.Body;
    const left=this.keys.A.isDown||this.cursors.left.isDown, right=this.keys.D.isDown||this.cursors.right.isDown;
    const up=this.keys.W.isDown||this.cursors.up.isDown, down=this.keys.S.isDown||this.cursors.down.isDown;
    let vx=(right?1:0)-(left?1:0)+this.joystick.dx, vy=(down?1:0)-(up?1:0)+this.joystick.dy;
    const len=Math.hypot(vx,vy)||1; vx/=len;vy/=len;body.setVelocity(vx*340,vy*340);
    const pointer=this.input.activePointer;
    if(this.touchMode && this.firePointers.size>0)this.fire();
    else if(!this.touchMode && pointer.leftButtonDown())this.fire(pointer.worldX,pointer.worldY);
    if(Phaser.Input.Keyboard.JustDown(this.keys.SPACE))this.activateSpecial();
    this.enemies.getChildren().forEach(obj=>{const e=obj as Phaser.GameObjects.Container;if(e.y>H+30)e.destroy();});
  }
  private fire(targetX?:number,targetY?:number){
    const now=this.time.now;if(now-this.lastShot<150)return;this.lastShot=now;
    const dx=targetX===undefined?0:targetX-this.player.x, dy=targetY===undefined?-1:targetY-this.player.y;
    const angle=targetX===undefined?-Math.PI/2:Math.atan2(dy,dx);
    const bullet=this.add.ellipse(this.player.x+Math.cos(angle)*24,this.player.y+Math.sin(angle)*24,7,17,0x7cf4ff);
    bullet.setStrokeStyle(2,0x2a9dff,.9).setRotation(angle+Math.PI/2);this.physics.add.existing(bullet);
    const b=bullet.body as Phaser.Physics.Arcade.Body;b.setVelocity(Math.cos(angle)*700,Math.sin(angle)*700);b.setCircle(5);
    this.bullets.add(bullet);
    this.time.delayedCall(1500,()=>{if(bullet.active)bullet.destroy();});
  }
  private activateSpecial(){
    if(this.time.now<(this.data.get("specialReadyAt") as number||0))return;
    this.data.set("specialReadyAt",this.time.now+6000);
    const ring=this.add.circle(this.player.x,this.player.y,34,0x65eaff,.22).setStrokeStyle(3,0x8cecff,.9);
    this.tweens.add({targets:ring,scale:4,alpha:0,duration:420,onComplete:()=>ring.destroy()});
    this.cameras.main.flash(100,35,115,160,false);
  }
  private spawnEnemy(){
    if(this.paused)return;
    const x=Phaser.Math.Between(75,W-75), y=-35;
    const e=this.add.container(x,y);
    const scout=(this.spawnCount++%3===2);
    if(scout){
      ensurePixelTexture(this,"alien-scout",["....GGGGG....","...GYYYYYG...","..GGYWWYGG..",".GGYYYYYYYGG.","GGYYGYYY GYYGG","GGYYYYYYYYYGG",".GGYYYYYYYGG.","..GGYYYYYGG..","...GYYYYYG...","....GFFFG...."],{G:0x87512f,Y:0xffc36b,W:0xfff0bf,F:0xffe49a});
      e.add(this.add.image(0,0,"alien-scout").setScale(2));
    }else{
      ensurePixelTexture(this,"alien-skirmisher",["....RRRRR....","...RPPPPPR...","..RRPPW PPRR..",".RRPPPPPPPRR.","RRPPPRPPPRPPRR","RRPPPPPPPPPRR",".RRPPPPPPPRR..","..RRPPPPPRR...","...RPPPPPR....","....RFFF R...."],{R:0x762b4c,P:0xff6682,W:0xffd5df,F:0xffa0b5});
      e.add(this.add.image(0,0,"alien-skirmisher").setScale(2));
    }
    this.physics.add.existing(e);
    const body=e.body as Phaser.Physics.Arcade.Body;body.setVelocity(Phaser.Math.Between(-55,55),scout?Phaser.Math.Between(175,230):Phaser.Math.Between(105,165));body.setSize(scout?28:34,30);
    this.enemies.add(e);
    this.tweens.add({targets:e,angle:scout?{from:-12,to:12}:{from:-4,to:4},duration:scout?320:700,yoyo:true,repeat:-1});
  }
  private burst(x:number,y:number){
    for(let i=0;i<9;i++){const p=this.add.circle(x,y,Phaser.Math.Between(2,5),i%2?0x64eaff:0xffa45f);this.tweens.add({targets:p,x:x+Phaser.Math.Between(-48,48),y:y+Phaser.Math.Between(-48,48),alpha:0,scale:.1,duration:380,onComplete:()=>p.destroy()});}
  }
  private damage(){this.hp--;this.hpText.setText("♥ ".repeat(Math.max(0,this.hp)));this.cameras.main.shake(180,.008);if(this.hp<=0){this.scene.start("over",{score:this.score});}}
  private togglePause(){this.paused=!this.paused;this.physics.world.isPaused=this.paused;if(this.paused){const shade=this.add.rectangle(W/2,H/2,W,H,0x020611,.78).setDepth(50);const t=this.add.text(W/2,H/2,"PAUSED\n\nPRESS ESC TO RESUME",{fontFamily:"Orbitron",fontSize:"25px",align:"center",color:"#8cecff",lineSpacing:16}).setOrigin(.5).setDepth(51);this.events.once("resume-ui",()=>{shade.destroy();t.destroy();});}else this.events.emit("resume-ui");}
}

class OverScene extends Phaser.Scene {
  constructor(){super("over");}
  init(data:{score:number}){this.data.set("score",data.score);}
  create(){new Starfield(this);this.add.text(W/2,230,"SIGNAL LOST",{fontFamily:"Orbitron",fontSize:"42px",color:"#ff6684"}).setOrigin(.5);this.add.text(W/2,310,"FINAL SCORE  "+String(this.data.get("score")).padStart(6,"0"),{fontFamily:"Orbitron",fontSize:"18px",color:"#dcecff"}).setOrigin(.5);const b=this.add.text(W/2,420,"[ RETURN TO MAIN MENU ]",{fontFamily:"Orbitron",fontSize:"16px",color:"#65eaff",backgroundColor:"#10233d",padding:{x:22,y:16}}).setOrigin(.5).setInteractive({useHandCursor:true});b.on("pointerdown",()=>this.scene.start("menu"));}
}

new Phaser.Game({type:Phaser.AUTO,parent:"game",width:W,height:H,backgroundColor:"#050816",physics:{default:"arcade",arcade:{debug:false}},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:false,pixelArt:true,roundPixels:true},scene:[MenuScene,GameScene,OverScene]});
