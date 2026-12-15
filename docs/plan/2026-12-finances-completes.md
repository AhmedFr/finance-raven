# Plan : de la caisse micro à toutes les finances

Date : 2026-12-08 · Statut : validé le 2026-12-10 · Suit le lot Bascule (PR #1).

## 1. Objectif

Aujourd'hui finance-raven répond à une question : combien garder pour l'URSSAF et les impôts. Le but est qu'il réponde à toutes les questions d'argent d'un indépendant, pro et perso ensemble :

- Combien j'ai vraiment, une fois les impôts dus retirés ?
- Où en sont mes caisses (précaution, projets, achat immobilier) ?
- Est-ce que je tiens mon budget ce mois-ci ?
- Que vaut mon patrimoine, et comment il évolue ?
- Qu'est-ce que je dois payer, et quand ?
- Est-ce que ma micro est en règle, et quand faut-il en sortir ?

## 2. Principes

1. **Les lignes bancaires sont la source de vérité.** Tout ce qui est réel (encaissements, dépenses, soldes, paiements d'impôts) vient des relevés importés. La saisie à la main reste possible pour ce qu'aucun relevé ne montre.
2. **Pas d'agrégateur bancaire.** L'utilisateur dépose ses fichiers exportés (CSV, OFX, puis PDF).
3. **Une caisse est une affectation, pas un compte.** L'argent reste sur les vrais comptes ; les caisses disent à quoi il sert. L'argent non affecté est toujours visible.
4. **Pro et perso séparés, vus ensemble.** Chaque compte est marqué pro ou perso. Les virements entre ses propres comptes ne sont ni des revenus ni des dépenses.
5. **Deux modes, un seul code.** Le mode local actuel (sans compte, sans serveur) reste en ligne pour tout le monde. Le mode instance ajoute un serveur que chacun héberge pour soi : données sur plusieurs appareils, relevés et justificatifs stockés, notifications.
6. **Calculs dans `domain/`, purs et testés**, partagés entre le navigateur et le serveur.

## 3. Navigation cible

Barre latérale sur ordinateur, dock de 4 onglets + « Plus » sur mobile.

| Section | Pages |
|---|---|
| Vue d'ensemble | Tableau de bord, Échéances |
| Pro | Encaissements, URSSAF, Seuils, Bascule, Contrôle |
| Perso | Budget, Dettes |
| Caisses | Caisses, Règle de répartition |
| Patrimoine | Comptes, Évolution |
| Impôts | URSSAF, impôt sur le revenu, CFE, impôt sur les sociétés après la bascule |
| Données | Import, Transactions, Justificatifs, Sauvegarde, Réglages |

## 4. Modèle de données (nouveautés)

```ts
interface Account {
  id: string;
  bank: string;
  label: string;
  currency: Currency;
  scope: "pro" | "perso";
  kind: "courant" | "epargne" | "investissement";
  openingBalance: { date: string; amount: number } | null;
}

interface Statement {
  id: string;
  accountId: string;
  fileName: string;
  sha256: string;
  periodStart: string;
  periodEnd: string;
  importedAt: string;
}

interface Transaction {
  id: string;
  accountId: string;
  statementId: string | null;
  date: string;
  amount: number;
  currency: Currency;
  rawLabel: string;
  counterparty: string | null;
  fingerprint: string;
  categoryId: string | null;
  transferPairId: string | null;
  entryId: string | null;
  taxPaymentRef: string | null;
}

interface BalanceSnapshot { accountId: string; date: string; amount: number; source: "releve" | "saisie"; }

interface Category { id: string; label: string; scope: "pro" | "perso"; monthlyTarget: number | null; }
interface CategoryRule { id: string; match: string; categoryId: string; priority: number; }

interface Envelope {
  id: string;
  label: string;
  goal: number | null;
  targetDate: string | null;
  accountId: string | null;
  priority: number;
  kind: "reserve_fiscale" | "vie_courante" | "epargne";
}

interface Allocation { id: string; envelopeId: string; date: string; amount: number; transactionId: string | null; }

interface SplitRule {
  steps: Array<
    | { kind: "percent_of_gross"; envelopeId: string; percent: number }
    | { kind: "fixed"; envelopeId: string; amount: number }
    | { kind: "remainder"; shares: Array<{ envelopeId: string; percent: number; capAtGoal: boolean }> }
  >;
}

interface Asset { id: string; label: string; valueHistory: Array<{ date: string; amount: number }>; }
interface Debt { id: string; creditor: string; amount: number; repayments: Array<{ date: string; amount: number }>; }
```

Montants en devise d'origine ; la conversion en euros utilise le taux de référence de la BCE du jour (récupéré par le serveur, saisi ou par défaut en mode local), comme les encaissements actuels.

## 5. Import des relevés

Chaîne : **lire le fichier → normaliser → dédoublonner → repérer les virements internes → catégoriser → rapprocher.**

- **Lecteurs par banque**, construits et testés sur de vrais fichiers fournis par l'utilisateur. Les fichiers réels ne sont **jamais** commités : les tests utilisent des copies anonymisées (montants et libellés inventés, mêmes colonnes). Premières banques : Wise, Revolut, LCL, Indy. Format inconnu : écran de correspondance des colonnes, mémorisé par banque.
- **Dédoublonnage** par empreinte (compte, date, montant, libellé normalisé, rang dans la journée). Réimporter un relevé qui chevauche le précédent ne crée aucun doublon.
- **Virements internes** : une sortie sur un compte et une entrée du même montant (ou de sa conversion) sur un autre compte à quelques jours près forment une paire. La paire n'est ni un revenu ni une dépense.
- **Catégories** par règles (« libellé contient X → catégorie Y »), créées en un geste depuis une transaction. Une catégorisation par IA pourra venir plus tard, en option, parce qu'elle envoie des libellés bancaires à un fournisseur.
- **Rapprochement** :
  - une entrée pro qui correspond à un encaissement prévu ou projeté le passe en « reçu », avec la vraie date et le vrai montant ;
  - un paiement à l'URSSAF, aux impôts ou de CFE coche l'échéance « payée » ;
  - un remboursement de dette met à jour la dette.
- **Soldes** : chaque relevé donne un solde de fin ; sinon le solde est recalculé depuis un solde d'ouverture.
- Le fichier d'origine est gardé avec son empreinte (mode instance) : c'est la pièce justificative.

## 6. Caisses et règle de répartition

- Caisses par défaut proposées à la configuration : réserve fiscale, vie courante, précaution, projets, achat immobilier. Toutes modifiables.
- **Règle de répartition** appliquée à chaque encaissement pro reçu, dans l'ordre :
  1. un pourcentage du brut vers la réserve fiscale ;
  2. un montant fixe vers la vie courante ;
  3. le reste réparti en pourcentages entre les caisses d'épargne, une caisse pleine passant sa part aux suivantes.
- À l'arrivée d'un paiement, l'app propose la répartition et la liste des virements à faire entre comptes. L'utilisateur valide ou corrige.
- La réserve fiscale se vide quand un paiement URSSAF ou d'impôt est rapproché. Son niveau est comparé à ce qui est vraiment dû (calcul existant) : trop bas, alerte.
- Vue : objectif, montant, progression, date prévue d'atteinte au rythme actuel, argent non affecté.

## 7. Budget perso

- Catégories perso avec un objectif mensuel, et un total cible du mois.
- Réel du mois depuis les transactions perso catégorisées, comparé à l'objectif ; moyenne sur 3 et 12 mois.
- Transactions non catégorisées mises en avant pour les traiter en quelques gestes.
- Dettes : montant dû, remboursements rapprochés, reste.

## 8. Patrimoine et tableau de bord

- **Patrimoine net** = soldes des comptes en euros + biens saisis − dettes − impôts dus non payés.
- Courbe mensuelle depuis les soldes.
- **Tableau de bord** :
  - disponible réel (soldes moins réserve fiscale et caisses affectées) ;
  - budget du mois ;
  - progression des caisses ;
  - prochaines échéances ;
  - alertes (relevé manquant, réserve trop basse, seuil, activité non déclarée).

## 9. Impôts réunis

Une section qui regroupe ce qui existe déjà et le complète : URSSAF (déclarations, paiements rapprochés), impôt sur le revenu du foyer (barème, parts, autres revenus), CFE, et après la bascule l'impôt sur les sociétés et la fiscalité des dividendes (moteur du simulateur Bascule).

## 10. Contrôle et notifications

- Page **Contrôle** :
  - livre des recettes complet et exportable ;
  - encaissements rapprochés d'une ligne bancaire ;
  - compte dédié ;
  - déclarations tracées avec preuve de dépôt ;
  - déclaré = calculé ;
  - pièces conservées avec empreinte ;
  - journal des modifications ;
  - dossier zip.
- **Notifications** (mode instance) :
  - échéances ;
  - paiement attendu non reçu ;
  - relevé du mois non importé ;
  - réserve trop basse ;
  - seuils ;
  - résumé hebdomadaire en option.
- Canaux : Web Push sur la PWA installée, e-mail en secours.

## 11. Architecture et hébergement

```
apps/web       l'app actuelle (Vite, React), adaptateur de stockage local ou API
apps/server    API Hono sur Node, Postgres + Drizzle, tâches planifiées, envoi des notifications
packages/domain   calculs purs, lecteurs de relevés compris
packages/schema   types et schémas zod partagés
```

- Une image Docker. Déploiement d'abord sur un hébergeur managé, puis sur un VPS avec Dokploy sans changer l'image.
- Un seul compte par instance : passkey et mot de passe de secours.
- Sauvegarde quotidienne chiffrée de la base et des fichiers hors de la machine ; une restauration testée avant d'y mettre de vraies données.
- Passage du mode local au mode instance : import de la sauvegarde JSON existante.

## 12. Lots

Chaque lot est une PR qui laisse l'app publique intacte, CI verte, avec une preuve exécutée et la carte des features mise à jour.

| Lot | Contenu | Critère de fin |
|---|---|---|
| M0 Dépenses | achats et abonnements à tarifs datés (changement de formule, résiliation), pro et perso, en mode local ; les dépenses pro alimentent les charges de la Bascule | un achat et un changement de formule saisis en moins d'une minute chacun ; le coût mensuel à venir et les charges par défaut du simulateur en tiennent compte |
| M1 Socle | monorepo, `packages/domain`, serveur, auth, base, adaptateur de stockage, image Docker, déploiement, import de la sauvegarde | l'app en mode instance montre les mêmes chiffres que le mode local après import de la sauvegarde, sur ordinateur et iPhone |
| M2 Relevés | comptes, lecteurs Wise, Revolut, LCL, Indy, dédoublonnage, virements internes, taux BCE, soldes, rapprochement des encaissements et des paiements d'impôts | un mois de relevés des 4 banques importé en moins de 2 minutes ; zéro doublon à la réimportation ; l'encaissement du mois passe en « reçu » sans saisie |
| M3 Caisses | caisses, règle de répartition, proposition de virements, réserve fiscale reliée aux paiements | à l'arrivée d'un paiement, la répartition proposée correspond à la règle à l'euro près |
| M4 Budget | catégories, règles, budget du mois, dettes | 90 % des transactions perso du mois catégorisées automatiquement après un mois de règles |
| M5 Patrimoine et tableau de bord | patrimoine net, courbe, tableau de bord, nouvelle navigation | le patrimoine net du tableau de bord égale la somme des soldes des relevés moins les dettes et impôts dus |
| M6 Contrôle et notifications | page Contrôle, journal des modifications, Web Push et e-mail | une notification d'échéance et une de relevé manquant reçues sur un iPhone, en vrai |

Ordre : M0 → M1 → M2 → M3 → M4 → M5 → M6. M3 et M4 peuvent avancer en parallèle une fois M2 fusionné. M0 a été avancé le 2026-12-10 pour saisir les dépenses sans attendre le serveur ; M4 reprendra ses données (catégories, achats, abonnements) et les rapprochera des transactions.

## 13. Risques

- **Formats de relevés** qui changent sans prévenir : un lecteur par banque, testé sur des copies anonymisées, et l'écran de correspondance en secours.
- **Données sensibles** sur un serveur : un seul utilisateur, accès par passkey, sauvegardes chiffrées, aucun fichier réel dans le dépôt.
- **Périmètre** : chaque lot doit servir seul. Pas de lot suivant tant que le précédent n'est pas utilisé avec de vraies données pendant au moins une semaine.
- **Règles fiscales** : chaque taux avec sa source et sa date de vérification, comme dans Bascule.

## 14. Choix retenus (2026-12-10)

1. **Factures** : pas de facturation dans finance-raven. L'import des factures d'un outil externe viendra plus tard, hors de ces lots.
2. **Hébergement** : le mode instance tourne d'abord en local avec Docker Compose (serveur, Postgres, boîte mail de test). Le déploiement sur un hébergeur ou sur le VPS avec Dokploy se fait quand l'hébergeur est choisi, avec la même image.
3. **Notifications** : Web Push et e-mail (SMTP configurable). Pas de Discord.
4. **Biens et placements** : saisie à la main, valeur datée.
5. **Rythme** : les lots s'enchaînent sans attendre une semaine d'usage réel entre deux ; l'utilisateur teste l'app complète à la fin, puis on itère.
6. **Lecteurs de relevés** : construits d'après les formats d'export publics des banques et marqués « à confirmer » tant qu'ils n'ont pas été testés sur un vrai fichier ; l'écran de correspondance des colonnes couvre les écarts.
