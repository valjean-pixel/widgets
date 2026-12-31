// scriptable-widget: electricite-v1
// Horaires locaux (heures, minutes), conservés depuis le widget d'origine.
const now = new Date();
const m = now.getHours() * 60 + now.getMinutes();

const hc = (m >= 64 && m < 394) ||
           (m >= 874 && m < 1024);

const next = [64, 394, 874, 1024, 1504]
  .find(t => t > m);

const reste = next - m;
const h = Math.floor(reste / 60);
const min = reste % 60;

const heure = Math.floor((next % 1440) / 60);
const minute = next % 60;
const horaire = String(heure).padStart(2, "0")
  + "h" + String(minute).padStart(2, "0");

// Les couleurs dynamiques suivent l'apparence iOS, sans test de Device
// (isUsingDarkAppearance n'est pas disponible dans les widgets).
const adaptative = (clair, sombre) => Color.dynamic(new Color(clair), new Color(sombre));
const principal = adaptative("#17202C", "#F8FAFC");
const gris = adaptative("#626B78", "#A1A1AA");
const couleur = hc
  ? adaptative("#15803D", "#4ADE80")
  : adaptative("#DC2626", "#F87171");

const w = new ListWidget();
w.backgroundColor = adaptative("#F8F9FB", "#202631");
w.setPadding(12, 22, 12, 22);

function texte(str, taille, color, gras = false) {
  const t = w.addText(str);
  t.font = gras ? Font.boldSystemFont(taille)
                : Font.mediumSystemFont(taille);
  t.textColor = color;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.6;
  return t;
}

texte("⚡ ÉLECTRICITÉ", 10, gris, true);

w.addSpacer();

texte("Heures", 15, principal);
texte(hc ? "Creuses" : "Pleines", 32, couleur, true);

w.addSpacer();

// Cycle tarifaire de 24 h, de 01h04 à 01h04 le lendemain.
// La dernière plage HP traverse minuit.
const largeur = 128;
const hauteur = 15;
const marge = 0;
const utile = largeur - 2 * marge;
const yBarre = 8;
const hBarre = 7;

const dc = new DrawContext();
dc.size = new Size(largeur, hauteur);
dc.opaque = false;
dc.respectScreenScale = true;

const plages = [
  { duree: 330, couleur: "#16A34A" }, // 01h04 – 06h34
  { duree: 480, couleur: "#EF4444" }, // 06h34 – 14h34
  { duree: 150, couleur: "#16A34A" }, // 14h34 – 17h04
  { duree: 480, couleur: "#EF4444" }  // 17h04 – 01h04
];

let cumul = 0;
for (let i = 0; i < plages.length; i++) {
  const plage = plages[i];
  const debut = marge + utile * cumul / 1440;
  cumul += plage.duree;
  const fin = marge + utile * cumul / 1440;
  // Un pixel d'espace entre les segments, sans déformer l'échelle.
  const gauche = debut + (i === 0 ? 0 : 0.6);
  const droite = fin - (i === plages.length - 1 ? 0 : 0.6);
  const forme = new Path();
  forme.addRoundedRect(new Rect(gauche, yBarre, droite - gauche, hBarre), 2, 2);
  dc.setFillColor(new Color(plage.couleur));
  dc.addPath(forme);
  dc.fillPath();
}

// Curseur triangulaire neutre, lisible sur les deux thèmes.
// La jauge est une image : ses couleurs restent fixes lors d'un changement d'apparence.
const ecoule = (m - 64 + 1440) % 1440;
const x = marge + utile * ecoule / 1440;
const triangle = new Path();
// Base maintenue dans le dessin aux extrémités, pointe à l'heure exacte.
const centreBase = Math.max(4, Math.min(largeur - 4, x));
triangle.move(new Point(centreBase - 4, 0));
triangle.addLine(new Point(centreBase + 4, 0));
triangle.addLine(new Point(x, 7));
triangle.closeSubpath();
dc.setFillColor(new Color("#858B94"));
dc.addPath(triangle);
dc.fillPath();

const jauge = w.addImage(dc.getImage());
jauge.imageSize = new Size(largeur, hauteur);
jauge.applyFittingContentMode();
jauge.leftAlignImage();

w.addSpacer(4);

texte("Jusqu’à " + horaire, 13, principal, true);
texte("Dans " + h + "h " + min + "min", 11, gris);

w.refreshAfterDate = new Date(now.getTime() + 60000);

return w;
