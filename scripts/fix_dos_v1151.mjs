// DINOCHRONO v1.15.1 — CORRECTIF FRAMES DOS (instruction 1.txt) :
// « en mode 3D, photo animé, certains dinosaures apparaissent de profil
// sur certaines trames au lieu de rester de dos ».
// Diagnostic VLM 3 passes : trex_d1 + anky_d1 (pose B) montrent le
// museau/l'œil latéral. Régénération en image-edit DEPUIS le d0 conforme
// (le CLI z-ai envoie "image:" alors que l'API veut "images:[{url}]",
// d'où ce .mjs sur le modèle de photos_v113_ptero_anky.mjs).
import ZAI from '/home/z/.bun/install/global/node_modules/z-ai-web-dev-sdk/dist/index.js';
import fs from 'fs';

const RAW = '/tmp/fix_dos_v1151';
const PIECES = '/home/z/my-project/work/dinochrono/game/assets/photos/pieces';
fs.mkdirSync(RAW, { recursive: true });

async function edite(src, out, prompt) {
  const chemin = `${RAW}/${out}`;
  if (fs.existsSync(chemin) && fs.statSync(chemin).size > 20000) { console.log('-- déjà', out); return true; }
  const buf = fs.readFileSync(`${PIECES}/${src}`);
  const url = 'data:image/png;base64,' + buf.toString('base64');
  for (let n = 1; n <= 5; n++) {
    try {
      const zai = await ZAI.create();
      const r = await zai.images.generations.edit({ prompt, images: [{ url }], size: '1024x1024' });
      fs.writeFileSync(chemin, Buffer.from(r.data[0].base64, 'base64'));
      console.log('OK', out);
      return true;
    } catch (e) { console.log('raté', out, n, String(e.message || e).slice(0, 90)); await new Promise(r => setTimeout(r, n * 2500)); }
  }
  return false;
}

// prompt VERROUILLÉ vue arrière : la caméra ne bouge PAS, on ne doit voir
// NI œil NI côté du museau — juste dos, arrière de tête, base de queue.
const PROMPT = 'The exact same toy, still seen STRICTLY FROM DIRECTLY BEHIND (rear view): the camera has NOT moved at all, we only see the BACK of the head, the back and the tail base hanging down centered, the tail extending AWAY from the viewer. NO eye visible, NO side of the snout visible, NO profile, NO three-quarter view. The toy is now in mid-stride as seen from behind: one leg slightly forward and the other slightly back, feet gripping the ground. Keep the exact same toy, same colors, same plastic texture, same size. Pure white seamless studio background, studio product photograph, soft even lighting, whole toy visible in full, no shadow, no text.';

for (const esp of ['trex', 'anky']) {
  await edite(`${esp}_d0.png`, `${esp}_d1_raw.png`, PROMPT);
}
console.log('--- RAW PRÊTS ---');
