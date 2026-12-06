'use strict';
/* Échange de clés TLS post-quantique (hybride X25519 + ML-KEM-768, standard NIST FIPS 203) pour toutes les connexions
   sortantes du Node de l'app : fetch, https, wss (site overlay.rscast.fr, thèmes, salle de contrôle, studio…).
   Le réseau Chromium (fenêtres de l'app) le fait déjà de lui-même ; le Node embarqué d'Electron sait le faire mais ne
   le propose pas par défaut. X25519 et les courbes NIST restent proposés en secours pour les serveurs qui ne gèrent
   pas encore le post-quantique (la connexion se fait alors comme avant).
   Chargé en tout premier (electron/main.js et server.js), avant toute connexion. Appliqué seulement si la bibliothèque
   TLS connaît le groupe : sinon toutes les connexions échoueraient (ex. « node server.js » avec un Node dont l'OpenSSL
   est antérieur à 3.5). */
const tls = require('tls');

const PQ_GROUPS = 'X25519MLKEM768:X25519:P-256:P-384';
let enabled = false;
try {
  tls.createSecureContext({ ecdhCurve: PQ_GROUPS });   // lève une erreur si un des groupes est inconnu
  tls.DEFAULT_ECDH_CURVE = PQ_GROUPS;
  enabled = true;
} catch { /* bibliothèque TLS sans ML-KEM : on garde le réglage d'origine */ }

module.exports = { enabled, groups: tls.DEFAULT_ECDH_CURVE };
