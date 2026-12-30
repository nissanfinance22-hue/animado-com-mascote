// Star Rangers • combate em tempo real. Todas as posições usam o ponto dos pés.
// G gerencia cena, câmera, som e protagonista. O combate mantém o estado dos encontros.
(() => {
  'use strict';
  const tau = Math.PI * 2, {sin, cos, min, max, round, hypot, atan2, abs} = Math;
  const clamp = (n, a, b) => min(b, max(a, n));
  const dist = (a,b) => hypot(a.x-b.x, (a.y-b.y)*1.28);
  const rand = (a,b) => a + Math.random()*(b-a);
  const costs = [5,8,10,12], cooldowns = [1.5,4,7,5];
  const enemies = [], fx = [], shots = [];
  const ink = '#100e30', white = '#fff8e7', cyan = '#54efff', red = '#ff495c';
  const fire = '#ff8037', ice = '#60cfff', green = '#54ff9c', gold = '#ffdc4c';
  let basic = 0, combo = 0, chain = 0, message = 0, ctx;

  // Cada matriz desenha o lado direito da peça, espelhado no eixo central.
  // # contorno, 1–5 metal, A–D filete dourado, x–z núcleo de plasma.
  const palettes = [
    [ink,'#262055','#38399a','#4971d0','#69baff','#cffaff','#7e372a','#cf672b','#ffbd49','#fff594','#99375e','#ff547a','#ffefae'],
    [ink,'#2d164e','#5c2280','#9f43b6','#c673eb','#ffe0f9','#72374e','#d06453','#ffbe64','#ffffcb','#ad123c','#fe5148','#fff880'],
    [ink,'#251750','#3e378c','#7764e8','#bab2ff','#fff4ff','#772a55','#d35856','#ffae55','#fffa98','#0087bc','#18efff','#ffffff'],
    [ink,'#271242','#502572','#8f5fa8','#d1bcef','#fff3ee','#852134','#d9562f','#ffae28','#fff694','#c60957','#ff2145','#fff095']
  ];
  const pieces = {
    scout: [
      '##','54##.....##','3554##..#4#','233542##45#','A122221354#',
      'CBA111143#','DDCB##131#','####11#CB#','zyyyxx#DC#','yzzyx#15B#',
      'xxxx#145A#','##112352#','BC##232#','DCA211#','3453##','2542#','132#','##'
    ],
    fin: [
      '...........##','..........#5#','.........#54#','.......##453#','......#45432#',
      '....##543332#','..##45433321#','.#3543##221#','#454##BC#21#',
      '4542#BDC#11#','2211#CC#132#','###11##143#','#231113542#',
      '#14213432#','.#231421#','..#1153#','...#143#','....#13#','.....#2#','......##'
    ],
    hunter: [
      '...........##','.....##...#4#','###.#4#..#43#','454##53##432#','34553544542#',
      '23444433531#','AB123335421#','CBA111342##','DCBA11231#','DDCCB##13#',
      '####111#4#','xxyyzzy#3#','yzzyxx#42#','xx###142#','1123342#','B#1242#',
      'C#1#3#','A#.#2#','##..#'
    ],
    crown: [
      '..........##','.........#D#','...##...#DC#','..#5#..#DCB#','##542##DCB#',
      '55431#DCB#','4531#DCBA#','234#DCBA#','123DCBA#','A1DCB#5#',
      'CADD#453#','DDCB#342#','CBA11232#','##111#21#','yyzzz#B#','zyxx#CC#',
      '##122#B#','54#13#A#','43#2#.#','22##','##'
    ],
    armor: [
      '###....#####','343####33455##','2543133455554#','B13235544DCB#',
      'CBA1344DCB#21#','DDCBAADCBA#31#','AABDDCBA#143#','##1ACB#12452#',
      'yx#1A#13442#','zyx##12432#','zyx#11321#','yx#12#11#','##14334#',
      'A134542#','CBA#21#','DCBA1#','1ACB#','331A#','5432#','3421#',
      '132#','A1#','C#','A#','#'
    ],
    cloak: [
      '...#####','..#24454##','..#2344554#','..#12344453#','..#11234443#',
      '...#1123442#','...#11AABC#','....#1ABDC#','....#1312#','....#2431#',
      '....#34231#','....#45423#','....#34321#','....#2#131#','....##.#2#','.......#1#','........#'
    ],
    gauntlet: [
      '...######','..#345555#','.#34544554#','#345BCCC53#','#254CDDC42#',
      '#134BCCB31#','.#1332212#','.#1211132#','..#142#1#','..#232#1#','..#32#.#',
      '..#2#','..##'
    ],
    wing: [
      '..................##','.................#D#','...............##DC#',
      '.............##DDCA#','...........##DDCBA#','.........##DDCBA#4#',
      '.......##DDCBA##54#','.....##DDCBA#45543#','...##DDCBA#4554442#',
      '..#DDCBA#44544332#','.#DCBA#455443321#','#DCBA#4543332##5#',
      '#BA#454332##4554#','##455432##45543#','#445432#4554432#',
      '#34432#4544332#','#2432#45432##5#','#132#4532##45#','.#1#4532#4543#',
      '..#3432#4543#','..#232#45332#','..#12#45322#','...##432##4#',
      '....#32#442#','....#2#442#','.....#432#','.....#32#','.....#2#','.....##'
    ]
  };
  const cache = new Map();
  function tile(name, color, mirror) {
    const id = name+color+(mirror?'m':'');
    if (cache.has(id)) return cache.get(id);
    const rows = pieces[name], w = max(...rows.map(r=>r.length));
    const sprite = document.createElement('canvas');
    sprite.width = w * (mirror ? 2:1); sprite.height = rows.length;
    const pen = sprite.getContext('2d');
    rows.forEach((line,y) => [...line].forEach((s,x) => {
      if (s === '.') return;
      pen.fillStyle = palettes[color]['#12345ABCDxyz'.indexOf(s)];
      pen.fillRect((mirror?w:0)+x,y,1,1);
      if (mirror) pen.fillRect(w-1-x,y,1,1);
    }));
    cache.set(id,sprite);
    return sprite;
  }
  function part(name,color,x,y,k=2,mirror=true){
    const img = tile(name,color,mirror);
    ctx.drawImage(img,round(x - (mirror?img.width*k/2:0)),round(y),img.width*k,img.height*k);
  }
  function box(x,y,w,h,c){
    ctx.fillStyle=c; ctx.fillRect(round(x),round(y),round(w),round(h));
  }
  function oval(x,y,rx,ry,c,line=0){
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,tau);
    if(line){ctx.strokeStyle=c;ctx.lineWidth=line;ctx.stroke();}
    else {ctx.fillStyle=c;ctx.fill();}
  }
  function stroke(points,color,width){
    ctx.beginPath();
    for(let i=0;i<points.length;i+=2)ctx[i?'lineTo':'moveTo'](round(points[i]),round(points[i+1]));
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  function glow(x,y,r,c,alpha=0.55){
    if(!cache.has(c)){
      const light=document.createElement('canvas');
      light.width=light.height=80;
      const pen=light.getContext('2d'), g=pen.createRadialGradient(40,40,0,40,40,40);
      g.addColorStop(0,c); g.addColorStop(1,c+'00'); pen.fillStyle=g;pen.fillRect(0,0,80,80);
      cache.set(c,light);
    }
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=alpha;
    ctx.drawImage(cache.get(c),x-r,y-r,r*2,r*2);ctx.restore();
  }
  function burst(x,y,r,c){
    glow(x,y,r*1.8,c);box(x-r,y-1,r*2,2,white);box(x-1,y-r,2,r*2,white);
    box(x-r/3,y-r/3,r*.66,r*.66,c);box(x-2,y-2,4,4,white);
  }
  function mech(e){
    const t=e.age, flying=e.type==='drone', boss=e.boss;
    const color=(e.elite?1:0)+(boss?2:0), c=palettes[color], core=c[11];
    const wind=e.wind/e.prep, charge=e.wind>0 ? (1-wind)**2 : 0;
    ctx.save();
    ctx.translate(round(e.x),round(e.y));
    oval(0,0,e.r+3,e.r*.34,'#0a052c76');
    if(boss){
      ctx.translate(0,round(-5+4*sin(t*3)-charge*6));
      const aura=e.enraged?red:core;
      glow(0,-79,100,aura,e.enraged?.49:.23);
      if(e.elite){
        for(let j=0;j<12;j++){
          ctx.save();
          ctx.translate(0,-76);ctx.rotate(tau*j/12-t*.35);
          const h=87+charge*12+sin(t*3)*4;
          const petal=[-5,-63,0,-h,5,-63,0,-57,-5,-63];
          stroke(petal,ink,4);ctx.fillStyle=c[8];ctx.fill();
          stroke([0,-h+5,0,-63],c[9],2);
          ctx.restore();
        }
      }
      oval(0,-90,56,56,ink,5);oval(0,-90,56,56,c[9],2);
      oval(0,-90,50,50,c[8],1);
      for(let i=0;i<8;i++){
        const a=t*.6+tau*i/8, x=cos(a)*56,y=sin(a)*56-90;
        box(x-4,y-4,8,8,ink);box(x-2,y-2,4,4,aura);
      }
      for(const side of [-1,1]){
        if(e.elite){
          ctx.save();ctx.scale(side,1);ctx.translate(31,-92);
          ctx.rotate(.32-sin(t*3.2)*.08-charge*.15);
          part('wing',color,0,0,4,false);
          ctx.restore();
        }
        ctx.save();ctx.scale(side,1);ctx.translate(21,-116);
        ctx.rotate(sin(t*3.2)*.09-charge*.28);
        part('wing',color,0,0,3,false);
        ctx.restore();
      }
      part('cloak',color,0,-56,3); part('armor',color,0,-84,3);
      part('crown',color,0,-131,3);
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,1);
        ctx.translate(round(34+sin(t*3.2)*5+16*charge),round(-70+sin(4*t+side)*4-charge*32));
        part('gauntlet',color,0,0,3,false);
        glow(21,13,17+charge*25,aura);
        ctx.restore();
      }
      glow(0,-54,27+charge*34,aura);glow(0,-86,19,aura);
      if(e.enraged) burst(0,-54,12,red);
    }else if(flying){
      ctx.translate(0,round(-49+sin(t*5)*3-charge*6));
      glow(0,16,20,core);
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,1);ctx.translate(12,-17);
        ctx.rotate(sin(t*7)*.13-.18*charge);
        part('fin',color,0,0,2,false);ctx.restore();
      }
      for(let i=0;i<3;i++){
        box(5*i-6,16,3,6+sin(t*19+i)*3,core);
      }
      part('scout',color,0,-17);
      glow(0,0,15+charge*23,core);
    } else {
      const y=-27+round(sin(t*8)*2)-charge*6;
      for(const side of [-1,1]) {
        ctx.save();ctx.scale(side,1);
        for(let i=0;i<3;i++){
          const step=sin(t*11+side*2+i*3);
          const a=34-i*5+charge*9,b=y-14+i*7+step*4-charge*9;
          const pts=[9,y+8,a,b,a+9+4*step,-13+9*i-max(0,step*6)];
          stroke(pts,ink,9);stroke(pts,c[2],5);stroke(pts,c[4],2);
          box(a-4,b-4,8,8,c[6]);box(a-2,b-3,5,5,c[8]);
        }
        ctx.restore();
      }
      part('hunter',color,0,y-21);
      glow(0,y+3,13+charge*18,core);
    }
    if(e.flash>0){
      ctx.globalAlpha=clamp(e.flash*11,0,1);
      burst(0,boss?-55:flying?0:-25,boss?45:28,white);
    }
    ctx.restore();
    if(e.chill>0){
      for(let i=0;i<3;i++){
        const a=t*1.6+i*tau/3;
        burst(e.x+cos(a)*e.r,e.y+sin(a)*9-7,6,ice);
      }
    }
    if(!e.turn && (e.hp<e.max || e.boss || e.wind>0)) {
      const w=e.boss?138:48,x=round(e.x-w/2),y=round(e.y-(e.boss?169:89));
      box(x-2,y-2,w+4,8,ink);box(x,y,w,4,'#422247');
      box(x,y,w*e.hp/e.max,4,e.enraged?'#ff7835':red);
      box(x,y,w*e.hp/e.max,1,'#ffb79f');
      if(e.boss) label(e.elite?'ARCONTE SOLAR':'VIGIA DE ÍRIS',x+w/2,y-6,white,14);
    }
  }
  function label(text,x,y,c,size){
    ctx.save(); ctx.font='bold '+size+'px Pixel, monospace'; ctx.textAlign='center';
    ctx.strokeStyle=ink; ctx.lineWidth=4; ctx.lineJoin='round'; ctx.fillStyle=c;
    ctx.strokeText(text,round(x),round(y));ctx.fillText(text,round(x),round(y));ctx.restore();
  }

  function reset(zone) {
    enemies.length=fx.length=shots.length=0;
    basic=chain=combo=message=0;
    if(!zone)return;
    const spawns = zone===1 ? [
      [510,371],[910,316,1],[1090,410],[1535,389,1],[1670,307],
      [2050,342],[2230,403,1],[2580,357],[2840,305,1],[2950,412],[3500,357,2]
    ] : [
      [485,307,1],[720,402],[1030,363,1],[1210,318,1],[1710,358],
      [1870,405,1],[2080,319],[2460,364,1],[2710,305],[2880,397,1],[3500,357,2]
    ];
    spawns.forEach(([x,y,n=0],id)=>{
      const boss=n===2,elite=zone===2, hp=(elite?[78,91,410]:[53,65,285])[n];
      enemies.push({id,x,y,ox:x,oy:y,hp,max:hp,boss,elite,type:['drone','hunter','boss'][n],
        h:[47,25,59][n],r:[23,27,45][n],age:id*1.8,cd:.5+id%3*.25,prep:1,wind:0,flash:0,chill:0,
        push:0,cycle:0,active:false,enraged:false,targets:[]});
    });
  }
  function effect(kind,x,y,color,life,data={}){
    fx.push({kind,x,y,color,life,duration:life,...data});
  }
  function number(n,x,y,color,size=19) {
    effect('num',x+rand(-10,10),y,color,.82,{text:String(n),size});
  }
  function sparks(x,y,color,n=8,speed=155){
    for(let i=0;i<n;i++){
      const a=rand(0,tau),v=rand(speed*.25,speed);
      effect('spark',x,y,i%3?color:white,rand(.18,.48),{vx:cos(a)*v,vy:sin(a)*v-40});
    }
  }
  function ripple(x,y,r,c,life=.35,ratio=.36){
    effect('ring',x,y,c,life,{r,ratio});
  }
  function shake(n){G.shake=max(G.shake,n);}
  function hurt(n){
    const p=G.p;
    if (p.inv>0 || p.hp<=0) return;
    p.hp=max(0,p.hp-n);p.inv=.77;
    G.sfx('hurt');shake(5);
    number('-'+n,p.x,p.y-74,'#ff9a94',21);sparks(p.x,p.y-32,red,14);
  }
  function hit(e,n,c,push=0){
    if(e.hp<=0)return;
    e.hp=max(0,e.hp-n);e.flash=.1;
    if(!e.boss) e.push=push;
    number(n,e.x,e.y-e.h-25,c===gold?gold:white,n>=30?24:18);
    sparks(e.x,e.y-e.h,c);
    if(!e.hp){
      ripple(e.x,e.y-e.h,e.boss?136:64,fire,.42,.8);
      sparks(e.x,e.y-e.h,gold,e.boss?44:17,e.boss?320:205);
      if(e.boss){
        for(let i=0;i<7;i++){
          effect('flare',e.x+rand(-55,55),e.y-rand(10,115),i%2?red:cyan,.7,{wait:i*.08});
        }
        for(const shot of shots) if(shot.hostile)shot.life=0;
      }
      shake(e.boss?8:3);
      enemies.splice(enemies.indexOf(e),1);
      G.sfx(e.boss?'win':'hit');
      G.kill(e.boss);
    }
  }
  function nearest(x,y,range,list=enemies){
    let chosen=null;
    for(const e of list){
      const r=dist({x,y},e)-e.r;
      if(e.hp>0 && r<range){chosen=e;range=r;}
    }
    return chosen;
  }
  function face(target){
    const p=G.p;
    if(target && abs(target.x-p.x)>2)p.dir=target.x<p.x?-1:1;
  }
  function slash(){
    const p=G.p;
    combo=chain>0?(combo+1)%3:0; chain=.82;
    const finisher=combo===2, r=finisher?104:81, color=[cyan,'#b98bff',gold][combo];
    basic=finisher?.47:.32;p.attack=.24;
    face(nearest(p.x,p.y,r));
    effect('cut',p.x,p.y-35,color,.24,{dir:p.dir,r,combo});
    G.sfx('slash');
    let connected=false;
    for(const e of [...enemies]){
      if(dist(p,e)>r+e.r || (!finisher && (e.x-p.x)*p.dir<-e.r))continue;
      hit(e,[18,20,32][combo],color,p.dir*(finisher?325:88));
      connected=true;
    }
    if(connected){
      shake(finisher?4:2);G.sfx('hit');p.en=min(p.maxEn,p.en+2);
    }
  }
  function cast(i){
    const p=G.p;
    if(!p || p.hp<=0 || !(i>=0&&i<=3) || p.cd[i]>0)return false;
    let info=null;
    const target=nearest(p.x,p.y,422);
    if(p.en<costs[i])info='Energia insuficiente';
    else if(i===2 && p.hp>=p.maxHp)info='Vida cheia';
    else if(i===3 && !target)info='Nenhum alvo ao alcance';
    if(info){
      if(message<=0)G.toast(info);
      message=1;
      return false;
    }
    p.en-=costs[i];p.cd[i]=cooldowns[i];p.attack=.32;
    basic=.27;
    if(i!==2)face(target);
    G.sfx(['fire','ice','heal','bolt'][i]);
    const x=p.x,y=p.y;
    if(i===0) {
      shots.push({x:x+18*p.dir,y,h:36,vx:p.dir*480,vy:0,target,life:1.1,hostile:false});
      sparks(x+22*p.dir,y-35,fire);
    }else if(i===1){
      const radius=190;
      ripple(x,y,radius,ice,.6,.76);ripple(x,y,155,white,.48,.7);
      for(let j=0;j<16;j++){
        const a=j*tau/16;
        effect('shard',x+cos(a)*159,y+sin(a)*117,ice,.46,{wait:rand(0,.22),r:rand(26,58)});
      }
      for(const e of [...enemies]){
        if(dist(p,e)>radius+e.r)continue;
        e.chill=e.boss?1.8:3.2;
        effect('shard',e.x,e.y,ice,.85,{r:e.h+32});
        hit(e,32,ice,(e.x<x?-1:1)*170);
      }
    }else if(i===2){
      const n=min(p.maxHp-p.hp,46);
      p.hp+=n;
      number('+'+n,x,y-64,green,25);
      ripple(x,y,86,green,.84);
      for(let j=0;j<12;j++){
        effect('heal',x+rand(-38,38),y+rand(-5,12),green,.78,{wait:rand(0,.38)});
      }
    }else{
      let e=target, a=x, b=y-35;
      const victims=new Set();
      while(e && victims.size<4){
        victims.add(e);
        effect('bolt',a,b,gold,.39,{x2:e.x,y2:e.y-e.h});
        effect('bolt',e.x+rand(-40,40),-60,gold,.32,{x2:e.x,y2:e.y-e.h});
        ripple(e.x,e.y,58,gold);
        hit(e,victims.size===1?68:39,gold);
        a=e.x;b=e.y-e.h;
        e=nearest(e.x,e.y,270,enemies.filter(foe=>!victims.has(foe)));
      }
      shake(5);
    }
    return true;
  }
  function fireShot(e,angle,speed){
    shots.push({x:e.x,y:e.y,h:30,life:2.4,hostile:true,big:e.boss,
      vx:cos(angle)*speed,vy:sin(angle)*speed,n:(e.boss?13:7)+(e.elite?3:0)});
  }
  function attack(e){
    const p=G.p, a=atan2(e.ay-e.y,e.ax-e.x);
    if(e.move==='salvo'){
      const extra=e.boss?e.enraged?2:1:0;
      for(let i=-extra;i<=extra;i++)fireShot(e,a+i*.24,e.boss?252:211);
      sparks(e.x,e.y-e.h,red,6);
    }else{
      for(const {x,y,r} of e.targets){
        if(dist({x,y},p)<r+9)hurt((e.boss?18:11)+(e.elite?3:0));
        ripple(x,y,r+12,red,.42,.72);
        if(e.boss){
          effect('pillar',x,y,red,.4,{r});
          sparks(x,y-15,fire,13,235);
        }else {
          effect('cut',e.x,e.y-26,red,.29,{dir:e.ax<e.x?-1:1,r:72,combo:1});
          sparks(x,y-10,red);
        }
      }
    }
    G.sfx('enemy');
    e.cd=e.boss?(e.enraged?.75:1.15):e.type==='drone'?1.95:1.2;
  }
  function windUp(e){
    const p=G.p;
    e.ax=p.x;e.ay=p.y;
    e.targets=[];
    if(e.boss && e.cycle++%3!==0){
      e.move='nova';e.prep=e.enraged?.8:1.02;
      const spread=e.enraged?2:1;
      for(let i=-spread;i<=spread;i++){
        const x=p.x+i*122,y=clamp(p.y+sin(i*4)*49,279,424);
        e.targets.push({x,y,r:53});
      }
    }else if(e.type==='hunter'){
      e.move='claw';e.prep=.55;
      e.targets.push({x:e.x+clamp(p.x-e.x,-38,38),y:e.y,r:48});
    }else{
      e.move='salvo';e.prep=e.boss?.77:.62;
    }
    e.wind=e.prep;
  }
  function think(e,dt){
    if(e.hp<=0)return;
    const p=G.p, d=dist(e,p);
    e.flash=max(0,e.flash-dt); e.chill=max(0,e.chill-dt);
    if(e.chill>0)dt*=e.boss?.67:.38;
    e.age+=dt;
    e.x+=e.push*dt; e.push*=Math.exp(-9*dt);
    e.enraged=e.boss && e.hp<=e.max*.45;
    if(d>(e.active?565:e.boss?410:310)){
      e.active=false;e.wind=0;
      const tx=e.ox+sin(e.age*.71)*(e.boss?22:47),ty=e.oy+cos(e.age)*12;
      e.x+=clamp(tx-e.x,-78,78)*dt;
      e.y+=clamp(ty-e.y,-68,68)*dt;
      return;
    }
    e.active=true;
    if(e.wind>0){
      e.wind=max(0,e.wind-dt);
      if(!e.wind)attack(e);
      return;
    }
    const range=e.boss?355:e.type==='drone'?238:66;
    const speed=e.boss?80:e.elite?102:89;
    e.cd=max(0,e.cd-dt);
    if(d>range){
      e.x+=speed*dt*(p.x-e.x)/d;
      e.y+=speed*dt*(p.y-e.y)/d;
    }else if(e.cd===0)windUp(e);
    else e.y+=sin(e.age*3)*17*dt;
    for(const other of enemies){
      if(other===e || abs(e.x-other.x)>90)continue;
      const distance=dist(e,other)||1;
      if(distance>=other.r+e.r+10)continue;
      e.x+=(e.x-other.x)*dt*1.15;
      e.y+=(e.y-other.y)*dt*1.15;
    }
    e.y=clamp(e.y,278,425);e.x=clamp(e.x,42,G.width-42);
  }
  function advanceShots(dt){
    const p=G.p;
    for(let i=shots.length-1;i>=0;i--){
      const s=shots[i];
      if(s.life<=0){shots.splice(i,1);continue;}
      if(!s.hostile && s.target && s.target.hp>0){
        const a=atan2(s.target.y-s.y,s.target.x-s.x);
        s.vx=cos(a)*495;s.vy=sin(a)*495;
      }
      s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
      if(s.hostile){
        if(dist(s,p)<25){
          hurt(s.n);sparks(s.x,s.y-31,red);s.life=0;
        }
      }else{
        const enemy=nearest(s.x,s.y,12);
        if(enemy){
          ripple(s.x,s.y-30,90,fire,.38,.82);sparks(s.x,s.y-30,fire,21,225);
          for(const e of [...enemies]){
            if(dist(e,s)<85+e.r)hit(e,e===enemy?44:23,fire,Math.sign(s.vx)*155);
          }
          G.sfx('hit');shake(3);s.life=0;
        }
      }
      if(s.life<=0 || s.y<220 || s.y>480 || s.x<0 || s.x>G.width)shots.splice(i,1);
    }
  }
  function update(dt){
    const p=G.p;
    if(!p || p.hp<=0)return;
    p.inv=max(0,p.inv-dt);p.attack=max(0,p.attack-dt);
    basic-=dt;chain-=dt;message-=dt;
    for(let i=0;i<4;i++)p.cd[i]=max(0,p.cd[i]-dt);
    p.en=min(p.maxEn,p.en+dt*2.3);
    if(G.keys.has('Space') && basic<=0)slash();
    for(const e of enemies)think(e,dt);
    advanceShots(dt);
    for(let i=fx.length-1;i>=0;i--){
      const f=fx[i];
      if(f.wait>0){f.wait-=dt;continue;}
      if(f.kind==='spark'){
        f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=dt*360;
      }
      if((f.life-=dt)<=0)fx.splice(i,1);
    }
  }
  function telegraph(e){
    if(!e.wind)return;
    const z=1-e.wind/e.prep;
    if(e.move==='salvo'){
      const a=atan2(e.ay-e.y,e.ax-e.x);
      const extra=e.boss?(e.enraged?2:1):0;
      for(let i=-extra;i<=extra;i++){
        const dx=cos(a+i*.24)*480,dy=sin(a+i*.24)*480;
        const line=[e.x,e.y-28,e.x+dx,e.y-28+dy];
        stroke(line,'#ff1a3640',6);
        stroke(line,'#ffb296bd',1+z);
      }
    } else {
      for(const {x,y,r} of e.targets){
        oval(x,y,r,.78*r,'#bd073957');
        oval(x,y,r,.78*r,ink,4);
        oval(x,y,r,.78*r,red,2);
        oval(x,y,r*z,.78*r*z,'#ffcf83',2);
        box(x-9,y-1,18,2,red);box(x-1,y-9,2,18,red);
      }
    }
  }
  function draw(){
    ctx=G.ctx;
    ctx.save();
    ctx.imageSmoothingEnabled=false;ctx.lineJoin='round';
    const visible=enemies.filter(e=>e.hp>0 && e.x>G.cam-140 && e.x<G.cam+1100);
    visible.sort((a,b)=>a.y-b.y);
    visible.forEach(telegraph);
    visible.forEach(mech);
    ctx.restore();
  }
  function cut(f,z){
    const {r,combo,color}=f;
    const wide=combo===2, start=-2.1+z*(wide?5.8:2.64);
    ctx.save();
    ctx.translate(round(f.x),round(f.y));ctx.scale(f.dir,combo===1?-1:1);
    ctx.rotate(wide?-.16:-.52);
    // Arco de largura variável com trilha em leque.
    const points=[],outer=[];
    for(let i=0;i<=24;i++){
      const a=start+i/24*(wide?3.9:2.5), width=sin(i/24*Math.PI)*r*.24;
      const yScale=wide?.42:.69;
      outer.push(round(cos(a)*r),round(sin(a)*r*yScale));
      points.unshift(round(cos(a)*(r-width)),round(sin(a)*(r-width)*yScale));
    }
    const shape=[...outer,...points];
    stroke(shape,color,2);ctx.fillStyle=color;ctx.fill();
    stroke(outer,white,3);
    burst(outer[38],outer[39],13,color);
    ctx.restore();
  }
  function drawFX(){
    ctx=G.ctx;
    ctx.save();ctx.lineJoin='round';
    for(const s of shots){
      const c=s.hostile?red:fire, x=s.x,y=s.y-s.h;
      const r=s.hostile?(s.big?11:8):13;
      oval(x,s.y,r*.82,r*.26,'#15083272');
      for(let j=4;j>0;j--){
        const q=(5-j)*.16;
        box(x-j*s.vx*.022-r*q,y-j*s.vy*.022-r*q,r*q*2,r*q*2,c);
      }
      oval(x,y,r+2,r+2,ink);oval(x,y,r,r,c);glow(x,y,r*2.1,c);burst(x,y,r*.7,'#ffdd87');
    }
    for(const f of fx){
      if(f.wait>0)continue;
      const {x,y,color,r}=f,q=f.life/f.duration,z=1-q;
      ctx.globalAlpha=clamp(q*2.7,0,1);
      switch(f.kind){
        case 'num':
          label(f.text,x,y-42*(1-q*q),color,f.size+round(sin(z*Math.PI)*2));
          break;
        case 'cut':
          cut(f,z);break;
        case 'spark':
          stroke([x,y,x-f.vx*.06*q,y-f.vy*.06*q],color,3*q+.5);
          break;
        case 'ring':
          oval(x,y,r*(1-q*q),r*(1-q*q)*f.ratio,color,6*q+.6);
          oval(x,y,r*z,r*z*f.ratio,white,q+1);break;
        case 'heal':
          burst(x,y-85*z,7,green);break;
        case 'shard': {
          const h=r*min(1,z*5);
          const shape=[x-10,y-6,x-7,y-h*.54,x+5,y-h,x+11,y-17,x+4,y,x-10,y-6];
          stroke(shape,white,2);ctx.fillStyle=ice;ctx.fill();stroke([x-3,y-6,x+5,y-h],cyan,4);
          glow(x,y-h*.38,h,cyan);break;
        }
        case 'bolt': {
          const path=[x,y];
          for(let j=1;j<14;j++){
            path.push(x+(f.x2-x)*j/14+rand(-12,12),y+(f.y2-y)*j/14+rand(-9,9));
          }
          path.push(f.x2,f.y2);
          stroke(path,'#ffa4115d',14);stroke(path,gold,7);stroke(path,white,3);
          burst(f.x2,f.y2,27,gold);break;
        }
        case 'pillar':
          box(x-r*.6*q,0,1.2*r*q,y,'#ff31494f');
          box(x-r*.28*q,0,.56*r*q,y,red);
          box(x-4*q,0,8*q,y,white);
          burst(x,y-13,36,fire);break;
        case 'flare':
          burst(x,y,42*q,color);break;
      }
    }
    ctx.restore();
  }
  function marker(o){
    ctx=G.ctx;ctx.save();ctx.translate(o.x,o.y);ctx.scale(.72,.72);
    mech({turn:true,x:0,y:0,age:G.t,elite:G.zone===2,boss:o.key==='battle3',type:o.key==='battle1'?'hunter':'drone',
      r:28,wind:0,prep:1,hp:1,max:1,flash:0,chill:0});
    ctx.restore();
  }
  window.Combat={marker,reset,update,cast,enemies,draw,drawFX,costs,cooldowns};
})();
