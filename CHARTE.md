# Charte Eyu Studio

Direction artistique refaite le 22 décembre 2026, inspirée d'Apple : du blanc, du gris, du noir, un seul bleu pour les actions. Toute la couleur vient des images et des réalisations. L'ancienne identité (vert sapin, orange, Tilt Warp) est abandonnée.

## Couleurs

| Rôle | Couleur | Usage |
| --- | --- | --- |
| Fond | `#ffffff` blanc | Fond principal |
| Fond secondaire | `#f5f5f7` gris clair | Sections alternées, cartes sur fond blanc, pied de page |
| Gris moyen | `#e8e8ed` | Barres de progression, zones neutres |
| Filets | `#d2d2d7` | Bordures, séparateurs |
| Texte | `#1d1d1f` presque noir | Titres et texte courant |
| Texte secondaire | `#6e6e73` | Sous-titres, légendes |
| Texte discret | `#86868b` | Seconde ligne des titres (« Rien de plus. »), mentions |
| Action | `#0071e3` bleu (survol `#0077ed`) | Boutons, sélection, barre d'étape |
| Lien | `#0066cc` (sur fond noir : `#2997ff`) | Liens « Voir le site › » |
| Sections noires | `#000000`, texte `#f5f5f7` et `#a1a1a6` | Flyers et Méthode |

Une seule couleur vive dans l'interface : le bleu. Pas de dégradé coloré, sauf le reflet argenté du titre d'accueil.

## Typographie

- **SF Pro** sur Apple, **Inter** ailleurs (chargée depuis Google Fonts), puis Segoe UI / Roboto.
- Titres : graisse 700, lettres serrées (−0,045 em pour les grands titres), interligne 1,02 à 1,1.
- Titre en deux temps : une ligne noire, puis une ligne grise (« Tout ce qu'il te faut. / Rien de plus. »).
- Texte : 17 px, interligne 1,47.

## Logo

Carré noir aux coins arrondis avec un « e » blanc, suivi de « Eyu Studio » en Inter 600. Le favicon reprend le carré (`image/favicon.svg`), l'icône iPhone est `image/apple-touch-icon.png`, l'image de partage `image/partage.jpg` (1200 × 630). En bas de page, « Eyu Studio » en très grand, dégradé du noir au gris.

## Formes

- Cartes : arrondi 28 px, sans bordure, sur fond gris ou blanc (grille « bento » pour les services).
- Boutons : pilule bleue, texte blanc 600 ; bouton secondaire en contour bleu.
- Sélection (configurateur, questionnaire) : contour bleu de 2 px à l'intérieur, comme le configurateur Apple.
- Champs : étiquette qui remonte dans le champ quand on écrit.

## Mouvement

C'est là que le site se démarque : animations pilotées par le défilement (GSAP + ScrollTrigger, défilement doux Lenis, fichiers dans `vendor/`).

- Accueil : l'ordinateur fermé arrive, l'écran s'ouvre et s'allume sur camionpizza.net, le site défile, le téléphone arrive.
- Manifeste : les mots s'allument un à un ; chiffres qui comptent.
- Titres : les mots montent de derrière un cache.
- Services : les cartes se lèvent en 3D et leur contenu se construit.
- Flyers (section noire) : le panneau noir s'ouvre jusqu'aux bords ; le flyer A5 arrive du fond, se retourne (recto puis verso), les visuels Facebook se distribuent en éventail, le panneau 80 × 60 monte.
- Réalisations : défilement horizontal, cartes en 3D, inclinaison selon la vitesse.
- Personnaliser : aperçu en direct du site ou du flyer, retournement entre les deux.
- Méthode : un site se construit sous les yeux (discussion, maquette, création, mise en ligne).
- Questionnaire : chaque étape glisse avec un léger flou, coche dessinée à l'envoi.
- Le réglage « réduire les animations » du téléphone est volontairement ignoré (choix du 22 décembre 2026, comme pour camionpizza.net).
- Les éléments animés sont centrés par GSAP (`xPercent` / `yPercent`), jamais par la propriété CSS `translate`, que GSAP écraserait.

## Ton

Direct, au tutoiement : phrases courtes, pas de jargon. Exemple : « Ton site. Ton flyer. Sur mesure. »

## Objectif du site (depuis le 22 décembre 2026)

Comprendre le besoin du client, pas vendre une formule : sites et flyers sur mesure, **aucun prix affiché**.

- Le configurateur « Personnaliser » montre en direct le site ou le flyer du client (métier, couleur, écriture, fond, forme, mise en page, blocs, format) ; « Ajouter ce style à ma demande » le recopie dans le questionnaire.
- Le questionnaire « Ton besoin » (5 étapes : projet, détails, style, activité, coordonnées) laisse le client demander un conseil ou passer commande.
- La demande part par e-mail vers eyustudio@outlook.fr via FormSubmit. Pas de WhatsApp et aucun numéro de téléphone sur le site (c'est son numéro perso) : en cas d'échec, le client peut réessayer ou envoyer l'e-mail déjà rédigé.
- Les entreprises des démos sont fictives ; les vraies réalisations sont celles de La Maison de la Pizza (site camionpizza.net, flyer A5, visuels Facebook, panneau 80 × 60).
