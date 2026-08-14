import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the VIAJÔ booking product", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>VIAJÔ — Sua viagem começa bem<\/title>/i);
  assert.match(html, /Viaje com conforto/);
  assert.match(html, /Buscar viagens/);
  assert.match(html, /Passageiros/);
  assert.doesNotMatch(html, /codex-preview|Building your site/i);
});

test("keeps the multi-passenger checkout and payment flow wired", async () => {
  const [app, components, types] = await Promise.all([
    readFile(new URL("../app/viaja-app.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/types.ts", import.meta.url), "utf8"),
  ]);

  assert.match(app, /passengers\.map\(\(passenger,index\)/);
  assert.match(app, /Gerar código PIX/);
  assert.match(app, /Pagar \$\{money\(total\)\}/);
  assert.match(app, /TicketStub key=\{passenger\.id\}/);
  assert.match(components, /existe uma passagem|QR Code da passagem/i);
  assert.match(types, /passengers: Passenger\[\]/);
  assert.match(types, /paymentMethod: "pix" \| "card"/);
});

test("gates checkout behind the registered-user flow", async () => {
  const [app, types] = await Promise.all([
    readFile(new URL("../app/viaja-app.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/types.ts", import.meta.url), "utf8"),
  ]);

  assert.match(app, /path === "\/login"/);
  assert.match(app, /path === "\/register"/);
  assert.match(app, /user\?<CheckoutPage/);
  assert.match(app, /AuthRequiredPage returnTo="\/checkout"/);
  assert.match(app, /fetch\("\/api\/auth",\{method:"DELETE"\}\)/);
  assert.match(app, /Sair da conta/);
  assert.match(types, /export type AppUser/);
});

test("connects catalog, seats, bookings and admin data to the backend", async () => {
  const [app, admin, schema] = await Promise.all([
    readFile(new URL("../app/viaja-app.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/admin-app.tsx", import.meta.url), "utf8"),
    readFile(new URL("../db/schema.ts", import.meta.url), "utf8"),
  ]);
  assert.match(app, /fetch\("\/api\/catalog"\)/);
  assert.match(app, /fetch\("\/api\/bookings"/);
  assert.match(app, /fetch\(`\/api\/seats\?tripId=/);
  assert.match(admin, /fetch\("\/api\/admin\/data"/);
  assert.match(schema, /export const tripSeats/);
  assert.match(schema, /export const bookingPassengers/);
});
