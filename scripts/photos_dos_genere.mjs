// Génère la photo du T-Rex vu de dos (image-to-image via z-ai-web-dev-sdk)
import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';

async function main() {
  const zai = await ZAI.create();
  const buf = fs.readFileSync('/home/z/my-project/photos_src/raw/dino2.jpg');
  const dataUrl = 'data:image/jpeg;base64,' + buf.toString('base64');

  const prompt = 'The exact same reddish-brown toy Tyrannosaurus rex dinosaur figure, but now SEEN FROM DIRECTLY BEHIND (rear view): the back of its head, its back and tail base face the camera, the tail extends away from the viewer, standing upright on the ground facing away from camera. Keep the same toy, same reddish-brown colors, same plastic texture, same scale. Plain pure white studio background, even soft lighting, whole toy visible in full, no shadow on background.';

  const response = await zai.images.generations.edit({
    prompt,
    images: [{ url: dataUrl }],
    size: '1152x864',
  });

  if (!response.data || !response.data[0] || !response.data[0].base64) {
    console.error('Réponse invalide:', JSON.stringify(response).slice(0, 400));
    process.exit(1);
  }
  fs.writeFileSync('/tmp/dino_dos_raw.png', Buffer.from(response.data[0].base64, 'base64'));
  console.log('OK: /tmp/dino_dos_raw.png', fs.statSync('/tmp/dino_dos_raw.png').size, 'octets');
}

main().catch((e) => { console.error('ÉCHEC:', e.message || e); process.exit(1); });
