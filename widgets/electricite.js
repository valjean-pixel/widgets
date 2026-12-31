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
// Rouge pour les heures creuses, vert pour les heures pleines.
const badgeHC = "#DC2626";
const badgeHP = "#15803D";

const w = new ListWidget();
w.backgroundColor = adaptative("#F8F9FB", "#202631");
w.setPadding(12, 18, 12, 18);

const famille = config.widgetFamily || "small";
const grand = famille === "large" || famille === "extraLarge" || famille === "extraLargePortrait";
const large = famille === "medium" || grand;

const plages = [
  { duree: 330, couleur: "#DC2626", tranche: "01h04 – 06h34", creuse: true, dureeTexte: "5h30" },
  { duree: 480, couleur: "#16A34A", tranche: "06h34 – 14h34", creuse: false, dureeTexte: "8h" },
  { duree: 150, couleur: "#DC2626", tranche: "14h34 – 17h04", creuse: true, dureeTexte: "2h30" },
  { duree: 480, couleur: "#16A34A", tranche: "17h04 – 01h04", creuse: false, dureeTexte: "8h" }
];
const ecouleCycle = (m - 64 + 1440) % 1440;

function texte(str, taille, color, gras = false, parent = w) {
  const t = parent.addText(str);
  t.font = gras ? Font.boldSystemFont(taille)
                : Font.mediumSystemFont(taille);
  t.textColor = color;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.6;
  return t;
}

function etiquette(parent, taille, largeur) {
  const ligne = parent.addStack();
  ligne.layoutHorizontally();
  const badge = ligne.addStack();
  badge.layoutHorizontally();
  badge.centerAlignContent();
  badge.size = new Size(largeur, 0);
  badge.setPadding(3, 5, 3, 5);
  badge.cornerRadius = 6;
  badge.backgroundColor = new Color(hc ? badgeHC : badgeHP);
  badge.addSpacer();
  const libelle = texte(hc ? "CREUSES" : "PLEINES", taille, new Color("#FFFFFF"), true, badge);
  libelle.minimumScaleFactor = 0.75;
  badge.addSpacer();
  ligne.addSpacer();
}

function largeurEtendue() {
  // Approximation de la largeur du widget moyen sur iPhone.
  // La jauge peut encore se réduire pour tenir dans le contenu disponible.
  try {
    const ecran = Device.screenSize();
    const largeurEcran = Math.min(ecran.width, ecran.height);
    return Math.max(224, Math.min(346, Math.floor(largeurEcran * 0.86) - 36));
  } catch (e) {
    return 288;
  }
}

function ajouterJauge(largeur, details = false) {
  // Cycle tarifaire de 24 h, de 01h04 à 01h04 le lendemain.
  // La dernière plage HP traverse minuit.
  const hauteur = details ? 32 : 15;
  const marge = 0;
  const utile = largeur - 2 * marge;
  const yBarre = 8;
  const hBarre = details ? 9 : 7;
  
  const dc = new DrawContext();
  dc.size = new Size(largeur, hauteur);
  dc.opaque = false;
  dc.respectScreenScale = true;
  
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
  
  if (details) {
    // Libellés horaires ancrés aux transitions de la jauge.
    const marques = [
      { minute: 0, label: "01h04" },
      { minute: 330, label: "06h34" },
      { minute: 810, label: "14h34" },
      { minute: 960, label: "17h04" },
      { minute: 1440, label: "01h04" }
    ];
    dc.setFontSize(largeur < 280 ? 8 : 9);
    dc.setTextColor(new Color("#858B94"));
    dc.setTextAlignedCenter();
    const largeurLabel = largeur < 280 ? 26 : 34;
    for (const marque of marques) {
      const centre = largeur * marque.minute / 1440;
      const gauche = Math.max(0, Math.min(largeur - largeurLabel, centre - largeurLabel / 2));
      dc.drawTextInRect(marque.label, new Rect(gauche, 20, largeurLabel, 12));
    }
  }
  const jauge = w.addImage(dc.getImage());
  jauge.imageSize = new Size(largeur, hauteur);
  jauge.applyFittingContentMode();
  jauge.leftAlignImage();
}

function ligneDroite(parent, str, taille, color, gras = false) {
  const ligne = parent.addStack();
  ligne.layoutHorizontally();
  ligne.addSpacer();
  texte(str, taille, color, gras, ligne);
}

if (!large) {
  // Format petit : mise en page déjà validée.
  texte("⚡ ÉLECTRICITÉ", 10, gris, true);
  w.addSpacer();
  texte("Heures", 15, principal);
  etiquette(w, 24, 122);
  w.addSpacer();
  ajouterJauge(140);
  w.addSpacer(4);
  texte("Jusqu’à " + horaire, 13, principal, true);
  texte("Dans " + h + "h " + min + "min", 11, gris);
} else {
  texte("⚡ ÉLECTRICITÉ", 11, gris, true);
  w.addSpacer();

  // Deux colonnes : état tarifaire à gauche, échéance à droite.
  const enTete = w.addStack();
  enTete.layoutHorizontally();
  enTete.centerAlignContent();
  const gauche = enTete.addStack();
  gauche.layoutVertically();
  gauche.spacing = 0;
  texte("Heures", grand ? 19 : 16, principal, false, gauche);
  etiquette(gauche, grand ? 32 : 26, grand ? 166 : 138);
  enTete.addSpacer();
  const droite = enTete.addStack();
  droite.layoutVertically();
  droite.spacing = 3;
  droite.size = new Size(116, 0);
  ligneDroite(droite, "Jusqu’à " + horaire, 14, principal, true);
  ligneDroite(droite, "Dans " + h + "h " + min + "min", 12, gris);

  w.addSpacer();
  ajouterJauge(largeurEtendue(), true);

  if (grand) {
    w.addSpacer(10);
    const separateur = w.addStack();
    separateur.size = new Size(0, 1);
    separateur.backgroundColor = adaptative("#DDE1E7", "#39424F");
    w.addSpacer(5);
    let debut = 0;
    for (const plage of plages) {
      const active = ecouleCycle >= debut && ecouleCycle < debut + plage.duree;
      debut += plage.duree;
      const ligne = w.addStack();
      ligne.layoutHorizontally();
      ligne.centerAlignContent();
      ligne.setPadding(5, 6, 5, 6);
      if (active) {
        ligne.backgroundColor = plage.creuse
          ? adaptative("#FEE2E2", "#44272D")
          : adaptative("#DCFCE7", "#153929");
        ligne.cornerRadius = 7;
      }
      const pastille = ligne.addStack();
      pastille.size = new Size(7, 7);
      pastille.cornerRadius = 3.5;
      pastille.backgroundColor = new Color(plage.couleur);
      ligne.addSpacer(6);
      texte(plage.tranche, 13, principal, active, ligne);
      ligne.addSpacer();
      const tarif = plage.creuse ? adaptative("#DC2626", "#F87171") : adaptative("#15803D", "#4ADE80");
      texte(plage.creuse ? "Creuses" : "Pleines", 12, tarif, active, ligne);
      ligne.addSpacer(10);
      const duree = ligne.addStack();
      duree.layoutHorizontally();
      duree.size = new Size(31, 0);
      duree.addSpacer();
      texte(plage.dureeTexte, 11, gris, false, duree);
    }
    w.addSpacer();
  }
}

w.refreshAfterDate = new Date(now.getTime() + 60000);

return w;
