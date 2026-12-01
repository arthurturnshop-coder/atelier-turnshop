// Checklist des modifications, de la plus ancienne (haut) à la plus récente (BAS).
// À chaque nouvelle modif : ajouter une entrée EN BAS de ce tableau.
export type Modif = { id: string; date: string; titre: string; ou: string; detail: string };
export const MODIFS: Modif[] = [
  { id: "m001", date: "2026-11-30", titre: "« En attente de validation » en bouton de filtre", ou: "Atelier > boutons du haut", detail: "Plus une colonne du kanban : un bouton de filtre avec compteur." },
  { id: "m002", date: "2026-11-30", titre: "Repday : colonne + case + bouton Express +10 €", ou: "Atelier (colonnes) / fiche réparation", detail: "Colonne Repday, case Repday, bouton « Express +10 € » sur la fiche." },
  { id: "m003", date: "2026-11-30", titre: "Valve tubeless +3,90 € et « faire aussi l'autre pneu »", ou: "Devis d'une fiche > prestation pneu tubeless", detail: "Raccourci +valve et bascule vers la prestation 2 pneus." },
  { id: "m004", date: "2026-11-30", titre: "Commandes Shopify rangées par boutique, n° de commande = n° de facture", ou: "Shopify > Commandes (après un encaissement)", detail: "Tag et emplacement Amiens/Rouen ; le nom de la commande reprend le numéro de facture." },
  { id: "m005", date: "2026-11-30", titre: "Tâches récurrentes privées + onglet Équipe", ou: "Onglet Équipe (code personnel demandé)", detail: "Congés, arrêts maladie avec pièce jointe, heures ; seuls Arthur et Antoine voient les demandes ; pas d'heures pour Arthur/Antoine." },
  { id: "m006", date: "2026-11-30", titre: "Stats des heures de prise en charge et de récupération", ou: "Stats", detail: "Savoir si les gens viennent le matin, le soir, le week-end." },
  { id: "m007", date: "2026-11-30", titre: "Déclarer un véhicule volé", ou: "Page client > fiche du véhicule (uniquement là)", detail: "Bandeau rouge sur les fiches, suivi par numéro de série." },
  { id: "m008", date: "2026-11-30", titre: "Prise en charge : blocs fusionnés", ou: "Création + fiche d'une prise en charge", detail: "Mot de passe, boîte, affaires, Repday à gauche ; description de la panne à droite sur toute la hauteur." },
  { id: "m009", date: "2026-11-30", titre: "État à l'arrivée en liste déroulante", ou: "Prise en charge", detail: "Liste des états possibles." },
  { id: "m010", date: "2026-11-30", titre: "Gros bouton « Ouvrir la caisse » descend au formulaire", ou: "Caisse / clôture", detail: "Le clic fait défiler jusqu'au formulaire d'ouverture." },
  { id: "m011", date: "2026-11-30", titre: "Acompte avec plusieurs moyens de paiement", ou: "Fiche > Paiements de la réparation", detail: "« Ajouter et payer le reste avec un autre moyen » (carte + espèces…)." },
  { id: "m012", date: "2026-11-30", titre: "Caisse : le total suit le prix/quantité, tag Prix manuel", ou: "Caisse", detail: "Changer un montant met à jour le total et pose le tag Prix manuel." },
  { id: "m013", date: "2026-11-30", titre: "Stock : même prix partout, l'autre boutique en lecture seule", ou: "Stock", detail: "Modifier un prix l'applique à Amiens et Rouen ; chacun voit l'autre stock sans pouvoir le modifier." },
  { id: "m014", date: "2026-12-01", titre: "Recherche client sans résultat : formulaire pré-rempli", ou: "Prise en charge > Client", detail: "Numéro tapé + Entrée/Chercher sans compte : le nouveau client s'ouvre avec le numéro dans Téléphone." },
  { id: "m015", date: "2026-12-01", titre: "Le ticket de prise en charge sort à l'acompte", ou: "Création d'une prise en charge puis fiche > Encaisser", detail: "Plus de ticket à la création ; il s'imprime quand l'acompte est encaissé. Bandeau orange tant que ce n'est pas fait." },
  { id: "m016", date: "2026-12-01", titre: "Affaires laissées : texte libre pour « Autre »", ou: "Prise en charge (création et fiche véhicule)", detail: "Cocher Autre fait apparaître un champ texte." },
  { id: "m017", date: "2026-12-01", titre: "Bouton Repday sur chaque réparation de la page client", ou: "Page client > réparations", detail: "« ⚡ Ajouter Repday » / « Repday ✓ (retirer) »." },
  { id: "m018", date: "2026-12-01", titre: "Colonnes sans doublon + couleurs", ou: "Atelier > Tout", detail: "Une prise en charge = une seule colonne. Repday rouge, À faire vert, Sous garantie violet." },
  { id: "m019", date: "2026-12-01", titre: "Bloc « À commander » séparé de « En commande »", ou: "Atelier > Tout et bouton 🛒 À commander", detail: "Pièces dans le panier mais pas encore commandées chez le fournisseur." },
  { id: "m020", date: "2026-12-01", titre: "Case Repday bien visible dans la prise en charge", ou: "Prise en charge (création et fiche véhicule)", detail: "Encadré rouge avec grande case à cocher." },
  { id: "m021", date: "2026-12-01", titre: "Téléphone sans le 0 initial corrigé automatiquement", ou: "Création client / modification du profil", detail: "712345678 devient 0712345678, +33 6… devient 06…." },
  { id: "m022", date: "2026-12-01", titre: "Code secret : plus de pré-remplissage par le navigateur", ou: "Écran « Poste verrouillé » et « Qui encaisse ? »", detail: "Le champ du code 3 chiffres n'est plus un champ mot de passe." },
  { id: "m023", date: "2026-12-01", titre: "Cette checklist", ou: "Bouton ✅ en haut à droite (admin)", detail: "Chaque modif est ajoutée en bas de la liste ; tu coches quand tu as vérifié." },
  { id: "m024", date: "2026-12-01", titre: "Prise en charge : choisir la planification (Repday, demain, 3 jours, semaine)", ou: "Création d'une prise en charge, fiche du véhicule, fiche réparation (« Prévue pour »)", detail: "Liste : Repday aujourd'hui, Demain, Dans 3 jours, Cette semaine, Semaine prochaine. Choisir « aujourd'hui » coche Repday. La date s'affiche en étiquette 📅 sur le ticket de l'atelier et reste modifiable sur la fiche." },
];
