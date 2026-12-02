export const PASSWORD = Bun.env.ATELIER_PASSWORD ?? "";
export const SYNC = (Bun.env.SHOPIFY_SYNC ?? "false") === "true";
export const STATUTS = ["reçu", "diagnostic", "devis envoyé", "en commande", "en attente de pièce", "à faire", "en réparation", "prêt", "récupéré"];
export const MAGASINS = ["Amiens", "Rouen"];
export const ESSAIS_MAX = 5;
export const BLOCAGE_MS = 5 * 60_000;
export const CONSIGNES = ["upsell", "offre", "fidelite", "autre"];
export const AVIS_DELAI_HEURES = 24;

// Offre anniversaire du compte (révision) : prix en centimes.
export const ANNIV_PRIX_CENTS = 3990;
