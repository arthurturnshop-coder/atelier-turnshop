import { app } from "../app";
import { sql } from "../db";
import { AppError, clean, exigeResponsable } from "../util";

// ---------- Espace process et bonnes pratiques : pages lisibles par toute l'équipe, modifiables par admin/responsable ----------
await sql`CREATE TABLE IF NOT EXISTS process_pages (id SERIAL PRIMARY KEY, titre TEXT NOT NULL, categorie TEXT NOT NULL DEFAULT 'Général', contenu TEXT NOT NULL DEFAULT '', ordre INT NOT NULL DEFAULT 100, maj_le TIMESTAMPTZ NOT NULL DEFAULT now(), maj_par TEXT)`;

const DEPART: [string, string, string, string][] = [
  ["Ouverture du magasin", "Ouverture et clôture", "# Avant d'ouvrir\n- [ ] Allumer les postes, l'imprimante à tickets et le TPE\n- [ ] Ouvrir la caisse dans le logiciel (Dashboard > Caisse)\n- [ ] Lire les consignes du jour et la to-do du Dashboard\n- [ ] Regarder le planning du jour : qui répare quoi, les rendez-vous, les chantiers en retard\n- [ ] Vérifier les colis et pièces arrivés (onglet Commandes)\n# Ambiance\n- [ ] Magasin rangé, vitrine propre, trottinettes de démo chargées", ""],
  ["Fermeture et clôture de caisse", "Ouverture et clôture", "# Clôture\n- [ ] Terminer les encaissements en cours\n- [ ] Compter les espèces et faire la clôture dans le logiciel (ticket Z)\n- [ ] Vérifier que les écarts sont expliqués\n- [ ] Mettre les espèces à déposer de côté pour la banque\n# Magasin\n- [ ] Cocher la to-do récurrente de fin de journée\n- [ ] Mettre les trottinettes de clients en sécurité, brancher les chargeurs prévus\n- [ ] Éteindre, fermer à clé\nLa caisse de la veille doit être fermée avant de pouvoir vendre le lendemain.", ""],
  ["Prendre en charge une trottinette", "Atelier", "# Réception\n1. Chercher le client (nom, téléphone, email). S'il n'existe pas, le créer.\n2. Créer la prise en charge : panne décrite avec les mots du client, état de la trottinette, remarques (rayures, accessoires laissés).\n3. Le numéro de série n'est pas obligatoire à la prise en charge.\n4. Dire au client le délai annoncé et qu'il recevra un devis avant toute dépense.\n# Ensuite\n- Planifier la réparation dans le planning (glisser la carte, elle se programme à ton nom).\n- Ranger la trottinette à l'emplacement prévu et noter le numéro de prise en charge dessus.", ""],
  ["Faire un devis", "Atelier", "# Construire le devis\n- Ajouter d'abord les prestations (main-d'œuvre), puis les produits dessous.\n- Chercher les pièces par nom ou code-barres. Si la pièce n'est pas en stock, la commander depuis le devis.\n- Utiliser les remises prévues (plusieurs prestations, offres) plutôt que d'inventer un prix.\n# Envoi\n- Envoyer le devis par email : le client peut le voir et l'accepter en ligne.\n- Ne pas démarrer une réparation chère sans accord du client.\n# Rendez-vous manqué\n- Si le client ne vient pas à son rendez-vous, 5 € sont facturés (blocage du créneau).", ""],
  ["Planifier et suivre une réparation", "Atelier", "- Les cartes non planifiées se glissent dans le planning : elles prennent ton nom par défaut, tu peux changer de technicien en les déplaçant dans sa colonne.\n- Les chantiers en retard apparaissent à gauche : les replanifier le jour même.\n- Mettre le statut à jour au fil de l'eau (en cours, en attente de pièce, prêt).\n- Pièce arrivée : la réparation reprend, le client est prévenu si l'envoi automatique est activé.\n- Quand c'est terminé, passer en « prêt » : le client est prévenu et le gardiennage commence à compter.", ""],
  ["Remettre la trottinette et facturer", "Atelier", "1. Vérifier que le devis est à jour (tout ce qui a été fait est dessus).\n2. Facturer depuis la prise en charge : les lignes arrivent dans le panier de la caisse.\n3. Encaisser (voir « Encaisser une vente »).\n4. Essayer la trottinette avec le client, expliquer ce qui a été fait.\n5. Passer la réparation en « récupéré ».\n# Gardiennage\n- Passé le délai de gardiennage, le client est relancé si l'envoi automatique est activé. Dans l'espace client, le gardiennage s'affiche en rouge : venir la chercher au plus vite.", ""],
  ["Vendre une trottinette", "Caisse et ventes", "# Règles à ne jamais oublier\n- Le numéro de série est obligatoire à la vente d'une trottinette (caisse comme devis) : il sert à la garantie.\n- Le client doit être choisi : la garantie est liée à son compte.\n- Vérifier le numéro de série directement sur le cadre, ne pas le recopier d'une boîte.\n# Étapes\n1. Scanner la carte du client ou le chercher.\n2. Ajouter la trottinette et les accessoires.\n3. Saisir le numéro de série dans « Enregistrer un véhicule ».\n4. Encaisser.", ""],
  ["Encaisser une vente", "Caisse et ventes", "1. Identifier le client (carte, email ou téléphone) pour la fidélité : 100 € dépensés = 5 € offerts.\n2. Vérifier les offres et cadeaux proposés par la caisse.\n3. Choisir le moyen de paiement (boutons « Tout en carte / espèces / virement » ou montants séparés).\n4. Celui qui encaisse tape SON mot de passe dans le champ au-dessus du bouton Encaisser : la vente est enregistrée à son nom.\n5. Remettre le ticket ou l'envoyer par email.\n# À ne pas faire\n- Ne jamais encaisser avec le mot de passe d'un collègue.\n- Ne jamais mettre une vente sur un autre moyen de paiement que celui réellement utilisé.", ""],
  ["Garantie et SAV", "Clients et service", "# Retrouver vite la garantie\n- Rechercher le numéro de série dans la recherche : on voit le propriétaire, la date de vente et la facture.\n- Le numéro figure aussi sur la fiche client et sur le ticket Z du jour de la vente.\n# Traiter\n1. Vérifier que la panne est couverte (date de vente, type de panne).\n2. Faire la prise en charge et préciser dans la panne que c'est une garantie.\n3. Si le fournisseur doit intervenir, cliquer « Demande faite au fournisseur » : une relance revient dans la to-do.\n# Changement de propriétaire\n- Si un client récupère la trottinette d'un autre, la transférer sur son compte (fiche de la trottinette > transférer).", ""],
  ["Avis Google et fidélisation", "Clients et service", "- Demander un avis Google aux clients satisfaits : le QR code est au bas du ticket de caisse.\n- L'envoi automatique d'une demande d'avis après encaissement peut être activé dans Paramètres.\n- Proposer systématiquement la carte de fidélité : un client identifié, c'est de la fidélité gagnée.\n- Répondre aux avis, bons ou mauvais, avec courtoisie, dans les 48 h.", ""],
  ["Bonnes pratiques de l'équipe", "Général", "- Accueillir le client dans les 30 secondes, même si on est occupé : un « bonjour, je suis à vous dans 2 minutes » suffit.\n- Chaque mot de passe est personnel et ne se prête pas.\n- Écrire dans le chat interne plutôt que dans des groupes perso : tout le monde voit l'info.\n- Un doute sur un prix, une garantie ou une remise : demander au responsable avant de promettre.\n- Un bug ou une idée pour le logiciel : l'ampoule 💡 en haut, c'est fait pour ça.\n- Atelier propre en fin de journée : outils rangés, pièces étiquetées, déchets triés.", ""],
];
const [{ n }] = (await sql`SELECT count(*)::int AS n FROM process_pages`) as any[];
if (!n) { let o = 10; for (const [t, c, ct] of DEPART) await sql`INSERT INTO process_pages (titre, categorie, contenu, ordre, maj_par) VALUES (${t}, ${c}, ${ct}, ${o += 10}, 'Départ')`; }

