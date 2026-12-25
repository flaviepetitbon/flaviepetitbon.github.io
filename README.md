# flaviepetitbon.github.io

Site de Flavie Petitbon, chargée de communication et marketing freelance à Bordeaux : https://flaviepetitbon.github.io

Ce dépôt contient le site **généré** (HTML, CSS, JavaScript, images), publié par GitHub Pages depuis la branche `main`. Les pages ne se modifient pas à la main : elles sont produites par un générateur Python tenu à part, qui écrase ce dépôt à chaque construction. Voir `AGENTS.md`.

| Adresse | Fichier |
| --- | --- |
| `/` | `index.html` |
| `/a-propos`, `/prestations`, `/faq`, `/avis`, `/contact` | `a-propos.html`, `prestations.html`… |
| `/realisations/` | `realisations/index.html` |
| `/realisations/<nom>` | `realisations/<nom>.html` (V and B Le Haillan, La Boutique du Patrimoine, W Platform, projets scolaires) |

Les fichiers `.html` des anciennes adresses à la racine (`realisations.html`, `w-platform.html`…) redirigent vers les nouvelles.

Les chemins sont absolus (`/assets/…`) : pour voir le site en local, il faut un serveur web lancé à la racine du dépôt, pas l'ouverture directe de `index.html`.
