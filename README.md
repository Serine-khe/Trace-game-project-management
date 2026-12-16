# TRACE · un jeu d'enquête en SQL, construit en microservices

**TRACE** est un jeu d'enquête policière : Algérie, 1986. Le joueur est assis à un bureau
d'inspecteur, lit le dossier, interroge les archives de la police **en SQL**, réunit les
preuves dans son carnet et désigne le coupable. Le jeu est en **français et en anglais**.

**Jouer en ligne : https://trace-game.spaincentral.cloudapp.azure.com**
(toute l'architecture microservices tourne sur un serveur Azure ; créez un compte joueur
pour commencer). Le jeu est conçu pour un ordinateur ou une tablette à l'horizontale.

Projet de groupe pour deux modules : **Web Avancée et Microservices** (WAMS) et
**Gestion de projet**.

**Équipe :** BENFATTOUM Meriem Salsabil · KHEDDACHE Serine Rouaida · SALMI Meriem ·
LAMARA MED Neila · ISSAAD Aya · HASSINE Imane

**Documents :**
[rapport technique (PDF)](docs/report/report.pdf) ·
[guide de déploiement sur 5 PC (PDF)](docs/guide-deploiement/guide.pdf) ·
[déploiement multi-serveurs](docs/DEPLOYMENT.md)

---

## Les enquêtes

Sept niveaux, du plus simple au plus difficile. Chaque niveau s'ouvre quand le précédent est résolu.

| Niveau | Enquête |
|---|---|
| 0 | Le plateau de baklawa (tutoriel) |
| 1 | L'argent du match |
| 2 | Le fantôme de Dar El Yasmine |
| 3 | Les bijoux d'Ath Yenni |
| 4 | La table 9 |
| 5 | La fausse liste |
| 6 | Le dossier du Rhumel : certaines tables dépendent du badge de l'inspecteur |

Les requêtes deviennent plus riches d'un niveau à l'autre : filtres et tris, puis
jointures, regroupements (`GROUP BY`, `COUNT`) et sous-requêtes.

Un indice n'est accordé que si **le serveur** le trouve dans le résultat de la requête :
le navigateur ne reçoit jamais les solutions.

---

## Architecture

Chaque service a un seul rôle et ses propres données.

```
 navigateur ─► Traefik :80 ─┬─► /api/auth ─► auth-service   (comptes, rôles, jetons JWT RS256)
                            ├─► /api/game ─► game-service ×2 (enquêtes, progression, classement)
                            └─► /         ─► frontend        (Next.js)
 game-service ──(tâche SQL)──► RabbitMQ ──► query-worker ×2 (exécute le SQL du joueur, en lecture seule)
 chaque service ──(inscription + santé)──► Consul ◄── Traefik y lit ses routes
 auth-service, game-service ──► PostgreSQL (bases trace_auth et trace_game)
```

| Service | Technologie | Rôle |
|---|---|---|
| `frontend` | Next.js 15, React 19 | Le jeu : bureau, terminal SQL, carnet, page enseignant |
| `auth-service` | Django REST Framework, simplejwt | Inscription, connexion, rôles joueur / enseignant, jetons RS256. Seul à avoir la clé privée |
| `game-service` (×2) | Django REST Framework | CRUD des enquêtes, progression, réponses, classement. Vérifie les jetons avec la clé publique |
| `query-worker` (×2) | Python, SQLGlot, SQLite | Prend les requêtes dans RabbitMQ, les vérifie et les exécute à part |
| Consul | HashiCorp Consul | Annuaire des services et contrôles de santé |
| Traefik | Traefik v3 | Point d'entrée unique, routage et répartition de charge, à partir de Consul |
| RabbitMQ | RabbitMQ 3.13 | File `trace.sql.jobs` (RPC asynchrone, 2 consommateurs) |
| PostgreSQL | PostgreSQL 16 | Une base par service : `trace_auth`, `trace_game` |

