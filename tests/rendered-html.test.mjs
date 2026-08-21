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
  assert.match(app, /selectedSeats\.length\?<AsaasCheckoutPage/);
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

test("protects administrative data on both the client and server", async () => {
  const [app, adminRoute, adminAuth, policy] = await Promise.all([
    readFile(new URL("../app/viaja-app.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/admin/data/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/admin/auth/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/_lib/admin-access.ts", import.meta.url), "utf8"),
  ]);
  assert.match(app, /fetch\("\/api\/admin\/auth"/);
  assert.match(app, /AdminLoginPage/);
  assert.match(app, /initialPath="\/"/);
  assert.match(app, /useState<Path>\(initialPath\)/);
  assert.match(adminAuth, /user\.role!=="admin"|user\.role==="admin"/);
  assert.match(adminAuth, /createSession\(user\.id,"admin"\)/);
  assert.match(adminRoute, /requireAdmin\(request\)/);
  assert.match(policy, /user\.role!=="admin"/);
});

test("rejects anonymous admin access with 401 before PII can be returned", async () => {
  const [{ adminAccessResponse }, route] = await Promise.all([
    import("../app/api/_lib/admin-access.ts"),
    readFile(new URL("../app/api/admin/data/route.ts", import.meta.url), "utf8"),
  ]);
  const response = adminAccessResponse(null);
  assert.ok(response);
  assert.equal(response.status, 401);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { error: "Faça login para acessar o painel." });
  assert.equal(route.match(/requireAdmin\(request\)/g)?.length, 2, "GET and PUT must both require an admin");
});

test("rejects authenticated customers with 403 and no customer data", async () => {
  const { adminAccessResponse } = await import("../app/api/_lib/admin-access.ts");
  const response = adminAccessResponse({ role: "customer" });
  assert.ok(response);
  assert.equal(response.status, 403);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const body = await response.json();
  assert.deepEqual(body, { error: "Acesso restrito a administradores." });
  assert.equal("customers" in body, false);
  assert.equal("bookings" in body, false);
});

test("keeps public and administrative authentication strictly separated", async () => {
  const [publicAuth, adminAuth, authLib, adminUsers, devVars] = await Promise.all([
    readFile(new URL("../app/api/auth/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/admin/auth/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/_lib/auth.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/admin/users/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../.dev.vars", import.meta.url), "utf8"),
  ]);
  assert.match(publicAuth, /role:"customer"/);
  assert.match(publicAuth, /Contas administrativas devem entrar pela área \/admin/);
  assert.doesNotMatch(publicAuth + devVars, /VIAJO_ADMIN_EMAILS|DEV_LOGIN_PASSWORD|ensureDevAccount/);
  assert.match(adminAuth, /createSession\(user\.id,"admin"\)/);
  assert.match(authLib, /ADMIN_COOKIE="viajo_admin_session"/);
  assert.match(authLib, /attempts>=5/);
  assert.match(adminUsers, /emailVerifiedAt/);
  assert.match(adminUsers, /revokeUserSessions/);
});

test("supports verified email and expiring password recovery links", async () => {
  const [authRoute, schema, email] = await Promise.all([
    readFile(new URL("../app/api/auth/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../db/schema.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/_lib/email.ts", import.meta.url), "utf8"),
  ]);
  assert.match(authRoute, /action==="verifyEmail"/);
  assert.match(authRoute, /action==="requestPasswordReset"/);
  assert.match(authRoute, /revokeUserSessions\(record\.userId\)/);
  assert.match(schema, /emailVerifiedAt/);
  assert.match(schema, /verify_email.*reset_password/);
  assert.match(email, /https:\/\/api\.resend\.com\/emails/);
  assert.match(email, /VIAJO_SHOW_AUTH_LINKS/);
});

test("keeps Asaas credentials server-side and reconciles idempotent webhooks", async () => {
  const [asaas, webhook, schema, migration] = await Promise.all([
    readFile(new URL("../app/api/_lib/asaas.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/webhooks/asaas/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../db/schema.ts", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0001_payments_asaas.sql", import.meta.url), "utf8"),
  ]);
  assert.match(asaas, /access_token:apiKey/);
  assert.match(asaas, /\/payments\/\$\{encodeURIComponent\(payment\.id\)\}\/pixQrCode/);
  assert.match(webhook, /asaas-access-token/);
  assert.match(webhook, /paymentWebhookEvents/);
  assert.match(schema, /providerPaymentId/);
  assert.match(migration, /payment_webhook_events/);
});

test("prepares cancellation, scheduled expiration and Asaas refunds", async () => {
  const [bookings, asaas, worker, config] = await Promise.all([
    readFile(new URL("../app/api/bookings/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/_lib/asaas.ts", import.meta.url), "utf8"),
    readFile(new URL("../worker/index.ts", import.meta.url), "utf8"),
    readFile(new URL("../wrangler.jsonc", import.meta.url), "utf8"),
  ]);
  assert.match(bookings, /export async function DELETE/);
  assert.match(bookings, /refundAsaasPayment/);
  assert.match(bookings, /DELETE FROM trip_seats/);
  assert.match(asaas, /\/payments\/\$\{encodeURIComponent\(paymentId\)\}\/refund/);
  assert.match(worker, /async scheduled/);
  assert.match(config, /\*\/5 \* \* \* \*/);
});

test("adds audit, LGPD controls, notifications and deep admin routes", async () => {
  const [schema, audit, accountExport, accountDelete, notifications, deepAdmin] = await Promise.all([
    readFile(new URL("../db/schema.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/admin/audit/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/account/export/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/account/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/notifications/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/[...section]/page.tsx", import.meta.url), "utf8"),
  ]);
  assert.match(schema, /export const auditLogs/);
  assert.match(schema, /export const notifications/);
  assert.match(audit, /requireAdmin\(request\)/);
  assert.match(accountExport, /currentUser\(request\)/);
  assert.match(accountDelete, /verifyPassword/);
  assert.match(accountDelete, /Dado removido/);
  assert.match(notifications, /currentUser\(request\)/);
  assert.match(deepAdmin, /initialPath=\{`\/admin\/\$\{section\.join/);
});
