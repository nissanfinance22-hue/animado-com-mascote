// Máquina de estados e regras da campanha. Nada depende de servidor.
(() => {
'use strict';
const screen=document.querySelector('#screen'), ctx=screen.getContext('2d',{alpha:false});
ctx.scale(2,2);ctx.imageSmoothingQuality='high';
const {min,max,hypot,round,abs}=Math, clamp=(n,a,b)=>max(a,min(b,n));
const storage='StarRangers.despertar.tiles.v2';
const phases=['Cidade Estelar','Bosque de Íris','Ruínas do Sol','Cavernas de Lúmen','Castelo de Aurora'];
const bosses=['','Vigia de Íris','Arconte Solar','Serpente de Ônix','Rei de Aurora'];
const districts=[['Praça da Fonte','Mercado Astral','Canal do Poente','Porto Celeste'],
  ['Clareira Azul','Cascatas de Íris','Lago dos Ecos','Sentinela Caída'],
  ['Templo Lunar','Abismo Celeste','Santuário','Trono do Eclipse'],['Gruta de Cristal','Lago Subterrâneo','Galeria de Ônix','Abismo de Lúmen'],['Salão de Aurora','Galeria Real','Pátio Interno','Trono de Aurora']];
const fresh=()=>({x:660,y:540,dir:1,facing:0,hp:117,maxHp:117,en:30,maxEn:30,inv:0,attack:0,
  stride:0,walk:false,dash:0,dx:0,dy:0,recover:0,cd:[0,0,0,0],gold:45,lv:4,potions:2});
const G=window.G={screen,ctx,mode:'loading',p:fresh(),zone:0,width:3840,cam:0,t:0,time:0,
  phases,districts,keys:new Set(),shake:0,toast,sfx:Sound.play,kill,weather:0,rain:0,sun:1,
  talk:false,active,battle:null,camY:0,goal:null,looted:[],wins:[],slain:[],objects:[],near:null,menu:[],index:0,autoSave:true,
  target:null,notice:'',until:0,fade:0,mouse:{x:-1,y:-1},stats:0,options:[],skip:0};
let last=0,saveTime=0,wasHidden=false;
const item=(label,fn,enabled=true)=>({label,fn,enabled});
function toast(text){G.notice=text;G.until=G.t+2.15}
function state(mode,menu=[],index=0){
  G.mode=mode;G.menu=menu;G.index=index;G.keys.clear();G.target=null;
  G.mouse.x=-1;G.mouse.y=-1;screen.style.cursor='default';
}
function read(){
  try{
    const d=JSON.parse(localStorage.getItem(storage));
    if(d?.version===1&&d.p&&phases[d.zone]&&d.p.hp>0&&Array.isArray(d.slain))return d;
  }catch{}
  return null;
}
function save(){
  if(G.battle||G.p.hp<=0)return;
  const {p,zone,time,talk,looted,wins,slain,weather}=G;
  try{localStorage.setItem(storage,JSON.stringify({version:1,p,zone,time,talk,looted,wins,slain,weather}))}
  catch{if(G.autoSave)toast('Navegador sem armazenamento local');G.autoSave=false}
  saveTime=G.time+5;
}
function main(){
  const d=read();G.saved=d;
  state('title',[
    item('Novo jogo',()=>d?confirmRestart():start()),
    item('Continuar',()=>start(d),!!d),
    item('Controles',()=>controls(main)),
    item('Opções',()=>settings(main))
  ],d?1:0);
}
function confirmRestart(){
  state('confirm',[item('Manter jornada',main),item('Começar de novo',()=>start())]);
}
function controls(back){state('controls',[item('Voltar',back)])}
function weather(){
  G.weather=(G.weather+1)%4;
  toast('Clima • '+['Automático','Sol','Chuva','Crepúsculo'][G.weather]);
}
function settings(back){
  const same=()=>{const i=G.index;settings(back);G.index=i};
  state('settings',[
    item('Som   '+(Sound.on?'ligado':'desligado'),()=>{Sound.toggle();same()}),
    item('Clima   '+['automático','sol','chuva','crepúsculo'][G.weather],()=>{weather();same()}),
    item('Tela cheia',full),item('Voltar',back)
  ]);
}
function full(){
  if(document.fullscreenElement)document.exitFullscreen();
  else document.documentElement.requestFullscreen?.().catch(()=>toast('Tela cheia indisponível'));
}
function pause(){
  save();state('pause',[item('Retomar',resume),item('Mapa da região',map,!G.battle),item('Controles',()=>controls(pause)),
    item('Opções',()=>settings(pause)),item(G.battle?'Sair da batalha e voltar ao menu':'Salvar e sair',()=>{save();main()})]);
}
function map(){if(G.battle){toast('Mapa disponível após a batalha');return}state('map',[item('Voltar ao jogo',resume)])}
function resume(){state('play')}
function start(d){
  G.shake=0;G.until=0;
  Object.assign(G,{p:fresh(),time:0,talk:false,looted:[],wins:[],slain:[]});
  if(d){
    const {p,time,talk,looted,wins,slain,weather}=d;
    Object.assign(G,{p,time,talk,looted,wins,slain,weather});
  }
  loadZone(d?.zone||0,d?.p.x,d?.p.y);
  if(d?.wins.includes(2)&&d.zone===2)victory();
  if(!d)toast('WASD ou setas para andar   •   E para falar');
}
const groups=[[0,1,2],[3,4,5],[6,7,8,9],[10]];
function loadZone(zone,x=Maps[zone].spawn.x,y=Maps[zone].spawn.y){
  G.zone=zone;G.fade=.42;G.battle=null;G.shake=0;G.width=3200;
  const p=G.p;Object.assign(p,{x,y,attack:0,inv:.65,walk:false,dash:0,recover:0,cd:[0,0,0,0]});
  G.cam=clamp(x-480,0,2240);G.camY=clamp(y-249,0,1699);
  Combat.reset(0);
  const catalog={celina:[0,'Celina'],tip:[4,'Lúmen'],shop:[2,'Nara'],travel:zone?[5,'Portal']:[1,'Capitão'],
    rest:[5,'Cristal'],rest2:[5,'Cristal']};
  G.objects=Maps[zone].objects.map(({x,y,key})=>{
    const [id,name]=catalog[key]||(key.startsWith('battle')?[6,key==='battle3'?'Chefe':'Lutar']:[3,'Baú']);
    return {id,x,y,key,name};
  });
  G.near=null;updateGoal();resume();save();
}
function active(o){
  if(o.id===6)return !groups[Number(o.key.at(-1))].every(i=>G.slain.includes(G.zone+'-'+i));
  return !G.looted.includes(G.zone+o.key)&&!(o.key==='travel'&&G.zone>0&&!G.wins.includes(G.zone));
}
function updateGoal(){
  if(G.battle){G.goal=null;G.quest=G.battle.n===3?'Vença o guardião da região!':'Elimine as máquinas.';return}
  const match=key=>G.objects.find(o=>o.key===key&&active(o));
  if(G.wins.includes(2)){G.goal=match('celina');G.quest='Missão cumprida! Volte a Celina.'}
  else if(!G.zone){
    G.goal=match(G.talk?'travel':'celina');
    G.quest=G.talk?'Encontre o capitão no porto.':'Fale com Celina junto à fonte.';
  }else{
    const encounters=G.objects.filter(o=>o.id===6&&active(o)&&o.key!=='battle3');
    G.goal=encounters.sort((a,b)=>a.key.localeCompare(b.key))[0]||match('battle3')||match('travel');
    G.quest=encounters.length?'Vença as patrulhas   '+(3-encounters.length)+'/3':
      match('battle3')?('Derrote '+bosses[G.zone]+'.'):'Atravesse o portal.';
  }
}
function encounter(o){
  const n=Number(o.key.at(-1)),p=G.p;
  if(n===3&&G.objects.some(m=>m.id===6&&m!==o&&active(m))){
    toast('Vença as três patrulhas primeiro. Veja o mapa com M.');return;
  }
  save();
  G.battle={n,x:p.x,y:p.y,hp:p.hp,en:p.en,potions:p.potions,returnIn:0};
  G.fade=.48;G.until=0;G.width=960;G.cam=G.camY=0;G.near=null;
  Object.assign(p,{x:155,y:363,facing:0,dir:1,attack:0,inv:1,dash:0,walk:false});
  Combat.reset(G.zone);
  let j=0;
  for(const e of [...Combat.enemies]){
    if(!groups[n].includes(e.id)){Combat.enemies.splice(Combat.enemies.indexOf(e),1);continue}
    e.ox=e.x=n===3?680:483+j*116;e.oy=e.y=n===3?350:[359,297,409,350][j++];
  }
  if(n===3)Turns.init();
  resume();updateGoal();toast(n===3?bosses[G.zone]:'Espaço • Combo    Shift • Esquiva    1–4 • Técnicas');
}
function exitFight(){
  const {x,y,n}=G.battle;
  groups[n].forEach(i=>G.slain.push(G.zone+'-'+i));
  if(n===3)G.wins.push(G.zone);
  G.p.gold+=n===3?100:8*groups[n].length;
  G.p.lv++;G.p.maxHp+=9;G.p.hp=min(G.p.maxHp,G.p.hp+30);G.p.maxEn+=2;G.p.en=G.p.maxEn;
  loadZone(G.zone,x,y);
  if(G.zone===2&&n===3)victory();
  else toast('Vitória!   •   Nível '+G.p.lv+'   •   +'+(n===3?100:8*groups[n].length)+' moedas');
}
function nearby(){
  const p=G.p;
  return G.objects.filter(active).map(o=>[o,hypot(o.x-p.x,o.y-p.y)])
    .filter(a=>a[1]<105).sort((a,b)=>a[1]-b[1])[0]?.[0];
}
function dialog(who,text,fn=resume,label='Continuar',cancel=false){
  G.speaker=who;G.story=text;
  const options=[item(label,fn)];if(cancel)options.push(item('Voltar',resume));
  state('dialog',options);
}
function interact(){
  const o=nearby(),p=G.p;
  if(!o){toast('Aproxime-se para interagir');return}
  G.sfx('ok');
  if(o.id===6){encounter(o);return}
  if(o.key==='celina'){
    if(G.wins.includes(2)){
      dialog(o,'O núcleo voltou a brilhar! Agora podemos ver as estrelas outra vez. Obrigada, Ari. Você sempre terá um lar aqui.',resume,'Até logo');
      return;
    }
    dialog(o,'A estrela que alimenta a cidade está se apagando. O Arconte roubou seu núcleo! Vá ao porto a leste. O capitão vai levar você ao Bosque de Íris.',()=>{
      G.talk=true;resume();save();toast('Nova missão   •   Encontre o capitão a leste');
    },G.talk?'Entendi':'Aceitar missão');
  }else if(o.key==='tip')dialog(o,'Clique no chão para andar ou use as setas. Use H para beber uma poção. M mostra o caminho e R segue a rota até o próximo objetivo.');
  else if(o.key==='travel'){
    if(G.wins.includes(2)){
      dialog(o,'A Cidade Estelar está segura. Para jogar a campanha novamente, escolha Novo jogo no menu inicial.');
      return;
    }
    if(!G.talk){dialog(o,'Preciso da ordem de Celina. Ela está na fonte, a oeste. Posso levar você até ela.',()=>loadZone(0),'Ir à fonte',true);return}
    const msg={1:'O Vigia protegia a entrada das Cavernas de Lúmen. Atravesse o lago subterrâneo e procure o caminho do castelo.',3:'As portas de Aurora estão abertas. O rei está sob o domínio do Arconte. Liberte-o para chegar às ruínas.',4:'O Rei de Aurora quebrou o selo. O Arconte aguarda você nas Ruínas do Sol. Recupere o núcleo!'};
    dialog(o,G.zone?msg[G.zone]:'Celina avisou que você viria. Vença três patrulhas antes de enfrentar o Vigia. Use M para traçar a rota. Segure Espaço para atacar. Use 1 a 4 para as técnicas.',()=>{
      p.hp=p.maxHp;p.en=p.maxEn;loadZone([1,3,0,4,2][G.zone]);toast(phases[G.zone]+'   •   M para abrir o mapa');
    },G.zone?'Cruzar portal':'Embarcar',true);
  }else if(o.key==='shop'){
    dialog(o,'Poção estelar por 15 moedas. Recupera 55 PV. Você tem '+p.gold+' moedas e '+p.potions+' poções.',()=>{
      resume();if(p.gold<15){toast('Moedas insuficientes');return}
      p.gold-=15;p.potions++;G.sfx('heal');toast('Poção adquirida');save();
    },'Comprar',true);
  }else{
    G.looted.push(G.zone+o.key);G.sfx('heal');
    if(o.id===3){p.gold+=25;p.potions++;toast('+25 moedas   •   +1 poção')}
    else{p.hp=p.maxHp;p.en=p.maxEn;toast('Cristal absorvido   •   PV e EN restaurados')}
    save();
  }
}
function kill(boss){
  if(Combat.enemies.length===0){
    G.battle.returnIn=boss?1.4:.9;G.p.inv=3;
  }
}
function die(){
  state('defeat',[item('Tentar novamente',()=>{
    const {x,y,n,potions}=G.battle;
    Object.assign(G.p,{hp:G.p.maxHp,en:G.p.maxEn,potions});
    loadZone(G.zone,x,y);encounter(G.objects.find(o=>o.key==='battle'+n));
  }),item('Menu inicial',main)]);
}
function victory(){
  save();
  state('victory',[item('Voltar à cidade',()=>loadZone(0)),item('Menu inicial',main)]);
}
function potion(){
  const p=G.p;
  if(p.hp>=p.maxHp||!p.potions){toast(p.potions?'Vida cheia':'Sem poções');return}
  p.potions--;p.hp=min(p.maxHp,p.hp+55);G.sfx('heal');toast('Poção usada   •   '+p.hp+' PV');
}
function movement(){
  const k=G.keys;
  return [Number(k.has('ArrowRight')||k.has('KeyD'))-Number(k.has('ArrowLeft')||k.has('KeyA')),
    Number(k.has('ArrowDown')||k.has('KeyS'))-Number(k.has('ArrowUp')||k.has('KeyW'))];
}
function dash(){
  const p=G.p;if(p.recover>0)return;
  let [x,y]=movement();if(!x&&!y)x=p.dir;
  const length=hypot(x,y);
  if(x)p.dir=Math.sign(x);
  Object.assign(p,{dash:.15,dx:x/length,dy:y/length,inv:max(p.inv,.31),recover:.82});
  G.sfx('dash');
}
function follow(x,y,action=false){
  const route=Maps[G.zone].path(G.p.x,G.p.y,x,y);
  if(route.length)G.target={route,action,x,y};
  else if(action&&nearby())interact();
}
function tick(dt){
  G.time+=dt;G.fade=max(0,G.fade-dt);G.shake=max(0,G.shake-30*dt);
  const p=G.p,m=Maps[G.zone];
  let [x,y]=movement();
  if(x||y)G.target=null;
  let speed=p.attack>0?149:212;
  if(G.target){
    const point=G.target.route[0];x=point.x-p.x;y=point.y-p.y;
    const distance=hypot(x,y);
    if(distance<3||G.target.action&&hypot(G.target.x-p.x,G.target.y-p.y)<57){
      if(distance<3){p.x=point.x;p.y=point.y;G.target.route.shift()}
      if(!G.target.route.length||G.target.action&&hypot(G.target.x-p.x,G.target.y-p.y)<57){
        const action=G.target.action;G.target=null;
        if(action){interact();return}
      }
      x=y=0;
    }else speed=min(speed,distance/dt);
  }
  const length=hypot(x,y);
  if(length){
    x/=length;y/=length;
    p.facing=abs(x)>.57?0:Math.sign(y);if(!p.facing&&p.attack<=0)p.dir=Math.sign(x);
  }
  if(p.dash>0){x=p.dx;y=p.dy;speed=G.battle?708:546}
  p.dash=max(0,p.dash-dt);p.recover=max(0,p.recover-dt);
  p.walk=!!length;p.stride+=dt*11.5;
  if(G.battle){
    p.x=clamp(p.x+x*speed*dt,28,932);p.y=clamp(p.y+y*speed*dt,278,425);
    if(G.battle.n===3)Turns.update(dt);else Combat.update(dt);
    if(G.battle.returnIn>0){G.battle.returnIn-=dt;if(G.battle.returnIn<=0){exitFight();return}}
    if(p.hp<=0){die();return}
  }else{
    const steps=Math.ceil(speed*dt/5)||1,ox=p.x,oy=p.y;
    for(let j=0;j<steps;j++){
      const a=p.x+x*speed*dt/steps,b=p.y+y*speed*dt/steps;
      if(m.free(a,p.y))p.x=a;
      if(m.free(p.x,b))p.y=b;
    }
    if(length&&ox===p.x&&oy===p.y){G.target=null;p.walk=false}
    G.cam+=(clamp(p.x-480,0,2240)-G.cam)*(1-Math.exp(-dt*9.8));
    G.camY+=(clamp(p.y-249,0,1699)-G.camY)*(1-Math.exp(-dt*9.8));
    G.near=nearby();updateGoal();
    Combat.update(dt);
    if(G.time>=saveTime)save();
  }
  const climate=G.zone===3||G.zone===4&&G.battle?3:G.weather||([1,2,3,1,3,2][(Math.floor(G.time/23)+G.zone)%6]);
  G.rain+=((climate===2?1:0)-G.rain)*dt*1.6;
  G.sun+=((climate===1?1:0)-G.sun)*dt*1.6;
}
function pick(i){
  const o=G.menu[i];if(!o?.enabled)return;
  G.sfx('ok');o.fn();
}
function input(code){
  if(G.mode==='loading')return;
  Sound.start();
  if(G.mode==='view'&&['ArrowLeft','ArrowRight'].includes(code)){
    G.view=(G.view+(code==='ArrowRight'?1:3))%4;return;
  }
  if(code==='KeyB'&&G.mode==='view'){resume();return}
  if(code==='KeyF'){full();return}
  if(code==='KeyV'){Sound.toggle();return}
  if(G.mode!=='play'){
    const n=G.menu.length;
    if(['ArrowUp','ArrowDown','KeyW','KeyS','ArrowLeft','ArrowRight'].includes(code)){
      const dir=['ArrowUp','ArrowLeft','KeyW'].includes(code)?-1:1;
      do{G.index=(G.index+n+dir)%n}while(!G.menu[G.index].enabled);
      G.sfx('select');
    }else if(['Enter','Space','KeyE'].includes(code))pick(G.index);
    else if(code==='Escape'||code==='KeyM'&&G.mode==='map'){
      if(['dialog','pause','map','view'].includes(G.mode))resume();
      else if(G.mode==='confirm')main();
      else if(['settings','controls'].includes(G.mode))pick(n-1);
    }
    return;
  }

  if(G.battle?.n===3&&!['Escape','KeyP'].includes(code)){Turns.input(code);return}
  G.keys.add(code);
  if(code==='KeyB'&&!G.battle){G.view=Math.min(3,Math.floor(G.p.x/800));state('view',[item('Voltar',resume)])}
  else if(code==='KeyR'&&!G.battle&&G.goal)follow(G.goal.x,G.goal.y,true);
  else if(code==='KeyE'||code==='Enter'){if(!G.battle)interact()}
  else if(code==='Escape'||code==='KeyP')pause();
  else if(code==='KeyM')map();
  else if(code==='KeyC')weather();
  else if(code==='KeyH')potion();
  else if(code.startsWith('Shift')){G.target=null;dash()}
  else if(/^Digit[1-4]$/.test(code))Combat.cast(Number(code.at(-1))-1);
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(!e.repeat)input(e.code);
});
window.addEventListener('keyup',e=>G.keys.delete(e.code));
window.addEventListener('blur',()=>{G.keys.clear();if(G.mode==='play')pause()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){Sound.pause();wasHidden=true}
  else if(wasHidden&&G.mode!=='title')Sound.start();
});
function mouse(e){
  const b=screen.getBoundingClientRect();
  const x=G.mouse.x=(e.clientX-b.left)*960/b.width,y=G.mouse.y=(e.clientY-b.top)*540/b.height;
  const hit=G.options.find(o=>x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h);
  if(hit&&typeof hit.i==='number'&&G.menu[hit.i]?.enabled)G.index=hit.i;
  screen.style.cursor=hit?'pointer':G.mode==='play'?'crosshair':'default';
  return hit;
}
screen.addEventListener('pointermove',mouse);
screen.addEventListener('pointerdown',e=>{
  if(G.mode==='loading')return;
  Sound.start();
  const hit=mouse(e);
  if(hit){if(typeof hit.i==='string'){input(hit.i);if(hit.i!=='Space')G.keys.delete(hit.i);}else pick(hit.i);return}
  if(G.mode!=='play'||G.battle?.n===3)return;
  if(e.button===2){input('Space');return}
  const x=G.mouse.x+G.cam,y=G.mouse.y+G.camY;
  if(G.battle){
    G.target={x:clamp(x,28,932),y:clamp(y,278,425),route:[{x:clamp(x,28,932),y:clamp(y,278,425)}]};
    return;
  }
  const o=G.objects.find(o=>active(o)&&Math.abs(x-o.x)<38&&y>=o.y-108&&y<=o.y+10);
  if(o)follow(o.x,o.y,true);else follow(x,y);
});
screen.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('pointerup',e=>{G.keys.delete('Space')});
function loop(now){
  const dt=min(.05,(now-last)/1000);last=now;G.t+=dt;
  if(G.mode==='play')tick(dt);
  UI.draw(active);requestAnimationFrame(loop);
}
Promise.all([Field.init(ctx),World.init(ctx),document.fonts.load('650 20px Pixel').catch(()=>[])]).then(()=>{
  document.querySelector('#load').remove();main();requestAnimationFrame(loop)
}).catch(e=>{console.error(e);document.querySelector('#load').innerText='Falha ao carregar. Extraia o ZIP completo antes de abrir.'});
})();
