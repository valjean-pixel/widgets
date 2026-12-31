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

const couleur = new Color(hc ? "#4ADE80" : "#F87171");
const gris = new Color("#A1A1AA");

const w = new ListWidget();
w.backgroundColor = new Color("#14171C");
w.setPadding(12, 12, 12, 12);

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

texte("Heures", 15, Color.white());
texte(hc ? "Creuses" : "Pleines", 32, couleur, true);

w.addSpacer();

const ligne = w.addStack();
ligne.size = new Size(0, 1);
ligne.backgroundColor = new Color("#35383F");

w.addSpacer(6);

texte("Jusqu’à " + horaire, 13, Color.white(), true);
texte("Dans " + h + "h " + min + "min", 11, gris);

w.refreshAfterDate = new Date(now.getTime() + 60000);

return w;