await sql`INSERT INTO process_pages (titre, categorie, contenu, ordre, maj_par) SELECT ${"Installer l'imprimante à tickets de caisse"}, 'Installation', ${`# Avant de commencer
- Brancher l'imprimante à tickets (USB, ou réseau si elle a un câble Ethernet) et l'allumer. Mettre un rouleau de papier thermique 80 mm.
- Noter la marque et le modèle (étiquette sous l'imprimante) : Epson TM-T20 / T88, Star, Xprinter, etc.
- Ne pas brancher en USB avant d'avoir installé le driver si la notice le demande.
# Windows
1. Télécharger le driver sur le site de la marque (Epson : « Epson Advanced Printer Driver » ; Star : « Star TSP100 / Star Printer Software » ; Xprinter : driver « XP-80 » ou équivalent), en choisissant Windows.
2. Lancer l'installateur, puis brancher l'imprimante quand il le demande. Choisir le port USB (ou l'adresse IP en réseau).
3. Paramètres > Bluetooth et appareils > Imprimantes : vérifier qu'elle apparaît, puis « Imprimer une page de test ».
4. Clic droit sur l'imprimante > Options d'impression : papier 80 mm (rouleau), marges à 0, coupe du papier « en fin de document ».
5. La mettre en imprimante par défaut sur ce poste pour que le ticket sorte direct.
# Apple (Mac)
1. Télécharger le driver macOS de la marque (même sites que ci-dessus, onglet macOS) et l'installer.
2. Réglages Système > Imprimantes et scanners > « + » : choisir l'imprimante dans la liste (USB ou IP). Si le driver de la marque n'apparaît pas, sélectionner dans « Utiliser » le driver installé.
3. Imprimer une page de test depuis TextEdit pour vérifier.
4. Dans les réglages de l'imprimante : format de papier 80 mm, marges à 0.
# Utiliser avec FS by TURN Shop
- Le ticket de caisse et le ticket de prise en charge sortent en 80 mm. Dans la fenêtre d'impression du navigateur, choisir l'imprimante à tickets, échelle 100 %, marges « Aucune », en-têtes et pieds de page décochés.
- Pour ne plus changer d'imprimante à chaque fois : la mettre par défaut sur le poste.
# En cas de problème
- Rien ne sort : vérifier le câble, le papier, le capot bien fermé, et que l'imprimante choisie n'est pas « Enregistrer en PDF ».
- Ticket coupé ou trop petit : refaire les réglages papier 80 mm, marges à 0, échelle 100 %.
- Caractères bizarres : réinstaller le driver de la marque (et pas un driver « générique »).`}, 5, 'Départ' WHERE NOT EXISTS (SELECT 1 FROM process_pages WHERE titre = ${"Installer l'imprimante à tickets de caisse"})`;
await sql`CREATE TABLE IF NOT EXISTS process_pj (id SERIAL PRIMARY KEY, page_id INT NOT NULL, nom TEXT NOT NULL, mime TEXT NOT NULL, data BYTEA NOT NULL, cree_le TIMESTAMPTZ NOT NULL DEFAULT now())`;
const PJ_MIMES = ["application/pdf", "image/jpeg", "image/png", "image/webp", "image/gif", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"];
// Onglets de la page Process : procédures, bible du réparateur (tutos), documents, messages types.
await sql`ALTER TABLE process_pages ADD COLUMN IF NOT EXISTS type TEXT NOT NULL DEFAULT 'proc'`;
await sql`ALTER TABLE process_pages ADD COLUMN IF NOT EXISTS meta JSONB NOT NULL DEFAULT '{}'::jsonb`;
const TYPES = ["proc", "tuto", "doc", "sms"];
const META = ["modeles", "duree", "niveau", "outils", "video", "description"];

app.get("/api/process", async (c) => {
  const rows = (await sql`SELECT id, type, meta, titre, categorie, contenu, ordre, maj_le, maj_par FROM process_pages ORDER BY ordre, id`) as any[];
  const pjs = (await sql`SELECT id, page_id, nom FROM process_pj ORDER BY id`) as any[];
  return c.json(rows.map((r) => ({ pjs: pjs.filter((p) => p.page_id === r.id).map((p) => ({ id: p.id, nom: p.nom })), id: r.id, type: r.type || "proc", meta: typeof r.meta === "string" ? JSON.parse(r.meta || "{}") : (r.meta ?? {}), titre: r.titre, categorie: r.categorie, contenu: r.contenu, majLe: r.maj_le, majPar: r.maj_par })));
});

app.post("/api/process/enregistrer", async (c) => {
  exigeResponsable(c);
  const b = await c.req.json().catch(() => ({}));
  const type = TYPES.includes(b.type) ? b.type : "proc";
  const titre = clean(b.titre, 120), categorie = clean(b.categorie, 60) || (type === "proc" ? "Général" : ""), contenu = String(b.contenu ?? "").slice(0, 20000);
  const meta: Record<string, string> = {};
  for (const k of META) { const v = clean(b.meta?.[k], k === "description" ? 300 : 200); if (v) meta[k] = v; }
  if (!titre) throw new AppError(400, "Donne un titre.");
  const u = c.get("user") as any;
  if (Number(b.id) > 0) {
    const [r] = (await sql`UPDATE process_pages SET type = ${type}, meta = ${JSON.stringify(meta)}::jsonb, titre = ${titre}, categorie = ${categorie}, contenu = ${contenu}, maj_le = now(), maj_par = ${u.prenom} WHERE id = ${Number(b.id)} RETURNING id`) as any[];
    if (!r) throw new AppError(404, "Page introuvable.");
    return c.json({ id: r.id, message: "Page enregistrée." });
  }
  const [{ m }] = (await sql`SELECT COALESCE(max(ordre), 0)::int AS m FROM process_pages`) as any[];
  const [r] = (await sql`INSERT INTO process_pages (type, meta, titre, categorie, contenu, ordre, maj_par) VALUES (${type}, ${JSON.stringify(meta)}::jsonb, ${titre}, ${categorie}, ${contenu}, ${m + 10}, ${u.prenom}) RETURNING id`) as any[];
  return c.json({ id: r.id, message: "Page créée." });
});

app.post("/api/process/supprimer", async (c) => {
  exigeResponsable(c);
  const b = await c.req.json().catch(() => ({}));
  await sql`DELETE FROM process_pj WHERE page_id = ${Number(b.id)}`;
  await sql`DELETE FROM process_pages WHERE id = ${Number(b.id)}`;
  return c.json({ message: "Page supprimée." });
});

app.post("/api/process/pj", async (c) => {
  exigeResponsable(c);
  const b = await c.req.json().catch(() => ({}));
  const [pg] = (await sql`SELECT id FROM process_pages WHERE id = ${Number(b.pageId)}`) as any[];
  if (!pg) throw new AppError(404, "Page introuvable.");
  const ext = String(b.nom ?? "").toLowerCase().split(".").pop() ?? "";
  const parExt: Record<string, string> = { pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };
  const mime = String(b.mime ?? "").toLowerCase() || parExt[ext] || "";
  if (!PJ_MIMES.includes(mime)) throw new AppError(400, "Format accepté : PDF, Word, Excel ou photo (JPG, PNG, WEBP, GIF).");
  const data = Buffer.from(String(b.data ?? ""), "base64");
  if (!data.length) throw new AppError(400, "Fichier vide.");
  if (data.length > 4 * 1024 * 1024) throw new AppError(400, "Fichier trop lourd (4 Mo maximum).");
  const [n] = (await sql`SELECT count(*)::int AS n FROM process_pj WHERE page_id = ${pg.id}`) as any[];
  if (n.n >= 10) throw new AppError(400, "10 pièces jointes maximum par page.");
  await sql`INSERT INTO process_pj (page_id, nom, mime, data) VALUES (${pg.id}, ${clean(b.nom, 120) || "pièce jointe"}, ${mime}, ${data})`;
  return c.json({ ok: true });
});
app.post("/api/process/pj/lire", async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const [p] = (await sql`SELECT nom, mime, data FROM process_pj WHERE id = ${Number(b.id)}`) as any[];
  if (!p) throw new AppError(404, "Pièce jointe introuvable.");
  return c.json({ nom: p.nom, mime: p.mime, data: Buffer.from(p.data).toString("base64") });
});
app.post("/api/process/pj/supprimer", async (c) => {
  exigeResponsable(c);
  const b = await c.req.json().catch(() => ({}));
  await sql`DELETE FROM process_pj WHERE id = ${Number(b.id)}`;
  return c.json({ message: "Pièce jointe supprimée." });
});
