# finance-raven

> Ta caisse de micro-entrepreneur : ce qu'il faut garder pour l'URSSAF et les impôts. Sans compte, sans serveur sur l'app publique.

**App : https://finance-raven.vercel.app**

<p align="center">
  <img src="docs/screenshots/landing-mobile.png" width="260" alt="Page d'accueil sur mobile" />
  <img src="docs/screenshots/home-mobile.png" width="260" alt="Accueil sur mobile" />
  <img src="docs/screenshots/taxes-mobile.png" width="260" alt="Impôts sur mobile" />
  <img src="docs/screenshots/home-mobile-dark.png" width="260" alt="Accueil en mode sombre" />
</p>
<p align="center"><img src="docs/screenshots/home-desktop.png" width="820" alt="Accueil sur ordinateur" /></p>

## Ce que ça fait

- **À garder sur ton compte** : l'URSSAF, l'impôt sur le revenu et la CFE déjà dus sur l'argent encaissé.
- **Encaissements** : reçus ou prévus, en EUR, USD, GBP ou CHF, convertis au taux du jour de réception (avant frais), comme il faut les déclarer.
- **Dépenses** : achats et abonnements pro ou perso, avec les changements de tarif datés et les résiliations. Les dépenses pro alimentent les charges du simulateur Bascule et le dossier comptable.
- **Budget** : tes catégories (avec un objectif mensuel), des règles « le libellé contient » qui classent tes transactions toutes seules, le budget perso du mois (dépensé, objectif, moyennes sur 3 et 12 mois), une file « à classer » en un geste, les dettes et leurs remboursements, et le rapprochement entre tes dépenses (achats, abonnements) et tes transactions. Accessible depuis l'accueil et Réglages.
- **Calendrier URSSAF** : déclaration mensuelle ou trimestrielle, 1re déclaration après la création, échéances et cases « payé ».
- **Impôt sur le revenu** : barème progressif ou versement libératoire, avec l'option la moins chère mise en avant.
- **Seuils** : plafond micro (proratisé l'année de création) et franchise de TVA.
- **Données** : tes comptes, tes relevés bancaires et tes transactions (Réglages, carte « Données »). Tu importes un relevé en CSV ou OFX, l'app écarte les doublons, repère les virements internes et propose de rapprocher un encaissement prévu ou un paiement d'impôt. Voir ci-dessous.
- **Caisses** : des affectations de ton argent (réserve fiscale, vie courante, épargne). Une règle de répartition propose, à chaque encaissement, ce qui va dans chaque caisse et les virements à faire, puis la réserve baisse quand tu paies l'URSSAF. Accessible depuis l'onglet Caisses ou Réglages, carte « Caisses ».
- **Tableau de bord** : l'accueil réunit ce que tu dois garder de côté, ton patrimoine net, ton argent réellement disponible, tes caisses, tes prochaines échéances, les rappels « À vérifier » (dont un relevé manquant pour le mois dernier), les indicateurs et le graphique mensuel. Chaque carte mène à sa page.
- **Patrimoine** : ton patrimoine net (soldes des comptes en euros, biens saisis à la main, moins dettes et impôts dus), sa courbe mensuelle et la liste de tes biens (immobilier, placements, véhicules) avec l'historique de leur valeur. Écrans `/patrimoine` et `/patrimoine/biens`.
- **Échéances** : URSSAF (retards compris), impôt sur le revenu, CFE, dates clés de la bascule, changements de prix et fins d'abonnements, sur `/echeances`.
- **Navigation** : une barre latérale à partir de 1024 px de large, sinon quatre onglets (Accueil, Pro, Perso, Caisses) et un bouton « Plus » qui ouvre toutes les pages.
- **Contrôle** : un tableau de points de contrôle (relevés, rapprochements, déclarations, sauvegarde), l'export du livre des recettes en CSV, le suivi de tes déclarations avec leur référence et, sur une instance, leur justificatif, et un journal des changements importants. Section Pro de la navigation, pages Contrôle, Déclarations et Journal ; l'accueil signale les points à traiter et les paiements attendus non reçus.
- **Notifications** (mode instance) : ton serveur te prévient par notification push et par e-mail des échéances, d'un paiement attendu non reçu, d'un relevé manquant ou d'une réserve trop basse, avec des heures calmes. Page Notifications dans la section Données. Voir [docs/instance.md](docs/instance.md).
- **À vérifier** : rappels générés à partir de tes données (ACRE, option VFL, plafonds, devises, sauvegarde).
- **Activités** : BNC (SSI ou CIPAV), BIC prestations de services, BIC vente.

## Bascule

L'onglet **Bascule** prépare le passage du micro-entrepreneur au régime réel. Il a quatre parties :

- **Calendrier de sortie** : année par année, ton chiffre d'affaires réel, prévu et projeté face au plafond, la date de sortie du micro, une projection de tes encaissements futurs et les dates clés (TVA, option VFL, CFE, RDV comptable).
- **Simulateur de statuts** : micro, EI au réel, EURL à l'IS et SASU à l'IS comparés pour une année, avec ce qui reste dans ta poche et les hypothèses retenues.
- **Registre des activités** : tes activités, leur nature, leur statut de déclaration et leurs mentions de facture.
- **Dossier comptable** : un document à imprimer ou enregistrer en PDF, et un zip de CSV, pour préparer le rendez-vous avec ton comptable.

Tout reste en local dans ton navigateur. Les résultats sont des estimations à discuter avec un expert-comptable, pas un conseil.

## Données : comptes, relevés, transactions

Trois écrans, accessibles depuis Réglages, carte « Données » :

- **Comptes** : tes comptes pro et perso, leur solde (celui du relevé, sinon recalculé) et la date du dernier relevé.
- **Importer un relevé** : choisis un fichier, l'app reconnaît le format, montre un aperçu (nouvelles transactions, doublons, virements internes) puis importe. Un fichier inconnu ouvre l'écran de correspondance des colonnes, enregistrée pour la fois suivante.
- **Transactions** : filtres par compte, mois et usage, virements internes, et rapprochements proposés (un encaissement prévu qui passe à reçu, un paiement URSSAF, impôt ou CFE qui coche « payé »).

Formats lus : Wise (CSV), Revolut (CSV), LCL (CSV et OFX), Indy (CSV), OFX générique et CSV générique par correspondance de colonnes. Chaque lecteur est construit à partir d'une source publique et reste marqué « Format à confirmer » dans l'app tant qu'il n'a pas été vérifié sur un vrai fichier. En mode local, les données sont dans IndexedDB ; sur une instance, dans Postgres, avec le fichier d'origine.

## Confidentialité

L'app publique n'a pas de serveur, pas de compte, pas de traceur. Les données restent dans le stockage local de ton navigateur.
Partager le lien ne partage que l'app. Exporte une sauvegarde JSON de temps en temps (Réglages → Sauvegarde).

## Mode instance (auto-hébergé)

Si tu veux retrouver tes données sur plusieurs appareils, tu peux faire tourner ta propre instance : la même app servie par ton serveur, avec ta base Postgres, un seul compte (mot de passe ou passkey) et des sauvegardes chiffrées. Une commande suffit :

```bash
docker compose up -d --build   # puis http://localhost:8080
```

Le guide complet (configuration, notifications, import de ta sauvegarde, sauvegarde chiffrée, mise à jour, Dokploy) est dans [docs/instance.md](docs/instance.md). L'app publique, elle, reste sans serveur.

## L'installer sur ton téléphone

- **iPhone (Safari)** : ouvre le lien, touche Partager, puis « Sur l'écran d'accueil ».
- **Android (Chrome)** : menu ⋮, puis « Installer l'application ».

Installe d'abord, puis saisis ou importe tes données dans l'app installée (sur iPhone, Safari et l'app installée ont des stockages séparés).

Une fois installée, l'app fonctionne hors ligne.

## Développement

Il faut Node 22+ et pnpm. `pnpm test` lance les tests de l'app web ; `pnpm test:server` lance ceux du serveur, qui ont besoin de Docker.

```bash
pnpm install
pnpm dev            # http://localhost:5173
pnpm test           # tests unitaires et de composants (Vitest)
pnpm test:server    # tests du serveur (Docker ou TEST_DATABASE_URL)
pnpm e2e            # test Playwright au format mobile
pnpm storybook      # galerie de composants
pnpm build          # build de production dans dist/
pnpm screenshots    # régénère les captures du README
```

## Organisation du code

- `src/domain/` : les calculs fiscaux en TypeScript pur, entièrement testés. Les taux annuels sont dans `src/domain/rules/rules.constants.ts`.
- `src/store/` : un store Zustand enregistré dans `localStorage`, avec un schéma versionné.
- `src/components/` : les composants d'interface partagés, chacun dans son dossier avec un test et une story.
- `src/features/` : les écrans (accueil, encaissements, dépenses, impôts, Bascule, données, réglages, configuration).
- `src/domain/statements/` : les lecteurs de relevés (`readers/`), la normalisation, les empreintes, les virements internes et les soldes. `src/domain/fx/` et `src/domain/reconciliation/` : les taux BCE et les rapprochements.
- `server/` : le serveur du mode instance (Hono, Postgres, Drizzle), un paquet du workspace pnpm. `server/ops/` contient les scripts de sauvegarde.

Stack : Vite, React, TypeScript, Zustand, zod, vite-plugin-pwa, CSS Modules, Vitest, Storybook, Playwright.

## Contribuer

Les corrections de taux et les signalements de bugs sont les bienvenus : voir [CONTRIBUTING.md](CONTRIBUTING.md).

## Avertissement

Ce sont des estimations indicatives, pas un conseil fiscal. Les taux 2026 viennent de sources publiques. Vérifie-les sur
[urssaf.fr](https://www.autoentrepreneur.urssaf.fr) et [impots.gouv.fr](https://www.impots.gouv.fr).
Quand ils changent, mets à jour `rules.constants.ts` et les tests. Les règles de Bascule sont dans `src/domain/statuses/statuses.constants.ts` et `src/domain/exit/exit.constants.ts`, avec leur source et leur date de vérification.

## Crédits

L'illustration de la page d'accueil est dessinée avec le moteur de [Hairline](https://github.com/lucasmarkes/hairline)
(Lucas Marques, licence MIT), copié dans `src/vendor/hairline/`.

## Licence

[MIT](LICENSE)
