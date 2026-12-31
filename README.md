# Widgets Scriptable

Widgets iOS Scriptable avec mises à jour automatiques depuis la branche `main`.

## Électricité

Le widget conserve les horaires d'origine : heures creuses 01h04–06h34 et 14h34–17h04 ; heures pleines le reste du temps.

### Installation sur iPhone (une fois)

1. Ouvrir [le chargeur Électricité](https://raw.githubusercontent.com/valjean-pixel/widgets/main/installation/Electricite.js) et copier tout le code.
2. Dans Scriptable, ouvrir le script Électricité existant et remplacer son contenu par le chargeur. Conserver son nom pour ne pas modifier la configuration du widget iOS.
3. Exécuter le script dans Scriptable pour vérifier son aperçu et l'enregistrement du cache.
4. Le widget de l'écran d'accueil utilise ensuite automatiquement le même script.

### Mises à jour

Modifier uniquement [`widgets/electricite.js`](widgets/electricite.js) sur la branche `main`. Le chargeur installé sur l'iPhone récupère ce fichier à chaque exécution, avec un délai réseau maximal de 5 secondes. Il l'exécute, conserve la dernière version fonctionnelle en cache local, et utilise une version intégrée si aucun cache n'est disponible. Le prochain rafraîchissement dépend d'iOS : la minute demandée par le widget n'est pas une garantie.

Le fichier distant est le corps d'une fonction synchrone qui crée et retourne un `ListWidget`. Conserver sa signature initiale `// scriptable-widget: electricite-v1` et le `return w;` final. Le chargeur se charge de l'affichage et de `Script.complete()`.

## Sécurité

Le code est public et exécuté sur l'iPhone : ne jamais publier de jeton, mot de passe, URL de calendrier privée ou données personnelles. Limiter les droits d'écriture sur la branche `main` aux personnes de confiance. La copie de secours embarquée ne se met pas automatiquement à jour ; elle sert uniquement lorsque GitHub et le cache local sont indisponibles.
