window.UI=(()=>{
  const gold='#ffda68',cyan='#79faff',white='#fff8ec',blue='#07204a',ink='#040c25',muted='#a4c5e7';
  const {sin,round,PI,floor,min,max}=Math;
  let c;
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function line(x,y,w,col){rect(x,y,w,1,col)}
  function type(str,x,y,size,color=white,align='left',weight=600,maxWidth=960){
    c.font=weight+' '+size+'px Pixel,monospace';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
    c.fillText(str,round(x),round(y),maxWidth);
  }
  function path(x,y,w,h,r){
    c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.lineTo(x+w,y+r);c.lineTo(x+w,y+h-r);
    c.lineTo(x+w-r,y+h);c.lineTo(x+r,y+h);c.lineTo(x,y+h-r);c.lineTo(x,y+r);c.closePath();
  }
  function panel(x,y,w,h,border=gold,bg='#031232f7',r=6){
    path(x,y,w,h,r);c.fillStyle=bg;c.fill();c.strokeStyle=border;c.lineWidth=1.3;c.stroke();
    if(h>32){path(x+3,y+3,w-6,h-6,r-1);c.strokeStyle='#4e9cc877';c.lineWidth=.85;c.stroke()}
  }
  function diamond(x,y,r,color,inner){
    c.save();c.translate(x,y);c.rotate(PI/4);rect(-r,-r,r*2,r*2,color);
    if(inner)rect(-r+2,-r+2,r*2-4,r*2-4,inner);
    c.restore();
  }
  function rule(x,y,w,col=gold){
    line(x,y,w,col);diamond(x,y,2.5,col);diamond(x+w,y,2.5,col);
  }
  function button(i,x,y,w,h=33){
    const b=G.menu[i],on=G.index===i;
    if(!b)return;
    const color=on?gold:b.enabled?'#619bca':'#425178';
    panel(x,y,w,h,color,on?'#09437d':'#061539ea',5);
    if(on){
      diamond(x+17+2*sin(G.t*5),y+h/2,4.6,gold,'#ffffff');
      diamond(x+w-17-2*sin(G.t*5),y+h/2,4.6,gold,'#ffffff');
    }
    type(b.label,x+w/2,y+h/2-1,18,on?gold:b.enabled?white:'#8797b6','center',650,w-50);
    G.options.push({x,y,w,h,i});
  }
  function logo(){
    c.save();
    c.translate(255,144);c.transform(1,0,-.15,1,0,0);
    c.lineJoin='round';c.textAlign='center';c.textBaseline='alphabetic';
    for(const [label,y,size,w] of [['STAR',-7,97,288],['RANGERS',55,83,444]]){
      c.font='700 '+size+'px Pixel';c.strokeStyle='#050b38';c.lineWidth=10;c.strokeText(label,0,y+4,w);
      c.lineWidth=6;c.strokeStyle='#186896';c.strokeText(label,0,y+3,w);
      c.lineWidth=3;c.strokeStyle='#042351';c.strokeText(label,0,y,w);
      const g=c.createLinearGradient(0,y-size*.72,0,y+1);
      for(const [n,col] of [[0,'#fffae0'],[.44,'#fffbe5'],[.5,'#ffe584'],[.54,'#ff9d34'],[1,'#ffea8c']])g.addColorStop(n,col);
      c.fillStyle=g;c.fillText(label,0,y,w);
    }
    c.restore();
    World.star(394,78,9+sin(G.t*3)*3,white);World.light(394,78,27,'#ffcc58',.68);
    rule(55,226,68,cyan);rule(386,226,68,cyan);
    type('O  D E S P E R T A R',255,225,22,white,'center',650);
  }
  function title(){
    World.title(G.t);logo();
    G.menu.forEach((_,i)=>button(i,136,267+i*43,238,35));
    if(G.saved&&G.index===1){
      panel(121,446,268,26,'#578eaa');type(G.phases[G.saved.zone]+'    •    Nv. '+G.saved.p.lv,255,458,15,cyan,'center');
    }
    panel(22,499,336,26,'#5986af','#010e2cd9',4);
    type('Setas   Mover      Enter   Escolher      F   Tela cheia',190,511,14,white,'center');
  }
  function gauge(label,n,total,x,y,color){
    type(label,x,y,15,white);rect(x+25,y-5,88,10,'#244166');rect(x+26,y-4,86,8,ink);
    rect(x+26,y-4,86*n/total,8,color);rect(x+26,y-4,86*n/total,2,'#ffffff77');
    type(floor(n)+'/'+total,x+120,y,14,white);
  }
  const icons=[
    ['.....1....','....12....','....123.1.','..1.122.1.','..11223121','.122233221','.123344321','.123444321','..1234321.','...12221..'],
    ['....33....','.2..33..2.','..233332..','...2332...','2333443332','2333443332','...2332...','..233332..','.2..33..2.','....33....'],
    ['.......111','....112321','...1233321','..1233421.','.12334221.','.1234221..','.134321...','.14211....','132.......','21........'],
    ['.....33331','....34421.','...34421..','..34421...','.344444321','111134321.','...14321..','..1431....','.132......','12........']
  ];
  const colors=[['#e52a24','#ff7820','#ffda37','#fffee0'],['#166cff','#2cb5ff','#88edff','#ffffff'],
    ['#23912e','#68d321','#b9ff38','#f5ffba'],['#ef8c00','#ffb21c','#ffda24','#fffec3']];
  function skill(i,x,y){
    const p=G.p,box=colors[i],cd=p.cd[i];
    panel(x,y,50,58,cd?'#5a719c':'#96b1d2',blue,5);
    c.save();c.globalAlpha=cd||p.en<Combat.costs[i]?.45:1;
    World.light(x+25,y+22,22,box[1],.32);
    icons[i].forEach((row,j)=>[...row].forEach((v,k)=>{if(+v)rect(x+10+k*3,y+7+j*3,3,3,box[v-1])}));
    c.restore();
    if(cd){
      rect(x+4,y+4,42,35*cd/Combat.cooldowns[i],'#04163a94');
      type(cd.toFixed(1),x+25,y+22,18,white,'center');
    }
    type(i+1,x+25,y+46,15,gold,'center',700);
    G.options.push({x,y,w:50,h:58,i:'Digit'+(i+1)});
    if(G.mouse.x>=x&&G.mouse.x<x+50&&G.mouse.y>y&&G.mouse.y<y+58){
      const left=min(795,x-58);
      panel(left,426,153,28,cyan);
      type(['Fogo','Gelo','Cura','Raio'][i]+'    '+Combat.costs[i]+' EN',left+76,440,15,white,'center');
    }
  }
  function hud(){
    const p=G.p;
    rect(0,460,960,80,'#030e29');line(0,459,960,gold);line(0,462,960,cyan);line(0,537,960,gold);
    panel(10,468,64,64,gold);
    c.save();path(12,470,60,60,5);c.clip();c.translate(72,0);c.scale(-1,1);
    c.drawImage(World.art.title,1018,116,473,473,0,470,60,60);c.restore();
    type('ARI',85,477,18,gold);type('NV '+p.lv,133,478,15,gold);
    diamond(211,478,4.5,gold,'#ff9318');type(p.gold,222,478,15,white);
    gauge('PV',p.hp,p.maxHp,85,499,'#ff5169');gauge('EN',p.en,p.maxEn,85,519,'#2ad3ef');
    for(let x of [275,708]){rect(x,474,1,51,cyan);diamond(x,500,3,cyan)}
    type(G.phases[G.zone].toUpperCase(),490,481,21,gold,'center',700);
    type(G.quest||'',490,503,17,white,'center',500,415);
    type(G.battle?'H  Poção ×'+p.potions+'     Shift  Esquiva     Espaço  Combo     Esc  Menu':'H  Poção ×'+p.potions+'     M  Mapa     R  Rota     B  Vista     Esc  Menu',490,523,13,cyan,'center',550);
    (G.battle?['KeyH','ShiftLeft','Space','Escape']:['KeyH','KeyM','KeyR','KeyB','Escape']).forEach((i,j,a)=>G.options.push({x:300+j*380/a.length,y:514,w:380/a.length,h:24,i}));
    for(let i=0;i<4;i++)skill(i,724+i*58,470);
    if(G.until>G.t){
      c.font='600 16px Pixel';const w=c.measureText(G.notice).width+38;
      panel(480-w/2,16,w,31,cyan);type(G.notice,480,31,16,white,'center');
    }
  }
  function markers(objects){
    for(const o of objects){
      const x=round(o.x),y=round(o.y-(o.id===3?59:o.key==='battle3'?150:96)+sin(G.t*3)*2);
      if(G.near===o){
        panel(x-56,y-15,112,27,gold);type('E   '+o.name,x,y-2,16,gold,'center');
      }else if(o===G.goal){
        diamond(x,y,10,ink);diamond(x,y,8.5,gold,'#99490b');type('!',x,y-1,16,white,'center',700);
      }else if(o.key==='shop') {panel(x-27,y-14,54,22,gold);type('Loja',x,y-3,14,gold,'center')}
    }
  }
  function game(active){
    c.save();path(0,0,960,461,0);c.clip();
    if(G.shake>0)c.translate(round((Math.random()-.5)*G.shake),round((Math.random()-.5)*G.shake));
    if(!G.battle&&G.mode!=='view'){
      Field.draw(active,markers);
      World.atmosphere();
      if(G.fade>0)rect(0,0,960,461,'rgba(5,11,36,'+G.fade*2+')');
      c.restore();hud();return;
    }
    World.background();
    if(G.battle?.n===3){World.atmosphere();c.restore();Turns.draw();return}
    if(G.mode==='view'){
      World.atmosphere();c.restore();
      type(G.districts[G.zone][G.view],240,500,23,gold,'center');
      type('Setas para mudar de vista',502,500,16,white,'center');
      button(0,694,483,210,36);return;
    }
    c.save();c.translate(-round(G.cam),0);
    const objects=[];
    objects.filter(o=>o.y<=G.p.y).forEach(World.object);
    Combat.draw();World.player();
    objects.filter(o=>o.y>G.p.y).forEach(World.object);
    Combat.drawFX();markers(objects);
    if(G.target)diamond(G.target.x,G.target.y,6,'#11406f',cyan);
    c.restore();World.atmosphere();
    if(G.fade>0)rect(0,0,960,461,'rgba(5,11,36,'+G.fade*2+')');
    c.restore();hud();
  }
  function paragraph(str,x,y,w){
    c.font='500 19px Pixel';let row='';
    for(const word of str.split(' ')){
      if(c.measureText(row+word).width>w){
        type(row,x,y,19,white,'left',500);y+=23;row='';
      }
      row+=word+' ';
    }
    type(row,x,y,19,white,'left',500);
  }
  function dialog(){
    const s=G.speaker;
    rect(0,0,960,540,'#03052248');
    panel(67,316,826,197);
    World.sprite(World.cast[s.id],151,487,s.id===4?72:135);
    type(s.name.toUpperCase(),226,348,22,gold);
    paragraph(G.story,226,379,615);
    G.menu.forEach((_,i)=>button(i,226+212*i,459,201,36));
  }
  function map(){drawRegion(c,panel,type,button,diamond)}
  function modal(){
    const mode=G.mode;
    if(mode==='dialog'){dialog();return}
    rect(0,0,960,540,'#0204229e');
    if(mode==='map'){map();return}
    const head={pause:'Jogo pausado',controls:'Controles',confirm:'Nova jornada',settings:'Opções',
      defeat:'Ari caiu em batalha',victory:'A estrela despertou'}[mode];
    panel(184,61,592,418);rule(225,136,510,cyan);
    type(head.toUpperCase(),480,104,30,gold,'center',700);
    let top=166;
    if(mode==='controls'){
      const rows=[['WASD ou setas','Mover'],['E ou Enter','Interagir e confirmar'],['Espaço','Combo de espada • segure'],['Shift','Esquiva rápida'],
        ['1  /  2  /  3  /  4','Fogo, gelo, cura e raio'],['H  /  M','Poção e mapa'],['R  /  B','Seguir rota e ver panoramas'],['C  /  V  /  F','Clima, som e tela cheia'],['Esc','Pausar ou voltar']];
      rows.forEach(([k,v],i)=>{type(k,236,159+i*28,17,cyan);type(v,421,159+i*28,17,white)});
      top=414;
    }else if(mode==='confirm'){type('Seu progresso salvo será substituído.',480,204,20,white,'center');top=271}
    else if(mode==='defeat'){type('Você mantém os baús e as vitórias.',480,203,20,white,'center');top=271}
    else if(mode==='victory'){
      type('Ari recuperou o núcleo do Sol.',480,182,20,white,'center');
      type('As luzes da Cidade Estelar voltaram a brilhar.',480,213,19,white,'center');
      type(G.slain.length+' vitórias     •     '+G.p.gold+' moedas     •     Nível '+G.p.lv,480,258,18,cyan,'center');top=314;
    }else if(mode==='settings')top=190;
    else if(mode==='pause')type(G.phases[G.zone]+'   •   Nv. '+G.p.lv,480,441,16,cyan,'center');
    G.menu.forEach((_,i)=>button(i,342,top+i*51,276,39));
  }
  function draw(active){
    c=G.ctx;G.options=[];rect(0,0,960,540,ink);
    if(G.mode==='title'){title();return}
    if(G.mode==='view'){game(active);return}
    if(['confirm','victory','settings','controls'].includes(G.mode))World.title(G.t);
    else game(active);
    if(G.mode!=='play'){G.options=[];modal()}
  }
  return {draw};
})();
