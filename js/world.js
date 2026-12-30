// Renderização em coordenadas lógicas. As camadas têm velocidades independentes.
window.World=(()=>{
  const tiles=[['city','bazaar','canal','port'],['grove','forest','lake','gate'],['ruins','abyss','sanctum','arena'],['cavern','cavern','cavern','cavern'],['castle','castle','castle','castle']];
  const art={},hero=[],cast=[];
  const {sin,cos,round,PI}=Math;
  let c;
  async function init(ctx){
    c=ctx;
    await Promise.all([...new Set(tiles.flat()),'title','ari','cast'].map(async key=>{
      const img=art[key]=new Image();
      img.src=SHEETS[key]||'assets/'+key+'.webp';
      await img.decode();
    }));
    // Chroma das duas folhas embutidas. Também funciona abrindo o HTML localmente.
    function atlas(sheet,boxes,out){
      const src=art[sheet], layer=document.createElement('canvas');
      layer.width=src.width;layer.height=src.height;
      const a=layer.getContext('2d',{willReadFrequently:true});
      a.drawImage(src,0,0);
      const pixels=a.getImageData(0,0,layer.width,layer.height),v=pixels.data;
      for(let i=0;i<v.length;i+=4){
        if(v[i+1]>80&&v[i+1]>1.32*Math.max(v[i],v[i+2]))v[i+3]=0;
      }
      a.putImageData(pixels,0,0);
      boxes.forEach(([x,y,w,h,anchor])=>out.push({layer,x,y,w,h,anchor:anchor??w/2}));
    }
    atlas('ari',[
      [44,23,284,261,150],[428,23,242,268,154],[811,23,284,261,153],[1199,23,242,268,156],
      [50,350,203,285,143],[427,348,215,288,140],[780,347,215,289,139],[1101,372,435,261,161],
      [60,687,207,306,133],[437,687,209,306,139],[821,687,205,306,137],[1208,687,204,306,136]
    ],hero);
    atlas('cast',[[4,152,285,575],[295,154,271,570],[573,160,294,570],[850,387,308,300],[1151,286,324,232],[1479,194,294,509]],cast);
  }
  function sprite(s,x,y,h,dir=1){
    c.save();c.translate(round(x),round(y));c.scale(dir,1);
    c.drawImage(s.layer,s.x,s.y,s.w,s.h,-round(s.anchor*h/s.h),-h,round(h*s.w/s.h),h);c.restore();
  }
  function shadow(x,y,r){
    c.fillStyle='#140f3c69';c.beginPath();c.ellipse(x,y-1,r,r*.27,0,0,2*PI);c.fill();
  }
  function light(x,y,r,col,intensity){
    c.save();c.globalAlpha=intensity;c.globalCompositeOperation='lighter';
    const gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'transparent');
    c.fillStyle=gr;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function star(x,y,r,col){
    c.fillStyle=col;c.fillRect(round(x)-.5,round(y-r),1,2*r);c.fillRect(round(x-r),round(y)-.5,2*r,1);
  }
  function sky(t,cam,title){
    c.save();
    for(let i=0;i<(title?84:33);i++){
      const x=(2000+i*121.3-cam*.17+t*1.2)%980,y=6+(i*67.9)%(title?293:59);
      if(title&&x>590)continue;
      c.globalAlpha=.58+.42*sin(i*97+t*2.3);star(x,y,i%5===0?2.5:1,'#fffaca');
    }
    // Naves distantes e trilhas de plasma.
    for(let i=0;i<3;i++){
      const x=round((t*(21+i*9)+i*391+2450-cam*.34)%1200)-110;
      const y=round((title?325:24)+i*9+sin(t*.8+i)*5);
      c.globalAlpha=i===0?.95:.72;
      c.fillStyle='#6bf7ff';c.fillRect(x-20,y,21,1);c.fillRect(x-10,y-1,12,3);
      c.fillStyle='#1e2358';c.fillRect(x,y-2,13,5);c.fillRect(x+6,y+1,12,1);
      c.fillStyle='#fffce1';c.fillRect(x+2,y-2,10,2);c.fillRect(x+11,y,6,1);
      c.fillStyle='#ff7d69';c.fillRect(x+4,y+1,6,2);
    }
    c.restore();
  }
  function water(x,y,w,h,t,color='#acffff',count=52){
    c.save();c.fillStyle=color;
    for(let i=0;i<count;i++){
      const phase=i*74.21+t*3.6;
      const px=x+(i*177.85)%(w-14)+6*sin(t+i*51);
      c.globalAlpha=.08+.59*(.5+.5*cos(phase))**3;
      c.fillRect(round(px),round(y+(i*11.57)%h+sin(phase*.5)),round(7+6*sin(phase)),1);
    }
    c.strokeStyle=color;c.lineWidth=.8;
    for(let i=0;i<6;i++){
      const s=(t*.67+i*.39)%1;c.globalAlpha=.65*(1-s);
      c.beginPath();c.ellipse(x+(.19+(i*.317)%.62)*w,y+h*.52+sin(i*6.9)*h*.23,31*s,4*s,0,0,2*PI);c.stroke();
    }
    c.restore();
  }
  function stream(x,y,h,w,t,n){
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    for(let i=0;i<n;i++){
      const u=(i*73.3)%w,v=(t*(87+i%6*12)+i*39.4)%(h+20);
      c.fillStyle=i%2?'#e0ffffb8':'#54eaff98';
      c.fillRect(round(x+u),round(y+v)-20,1+(i%2),6+i%15);
      c.fillStyle='#ffffffb0';c.fillRect(round(x+u),round(y+h-7*Math.abs(sin(i+t*6))),2,2);
    }
    c.restore();
  }
  // Desloca faixas do próprio reflexo, limitando o efeito à superfície d'água.
  function ripples(key,x,y,w,h,t,depth=2){
    const img=art[key],sx=img.width/960,sy=img.height*[.578,.573,.52][G.zone]/271;
    c.save();c.globalAlpha=.74;
    for(let j=0;j<h;j+=2){
      const wave=depth*(sin(t*4+j*.65)+.55*sin(j*1.8-t*2.7));
      c.drawImage(img,(x+wave)*sx,(y+j)*sy,w*sx,2*sy,x,y+j,w,2);
    }
    c.restore();
  }
  function environment(key,t){
    if(key==='castle'){light(480,163,126,'#ffe777',.23+.08*sin(t*3))}
    else if(key==='cavern'){light(480,159,178,'#6037ff',.29+.12*sin(t*3))}
    else if(key==='city'){
      ripples(key,371,206,44,15,t);ripples(key,544,203,42,16,t);
      water(369,199,218,28,t);light(480,109,55,'#45faff',.38+.18*sin(t*3));
      for(const [x,y] of [[425,202],[476,202],[523,202],[442,173],[475,173],[507,173]])stream(x,y,25,9,t,9);
      for(const x of [240,737])light(x,215,41,'#ffaf47',.3+sin(t*2)*.07);
    }else if(key==='forest'){
      ripples(key,300,236,368,30,t,3);ripples(key,314,96,322,18,t);
      water(247,234,467,32,t,'#bfffff',120);water(295,94,370,31,t);
      stream(403,138,94,126,t,130);stream(380,200,22,20,t,15);stream(591,164,47,20,t,14);
      light(480,225,110,'#56dfff',.16+.08*sin(t*2));
    }else if(key==='ruins'){
      ripples(key,415,196,145,20,t);
      water(397,193,175,28,t,'#ffbcff');light(488,140,98,'#c151ff',.4+.2*sin(t*3));
    }else if(key==='port'){
      for(const y of [144,175])light(646,y,36,'#00dfff',.5+.32*sin(t*12));
    }else if(key==='arena'){
      light(480,153,142,'#ff7926',.4+.24*sin(t*3));
    }else if(key==='grove'){
      light(470,160,110,'#e396ff',.25+.16*sin(t*1.8));
    }else if(key==='lake'||key==='canal'){
      ripples(key,378,159,179,84,t,3.3);
      ripples(key,254,229,440,26,t);
      water(217,176,508,74,t,'#fcfbd4',168);
    }else if(key==='gate')light(586,186,88,'#ff1bd4',.43+.25*sin(t*4));
    else if(key==='sanctum'){
      for(const x of [267,690])light(x,198,62,'#ff9721',.33+.2*sin(t*8));
    }
  }
  function background(){
    const {zone,t}=G;
    const index=G.battle?.n??G.view;
    const key=tiles[zone][index],shift=G.battle?(G.p.x-480)/42:10*sin(t*.37);
    c.save();c.translate(-12-shift,0);c.scale(1.025,1);
    c.drawImage(art[key],0,0,960,470);environment(key,t);
    const point={city:[403,62],forest:[423,72],ruins:[341,65],port:[428,123],arena:[489,57]}[key];
    if(point)light(...point,142,'#ffae43',G.sun*(.35+.07*sin(t*2)));
    c.restore();
    if(['city','forest','lake','port','canal','abyss','ruins'].includes(key))sky(t,0,false);
  }
  function atmosphere(){
    const {rain,t,cam,zone}=G;
    c.save();
    c.globalAlpha=.1*(1-G.sun);c.fillStyle='#1c0d62';c.fillRect(0,0,960,461);c.globalAlpha=1;
    for(let i=0;i<(G.battle||G.mode==='view'||zone===1?42:0);i++){
      const x=round((i*83.91+t*(12+i%9)+4500-cam*(.4+i%4*.3)+sin(i+t)*19)%1030)-34;
      const y=round((i*53.19+t*(12+i%19))%485);
      c.globalAlpha=(.62+.25*sin(t*2+i))*(1-rain*.8);
      if(zone===0||zone===2){
        c.fillStyle=i%2?'#ff91c2':'#fff1d1';
        c.fillRect(x,y,3+2*sin(i+t*4),2);c.fillRect(x+1,y-1,2,1);
      }else star(x,y,2,'#fffb74');
    }
    if(rain>.01){
      c.fillStyle='#0c2052';c.globalAlpha=rain*.37;c.fillRect(0,0,960,461);
      c.globalAlpha=rain*.6;c.lineWidth=.9;c.strokeStyle='#c0edff';c.beginPath();
      for(let i=0;i<330;i++){
        const x=(i*137.72+1e7-cam-t*(107+i%8))%990-10,y=(i*231.81+t*(377+i%17*14))%490-18;
        c.moveTo(x,y);c.lineTo(x-3,y+9+i%11);
      }
      c.stroke();c.beginPath();
      for(let i=0;i<42;i++){
        const x=(i*198.73+4950-cam)%990,y=276+(i*79.7)%145,s=(t*2.3+i*.67)%1;
        c.moveTo(x+s*8,y);c.ellipse(x,y,8*s,2*s,0,0,2*PI);
      }
      c.stroke();
    }
    c.restore();
  }
  function player(){
    const p=G.p,run=p.walk,step=Math.floor(p.stride)%4;
    let frame=p.facing===0?(run?step:4):p.facing>0?(run?[8,5,9,5][step]:5):(run?[10,6,11,6][step]:6);
    if(p.attack>0)frame=7;else if(p.dash>0)frame=0;
    const h=frame===7?66:frame<4?66:73,dir=frame<5||frame===7?p.dir:1;
    const y=p.y-(run?(step%2?0:3):round(sin(G.t*3)));
    shadow(p.x,p.y,22);
    c.save();
    if(p.dash>0){
      for(let i=3;i>0;i--){c.globalAlpha=.47-i*.1;sprite(hero[frame],p.x-i*p.dx*15,y-i*p.dy*15,h,dir)}
    }
    c.globalAlpha=p.inv>0&&Math.floor(G.t*18)%2?.48:1;
    sprite(hero[frame],p.x,y,h,dir);c.restore();
  }
  function object(o){
    const h=[76,78,69,39,29,75][o.id], lift=o.id===4?26+sin(G.t*3)*5:o.id===3?0:sin(G.t*2.4+o.x)*1.2;
    shadow(o.x,o.y,o.id===4?12:22);sprite(cast[o.id],o.x,o.y-lift,h);
    if(o.id===5)light(o.x,o.y-45,58,'#50ffff',.45+.18*sin(G.t*3));
  }
  function title(t){
    c.drawImage(art.title,0,0,960,540);sky(t,0,true);
    water(3,484,438,50,t,'#ffcc95',75);light(155,447,113,'#ffb147',.3+.15*sin(t*1.6));
  }
  return {init,art,hero,cast,sprite,background,atmosphere,object,player,title,star,light,tiles};
})();