**Sécurité du SQL des joueurs** (dans le worker) : une seule instruction `SELECT` (SQLGlot),
base en lecture seule, limite de 2 secondes et de 500 lignes, aucun accès aux données des
utilisateurs, et au niveau 6, un contrôle de droits par table selon le badge.

---

## Lancer le projet

### Tout sur une seule machine (Docker)

Il faut [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
docker compose up -d --build
```

Puis ouvrir **http://localhost**. Compte enseignant : `teacher` / `teacher123`.

| Tableau de bord | Adresse |
|---|---|
| Traefik | http://localhost:8080 |
| Consul | http://localhost:8500 |
| RabbitMQ | http://localhost:15672 (`trace` / `trace`) |

Arrêter : `docker compose down` (ajouter `-v` pour effacer aussi les données).

Sous Windows, si Docker Desktop refuse de démarrer (« The file cannot be accessed by the
system ») : `powershell -ExecutionPolicy Bypass -File scripts\start-docker-windows.ps1`.

### En ligne (serveur Azure)

La version en ligne est la même pile `docker compose`, sur une machine virtuelle Ubuntu
(Azure for Students). Seul ce qui est propre au serveur reste hors du dépôt : le fichier
`.env` (clés secrètes, mot de passe enseignant) et un `docker-compose.override.yml`
(HTTPS par Let's Encrypt dans Traefik, tableaux de bord accessibles seulement par tunnel
SSH, redémarrage automatique des services). Seul le port 443 (et 80, redirigé) est ouvert.

### Un service par ordinateur (5 PC)

Les fichiers `deploy/server-1-gateway.yml` à `deploy/server-5-worker.yml` mettent chaque
partie sur sa propre machine. Pas à pas : [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) et le
[guide pour l'équipe](docs/guide-deploiement/guide.pdf). Vérification :

```powershell
powershell -ExecutionPolicy Bypass -File scripts\check-deployment.ps1 -Gateway <IP du PC 1>
```

### Le jeu seul, sans backend

```bash
npm install
npm run dev        # http://localhost:3000
```

Sans la variable `NEXT_PUBLIC_TRACE_API_URL`, le jeu tourne entièrement dans le navigateur
(SQLite compilé en WebAssembly) : pas de connexion ni de page enseignant. C'est cette
version qui peut être publiée gratuitement sur un hébergeur de sites (Vercel).

---

## Tests

Avec la pile Docker démarrée :

```bash
pip install requests
python backend/tests/e2e.py
```

26 vérifications de bout en bout, à travers Traefik : services inscrits et sains dans
Consul, routes Traefik, inscription et connexion, rôles (un joueur ne peut pas appeler les
routes enseignant), niveaux verrouillés, requête SQL passant par RabbitMQ et partagée entre
les deux workers, écriture refusée, indice falsifié refusé par le serveur, niveau résolu par
l'API, classement, actions de l'enseignant.

Autres vérifications : `npm run typecheck` (TypeScript) et `python scripts/check_levels.py`
(chaque niveau se résout avec ses requêtes, dans SQLite).

---

## Organisation du dépôt

```
src/                    le jeu (Next.js) : écrans, terminal SQL, enquêtes dans src/game/cases/level0..6
backend/
  services/auth/        auth-service (Django)
  services/game/        game-service (Django)
  services/query_worker/  worker RabbitMQ (SQLGlot + SQLite)
  shared/trace_common/  code commun : Consul, moteur de règles, lecture des enquêtes
  case-data/            les enquêtes exportées pour le backend (npx tsx scripts/export-cases.ts)
  tests/e2e.py          tests de bout en bout
deploy/                 un fichier docker compose par serveur, et .env.example
docs/                   rapport, guide de déploiement
scripts/                démarrage de Docker sous Windows, vérification du déploiement, export des enquêtes
Design/                 maquettes, images et documents de conception
docker-compose.yml      toute la pile sur une machine
```

Après toute modification d'une enquête dans `src/game/cases/`, relancer
`npx tsx scripts/export-cases.ts` puis `docker compose up -d --build` pour que le backend
reçoive la nouvelle version.
