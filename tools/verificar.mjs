import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
globalThis.window=globalThis;
await import('../js/maps.js');
let n=0;
for(const [id,name] of ['cidade','bosque','ruinas','cavernas','castelo'].entries()){
  const m=Maps[id],data=JSON.parse(readFileSync(new URL('../kit/mapas/'+name+'.json',import.meta.url)));
  assert.equal(m.grid.length,54);
  assert.deepEqual(data.grid,m.grid.map(row=>row.join('')));
  assert.deepEqual(data.props,m.props);assert.deepEqual(data.objects,m.objects);
  const points=[m.spawn,...m.objects];
  for(const a of points){
    assert.ok(m.free(a.x,a.y),name+' / '+a.key);
    for(const b of points){
      if(a===b)continue;
      const end=m.path(a.x,a.y,b.x,b.y).at(-1);
      assert.ok(end&&Math.hypot(end.x-b.x,end.y-b.y)<10,name+' / '+a.key+' até '+b.key);
      n++;
    }
  }
}
console.log('Cinco mapas verificados. Rotas válidas entre pontos de interesse',n);
