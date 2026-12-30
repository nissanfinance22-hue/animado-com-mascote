// Carta da região em escala 1:5. Terreno estático e rota são recalculados só ao mudar.
(() => {
  'use strict';
  const gold='#ffda68', cyan='#79faff', white='#fff8ec', ink='#040c25', muted='#a4c5e7';
  const X=48, Y=71, W=640, H=432;
  const {round,sin,PI}=Math;
  const terrain=new WeakMap();
  let routeKey='', route=[];
  function build(map,zone){
    const canvas=document.createElement('canvas');
    canvas.width=W;canvas.height=H;
    const g=canvas.getContext('2d');
    function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
    const grass=['#226451','#155350','#493d65','#2d2243','#28644f'][zone], road=['#dcb786','#c49464','#ad8697','#8877a6','#f1ce88'][zone];
    const land=['#32765b','#236460','#59466d','#40335b','#318065'][zone], edge=['#734c40','#574138','#55405d','#181829','#592626'][zone];
    const grid=map.grid, at=(i,j)=>grid[j]?.[i];
    const roadAt=(i,j)=>'=o#|'.includes(at(i,j));
    for(let j=0;j<54;j++)for(let i=0;i<80;i++){
      const tile=at(i,j),x=i*8,y=j*8;
      const seed=(i*737+j*657+13*i*j)%101;
      if(tile==='~'){
        box(x,y,8,8,'#0c4a83');
        if(seed%5===0)box(x+2,y+3,4,1,'#2293bd');
        if(seed%7===0)box(x+1,y+6,3,1,'#1b76a6');
        for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
          if(['~','#','|'].includes(at(i+dx,j+dy)))continue;
          box(x+(dx===1?6:0),y+(dy===1?6:0),dx?2:8,dy?2:8,'#2ca2b7');
        }
      }else if(tile==='#'||tile==='|'){
        const h=tile==='#';
        box(x,y,8,8,'#804230');
        box(x,y,h?7:8,h?8:7,'#e59757');
        box(x,y,h?1:8,h?8:1,'#ffc97f');
      }else if(roadAt(i,j)){
        box(x,y,8,8,tile==='o'?'#f4d69a':road);
        if(!roadAt(i-1,j))box(x,y,1,8,edge);
        if(!roadAt(i+1,j))box(x+7,y,1,8,edge);
        if(!roadAt(i,j+1))box(x,y+7,8,1,edge);
        if(!roadAt(i,j-1))box(x,y,8,1,'#ffedbf');
        if(seed%3===1)box(x+3,y+3,3,2,'#fff0bb46');
      }else{
        box(x,y,8,8,grass);
        if(seed%4!==2)box(x+seed%5,y+seed%6,3,2,land);
      }
    }
    const plants={
      tree:['#0e423f','#2a9060','#70c563'],
      pink:['#6b355a','#dc6394','#ffbee6'],
      amber:['#773635','#f57a30','#ffce62'],
      pine:['#07303a','#197572','#5ab68c']
    };
    for(const p of map.props){
      const x=round(p.x/5), y=round(p.y/5), t=p.type;
      if(plants[t]){
        const [shade,mid,light]=plants[t];
        box(x-2,y-5,4,5,'#352739');
        box(x-7,y-11,14,7,shade);box(x-4,y-15,8,12,shade);
        box(x-5,y-12,10,6,mid);box(x-3,y-14,6,8,mid);
        box(x-3,y-13,4,3,light);box(x-5,y-10,2,2,light);
      }else if(t==='wall'){box(x-8,y-14,16,14,'#a5a5e4');box(x-8,y-14,16,2,gold)}else if(t==='stalagmite'){box(x-5,y-10,10,10,'#804eba');box(x-2,y-14,4,12,'#ff93f7')}else if(t==='arch'){
        box(x-15,y-20,30,6,'#675273');box(x-13,y-21,26,4,gold);
        for(const d of [-14,8]){
          box(x+d,y-15,6,16,'#715570');box(x+d+1,y-14,3,14,'#ebc586');
        }
        box(x-2,y-22,4,7,cyan);
      }else if(t==='fountain'){
        box(x-12,y-13,24,12,'#f4cf8f');box(x-10,y-11,20,8,'#1393b4');
        box(x-3,y-15,6,9,cyan);box(x-1,y-18,2,8,white);
      }else if(['dome','shop','port','clock','pillar','castle','cave','tower'].includes(t)){
        const r=t==='pillar'?4:t==='clock'?9:14;
        box(x-r-2,y-11,r*2+4,12,'#142744');
        box(x-r,y-12,r*2,11,'#e7c491');
        box(x-r+2,y-9,r*2-4,6,'#85596a');
        box(x-3,y-9,6,9,'#102749');
        if(t!=='pillar'){
          box(x-r-1,y-15,2*r+2,4,gold);
          box(x-r+2,y-18,2*r-4,5,'#127698');
          box(x-r+5,y-21,2*r-10,6,'#32cee0');box(x-1,y-22,2,9,gold);
        }
      }
    }
    for(let i=0;i<W;i+=80)box(i,0,1,H,'#beeaff16');
    for(let i=0;i<H;i+=80)box(0,i,W,1,'#beeaff16');
    terrain.set(map,canvas);return canvas;
  }
  const keys={
    ari:['Você',cyan,['...x...','...x...','..xxx..','..xxx..','.xxxxx.','.xx.xx.','x.....x']],
    goal:['Objetivo',gold,['..xxx..','..xxx..','..xxx..','...x...','.......','..xxx..','..xxx..']],
    chest:['Baú','#ffbd47',['.xxxxx.','xxxxxxx','xxxxxxx','...x...','xxx.xxx','xxxxxxx','xxxxxxx']],
    battle:['Combate','#ff7f75',['xx...xx','xxx.xxx','.xxxxx.','..xxx..','xx.x.xx','.xx.xx.','x.....x']],
    boss:['Chefe','#fa75bf',['x.....x','xx.x.xx','.xxxxx.','xx...xx','x.x.x.x','.xxxxx.','..x.x..']],
    rest:['Cristal de cura','#77ffbd',['..xxx..','..xxx..','xxxxxxx','xxxxxxx','xxxxxxx','..xxx..','..xxx..']],
    travel:['Passagem','#b69fff',['...x...','...xx..','...xxx.','xxxxxxx','...xxx.','...xx..','...x...']],
    shop:['Loja','#91ffb9',['.xxxxx.','.xxxxx.','xxxxxxx','.......','x.....x','x..xx.x','xxxxxxx']],
    talk:['Conversa','#ffd0ff',['xxxxxxx','xxxxxxx','x.x.x.x','xxxxxxx','xxxxxxx','.xx....','.x.....']]
  };
  function key(o){
    if(o.key.startsWith('ch'))return 'chest';
    if(o.key.startsWith('battle'))return o.key==='battle3'?'boss':'battle';
    if(o.key.startsWith('rest'))return 'rest';
    if(o.key==='travel'||o.key==='shop')return o.key;
    return 'talk';
  }
  window.drawRegion=function(c,panel,type,button,diamond){
    const map=window.Maps[G.zone], goal=G.goal, p=G.p;
    const objects=G.objects.filter(o=>G.active(o));
    const px=o=>round(X+o.x/5),py=o=>round(Y+o.y/5);
    const wave=(1+sin(G.t*4))/2;
    function icon(name,x,y){
      const [,col,rows]=keys[name];
      c.fillStyle=col;c.beginPath();c.arc(x,y,11,0,2*PI);c.fill();
      c.fillStyle=ink;c.beginPath();c.arc(x,y,9.5,0,2*PI);c.fill();
      c.fillStyle=col;
      rows.forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='x')c.fillRect(x-7+i*2,y-7+j*2,2,2)}));
    }
    c.save();
    panel(24,15,912,510,gold,'#031232fc',9);
    diamond(55,43,5,cyan,white);
    type(G.phases[G.zone].toUpperCase(),75,42,25,gold,'left',700,465);
    type('REGIÃO  0'+([1,2,5,3,4][G.zone])+' / 05',685,43,16,cyan,'right');
    panel(X-5,Y-5,W+10,H+10,'#66aaca','#050f27',4);
    c.imageSmoothingEnabled=false;c.drawImage(terrain.get(map)||build(map,G.zone),X,Y);
    c.save();c.beginPath();c.rect(X,Y,W,H);c.clip();
    if(goal){
      const id=[G.zone,p.x,p.y,goal.x,goal.y].join(',');
      if(id!==routeKey){
        routeKey=id;
        route=[{x:p.x,y:p.y},...(map.path(p.x,p.y,goal.x,goal.y)||[]),goal];
      }
      c.save(); c.lineCap='round';c.lineJoin='round';
      c.beginPath();c.moveTo(px(p),py(p));
      for(const pt of route)c.lineTo(px(pt),py(pt));
      c.lineWidth=6;c.strokeStyle='#12213dbd';c.stroke();
      c.setLineDash([5,6]);c.lineDashOffset=-G.t*18;c.lineWidth=3;c.strokeStyle='#fff198';c.stroke();
      c.restore();
    }
    for(const obj of objects)icon(key(obj),px(obj),py(obj));
    if(goal){
      const x=px(goal),y=py(goal);
      c.beginPath();c.arc(x,y,14+wave*3,0,2*PI);
      c.lineWidth=2;c.strokeStyle=gold;c.stroke();
      const crowded=[p,...objects].some(o=>Math.hypot(px(o)-x,py(o)-y+29)<27);
      const yy=y<Y+46 || (crowded && y<Y+H-45)?y+29:y-29;
      diamond(x,yy,9.2,gold,ink);type('!',x,yy-1,16,gold,'center',700);
    }
    c.beginPath();c.arc(px(p),py(p),13+wave*2,0,2*PI);c.lineWidth=2;c.strokeStyle=cyan;c.stroke();
    icon('ari',px(p),py(p));c.restore();
    const x=716;
    type('OBJETIVO',x,43,17,cyan);
    c.fillStyle='#518cc5';c.fillRect(x,61,195,1);
    c.font='600 16px Pixel,monospace';
    let text='', y=83;
    for(const word of (G.quest||'Explore a região.').split(' ')){
      if(text && c.measureText(text+' '+word).width>191){
        type(text,x,y,16,white);y+=20;text='';
      }
      text+= (text?' ':'')+word;
    }
    type(text,x,y,16,white);
    if(goal && y<120)type('No jogo, R segue a rota.',x,130,14,gold,'left',500,192);
    type('LEGENDA',x,164,17,cyan);
    c.fillStyle='#518cc5';c.fillRect(x,181,195,1);
    const list=['ari','goal',...Object.keys(keys).filter(n=>objects.some(o=>key(o)===n))];
    list.forEach((name,i)=>{
      const row=205+i*31;
      if(name==='goal'){diamond(x+12,row,8,gold,ink);type('!',x+12,row-1,15,gold,'center',700)}
      else icon(name,x+12,row);
      type(keys[name][0],x+35,row,16,muted);
    });
    button(0,713,466,201,37);
    c.restore();
  };
})();
