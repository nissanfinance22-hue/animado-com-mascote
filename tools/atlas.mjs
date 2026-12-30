// Exporta/reempacota as folhas de sprites sem bibliotecas de imagem.
// Para editar, execute "node tools/atlas.mjs exportar", edite os WebPs
// em assets e execute "node tools/atlas.mjs importar".
import { readFileSync, writeFileSync } from 'node:fs';
const asset = name => new URL('../assets/' + name, import.meta.url);
const names = ['ari', 'cast'];
const prefix = 'data:image/webp;base64,';
const bundle=asset('sheets.js');
if (process.argv[2] === 'exportar') {
  const data = readFileSync(bundle, 'utf8');
  for(const name of names){
    const match=data.match(new RegExp('"?'+name+'"?\\s*:\\s*"data:image/webp;base64,([^"]+)"'));
    if(!match)throw Error('Folha ausente: '+name);
    writeFileSync(asset(name+'.webp'),Buffer.from(match[1],'base64'),{flag:'wx'});
  }
} else if(process.argv[2]==='importar') {
  const data=Object.fromEntries(names.map(k=>[k,prefix+readFileSync(asset(k+'.webp'),'base64')]));
  writeFileSync(bundle,'window.SHEETS='+JSON.stringify(data)+';\n');
} else console.log('Use exportar ou importar.');
