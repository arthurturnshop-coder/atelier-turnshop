// Assemble la page HTML (une seule chaîne) à partir des petits morceaux de src/page/.
import { SHELL } from "./page/shell";
import { BASE } from "./page/base";
import { LOGIN } from "./page/login";
import { PROFIL } from "./page/profil";
import { DASHBOARD } from "./page/dashboard";
import { ATELIER } from "./page/atelier";
import { CAISSE } from "./page/caisse";
import { PARAMETRES } from "./page/parametres";
import { ACTIONS } from "./page/actions";
import { RECHERCHE } from "./page/recherche";
import { PLANNING } from "./page/planning";
import { IMPRESSION } from "./page/impression";
import { STATS } from "./page/stats";
import { RETOURS } from "./page/retours";
import { RETOURSSITE } from "./page/retourssite";
import { GARANTIE } from "./page/garantie";
import { REGLES } from "./page/regles";
import { PAYBOX } from "./page/paybox";
import { CREATION } from "./page/creation";
import { cmdClientJs } from "./page/cmdclient";
import { CLIENT } from "./page/client";
import { DEVIS } from "./page/devis";
import { DEPOT } from "./page/depot";
import { COMMANDES } from "./page/commandes";
import { STOCK } from "./page/stock";
import { OCCASION } from "./page/occasion";
import { INVENDUS } from "./page/invendus";
import { COMPTA } from "./page/compta";
import { MAITRES } from "./page/maitres";
import { CHAT } from "./page/chat";
import { BANQUE } from "./page/banque";
import { DEFI } from "./page/defi";
import { PROCESS } from "./page/process";
import { MARKETING } from "./page/marketing";
import { EQUIPE } from "./page/equipe";
import { CHECKLIST } from "./page/checklist";
import { VACANCES } from "./page/vacances";

// L'ordre compte : c'est l'ordre d'exécution du script dans le navigateur.
export const HTML = [
  SHELL, BASE, LOGIN, PROFIL, DASHBOARD, ATELIER, CAISSE, PARAMETRES, ACTIONS, RECHERCHE, COMMANDES, STOCK, OCCASION, INVENDUS, COMPTA, MAITRES, PLANNING, IMPRESSION, STATS, RETOURS, RETOURSSITE, GARANTIE, REGLES, PAYBOX, CREATION, CLIENT, DEVIS, DEPOT, CHAT, BANQUE, DEFI, PROCESS, MARKETING, EQUIPE, CHECKLIST, VACANCES, cmdClientJs,
  "viewRestore();render();viewRestoreOpen();",
  "</script></body></html>",
].join("\n");
