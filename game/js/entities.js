/* DINOCHRONO — entités : particules, textes flottants, boules de feu, collisions */
'use strict';

/* Boîtes de collision pardonnantes (marges incluses) */
function boite(x, y, w, h, mx, my) {
  return { x: x - w * (mx || 0) / 2, y: y - h * (my || 0) / 2, w: w * (1 - (mx || 0)), h: h * (1 - (my || 0)) };
}
function seTouche(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

class Particules {
  constructor() { this.liste = []; }
  vider() { this.liste.length = 0; }
  add(o) {
    if (this.liste.length > 260) this.liste.shift();
    this.liste.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, vie: 1, tmax: 1, taille: 6, couleur: '#FFFFFF', grav: 0, type: 'rond', alpha: 1, rot: 0, vr: 0 }, o));
  }
  poussiere(x, y, n, s, couleur) {
    for (let i = 0; i < (n || 5); i++)
      this.add({ x: x + U.rand(-14, 6) * s, y: y + U.rand(-4, 4) * s, vx: U.rand(-70, -20) * s, vy: U.rand(-70, -10) * s, vie: U.rand(.3, .6), tmax: .6, taille: U.rand(5, 11) * s, couleur: couleur || '#E8DCC8', grav: 120 * s, type: 'rond', alpha: .8 });
  }
  eclat(x, y, n, s, couleur) {
    for (let i = 0; i < (n || 10); i++)
      this.add({ x, y, vx: U.rand(-260, 260) * s, vy: U.rand(-420, -80) * s, vie: U.rand(.4, .8), tmax: .8, taille: U.rand(4, 9) * s, couleur, grav: 900 * s, type: 'carre', rot: U.rand(0, 6), vr: U.rand(-9, 9), alpha: 1 });
  }
  etincelle(x, y, n, s, couleur) {
    for (let i = 0; i < (n || 6); i++) {
      const a = U.rand(0, 6.28), v = U.rand(40, 200) * s;
      this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: U.rand(.3, .7), tmax: .7, taille: U.rand(3, 7) * s, couleur, grav: -30 * s, type: 'etoile', alpha: 1 });
    }
  }
  fumee(x, y, s, couleur) {
    this.add({ x, y, vx: U.rand(-20, 20) * s, vy: U.rand(-70, -30) * s, vie: U.rand(.7, 1.2), tmax: 1.2, taille: U.rand(8, 16) * s, couleur: couleur || 'rgba(120,120,130,0.4)', grav: -20 * s, type: 'rond', alpha: .5 });
  }
  ambiance(x, y, s, type, couleur) {
    const luciole = type === 'luciole';
    this.add({ x, y, vx: type === 'pluie' ? U.rand(-160, -100) * s : (luciole ? U.rand(-55, -25) * s : U.rand(-140, -60) * s), vy: type === 'pluie' ? U.rand(300, 460) * s : (luciole ? U.rand(-14, 14) * s : U.rand(-20, 30) * s), vie: luciole ? U.rand(4, 7) : U.rand(2, 4), tmax: luciole ? 7 : 4, taille: (luciole ? U.rand(2.2, 4) : U.rand(2.5, 5)) * s, couleur, grav: 0, type: type === 'pluie' ? 'trait' : (type === 'etoile' || luciole ? 'etoile' : 'rond'), alpha: .6 });
  }
  arcenciel(x, y, s, c) {
    this.add({ x, y, vx: U.rand(-90, -50) * s, vy: U.rand(-14, 14) * s, vie: .5, tmax: .5, taille: U.rand(6, 10) * s, couleur: c, grav: 0, type: 'rond', alpha: .85 });
  }
  maj(dt) {
    for (let i = this.liste.length - 1; i >= 0; i--) {
      const p = this.liste[i];
      p.vie -= dt;
      if (p.vie <= 0) { this.liste.splice(i, 1); continue; }
      p.vy += p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.rot += p.vr * dt;
    }
  }
  dessine(ctx, s) {
    for (const p of this.liste) {
      const k = p.vie / p.tmax;
      ctx.globalAlpha = U.clamp(p.alpha * k, 0, 1);
      const tt = p.taille * (p.type === 'rond' ? (0.6 + k * .4) : 1);
      switch (p.type) {
        case 'carre':
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillStyle = p.couleur; ctx.fillRect(-tt / 2, -tt / 2, tt, tt); ctx.restore();
          break;
        case 'etoile':
          Art.star(ctx, p.x, p.y, tt, p.rot, p.couleur, null);
          break;
        case 'trait':
          ctx.strokeStyle = p.couleur; ctx.lineWidth = 2 * s;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .04, p.y - p.vy * .04); ctx.stroke();
          break;
        default:
          /* v1.15.8 : garde-finite — ctx.arc refuse un centre non fini ou un
             rayon nul/négatif (exception → boucle morte avant le filet) */
          if (!isFinite(p.x) || !isFinite(p.y) || !(tt > 0)) break;
          ctx.fillStyle = p.couleur;
          ctx.beginPath(); ctx.arc(p.x, p.y, tt, 0, 7); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
}

class TextesFlottants {
  constructor() { this.liste = []; }
  add(texte, x, y, couleur, taille, gras) {
    this.liste.push({ texte, x, y, couleur: couleur || '#FFF6E3', taille: taille || 34, gras: gras !== false, vie: 1.1, tmax: 1.1 });
  }
  maj(dt) {
    for (let i = this.liste.length - 1; i >= 0; i--) {
      const t = this.liste[i];
      t.vie -= dt; t.y -= 46 * dt * (t.taille / 34);
      if (t.vie <= 0) this.liste.splice(i, 1);
    }
  }
  dessine(ctx, s) {
    for (const t of this.liste) {
      const k = t.vie / t.tmax;
      ctx.globalAlpha = U.clamp(k * 1.6, 0, 1);
      Art.txt(ctx, t.texte, t.x, t.y, { police: F_UI, gras: true, size: t.taille, fill: t.couleur, lw: 6, contour: '#241D33', s });
      ctx.globalAlpha = 1;
    }
  }
}

class BoulesFeu {
  constructor() { this.liste = []; }
  add(x, y, s) { this.liste.push({ x, y, vie: 1.4, r: 15 * s }); }
  maj(dt, v, W, s) {
    for (let i = this.liste.length - 1; i >= 0; i--) {
      const b = this.liste[i];
      b.x += (v * 1.15 + 520 * s) * dt;
      b.vie -= dt;
      if (b.vie <= 0 || b.x > W + 60) this.liste.splice(i, 1);
    }
  }
  dessine(ctx, s, t) {
    for (const b of this.liste) {
      const fl = Math.sin(t * 30 + b.x) * .2;
      Art.glow(ctx, b.x, b.y, 34 * s, '#FF8A2A', .5);
      Art.poly(ctx, [
        [b.x - 26 * s, b.y - 7 * s], [b.x - 14 * s, b.y - 13 * s * (1 + fl)], [b.x, b.y - 9 * s * (1 - fl)],
        [b.x + 13 * s, b.y - 12 * s * (1 + fl)], [b.x + 24 * s, b.y - 5 * s],
        [b.x + 13 * s, b.y + 6 * s], [b.x - 13 * s, b.y + 6 * s]
      ], '#FF9E3D', '#D14E14', 2.4 * s);
      Art.circ(ctx, b.x + 2 * s, b.y - 2 * s, 6.5 * s, '#FFDD55', null);
    }
  }
}

/* Étiquette humoristique au-dessus d'un obstacle (première rencontre) */
class Etiquettes {
  constructor() { this.liste = []; }
  add(cible, titre, sous) { this.liste.push({ cible, titre, sous, vie: 2.6, tmax: 2.6 }); }
  maj(dt) {
    for (let i = this.liste.length - 1; i >= 0; i--) {
      const e = this.liste[i];
      e.vie -= dt;
      if (e.vie <= 0 || e.cible.x < -200) this.liste.splice(i, 1);
    }
  }
  dessine(ctx, s) {
    const W = (typeof Jeu !== 'undefined' && Jeu.W) || 1280;
    for (const e of this.liste) {
      const o = e.cible;
      const k = U.clamp(e.vie / e.tmax, 0, 1);
      const pop = U.back(U.clamp((e.tmax - e.vie) * 5, 0, 1));
      ctx.globalAlpha = U.clamp(k * 3, 0, 1);
      // centré sur l'obstacle, clampé dans l'écran, et visible seulement si l'obstacle l'est
      let bx = o.x + o.w * s / 2;
      const demi = 190 * s;
      bx = U.clamp(bx, demi + 16 * s, W - demi - 16 * s);
      if (o.x > W + 40) { ctx.globalAlpha = 1; continue; }
      const by = o.y - (o.bob || 0) - o.h * s - 90 * s * pop;
      /* v1.13.5 (retour client) : bulle « interface » EN DIRECT — en PHOTO
         ANIMÉ, l'ancien Art.rr crème passait par MAT.shape : fond « MUR DE
         PIERRE » teinté + modelé (0 px crème pur en sonde), le texte bleu
         nuit se noyait dans la matière — sur la parade de défaite, la même
         bulle peinte en direct est impeccable (recette v1.13.4). Boîte et
         queue SANS matériau de style, crème uni, liseré, ombre douce ;
         POLICE AGRANDIE au régime lisible de la parade (21 px v1.13.3,
         était 17) : titre 24 px gras, sous-ligne 21 px, boîte et interlignes
         à la même échelle (260/62 → 340/86, repli absorbé par le bord).
         v1.15.5 (retour client : « certaines bulles encore illisibles,
         police trop petite ») : titre 24 → 26, sous-ligne 21 → 24, boîte
         340/86 → 380/96 à la même échelle. */
      const bw = 380 * s, bh = 96 * s;
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(s, s);
      Art.bulleDirecte(ctx, -bw / 2, -bh / 2 - 12, bw, bh, 12, true);
      Art.txt(ctx, e.titre, 0, e.sous ? -bh / 2 + 4 + 23 : -bh / 2 + 4 + bh / 2,
        { police: F_UI, gras: true, size: 26, fill: '#241D33', lw: 0 });
      if (e.sous) Art.txt(ctx, e.sous, 0, -bh / 2 + 4 + 23 + 25,
        { police: F_UI, gras: true, size: 24, fill: '#4A4034', lw: 0 });
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  }
}
