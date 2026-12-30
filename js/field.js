// Tiles 40x40. Câmera livre nos dois eixos, com objetos ordenados pela base.
window.Field=(()=>{
  'use strict';
  const {cos,sin,floor,ceil,round,min,max,PI,abs}=Math;
  const atlas={},textures={},waterFrames=[];
  let c;
  function surface(w,h){
    const s=document.createElement('canvas');s.width=w;s.height=h;
    return s;
  }
  const size={
    clock:[123,162],dome:[161,150],shop:[160,134],port:[176,150],
    fountain:[139,122],arch:[160,146],robot:[187,149],pillar:[72,103],
    tree:[104,113],pink:[102,110],amber:[96,103],pine:[92,117],
    bush:[55,36],rock:[53,38],flowers:[69,36],whiteflowers:[69,36],
    lamp:[21,61],banner:[32,77],bench:[75,47],crystal:[45,88],
    castle:[290,230],cave:[175,135],stalagmite:[75,100],tower:[100,170],
    wall:[82,81],torch:[30,66],throne:[82,110],mushroom:[65,64]
  };
  const flora=['tree','pink','amber','pine'];
  function unpack(src,names,xs,ys,pink){
    const img=surface(src.width,src.height),ctx=img.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(src,0,0);
    const pix=ctx.getImageData(0,0,img.width,img.height),v=pix.data;
    for(let i=0;i<v.length;i+=4){
      const r=v[i],g=v[i+1],b=v[i+2];
      if(pink?(r>154&&b>148&&g<85&&abs(b-r)<64):g>83&&g>1.28*max(r,b))v[i+3]=0;
    }
    ctx.putImageData(pix,0,0);
    names.forEach((key,i)=>{
      const u=i%4,j=floor(i/4);
      let a=xs[u+1],b=ys[j+1],d=xs[u],e=ys[j];
      for(let y=ys[j];y<ys[j+1];y++)for(let x=xs[u];x<xs[u+1];x++){
        if(v[(y*src.width+x)*4+3]){a=min(a,x);b=min(b,y);d=max(d,x);e=max(e,y)}
      }
      const [w,h]=size[key],tile=surface(w*2,h*2);
      const t=tile.getContext('2d');t.imageSmoothingQuality='high';
      t.drawImage(img,a,b,d-a+1,e-b+1,0,0,w*2,h*2);atlas[key]=tile;
    });
  }
  async function init(ctx){
    c=ctx;const images={};
    await Promise.all(Object.entries(TILES).map(async ([name,url])=>{
      const im=images[name]=new Image();im.src=url;await im.decode();
    }));
    const xs=[0,446,889,1330,1774];
    unpack(images.houses,['clock','dome','shop','port','fountain','arch','robot','pillar'],xs,[0,437,887],false);
    unpack(images.trees,[...flora,'bush','rock','flowers','whiteflowers'],[0,448,888,1336,1774],[0,506,887],true);
    unpack(images.props,['lamp','banner','bench','crystal'],[0,393,764,1347,1774],[0,887],false);
    if(images.dungeons)unpack(images.dungeons,['castle','cave','stalagmite','tower','wall','torch','throne','mushroom'],xs,[0,444,887],false);
    for(const [img,list] of [[images.terrain,['grass','path','water','plaza']],[images.stone,['slate','brick','rug','moss']]]){
      if(!img)continue;
      const w=img.width/2,h=img.height/2;
      list.forEach((name,i)=>{
        const z=textures[name]=surface(320,320),q=z.getContext('2d');q.imageSmoothingQuality='high';
        q.drawImage(img,i%2*w+2,floor(i/2)*h+2,w-4,h-4,0,0,320,320);
      });
    }
    const forest=textures.forest=surface(320,320),brush=forest.getContext('2d');
    brush.drawImage(textures.grass,0,0);brush.globalAlpha=.53;brush.drawImage(textures.moss,0,0);
    // Cada linha do reflexo se desloca de acordo com duas ondas independentes.
    for(let i=0;i<32;i++){
      const s=surface(320,320),q=s.getContext('2d'),a=i*PI/16;
      for(let j=0;j<320;j+=3){
        const dx=round(4*sin(a+j*.11)+3*sin(2*a+j*.36));
        const y=(j+i*10)%320;
        for(let k=-1;k<=1;k++)q.drawImage(textures.water,0,y,320,3,k*320+dx,j,320,3);
        if(y>=318)q.drawImage(textures.water,0,0,320,3,0,j+320-y,320,3);
      }
      waterFrames.push(s);
    }
  }
  function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),w,h)}
  function ellipse(x,y,w,h,color,outline=false){
    c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);
    if(outline){c.strokeStyle=color;c.lineWidth=1;c.stroke()}else{c.fillStyle=color;c.fill()}
  }
  function bridge(x,y,vertical,first,last){
    c.save();c.translate(x+20,y+20);if(vertical)c.rotate(-PI/2);
    for(let i=-20;i<20;i+=10){
      box(i,-20,10,40,'#622e2a');box(i+1,-20,8,40,'#c7763f');
      box(i+1,-20,2,40,'#f2b05b');box(i+5,-9+i*.2,1,17,'#a2502d');
    }
    for(const dir of [-1,1])if(dir<0?first:last){
      const a=dir>0?15:-20;box(-20,a,40,5,'#4a2535');box(-20,a,40,2,'#f6b158');
      box(-10,a-1,6,7,'#753634');box(-10,a-1,5,4,'#ffd784');
    }
    c.restore();
  }
  function shore(x,y,d){
    c.save();c.translate(x+20,y+20);c.rotate(d*PI/2);
    const town=G.zone===0||G.zone===4;
    box(-20,-20,40,9,'#05345499');box(-20,-20,40,5,town?'#784627':'#153448');
    box(-20,-20,40,3,town?'#ffcf77':'#3d9f75');box(-20,-20,40,1,town?'#fff5bb':'#abe67c');
    box(-17,-14,31,1,'#86e6f991');c.restore();
  }
  function grass(x,y,seed){
    const k=G.t*2.3+x*.019+y*.006;
    const wind=sin(k)*2+sin(k*1.6)+(G.rain*2);
    const near=abs(x-G.p.x)<18&&abs(y-G.p.y)<12;
    const dir=near?(x<G.p.x?-5:5):0;
    const color=G.zone===1?'#6bd6af':G.zone===2?'#bcb5ff':'#b3e966';
    for(let j=-1;j<=1;j++){
      const h=5+(seed+j*3)%4,sway=round(j*2+wind+dir);
      const px=x+j*3;
      box(px-1,y-2,3,3,'#103e39a6');
      for(let n=1;n<=3;n++)box(px+sway*n/3,y-n*h/3,2,2.5,n===3?color:'#59ac52');
    }
    if(seed%11===0){box(x+3+wind,y-6,4,2,'#ff9cc2');box(x+4+wind,y-7,2,3,'#fff5ca')}
  }
  function terrain(){
    const grid=Maps[G.zone].grid,at=(i,j)=>grid[j]?.[i],t=G.t;
    const i0=floor(G.cam/40),j0=floor(G.camY/40);
    const zone=G.zone;
    const names={'.':['grass','forest','moss','slate','grass'][zone],'=':['path','brick','brick','brick','path'][zone],'o':zone===4?'rug':'plaza'};
    for(let j=j0;j<=min(53,j0+12);j++)for(let i=i0;i<=min(79,i0+24);i++){
      const x=i*40,y=j*40,type=grid[j][i],seed=(i*97+j*43+i*j*733)%2039;
      if(type==='#'||type==='|'){
        const v=type==='|';
        bridge(x,y,v,at(i-(v?1:0),j-(v?0:1))!==type,at(i+(v?1:0),j+(v?0:1))!==type);continue;
      }
      const water=type==='~';
      const img=water?waterFrames[floor(t*12)%32]:textures[names[type]]||textures.grass;
      c.drawImage(img,(i%4)*80,(j%4)*80,80,80,x,y,40,40);
      if(water){
        const around=[at(i,j-1),at(i+1,j),at(i,j+1),at(i-1,j)];
        for(let d=0;d<4;d++)if(!['~','|','#'].includes(around[d]))shore(x,y,d);
        const a=(t*.66+seed*.153)%1;
        c.save();c.globalAlpha=(1-a)*.76;
        if(seed%4===1)ellipse(x+20,y+24,2+a*15,1+4*a,'#80eeff',true);
        const u=x+11+(seed%12)+sin(t*2+i)*5;
        box(u-6,y+10+seed%19,6+7*a,1,'#c8fcff');if(a<.2)World.star(u,y+10+seed%19,3,'#f9ffff');c.restore();
      }else if(type==='.'){
        if(zone!==3&&seed%3!==0)grass(x+7+seed%26,y+9+seed%28,seed);
        if(zone===3&&seed%5===0)World.star(x+7,y+31,1.6+sin(t+seed),'#74cffe');
      }else{
        if(at(i,j-1)==='.')box(x,y,40,2,'#8a492a8c');
        if(at(i-1,j)==='.')box(x,y,1,40,'#85482c99');
        if(at(i,j+1)==='.')box(x,y+38,40,3,'#57302277');
        if(at(i+1,j)==='.')box(x+38,y,2,40,'#57302266');
      }
    }
  }
  // Jatos balísticos, água em queda, respingos e ondas onde cada jato aterrissa.
  function fountain(x,y,crystal){
    const t=G.t,span=crystal?61:47,base=y-(crystal?0:37);
    for(const side of [-1,1]){
      for(let j=0;j<32;j++){
        const u=(j/32+t*1.29)%1;
        const px=x+(crystal?14:20)*side+(span-(crystal?14:20))*side*u+sin(t*7+j)*.6;
        const py=base-(crystal?10:30)*(1-u)-(crystal?62:42)*u*(1-u)+u*2;
        box(px,py,2,2,j%3?'#80ecffd1':'#ffffff');
      }
      for(let i=0;i<10;i++){
        const q=(t*2.4+i*.14)%1;
        box(x+span*side+q*sin(i*5)*11,base+2-24*q*(1-q),2,1.6,'#b4f7ff');
      }
      const f=(t*1.8)%1;
      ellipse(x+span*side,base+3,3+f*10,1+f*2,'#e5ffffad',true);
    }
    if(!crystal){
      for(const [u,v,h] of [[0,-85,19],[-15,-81,16],[16,-81,16],[-24,-59,27],[0,-52,25],[24,-59,27]]){
        for(let i=0;i<7;i++){
          const dy=(i*5+t*(44+i))%h;
          box(x+u+i%5-2,y+v+dy,1.4,min(6,h-dy),'#c5ffffd6');
        }
      }
      World.star(x,y-102,8+3*sin(t*5),'#fff7ce');World.light(x,y-49,55,'#4ceeff',.21);
    }else{
      for(let i=0;i<3;i++){
        const u=(t*.79+i/3)%1;
        c.save();c.globalAlpha=.9*(1-u);ellipse(x,base,15+u*60,4+u*13,'#95ffff',true);c.restore();
      }
      World.light(x,y-51,55,'#00eeff',.35+.22*sin(t*3));
      for(let i=0;i<9;i++)World.star(x+28*sin(i*7+t*.8),y-14-(t*28+i*32)%79,1.8,'#eaffff');
    }
  }
  function prop(o){
    const {x,y,type}=o,img=atlas[type]||atlas.rock,t=G.t;
    const [w,h]=size[type]||size.rock,tree=flora.includes(type),wind=sin(t*1.97+x*.005+y*.019);
    c.save();c.translate(round(x),round(y));
    if(G.p.y<y&&G.p.y>y-h-6&&abs(G.p.x-x)<w*.46)c.globalAlpha=.49;
    ellipse(2,-5,w*(tree?.38:.47),min(h*.14,17),'#00193654');
    if(tree||type==='bush'||type==='banner'||type==='flowers'||type==='whiteflowers'){
      const amount=(tree?.031:.022)*(wind+.4*sin(t*3.8+x*.009)+G.rain);
      c.transform(1,0,amount,1,0,0);
      c.drawImage(img,-w/2,-h,w,h);
    }else if(type==='crystal'){
      c.drawImage(img,0,0,img.width,126,-w/2,-h+sin(t*2)*3,w,63);
      c.drawImage(img,0,126,img.width,50,-w/2,-25,w,25);
    }else c.drawImage(img,-w/2,-h,w,h);
    if(type==='fountain'||(type==='crystal'&&Maps[G.zone].grid[floor(y/40)][floor(x/40)]==='~'))fountain(0,0,type==='crystal');
    else if(type==='crystal')World.light(0,-50,52,'#51ebff',.5+.14*sin(t*5));
    if(type==='lamp'||type==='torch'){
      World.light(0,-h*.74,41,type==='torch'?'#ff8030':'#58f7ff',.47+.13*sin(t*5+x));
      if(type==='torch')for(let i=0;i<6;i++)box(sin(i+t*4)*6,-h*.7-(t*52+i*7)%36,2,2,'#ffc45a');
    }
    if(type==='robot'||type==='pillar'||type==='stalagmite'||type==='mushroom')World.light(0,-h*.62,51,type==='mushroom'?'#35efff':'#c74cff',.32+.22*sin(t*2+x));
    c.restore();
  }
  function leaves(o){
    const colors={pink:['#ff98c8','#ffe7ee'],amber:['#ff8b20','#ffdb51'],tree:['#75d538','#caf45b'],pine:['#36c5a6','#b0ff89']};
    if(!colors[o.type])return;
    const t=G.t;
    for(let i=0;i<(o.type==='pink'?8:4);i++){
      const seed=o.x*.038+o.y*.018+i*15.77;
      const a=(t*(.19+.04*cos(seed))+seed)%1;
      const x=o.x+sin(seed*18)*36+a*(91+G.rain*61)+sin(a*9+seed)*19;
      const y=o.y-69+14*cos(seed)+a*128+sin(a*14)*5;
      c.save();c.globalAlpha=min(1,a*6,(1-a)*6);c.translate(round(x),round(y));
      c.rotate(t*2+seed);const palette=colors[o.type];
      box(-2,-1,5,2,palette[0]);box(-1,0,3,1.5,palette[1]);c.restore();
    }
  }
  function draw(active,markers){
    const {p,cam,camY,t,zone}=G;
    c.save();c.translate(-round(cam),-round(camY));terrain();
    const inView=o=>o.x>cam-208&&o.x<cam+1125&&o.y>camY-110&&o.y<camY+699;
    const props=Maps[zone].props.filter(inView),objects=G.objects.filter(o=>active(o)&&inView(o));
    if(G.target){
      let x=p.x,y=p.y;
      for(const pt of G.target.route){
        const dx=pt.x-x,dy=pt.y-y,len=Math.hypot(dx,dy);
        for(let j=(t*31)%23;j<len;j+=23){
          const ax=x+dx*j/len,ay=y+dy*j/len;
          ellipse(ax,ay,3,2.4,'#01325e');ellipse(ax,ay,2,1.4,'#94ffff');
        }
        x=pt.x;y=pt.y;
      }
    }
    for(const o of [...props,...objects,p].sort((a,b)=>a.y-b.y)){
      if(o===p){
        c.save();c.translate(p.x*.13,p.y*.13);c.scale(.87,.87);World.player();c.restore();
      }else if(o.type)prop(o);
      else if(o.id===6)Combat.marker(o);
      else World.object(o);
    }
    Combat.drawFX();props.forEach(leaves);markers(objects);c.restore();
    if(zone===3){
      const g=c.createRadialGradient(p.x-cam,p.y-camY,82,p.x-cam,p.y-camY,526);
      g.addColorStop(0,'#21095711');g.addColorStop(1,'#06031d9c');box(0,0,960,461,g);
    }else if(G.sun>.01){
      c.save();c.globalAlpha=G.sun*.074;
      for(let i=0;i<7;i++){
        const x=(t*10+i*228+5000-cam*.77)%1510-180;
        c.fillStyle='#fff2ae';c.beginPath();c.moveTo(x,0);c.lineTo(x+38,0);c.lineTo(x-66,461);c.lineTo(x-170,461);c.fill();
      }
      c.restore();
    }
  }
  return {init,draw,atlas,textures,waterFrames};
})();
