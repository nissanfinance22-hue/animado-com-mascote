// Combate dos guardiões. Só os estados de animação avançam com o relógio.
// Cada ação aceita produz um único impacto, seguido pela resposta do guardião.
window.Turns = (() => {
  'use strict';
  const {cos,sin,PI,round,min,max,floor}=Math, TAU=2*PI;
  const ink='#020c28',white='#fff7e4',gold='#ffda68',cyan='#75f8ff',blue='#529ffe',
    red='#ff536e',green='#6cffad',violet='#c87cff',orange='#ff943d';
  const bosses={
    1:['Vigia de Íris',325,19,1,cyan,'Lança de Íris','Tempestade'],
    3:['Serpente de Ônix',445,23,4,violet,'Presa lunar','Miasma'],
    4:['Rei de Aurora',553,27,1,'#6affc7','Espada real','Juízo real'],
    2:['Arconte Solar',715,32,2,orange,'Flama solar','Supernova']
  };
  // Tecla, atalho, nome, cor, custo, som.
  const moves=[
    ['Space','Espaço','Espada',white,-7,'slash'],
    ['Digit1','1','Fogo',orange,5,'fire'],
    ['Digit2','2','Gelo',cyan,8,'ice'],
    ['Digit3','3','Cura',green,10,'heal'],
    ['Digit4','4','Raio',gold,12,'bolt'],
    ['ShiftLeft','Shift','Defesa','#96bfff',-12,'dash'],
    ['KeyH','H','Poção','#ff95ac',0,'heal']
  ];
  const AX=210, AY=347, BX=713, BY=322;
  let c, b, p, cfg, state, turn, pick, move, elapsed, applied, intent, warning, time, fx;
  const limit=n=>min(1,max(0,n));
  const power=i=>round(21+p.lv*1.5)+[0,19,8,0,38,0,0][i]+(i===cfg[3]?18:0);
  function next(){
    turn++;state='choose';elapsed=0;warning='';
    const strong=turn%3===0;
    intent={strong,damage:round(cfg[2]*(strong?2.65:turn%3===2?1.16:1)*(b.hp<=b.max*.35?1.16:1)),
      name:cfg[strong?6:5]};
  }
  function init(){
    c=G.ctx;p=G.p;b=Combat.enemies[0];cfg=bosses[G.zone];
    Object.assign(p,{x:AX,y:AY,attack:0,dir:1,walk:false,facing:0,inv:0,en:p.maxEn});
    Object.assign(b,{x:BX,y:BY,max:cfg[1],hp:cfg[1],turn:true,elite:G.zone===2});
    turn=pick=move=time=0;applied=false;fx=[];next();
  }
  function invalid(i){
    if(moves[i][4]>p.en)return 'Sem energia. Use Espada ou Defesa para recuperar EN.';
    if(i===6&&!p.potions)return 'Você não tem poções.';
    if((i===3||i===6)&&p.hp>=p.maxHp)return 'Sua vida já está cheia.';
    return '';
  }
  function input(code){
    if(state!=='choose')return;
    if(['ArrowLeft','ArrowRight','KeyA','KeyD','ArrowUp','ArrowDown'].includes(code)){
      pick=(pick+(['ArrowLeft','KeyA','ArrowUp'].includes(code)?6:1))%7;
      warning='';G.sfx('select');return;
    }
    const i=(code==='Enter'||code==='KeyE')?pick:moves.findIndex(m=>m[0]===(code==='ShiftRight'?'ShiftLeft':code));
    if(i<0)return;
    pick=i;warning=invalid(i);if(warning)return;
    move=i;elapsed=0;state='ari';applied=false;
    p.en=min(p.maxEn,p.en-moves[i][4]);
    if(i===6)p.potions--;
    G.sfx(moves[i][5]);
  }
  function impact(){
    applied=true;
    if(state==='ari'){
      if(move===3||move===6){
        const n=min(p.maxHp-p.hp,move===3?76:55);
        p.hp+=n;gain(AX,AY-83,'+'+n,green);
      }else if(move===5){
        gain(AX,AY-83,'Defesa',cyan);
      }else{
        const n=power(move);
        b.hp=max(0,b.hp-n);
        gain(BX,BY-121,'−'+n,moves[move][3]);
        G.shake=5;G.sfx('hit');
        if(!b.hp){
          state='win';elapsed=0;Combat.enemies.length=0;G.sfx('win');G.kill(true);
        }
      }
    }else{
      const n=round(intent.damage*(move===5?.15:move===2?.5:1));
      p.hp=max(0,p.hp-n);G.shake=move===5?2:6;G.sfx('hurt');
      gain(AX,AY-92,'−'+n,move===5?cyan:red);
    }
  }
  function gain(x,y,label,col){fx.push({x,y,label,col,t:0})}
  function update(dt){
    time+=dt;elapsed+=dt;b.age+=dt;
    for(const f of fx)f.t+=dt;fx=fx.filter(f=>f.t<.96);
    if(state==='choose'||state==='win')return;
    const ari=state==='ari';
    if(!applied&&elapsed>=(ari?.43:.57))impact();
    if(state==='win')return;
    if(elapsed>=(ari?.87:1.02)){
      if(ari){state='foe';applied=false;elapsed=0;G.sfx('enemy')}
      else next();
    }
  }
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
  function poly(pts,col,width=0){
    c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    if(width){c.lineWidth=width;c.strokeStyle=col;c.stroke()}
    else {c.fillStyle=col;c.fill()}
  }
  function oval(x,y,rx,ry,col,width=0){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
    if(width){c.lineWidth=width;c.strokeStyle=col;c.stroke()}
    else{c.fillStyle=col;c.fill()}
  }
  function text(str,x,y,size,col=white,align='left',w=940,outline=false){
    c.font='650 '+size+'px Pixel,monospace';c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';
    if(outline){c.lineWidth=5;c.strokeStyle=ink;c.strokeText(str,x,y,w)}
    c.fillText(str,x,y,w);
  }
  function panel(x,y,w,h,col,fill='#031438f7'){
    const path=[x+6,y,x+w-6,y,x+w,y+6,x+w,y+h-6,x+w-6,y+h,x+6,y+h,x,y+h-6,x,y+6,x+6,y];
    poly(path,fill);poly(path,col,1.6);
  }
  function gem(x,y,r,col){
    poly([x,y-r,x+r*.75,y,x,y+r,x-r*.75,y],col);
    poly([x,y-r,x,y+1,x-r*.75,y],white);
  }
  function star(x,y,r,col){
    World.light(x,y,r*2.6,col,.7);
    poly([x-r,y,x-3,y-3,x,y-r,x+3,y-3,x+r,y,x+3,y+3,x,y+r,x-3,y+3],white);
  }
  // As placas da serpente seguem uma curva independente da cabeça.
  const serpent=[
    '................#.....##','...............#y#...#x#','..........##..#zy#..#zy#',
    '.....##..#y###zyx#.#zyx#','....#4###zy2334x###zyx#','..##5422233433x3333442#',
    '.#4322332222344322342#','##3233y332211333##34#','#4343y##34421113zyy2#',
    '#542y#zg#1332213331#','##2y#zzzz#111333321#','#4321###g3112y33421#',
    'y33321113323yx3432#','1#11#2221#yxx4321#','.#z#1111#zx42131#',
    '..#z#xx#zyx2132#','...##1#zyx1132#','......#xx11321#','.......#11321#','........#####'
  ];
  function pixels(rows,x,y,k,palette,mirror=false){
    rows.forEach((line,j)=>[...line].forEach((s,i)=>{
      if(s==='.')return;
      rect(x+i*k,y+j*k,k,k,palette[s]);
      if(mirror)rect(x-(i+1)*k,y+j*k,k,k,palette[s]);
    }));
  }
  const ruby={'#':ink,1:'#301541',2:'#621f80',3:'#9f48c4',4:'#d693f4',5:white,x:'#c53560',y:'#ff697d',z:'#fff280',g:white};
  function serpentArt(){
    const t=time;
    oval(713,322,94,15,'#0d093b7b');
    for(let j=26;j>=0;j--){
      const u=j/26,r=round(26-15*u),x=710+68*sin(u*9+t*.9)*u+u*61,y=197+112*sin(u*2.1)+6*sin(t*3+u*8);
      oval(x,y,r+3,r+3,ink);oval(x,y,r,r,ruby[2]);oval(x,y,r*.75,r*.86,ruby[3]);
      poly([x-r,y-3,x,y+r*.55,x+r,y-3,x,y+r],ruby[1]);
      gem(x,y-r*.68,r*.35,j%4?ruby[4]:gold);
    }
    const x=round(658+sin(t*1.7)*12),y=round(121+sin(t*3)*5);
    pixels(serpent,x,y,5,ruby);World.light(x+38,y+53,27,'#ff7045',.7);
  }
  const king=[
    '##...........##','y#....##....#z#','z#...#z#...#zy#','gz#..#y#..#zyx#','zzy##zy###zyx#',
    'zyyzzzyzzzyy#','ygxyyyxxyyx#','yzzyxxxyyx#','xyyyyxx###','########2#','111125432#',
    'g555#4421#','zz1##4221#','123434211#','233342112#','g2231113#','4111223#',
    '321123#','22132#...######','1132##..#444555##','###433##4455yyyyy##',
    'yyx#3344454yyzzzyy#','zzyyx3444yzyx34432#','gyzzyy34yzx3455442#',
    'zzxxyyzyyx3444321#','yx#22xyxx2343211#','x#34331112321###',
    '#345432113211#','g54432111321#','44332111221#','3211#22122#',
    'xyyyx###121#','yyzyyyxyyx#','yyxyyyyyxx#','3452111332#','2432112342#',
    '12342213442#','112342112332#','311232211334#','4311322112332#',
    '54311322112232#','443112332112332#','342111232211233#','2311112322111223#',
    '2111123321111123#','1111223211111122#','1112232111112223#',
    '1122321111122334#','yyxyyyxxxyyyyxxx#','zzzyyyyyyyxxxx##','##############'
  ];
  const aqua={'#':ink,1:'#192554',2:'#21597c',3:'#28a2ac',4:'#59e3cd',5:'#caffee',x:'#98532f',y:'#f6b53d',z:'#ffed8b',g:white};
  function kingArt(){
    const x=713,y=108+round(sin(time*2)*4);
    oval(x,322,78,13,'#0b123a79');
    for(let j=0;j<10;j++){
      const a=j*TAU/10+time*.45;
      gem(x+cos(a)*115,y+99+sin(a)*95,7,cyan);
    }
    pixels(king,x,y,4,aqua,true);
    for(const side of [-1,1]){
      const xx=x+side*78,yy=y+123+round(3*sin(time*3));
      rect(xx-5,yy-85,10,158,ink);rect(xx-2,yy-84,4,156,gold);
      gem(xx,yy-81,27,ink);gem(xx,yy-81,22,gold);gem(xx,yy-81,14,cyan);
      rect(xx-12,yy-10,24,21,ink);rect(xx-10,yy-9,20,15,aqua[4]);rect(xx-10,yy-1,20,6,aqua[2]);
      star(xx,yy-81,9,green);
    }
  }
  function actors(){
    const player=state==='ari',enemy=state==='foe',t=elapsed;
    const dash=player&&move===0?min(limit(t/.36),limit((.83-t)/.29)):0;
    const hit=player&&applied&&move!==3&&move<5;
    c.save();
    c.translate(hit?16*sin((t-.43)*11)*limit(1-(t-.43)*2.3):enemy?-24*sin(PI*t):0,0);
    if(state!=='win'){
      if(G.zone===3)serpentArt();
      else if(G.zone===4)kingArt();
      else{
        b.enraged=b.hp<=b.max*.35;
        c.translate(BX,BY);c.scale(1.32,1.32);c.translate(-BX,-BY);Combat.draw();
      }
    }
    c.restore();
    const x=round(AX+dash*349-(enemy&&applied?23*sin((t-.57)*7):0)), y=round(AY-dash*9);
    const frame=player&&t>.23&&t<.62&&move<5?7:dash>0?floor(t*22)%4:4;
    oval(x,y,41,10,'#0b093777');
    if(dash>0&&dash<1){
      for(let i=1;i<11;i++)rect(x-15-i*15,y-15-(i*43)%79,61,3,'#70fffeba');
    }
    World.sprite(World.hero[frame],x,y+round(sin(time*3)*2),frame===4?131:121);
    if(move===5&&(player||enemy)){
      oval(AX+19,AY-67,82,88,'#25ccff33');oval(AX+19,AY-67,82,88,cyan,3);
      for(let i=0;i<7;i++){
        const a=time*1.8+i*TAU/7;
        gem(AX+19+cos(a)*82,AY-67+sin(a)*88,6,white);
      }
    }
  }
  function actionFx(){
    const t=elapsed,player=state==='ari';
    if(player){
      const u=limit(t/.43),fade=limit((.85-t)/.35);
      c.save();c.globalAlpha=fade;
      if(move===0&&u>.6){
        const x=571+limit((u-.6)*2.5)*120;
        poly([x-79,294,x+21,164,x+130,102,x+15,217],cyan);
        poly([x-83,300,x+35,166,x+127,107,x+20,192],white);
      }else if(move===1){
        for(let j=10;j>=0;j--){
          const v=max(0,u-j*.019),x=299+v*402,y=259-63*sin(v*PI)-27*v,r=25-j*2;
          oval(x,y,r,r,j%2?'#ff6014':'#ffb731');
          if(j===0)star(x,y,22,orange);
        }
      }else if(move===2){
        for(let j=0;j<9;j++){
          const v=limit((u-j*.05)*1.6),x=562+j*34,y=330+(j%2)*8,h=(107+90*sin(j*PI/8))*v;
          poly([x-22,y-16,x-11,y-h*.62,x+16,y-h,x+23,y-11,x,y],blue);
          poly([x-9,y-18,x+16,y-h,x+23,y-11],cyan);
          poly([x-17,y-8,x+16,y-h,x-11,y-h*.44],white);
        }
      }else if(move===3||move===6){
        for(let i=0;i<14;i++){
          const k=(i/14+t*1.6)%1;
          star(AX+cos(k*3+i)*62,AY-k*156,5+k*6,green);
        }
        oval(AX,AY-12,87,25,green,3);
        World.light(AX,AY-73,131,green,.54);
      }else if(move===4){
        for(let i=0;i<3;i++){
          const path=[BX-80+i*80,0];
          for(let j=1;j<14;j++)path.push(BX+(i-1)*58+36*sin(51*time+13.55*j+i*6),j*17*u);
          path.push(BX,277*u);
          poly(path,'#ff9d2a7b',22);poly(path,gold,8);poly(path,white,3);
        }
      }
      c.restore();
    }else if(state==='foe'){
      const u=limit(t/.57),col=cfg[4], x=BX-20,y=BY-91;
      c.save();c.globalAlpha=limit((1-t)/.32);
      if(intent.strong){
        const q=limit((u-.44)/.56);
        for(let i=0;i<3;i++){
          const xx=AX+(i-1)*70;
          rect(xx-23,0,46,330*q,col+'7c');rect(xx-5,0,10,330*q,white);
          star(xx,330*q,21,col);
        }
        oval(AX,337,123,25,col,5);
      }else{
        const xx=x-(x-AX)*u,yy=y+51*u;
        for(let i=1;i<=7;i++){
          oval(xx+15*i,yy-2*i,20-i*2,12-i,col);
        }
        star(xx,yy,24,col);
      }
      c.restore();
    }else if(state==='win'){
      for(let i=0;i<32;i++){
        const a=i*TAU/32,r=elapsed*360;
        star(BX+cos(a)*r,BY-91+sin(a)*r,limit(1-elapsed)*21,i%2?gold:cyan);
      }
      World.light(BX,BY-91,200,'#ffdfa1',limit(1-elapsed));
    }
    for(const f of fx){
      const t=f.t;
      c.save();c.globalAlpha=limit((.96-t)/.24);
      if(t<.5){
        for(let j=0;j<18;j++){
          const a=j*TAU/18,r=(19+j%4*15)*t*4;
          poly([f.x+r*cos(a),f.y+r*sin(a),f.x+r*1.19*cos(a),f.y+r*1.19*sin(a)],j%2?f.col:white,4-6*t);
        }
        star(f.x,f.y,34*(1-2*t),f.col);
      }
      text(f.label,f.x,f.y-30-72*min(.8,t),31+6*sin(min(1,t*4)*PI),f.col,'center',200,true);
      c.restore();
    }
  }
  function gauge(x,y,w,h,n,total,col){
    rect(x,y,w,h,'#315586');rect(x+1,y+1,w-2,h-2,ink);
    const fill=round((w-4)*n/total);rect(x+2,y+2,fill,h-4,col);rect(x+2,y+2,fill,2,'#ffffff97');
  }
  function status(){
    panel(15,14,306,84,cyan);
    c.save();c.translate(88,0);c.scale(-1,1);
    c.drawImage(World.art.title,1018,116,473,473,0,24,63,63);c.restore();
    text('ARI',99,32,18,gold);text('NV '+p.lv,306,32,16,white,'right');
    text('PV',99,55,15);gauge(128,49,96,12,p.hp,p.maxHp,red);text(p.hp+'/'+p.maxHp,308,55,14,white,'right');
    text('EN',99,77,15);gauge(128,71,96,12,p.en,p.maxEn,cyan);text(p.en+'/'+p.maxEn,308,77,14,white,'right');
    panel(560,14,385,84,gold);
    text(cfg[0].toUpperCase(),574,32,19,gold,'left',261);
    text(b.hp+'/'+b.max,930,33,16,white,'right');
    gauge(574,47,355,13,b.hp,b.max,red);
    text('Fraqueza',574,78,15);
    text(moves[cfg[3]][2],667,78,16,moves[cfg[3]][3]);
    if(b.hp<=b.max*.35&&b.hp)text('EM FÚRIA',928,78,15,'#ffa6a1','right');
    panel(352,14,178,49,gold);
    text('TURNO '+String(turn).padStart(2,'0'),441,38,21,gold,'center');
  }
  function picture(i,x,y,col){
    c.save();c.translate(x,y);
    if(i===0){
      poly([-7,3,8,-12,14,-13,13,-7,-3,7],cyan);
      poly([-7,3,8,-12,14,-13,-4,5],white);
      poly([-5,5,-12,12],orange,5);poly([-10,0,0,10],gold,4);
    }else if(i===1){
      poly([-11,7,-11,-6,-5,-2,1,-16,6,-4,12,-8,10,8,5,12,-7,12],'#ff4a22');
      poly([-6,10,-5,1,1,-7,7,7,3,12,-4,12],gold);
    }else if(i===2){
      for(let j=0;j<6;j++){
        c.rotate(PI/3);poly([0,0,0,-13],cyan,3);poly([-4,-11,0,-7,4,-11],cyan,2);
      }
    }else if(i===3){
      rect(-4,-13,8,26,col);rect(-13,-4,26,8,col);rect(-2,-10,4,20,white);
    }else if(i===4){
      poly([-1,-13,11,-13,3,-2,10,-2,-9,15,-3,3,-11,3],gold);
      poly([1,-12,7,-12,0,-1,-7,1],white);
    }else if(i===5){
      poly([-12,-9,0,-14,12,-9,10,6,0,13,-10,6],col);
      poly([-8,-6,0,-10,8,-6,6,4,0,9,-6,4],blue);gem(0,-1,6,white);
    }else{
      rect(-5,-13,10,9,white);rect(-6,-14,12,4,gold);oval(0,3,10,10,white);oval(0,4,8,7,red);rect(-5,0,3,4,white);
    }
    c.restore();
  }
  function menu(){
    const ready=state==='choose';
    const heading=ready?'SUA VEZ':state==='win'?'VITÓRIA':state==='ari'?'ARI  •  '+moves[move][2].toUpperCase():'TURNO DO CHEFE';
    panel(11,367,938,163,gold,'#020e2bfa');
    text(heading,28,391,19,ready?cyan:gold);
    if(state==='win')text(cfg[0]+' caiu!',931,391,18,gold,'right');
    else{
      text('Próximo golpe',932-315,391,16,'#bdcdec','right');
      text(intent.name+'   •   '+intent.damage+' de dano',931,391,17,intent.strong?'#ff8d88':white,'right',293);
    }
    let selected=pick;
    const hint=[
      'Recupera 7 EN e causa '+power(0)+' de dano.',
      'Chama estelar. Causa '+power(1)+' de dano.',
      'Causa '+power(2)+' de dano e reduz o golpe do chefe pela metade.',
      'Recupera até 76 PV.',
      'Descarga celeste. Causa '+power(4)+' de dano.',
      'Bloqueia 85% do dano e recupera 12 EN.',
      'Usa uma poção para recuperar até 55 PV.'
    ];
    for(let i=0;i<7;i++){
      const x=25+i*131,y=411,w=123,h=76;
      if(ready&&G.mouse.x>=x&&G.mouse.x<x+w&&G.mouse.y>=y&&G.mouse.y<y+h)selected=i;
    }
    for(let i=0;i<7;i++){
      const x=25+i*131,y=411,w=123,h=76;
      const [key,shortcut,name,col,cost]=moves[i], on=selected===i;
      c.save();if(invalid(i))c.globalAlpha=.56;
      panel(x,y,w,h,on?gold:'#4376a4',on?'#104982':'#091e44');
      picture(i,x+21,y+23,col);text(name,x+40,y+22,16,on?gold:white,'left',78);
      rect(x+8,y+42,w-16,1,'#4779a6');
      text(shortcut,x+9,y+58,14,white,'left',51);
      text(i===6?'×'+p.potions:(cost<0?'+':'')+Math.abs(cost)+' EN',x+w-10,y+58,14,cost<0?green:cyan,'right',53);
      c.restore();
      if(ready)G.options.push({x,y,w,h,i:key});
    }
    text(warning||hint[selected],27,507,16,warning?'#ff9b9d':'#bcdcfb','left',668);
    text('Setas  /  Enter     Esc  Menu',932,507,14,cyan,'right',240);
  }
  function draw(){
    c.save();c.lineJoin='round';
    if(state!=='choose')rect(0,0,960,412,'#07183936');
    actors();actionFx();status();menu();c.restore();
  }
  return {init,input,update,draw};
})();
