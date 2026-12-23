// DINOCHRONO v1.15.1 — AFFICHE DE FILM (instruction 1.txt) : « Je voudrais
// changer l'icône du jeu et la page d'introduction, avec une animation
// humoristique qui ferait un peu "affiche de film" dans le style graphique
// "photo animée", avec au premier plan un dinosaure de 3/4 face, chapeau
// sur la tête, baissant ses lunettes de soleil en souriant, et tout un
// éventail de décors du jeu et personnages rencontrés en arrière plan
// ayant une attitude conflictuelle à l'égard du dinosaure ».
// Génération brute par z-ai (images:[{url}] — le CLI envoie "image:", cf.
// fix_dos_v1151.mjs). L'affiche est ensuite passée au pipeline digitisation
// (posterisation 12 niveaux) par intro_mk.py, comme les assets du style.
import ZAI from '/home/z/.bun/install/global/node_modules/z-ai-web-dev-sdk/dist/index.js';
import fs from 'fs';

const RAW = '/tmp/affiche_v1151';
fs.mkdirSync(RAW, { recursive: true });

async function genere(out, prompt) {
  const chemin = `${RAW}/${out}`;
  if (fs.existsSync(chemin) && fs.statSync(chemin).size > 50000) { console.log('-- déjà', out); return true; }
  for (let n = 1; n <= 5; n++) {
    try {
      const zai = await ZAI.create();
      const r = await zai.images.generations.create({ prompt, size: '1344x768' });
      fs.writeFileSync(chemin, Buffer.from(r.data[0].base64, 'base64'));
      console.log('OK', out, fs.statSync(chemin).size, 'octets');
      return true;
    } catch (e) { console.log('raté', out, n, String(e.message || e).slice(0, 90)); await new Promise(r => setTimeout(r, n * 2500)); }
  }
  return false;
}

const PROMPT = 'A funny movie poster style photograph, wide cinematic composition, landscape orientation. IN THE FOREGROUND CENTER: a glossy bright green plastic toy Tyrannosaurus rex dinosaur, photographed in THREE-QUARTER FRONT VIEW (we see its face turned slightly toward the camera, both eyes visible, body angled), wearing a small black bowler hat on its head, LOWERING a pair of black sunglasses down its snout with one tiny arm, smiling with a confident smirk. The toy has a studio-photograph look, sharp focus, soft even lighting. IN THE BACKGROUND, arranged in a wide arc behind the dinosaur like a movie poster cast, a collection of smaller colorful plastic toys and props all GLARING AT THE DINOSAUR with hostile, resentful, competitive attitudes, arms crossed, pointing at it, shaking fists: a small cactus in a pot with an angry face, a toy pterodactyl squawking at it from the air, a tiny knight with a catapult, a small Roman chariot, an Egyptian pyramid paperweight with a tiny scarab, a cowboy wagon wheel, a little robot, a neon-colored boombox, a stone castle turret, a cardboard vending machine, a traffic cone, a pigeon figurine. Background: a warm gradient sky from golden sunset orange to deep purple, like an epic adventure movie poster, with a subtle time-portal vortex glowing behind the dinosaur. All the characters look like real plastic toys and props photographed in a studio, cohesive photographic style, no text, no letters, no watermark, no logo, high quality, sharp, humorous tone.';

await genere('affiche_raw.png', PROMPT);
console.log('--- AFFICHE BRUTE PRÊTE ---');
