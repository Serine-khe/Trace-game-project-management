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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const put = async () => {
  try {
    const r = await fetch(`${consul}/v1/agent/service/register`, { method: "PUT", body: JSON.stringify(body) });
    return r.ok;
  } catch {
    return false;
  }
};

// Wait for Consul as long as needed (the gateway may start after us).
for (let attempt = 1; !(await put()); attempt++) {
  if (attempt <= 5 || attempt % 15 === 0) console.log(`[consul] not reachable at ${consul}; retry ${attempt}`);
  await sleep(2000);
}
console.log(`[consul] registered ${id} at ${address}:${port}`);

// Consul runs in dev mode: if it restarts it forgets every service. Register again when that happens.
for (;;) {
  await sleep(10000);
  try {
    const r = await fetch(`${consul}/v1/agent/service/${id}`);
    if (r.status === 404 && (await put())) console.log(`[consul] Consul had forgotten ${id}: registered again`);
  } catch {
    // Consul unreachable: try again on the next round.
  }
}
