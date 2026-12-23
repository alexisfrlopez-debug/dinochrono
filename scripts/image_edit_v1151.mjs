// DINOCHRONO v1.15.1 — édition d'image par le SDK (le CLI z-ai envoie
// "image:" alors que l'API attend "images:[{url}]"). Usage :
//   node scripts/image_edit_v1151.mjs <entrée> <sortie> <taille> "<prompt>"
import ZAI from '/home/z/.bun/install/global/node_modules/z-ai-web-dev-sdk/dist/index.js';
import fs from 'fs';

const [entree, sortie, taille, prompt] = process.argv.slice(2);
const buf = fs.readFileSync(entree);
const url = 'data:image/png;base64,' + buf.toString('base64');
for (let n = 1; n <= 5; n++) {
  try {
    const zai = await ZAI.create();
    const r = await zai.images.generations.edit({ prompt, images: [{ url }], size: taille });
    fs.writeFileSync(sortie, Buffer.from(r.data[0].base64, 'base64'));
    console.log('OK', sortie, fs.statSync(sortie).size, 'octets');
    process.exit(0);
  } catch (e) { console.log('raté', n, String(e.message || e).slice(0, 90)); await new Promise(r => setTimeout(r, n * 2500)); }
}
process.exit(1);
