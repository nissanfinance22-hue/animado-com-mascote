// A trilha é local. Os efeitos de ação são sintetizados na hora.
window.Sound = (() => {
  const music=new Audio(window.STAR_MUSIC||'assets/estelar.mp3');
  music.loop=true; music.volume=.31;
  let ac, enabled=true;
  const effects={
    hit:[155,38,.11,'triangle'], slash:[790,80,.13,'sawtooth'],
    fire:[180,49,.35,'sawtooth'], ice:[1400,450,.44,'sine'],
    heal:[430,1260,.53,'sine'], bolt:[460,32,.28,'square'],
    hurt:[136,27,.26,'square'], dash:[210,720,.12,'triangle'],
    win:[390,1170,.64,'triangle'], enemy:[240,100,.22,'triangle'],
    select:[850,1040,.055,'sine'], ok:[535,860,.17,'sine']
  };
  function start(){
    if(!enabled)return;
    if(music.paused)music.play().catch(()=>{});
    if(window.AudioContext) { ac ||= new AudioContext(); if(ac.state==='suspended')ac.resume(); }
  }
  function play(name){
    if(!ac||!enabled)return;
    const [a,b,d,w]=effects[name]||effects.ok;
    const osc=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime;
    osc.type=w; osc.frequency.value=a;
    osc.frequency.exponentialRampToValueAtTime(b,t+d);
    gain.gain.setValueAtTime(w==='sawtooth'||w==='square'?.038:.1,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+d);
    osc.connect(gain).connect(ac.destination);osc.start(t);osc.stop(t+d);
  }
  return {play,start,toggle(){enabled=!enabled; if(enabled)start();else music.pause()},
    get on(){return enabled},pause(){music.pause()}};
})();
