// Registers the frontend in Consul, so Traefik routes "/" to it.
// Same variables as the Python services: CONSUL_URL, SERVICE_NAME,
// SERVICE_PORT, SERVICE_ADDRESS (optional), SERVICE_ID (optional), TRAEFIK_RULE.
import { lookup } from "node:dns/promises";
import { hostname } from "node:os";

const consul = (process.env.CONSUL_URL ?? "http://consul:8500").replace(/\/$/, "");
const name = process.env.SERVICE_NAME ?? "frontend";
const port = Number(process.env.SERVICE_PORT ?? 3000);
const address = process.env.SERVICE_ADDRESS ?? (await lookup(hostname())).address;
const id = process.env.SERVICE_ID ?? `${name}-${hostname()}`;
const rule = process.env.TRAEFIK_RULE ?? "PathPrefix(`/`)";

const body = {
  ID: id,
  Name: name,
  Address: address,
  Port: port,
  Tags: [
    "traefik.enable=true",
    `traefik.http.routers.${name}.rule=${rule}`,
    `traefik.http.routers.${name}.entrypoints=web`,
    `traefik.http.services.${name}.loadbalancer.server.port=${port}`,
  ],
  Check: { HTTP: `http://${address}:${port}/`, Interval: "10s", Timeout: "3s", DeregisterCriticalServiceAfter: "1m" },
};

for (let attempt = 1; attempt <= 60; attempt++) {
  try {
    const r = await fetch(`${consul}/v1/agent/service/register`, { method: "PUT", body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    console.log(`[consul] registered ${id} at ${address}:${port}`);
    process.exit(0);
  } catch (e) {
    console.log(`[consul] not ready (${e.message}); retry ${attempt}`);
    await new Promise((r) => setTimeout(r, 2000));
  }
}
process.exit(1);
