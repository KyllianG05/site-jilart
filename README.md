# Jil — Artiste Peintre (`jilartistepeintre.fr`)

Refonte complète sur-mesure en code moderne (**Astro 5 + React 19 + Tailwind CSS v4 + TypeScript**), sans WordPress, 100 % autonome, rapide et sécurisée.

## Lancer le projet en local

```bash
npm install
npm run dev
```

Le site est accessible sur `http://localhost:4321`.

## Générer la version de production (remplacement de WordPress)

```bash
npm run build
```

Cette commande génère un dossier statique autonome **`dist/`** contenant toutes les pages HTML pré-rendues, le CSS optimisé, les scripts interactifs et les 63 visuels locaux :
- **Hébergement classique (FTP / cPanel / OVH / o2switch / Hostinger)** : sauvegardez puis videz l'ancien dossier WordPress (`public_html` ou `www`) et transférez simplement tout le contenu de `dist/` (y compris le fichier `.htaccess` fourni). Aucune base de données MySQL ni PHP n'est requise !
- **Hébergement Cloud moderne (Vercel / Netlify / Cloudflare Pages)** : connectez le dépôt Git (commande de build : `npm run build`, dossier de sortie : `dist`).

## Mettre à jour le contenu facilement

- **Ajouter ou modifier un tableau** : placez la photo dans `public/images/oeuvres/<serie>/` puis ajoutez une entrée dans [`src/data/artworks.ts`](./src/data/artworks.ts).
- **Ajouter une exposition ou modifier les textes/coordonnées** : modifiez [`src/data/site.ts`](./src/data/site.ts).
