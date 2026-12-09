# TRACE · Multi-server deployment

TRACE runs as separate services, each on its own machine. They find each other
through **Consul**, and **Traefik** sends every request to the right machine.
Five PCs are enough. The same code also runs on one machine with
`docker-compose.yml` at the repository root, which is the demo fallback.

| PC | File | Runs | Ports to open |
|----|------|------|---------------|
| 1 · gateway | `deploy/server-1-gateway.yml` | Consul, Traefik, web UI (Next.js) | 80, 8080, 8500, 3000 |
| 2 · data | `deploy/server-2-data.yml` | PostgreSQL, RabbitMQ | 5432, 5672, 15672 |
| 3 · auth | `deploy/server-3-auth.yml` | auth-service (Django, RS256 JWT) | 8001 |
| 4 · game | `deploy/server-4-game.yml` | game-service #1 (Django REST) | 8002 |
| 5 · worker | `deploy/server-5-worker.yml` | 2 query workers, game-service #2 | 8002 |

```
 browser ──► PC1 Traefik :80 ──┬─► /api/auth ──► PC3 auth-service :8001
                               ├─► /api/game ──► PC4 game-service-1 :8002  ┐ load
                               │                 PC5 game-service-2 :8002  ┘ balanced
                               └─► /         ──► PC1 frontend :3000
 game-service ──(RPC job)──► PC2 RabbitMQ ──► PC5 query-worker-1 / -2 (competing consumers)
 every service ──register / heartbeat──► PC1 Consul ◄── Traefik reads the catalog
 auth + game ──► PC2 PostgreSQL (trace_auth, trace_game)
```

## 1. On every PC

1. Install Docker Desktop. On Windows, if it says "The file cannot be accessed by
   the system" when it starts, run `scripts/start-docker-windows.ps1`.
2. Clone the repository. Everyone uses the same commit.
3. Put all PCs on the same network and write down each IPv4 address (`ipconfig`).
4. `copy deploy\.env.example deploy\.env`, then fill in the five addresses. The file
   must be the same on every PC.
5. Open that PC's ports in the firewall (PowerShell as administrator), for example on PC 3:
   ```powershell
   New-NetFirewallRule -DisplayName "TRACE" -Direction Inbound -Protocol TCP -LocalPort 8001 -Action Allow
   ```

## 2. Start in this order

From the repository root on each PC:

```powershell
docker compose -f deploy/server-1-gateway.yml --env-file deploy/.env up -d --build   # PC 1
docker compose -f deploy/server-2-data.yml    --env-file deploy/.env up -d           # PC 2
docker compose -f deploy/server-3-auth.yml    --env-file deploy/.env up -d --build   # PC 3
docker compose -f deploy/server-4-game.yml    --env-file deploy/.env up -d --build   # PC 4
docker compose -f deploy/server-5-worker.yml  --env-file deploy/.env up -d --build   # PC 5 (after PC 4 is up)
```

PC 4 runs the database migrations and loads the cases. Start PC 5 only after PC 4
is up, so the two game services don't migrate at the same time.

## 3. Check it (proof for the report)

```powershell
powershell -ExecutionPolicy Bypass -File scripts/check-deployment.ps1 -Gateway <GATEWAY_IP>
```

The script prints every service instance with its **machine address** and health,
the Traefik routes, and six calls to `/api/game/health` that alternate between
`game-service-1` and `game-service-2`. Take screenshots of:

- Consul UI `http://GATEWAY_IP:8500`: services with five different addresses;
- Traefik dashboard `http://GATEWAY_IP:8080`: the routers and the two game servers;
- RabbitMQ `http://DATA_IP:15672`: queue `trace.sql.jobs` with two consumers;
- the game at `http://GATEWAY_IP`, signed in, with a query being answered.

## 4. Demo scenarios

- **Load balancing:** run the check script and watch the instance names alternate.
- **Failover:** stop game-service-1 on PC 4 (`docker compose ... stop game-service`).
  Consul marks it critical, Traefik drops it, and the game keeps working through PC 5.
- **Async work:** stop both workers. A query answers "the records computer is busy"
  (HTTP 503) instead of hanging. Start one again and queries work.
- **Security:** sign in as `teacher` and hide a case: players stop seeing it. A player's
  token cannot call teacher endpoints (403). In level 6, a TRAINEE badge cannot read
  `loan_files`, however the SQL is written (the worker uses SQLite's authorizer).

## 5. One machine

```powershell
docker compose up -d --build
```

Then open `http://localhost`. The dashboards are on ports 8080 (Traefik), 8500 (Consul)
and 15672 (RabbitMQ). This runs the same images with two game services and two workers.
