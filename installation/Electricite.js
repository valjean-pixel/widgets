// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: yellow; icon-glyph: sf:bolt.square;

// Chargeur permanent — source : valjean-pixel/widgets (branche main).
const URL = "https://raw.githubusercontent.com/valjean-pixel/widgets/main/widgets/electricite.js";
const SIGNATURE = "// scriptable-widget: electricite-v1";
const fm = FileManager.local();
const dir = fm.joinPath(fm.documentsDirectory(), "widget-cache");
const cache = fm.joinPath(dir, "electricite.js.txt");

function construire(source) {
  if (typeof source !== "string" ||
      !source.startsWith(SIGNATURE + "\n") ||
      source.length > 100000) {
    throw new Error("Source de widget non valide");
  }
  const widget = new Function(source)();
  if (!widget || typeof widget.addText !== "function") {
    throw new Error("Widget non valide");
  }
  return widget;
}

let widget;

// 1. Télécharger puis tester la version distante avant de la mettre en cache.
try {
  const req = new Request(URL + "?t=" + Math.floor(Date.now() / 60000));
  req.timeoutInterval = 5;
  req.headers = { "Cache-Control": "no-cache" };
  const source = await req.loadString();
  if (req.response.statusCode !== 200) {
    throw new Error("HTTP " + req.response.statusCode);
  }
  widget = construire(source);
  try {
    if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
    if (!fm.fileExists(cache) || fm.readString(cache) !== source) {
      fm.writeString(cache, source);
    }
  } catch (e) {
    console.log("Cache non enregistré : " + e);
  }
} catch (e) {
  console.log("GitHub indisponible : " + e);
}

// 2. Réutiliser la dernière version validée, même hors connexion.
if (!widget) {
  try {
    if (fm.fileExists(cache)) widget = construire(fm.readString(cache));
  } catch (e) {
    console.log("Cache non utilisable : " + e);
  }
}

// 3. Secours embarqué : fonctionne même au premier lancement hors connexion.
if (!widget) widget = secours();

Script.setWidget(widget);
if (!config.runsInWidget) await widget.presentSmall();
Script.complete();

function secours() {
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
  
}
