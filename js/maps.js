// Star Rangers • Os pontos abaixo usam índices de coluna e linha, começando em zero.
// O centro de cada tile é o apoio dos pés. A API pública recebe e devolve pixels.
window.Maps = (() => {
  'use strict';
  const W=80, H=54, T=40;
  const at=(x,y)=>({x:(x+.5)*T,y:(y+.5)*T});
  const center=i=>at(i%W, Math.floor(i/W));
  const inside=(x,y)=>x>=0 && x<W && y>=0 && y<H;
  const bounds=(n,a,b)=>Math.max(a,Math.min(n,b));
  // Largura e profundidade da base sólida, sem incluir copa, telhado ou sombra.
  const base={
    clock:[141,60],dome:[141,60],shop:[141,60],port:[141,60],
    fountain:[117,60],crystal:[41,35],tree:[25,24],pink:[25,24],
    amber:[25,24],pine:[25,24],flowers:[60,25],whiteflowers:[60,25],
    bench:[69,24],lamp:[15,14],banner:[22,14],bush:[43,24],rock:[45,26],
    pillar:[49,32],arch:[140,44],robot:[148,56],
    castle:[270,106],cave:[160,61],stalagmite:[66,43],tower:[84,58],
    wall:[80,70],torch:[18,17],throne:[70,40],mushroom:[51,32]
  };

  function build(z){
    const grid=Array.from({length:H},()=>Array(W).fill('.'));
    const props=[],objects=[],occupied=new Uint8Array(W*H),bins=Array.from({length:W*H},()=>[]);
    let spawn;
    function fill(t,x,y,w,h){
      for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(inside(i,j))grid[j][i]=t;
    }
    function disk(t,x,y,w,h){
      for(let j=-h;j<=h;j++)for(let i=-w;i<=w;i++)
        if(inside(x+i,y+j)&&i*i/(w*w)+j*j/(h*h)<=1)grid[y+j][x+i]=t;
    }
    // As pontes seguem a direção da estrada, que ocupa duas células por padrão.
    function road(points,w=2){
      for(let i=1;i<points.length;i++){
        const [x,y]=points[i-1],[u,v]=points[i],vertical=x===u;
        const dx=Math.sign(u-x),dy=Math.sign(v-y);
        for(let j=0;j<=Math.max(Math.abs(x-u),Math.abs(y-v));j++)
          for(let a=0;a<w;a++)for(let b=0;b<w;b++){
            const col=x+j*dx+a,row=y+j*dy+b,t=grid[row][col];
            if(t==='~')grid[row][col]=vertical?'|':'#';
            else if(t==='.')grid[row][col]='=';
          }
      }
    }
    function reserve(x,y,rx,ry){
      for(let j=Math.ceil(y-ry);j<=y+ry;j++)for(let i=Math.ceil(x-rx);i<=x+rx;i++)
        if(inside(i,j))occupied[j*W+i]=1;
    }
    function marker(key,x,y){
      reserve(x,y,2,1.9);
      if(key==='start')spawn=at(x,y);
      else objects.push({key,...at(x,y)});
    }
    function put(type,x,y){
      const pt=at(x,y);
      props.push({type,...pt});
      const [width,depth]=base[type];
      reserve(x,y,Math.max(1.8,width/80+1.3),width>95?3.3:1.65);
      function solid(cx,cy,w,h){
        const box=[cx-w*.5-7,cy-h-4,cx+w*.5+7,cy+5];
        for(let i=Math.floor((box[0]-2)/T);i<=Math.floor((box[2]+2)/T);i++)
          for(let j=Math.floor((box[1]-2)/T);j<=Math.floor((box[3]+2)/T);j++)
            if(inside(i,j))bins[j*W+i].push(box);
      }
      // A abertura do arco pode ser atravessada.
      if(type==='arch'){
        for(const d of [-63,63])solid(pt.x+d,pt.y,29,depth);
      }else solid(pt.x,pt.y,width,depth);
    }
    function row(types,y,...xs){xs.forEach((x,i)=>put(types[i%types.length],x,y))}
    const trees=['tree','pink','tree','amber','tree','pink'];
    const beds=['flowers','whiteflowers'];
    const garden=(x,y)=>{
      put('bench',x,y);put('bush',x-1.75,y);put('bush',x+1.75,y);
    };
    if(z===0){
      // CIDADE ESTELAR • O canal divide a cidade em quatro bairros.
      fill('~',27,0,4,54);fill('~',51,0,5,32);fill('~',29,30,51,5);
      fill('~',39,20,6,7);fill('~',66,35,5,19);
      disk('~',13,40,7,6);disk('~',69,8,5,3);
      // Alameda central, anel superior, jardins do sul e acesso ao porto.
      road([[3,14],[74,14]]);
      road([[4,14],[4,4],[24,4],[24,14]]);
      road([[6,15],[6,26],[35,26],[35,14]]);
      road([[15,14],[15,32],[23,32],[23,48],[4,48],[4,26]]);
      road([[22,15],[22,25]]);
      road([[34,14],[34,5],[47,5],[47,14]]);
      road([[47,14],[47,40],[39,40],[39,47],[60,47],[60,34],[60,14]]);
      road([[60,14],[60,4],[75,4],[75,24],[47,24]]);
      road([[63,24],[63,44],[74,44],[74,37]]);
      road([[35,26],[35,42],[39,42]]);
      // Praça inicial com relógio, observatório e espelho d'água.
      reserve(16,13,12,6);
      fill('~',14,9,5,3);
      put('crystal',16,10.8);
      marker('start',16,13);
      row(trees,8.5,4,6.8,9.7,12.3,15,18.1,20.8,23.7,26);
      put('tree',5,12.2);put('pink',7.3,12);put('clock',10.5,12);
      put('dome',21.5,12);put('pink',24.6,12.1);put('tree',26.5,11.9);
      fill('=',10,12,2,2);fill('=',21,12,2,2);
      row(['lamp'],13.55,12.75,19.25);
      row(['whiteflowers'],12.55,14,18);
      row(['banner'],13.7,6,26);
      fill('o',12,16,9,5);put('fountain',16,18.5);
      marker('celina',13.65,17.7);marker('tip',10.6,13.25);
      row(beds,16.6,7,10,22,25);row(['lamp'],19.6,12.5,19.5);
      row(['bench'],20.5,9.5,22.5);
      row(trees,19,5,7.5,24.5,26);
      row(['banner'],21.4,14,18);
      row(trees,23.5,8.6,11.2,13.3,17.8,20.4);
      garden(9,5.75);garden(19,5.75);
      row(beds,6.4,13,15);
      row(['lamp'],13.5,26.5,31.5,50,56.5);
      row(['lamp'],16.5,26.5,31.5,50,56.5);
      // Mercado, ilhas residenciais e cais.
      fill('o',36,11,11,7);put('shop',40.5,11.5);
      marker('shop',40.5,13.6);
      row(['banner'],12.4,38,43);row(['lamp'],16.7,37,45);
      row(beds,17.5,39.5,42.5);
      row(['bench'],21,37.2,46);
      put('crystal',41.5,23.5);put('dome',40.5,4);
      marker('ch1',14,28.2);put('arch',15.5,29.9);
      row(beds,29.4,11,20);
      put('fountain',57.8,23);garden(69,21);
      put('dome',51.5,44.1);put('shop',37,39);
      marker('ch2',74.5,37.5);put('pillar',72.3,38);put('pillar',76.5,38);
      fill('o',64,13,10,6);put('port',69,13.1);
      marker('travel',69,15.5);
      row(['banner'],13.3,65.7,72.3);row(['lamp'],17.7,65,73);
      row(beds,18.6,67,71);
    }
    if(z===1){
      // BOSQUE DE ÍRIS • Arroio sinuoso, lago e clareiras dos guardiões.
      for(let y=0;y<H;y++){
        const x=Math.round(23+2*Math.sin(y*.23));
        fill('~',x,y,4,1);
      }
      disk('~',40,18,11,9);disk('~',37,14,8,6);
      disk('~',10,35,7,5);disk('~',59,39,6,5);
      fill('~',61,0,4,39);fill('~',16,45,38,5);
      disk('~',73,10,4,6);disk('~',71,46,6,4);
      road([[3,12],[16,12],[16,22],[19,22],[19,31],[39,31],[39,28],[53,28],[53,13],[57,13],[57,21],[70,21],[70,29],[74,29]]);
      road([[9,12],[9,6],[19,6],[19,12],[16,12]],1);
      road([[16,19],[6,19],[6,26],[19,26]],1);
      road([[19,31],[19,42],[31,42],[31,31]],1);
      road([[35,31],[35,39],[50,39],[50,29]],1);
      road([[53,13],[53,5],[30,5],[30,11]],1);
      road([[53,27],[59,27],[59,34],[69,34],[69,22]],1);
      road([[70,21],[67,21],[67,9]],1);
      fill('o',2,10,5,6);put('arch',4.5,11.2);
      marker('start',4.5,13);
      marker('battle0',16.5,13);
      put('pillar',15,11.2);put('pillar',18,11.2);
      marker('ch3',6,25);row(['amber','pink'],23.5,4,7.5,10);
      fill('o',28,29,6,5);marker('rest',30.5,30);
      row(['whiteflowers'],30.4,28.6,32.5);
      marker('battle1',39.5,31.5);
      put('arch',39.5,29.6);row(['pillar'],30,36,43);
      put('crystal',39.5,19);
      marker('ch4',30,11);
      row(['pine','tree','pink'],9.2,26.8,29,31,33);
      marker('battle2',54,13.4);
      put('robot',54.5,11.7);row(['rock'],12,51.6,57.5);
      marker('rest2',58.8,21.5);row(['banner'],20.1,60.25,65.5);
      // O guardião caído marca a entrada subterrânea.
      fill('o',68,28,9,5);put('robot',69.3,27.8);put('cave',75,28.1);
      road([[70,22],[72,22],[72,29]]);
      marker('battle3',69.5,30);marker('travel',75,29.7);
      row(['flowers'],28.2,66.5,72.1,77.5);row(['flowers'],32.4,68,73.5);
      row(['torch'],28.9,73.2,76.8);
      row(['pine','tree','pink','tree','pink'],24.4,66.2,69,71.7,74.4,77);
      row(['pink','tree','pink','pine'],35.2,67.3,70,73,76.5);
      row(['lamp'],30,23.5,29);
    }
    if(z===2){
      // RUÍNAS DO SOL • Escadarias, pátios rituais e ilhas suspensas.
      fill('~',0,20,28,6);fill('~',21,0,6,54);
      fill('~',29,14,13,6);fill('~',36,29,9,9);
      fill('~',47,0,4,42);fill('~',47,38,33,5);
      fill('~',62,0,4,38);fill('~',53,18,7,8);
      fill('~',69,26,8,6);fill('~',0,47,22,7);
      road([[3,41],[16,41],[16,31],[10,31],[10,12],[15,12],[15,8],[32,8],[32,23],[44,23],[44,41],[55,41],[55,29],[56,29],[56,12],[73,12]],2);
      road([[6,41],[6,27],[16,27],[16,31]],1);
      road([[10,18],[17,18],[17,12],[10,12]],1);
      road([[28,8],[28,25],[44,25]],1);
      road([[32,24],[32,41],[44,41]],1);
      road([[32,40],[19,40],[19,32]],1);
      road([[42,23],[42,7],[32,7]],1);
      road([[55,32],[69,32],[69,21],[73,21],[73,12]],1);
      road([[56,12],[56,6],[70,6],[70,12]],1);
      fill('o',2,39,6,6);put('arch',4,40);marker('start',4,42);
      row(['pillar'],39,10,14);
      fill('o',8,28,7,6);marker('battle0',11,31);
      row(['pillar'],29.5,8.5,13.4);row(['bush'],33.5,8.5,13.5);
      marker('ch3',17,17);put('crystal',17,14.8);
      row(['banner'],19.3,9,12);row(['banner'],26.5,9,12);
      fill('o',13,5,7,6);marker('rest',16,8);
      put('dome',16,6);row(['pillar'],7,13.1,19);
      row(['lamp'],7.2,20,27);row(['lamp'],10.4,20,27);
      fill('o',30,21,9,7);marker('battle1',33,23.6);put('arch',33,21.5);
      row(['pillar'],22.2,30,36);row(['pillar'],26.9,30,36);
      marker('ch4',31,34);put('robot',33,32);
      fill('o',39,39,7,6);marker('battle2',43.5,41.5);
      put('pillar',41,40);put('pillar',45.7,40);row(['lamp'],44,41,45.7);
      fill('o',52,27,9,7);marker('rest2',56,30.3);put('fountain',56,28.5);
      row(['pillar'],29,53,59);row(['pillar'],33.5,53,59);
      fill('o',67,8,11,10);marker('battle3',71,12.6);marker('travel',76,12.6);
      put('arch',74,10.6);row(['pillar'],9,68,71,77);row(['pillar'],16.6,68,71,77);
      row(['banner'],10.5,66.5,70.5);row(['lamp'],15.6,70,74);
    }

    if(z===3){
      // CAVERNAS DE LÚMEN • Ribeirões entre as galerias e veios de cristal.
      for(let y=0;y<H;y++){
        fill('~',Math.round(25+Math.sin(y*.39)*1.5),y,4,1);
        fill('~',Math.round(52+Math.cos(y*.25)),y,4,1);
      }
      for(const pool of [[4,40,4,5],[21,36,4,3],[11,18,7,5],[36,33,7,6],
        [49,48,5,4],[43,18,3,3],[67,5,8,4],[71,36,4,5],[61,17,4,5]])
        disk('~',...pool);
      road([[11,41],[20,41],[20,25],[34,25],[34,10],[48,10],[48,24],
        [59,24],[59,38],[67,38],[67,17],[75,17]]);
      road([[13,42],[9,42],[9,29],[5,29],[5,25],[20,25]],1);
      road([[6,42],[6,50],[21,50],[21,46]],1);
      road([[20,41],[20,46],[32,46],[32,41],[43,41],[43,27],[34,27],[34,25]],1);
      road([[20,25],[20,7],[7,7],[7,12]],1);
      road([[34,10],[34,5],[47,5],[47,10]],1);
      road([[48,24],[48,37],[46,37],[46,42],[59,42],[59,38]],1);
      road([[67,38],[67,46],[76,46],[76,24],[67,24]],1);
      road([[67,46],[67,50],[58,50]],1);
      road([[67,17],[67,10],[57,10],[57,21],[59,21],[59,24]],1);
      // Cordilheiras recortadas à mão. A base de duas pontas vizinhas se sobrepõe.
      function ridge(x,y,n,dy=false){
        for(let i=0;i<n;i++){
          const wav=Math.sin(i*1.4+x)*.35,along=i*(dy?1.1:1.85);
          put('stalagmite',x+(dy?wav:along),y+(dy?along:wav));
        }
      }
      ridge(2,34,4);ridge(12,34,4);ridge(16,27.5,6,true);ridge(9,48,5);
      ridge(10,10.5,4);ridge(15.3,13,5,true);
      ridge(38.5,15.5,11,true);ridge(30,29,7);ridge(45.5,29,8,true);
      ridge(40.5,45,3);ridge(57,32,9,true);ridge(63,22,11,true);
      ridge(58,49,4);ridge(70,28,3);ridge(70,10,3);
      fill('o',9,39,6,5);put('cave',11.5,38.9);marker('start',11.5,41.5);
      row(['torch'],39.5,9.4,13.6);
      row(['mushroom','rock'],41.8,7.8,15.8,18.1);
      row(['stalagmite','mushroom','stalagmite'],45.6,7.4,9.3,13.4,15.3);
      put('crystal',4,40);put('crystal',22.8,36.2);
      marker('battle0',20.5,27.5);row(['torch'],28,18.6,22.4);
      marker('ch3',5,25);put('mushroom',3.2,25.5);
      fill('o',30,23,5,5);marker('rest',31.5,25.5);
      row(['pillar'],23,30,34);row(['torch'],24.5,24.1,29.4);
      fill('o',32,8,10,6);marker('battle1',37,10.5);
      put('arch',37,8.8);row(['torch'],12.8,33.5,40.5);
      row(['mushroom','crystal','mushroom'],13.3,42,43.6,45.2);
      marker('ch4',43,40);put('crystal',36,33);
      row(['torch'],23.1,51.8,57.4);row(['rock','mushroom'],27.5,51,57);
      fill('o',58,35,5,6);marker('battle2',60,37.5);
      row(['torch'],36,58.2,62.6);marker('rest2',67.5,32.5);
      fill('o',66,15,12,6);marker('battle3',68,17.5);
      marker('travel',74,17.5);put('castle',74,15.8);
      row(['torch'],16,66.2,70.1,77.3);row(['crystal'],20.6,71.7,76.6);
      row(['stalagmite','mushroom'],22.4,66,69.6,72.7,76.7);
    }
    if(z===4){
      // CASTELO DE AURORA • Fosso, barbacã, labirinto e jardim do trono.
      fill('~',0,38,29,2);fill('~',23,21,5,19);fill('~',0,7,21,4);
      fill('~',34,20,4,12);fill('~',40,36,4,13);fill('~',60,0,4,15);
      fill('~',60,21,4,33);fill('~',67,36,13,4);
      fill('~',5,15,3,9);fill('~',15,20,5,4);
      road([[11,46],[11,17],[31,17],[31,33],[46,33],[46,42],[55,42],
        [55,26],[41,26],[41,10],[57,10],[57,18],[69,18],[69,31],[75,31]]);
      road([[3,45],[20,45],[20,48],[35,48],[35,39],[31,39],[31,34]],1);
      road([[11,29],[4,29],[4,26],[19,26],[19,32],[11,32]],1);
      road([[11,17],[11,4],[29,4],[29,16]],1);
      road([[41,17],[50,17],[50,11]],1);
      road([[46,33],[50,33],[50,29],[55,29]],1);
      road([[69,18],[75,18],[75,7],[68,7]],1);
      road([[69,31],[66,31],[66,46],[75,46],[75,31]],1);
      function wall(x,y,count,vertical=false){
        for(let i=0;i<count;i++)put('wall',x+(vertical?0:i*2),y+(vertical?i*1.93:0));
      }
      wall(1,37.75,5);wall(15,37.75,4);wall(22,21,9,true);
      wall(22,7,5,true);wall(24,13,2);wall(32,13,4);wall(34,16,3);
      wall(29,21,7,true);wall(33,37,3);wall(38,27,3,true);
      wall(38.5,15,5,true);wall(39,29.5,4);wall(48,21.5,4);
      wall(45,15,2,true);wall(50,20,5);wall(53,32,5,true);
      wall(48,38,3);wall(58.5,22,14,true);wall(39,6,10);
      wall(64,2,8,true);wall(64,22,9,true);
      wall(66,23,2);wall(72,23,4);wall(68,35,3);
      fill('o',7,40,10,7);marker('start',11.5,40.5);
      put('arch',11.5,37.9);row(['tower'],38,8.8,14.2);
      row(['banner'],41.5,9.7,13.3);row(['lamp'],44.9,8,15);
      row(beds,47,8.7,14.3);row(['pink','tree'],43,3,5.5,17.5,20);
      row(['tree','pink','tree'],48,2,5,7,16,19);
      row(['tower'],19.6,20.8,23.4);row(['banner'],15.8,20.8,23.4);
      fill('o',8,26,8,7);marker('battle0',11.5,29.5);
      put('fountain',13.7,27.4);row(['lamp'],31.8,9.4,14.5);
      marker('ch3',4,26.5);garden(5,32);
      fill('o',28,15,6,6);marker('rest',30.8,17.8);row(['lamp'],19.9,28.6,32.9);
      row(['pillar'],31,33.7,36.8);fill('o',43,31,8,6);marker('battle1',46.5,33.5);
      row(['torch'],35.7,44.3,49.4);row(['banner'],32,44.3,49.4);
      marker('ch4',34.5,46.5);put('tower',37,46);
      fill('o',39,8,9,5);put('tower',39,7.3);put('tower',57.5,7.3);
      marker('battle2',43,10.5);row(['lamp'],12.7,39.2,46);
      marker('rest2',57.5,18);row(['banner'],16,55.9,59.2);
      row(['tower'],16.5,64.6,77.5);
      fill('o',65,26,13,9);put('castle',70.8,28.3);
      row(['tower'],28.8,65.9,75.6);row(['banner'],30.1,67.5,74);
      marker('battle3',70.5,31.4);marker('travel',75.4,31.8);
      put('throne',72.5,30.3);
      row(['torch'],33.8,67.3,73.9);row(beds,34.3,69.5,71.7,76.5);
    }
    // Os acessórios usam sementes fixas para que as colisões persistam no save.
    let seed=43829+z*731;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const pick=items=>items[Math.floor(random()*items.length)];
    const tall=[['pink','tree','tree','amber'],['tree','pine','pink','pine','tree'],['pine','amber','tree','pillar','pink']];
    const low=[['bush','flowers','whiteflowers'],['bush','whiteflowers','rock','flowers'],['rock','bush','rock','whiteflowers']];
    tall.push(['stalagmite','stalagmite','rock','stalagmite'],['tree','pink','pine','pink']);
    low.push(['rock','mushroom','mushroom'],['bush','flowers','whiteflowers']);
    // Cinturão de árvores e rochas em volta da área acessível.
    for(let x=0;x<W;x+=2)for(const y of [1,53]){
      if(grid[y][x]==='.')put(pick(tall[z]),x+random()*.45,y);
    }
    for(let y=2;y<53;y+=2)for(const x of [0,79]){
      if(grid[y][x]==='.')put(pick(tall[z]),x,y+random()*.4);
    }
    for(let k=0;k<(z===1?4550:2650);k++){
      const x=1+Math.floor(random()*(W-2)),y=1+Math.floor(random()*(H-2));
      if(occupied[y*W+x] || grid[y][x]!=='.')continue;
      const high=random()<(z===1?.7:.49);
      // Não deixar uma copa grande esconder uma passagem.
      if(high && [grid[y-1]?.[x],grid[y-2]?.[x]].some(t=>t==='='||t==='o'||t==='#'||t==='|'))continue;
      if([grid[y][x-1],grid[y][x+1]].some(t=>t==='='||t==='o'))continue;
      put(pick(high?tall[z]:low[z]),x+random()*.32-.16,y+random()*.24-.12);
    }

    // A colisão considera os pés do personagem e permite andar atrás de uma árvore.
    function land(x,y){
      return x>=T && y>=T && x<(W-1)*T && y<(H-1)*T && grid[Math.floor(y/T)][Math.floor(x/T)]!=='~';
    }
    function free(x,y,pad=0){
      const dx=7+pad,dy=4+pad;
      if(!(land(x-dx,y-dy)&&land(x+dx,y-dy)&&land(x-dx,y+dy)&&land(x+dx,y+dy)))return false;
      const boxes=bins[Math.floor(y/T)*W+Math.floor(x/T)];
      for(const r of boxes)if(x>=r[0]-pad&&x<=r[2]+pad&&y>=r[1]-pad&&y<=r[3]+pad)return false;
      return true;
    }
    const path=makePath(free);
    return {grid,props,objects,spawn,free,path};
  }

  // A malha de navegação é calculada uma vez para cada bairro.
  function makePath(free){
    const N=W*H,pts=Array.from({length:N},(_,i)=>center(i)),adj=pts.map(()=>[]);
    function clear(a,b,margin=2){
      const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)/(margin?4:1));
      // Folga de dois pixels evita raspar nas quinas ao interpolar entre pontos.
      for(let i=1;i<n;i++)if(!free(a.x+dx*i/n,a.y+dy*i/n,margin))return false;
      if(!free(b.x,b.y))return false;
      return true;
    }
    pts.forEach((p,i)=>{
      if(!free(p.x,p.y))return;
      for(const off of [1,W,W-1,W+1]){
        const j=i+off,q=pts[j];
        if(!q||Math.abs(q.x-p.x)>T||!free(q.x,q.y)||!clear(p,q))continue;
        adj[i].push(j);adj[j].push(i);
      }
    });
    return function path(ax,ay,bx,by){
      const a={x:ax,y:ay},b={x:bounds(bx,T+7,(W-1)*T-8),y:bounds(by,T+4,(H-1)*T-5)};
      if(ax===b.x && ay===b.y)return [];
      if(free(b.x,b.y)&&clear(a,b))return [b];
      // Busca em largura a partir de vizinhos visíveis, sem cortar quinas.
      const prev=new Int16Array(N).fill(-1),queue=new Int16Array(N);
      let first=0,last=0,goal=-1,best=Infinity;
      // Ao sair de uma posição encostada na parede, procure um ponto visível mais longe.
      for(const radius of [T,T*3]){
        for(let i=0;i<N;i++){
          const q=pts[i];
          if(Math.abs(ax-q.x)>radius||Math.abs(ay-q.y)>radius||!adj[i].length||!clear(a,q,radius===T?2:0))continue;
          queue[last++]=i;prev[i]=-2;
        }
        if(last)break;
      }
      while(first<last){
        const i=queue[first++],q=pts[i],dx=q.x-b.x,dy=q.y-b.y,d=dx*dx+dy*dy;
        if(d<best){best=d;goal=i}
        if(d<T*T&&clear(q,b)){goal=i;best=0;break}
        for(const j of adj[i])if(prev[j]===-1){queue[last++]=j;prev[j]=i}
      }
      if(goal<0)return [];
      const raw=best===0?[b]:[];
      for(let i=goal;i>=0;i=prev[i])raw.push(pts[i]);
      const out=[];
      let origin=a;
      for(let i=raw.length-1;i>=0;){
        let j=i;
        while(j>0&&clear(origin,raw[j-1]))j--;
        origin=raw[j];
        out.push({...origin});i=j-1;
      }
      return out;
    };
  }
  return [0,1,2,3,4].map(build);
})();
