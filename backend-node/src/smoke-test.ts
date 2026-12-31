// Runs the API against an in-memory PostgreSQL (pg-mem) and checks the main flows
import { newDb } from "pg-mem";
import http from "http";
import { createApp } from "./app";
import { initDb } from "./db";

async function main() {
  const mem = newDb();
  const { Pool } = mem.adapters.createPg();
  const db = new Pool();
  await initDb(db);
  const server = http.createServer(createApp(db)).listen(0);
  const port = (server.address() as any).port;
  const call = async (method: string, path: string, body?: unknown, token?: string) => {
    const r = await fetch(`http://localhost:${port}${path}`, {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await r.text();
    return { status: r.status, body: text ? JSON.parse(text) : null };
  };
  const reg = await call("POST", "/auth/register", { email: "a@b.com", password: "secret1" });
  console.log("register", reg.status);
  console.log("no token", (await call("GET", "/tasks")).status);
  const login = await call("POST", "/auth/login", { email: "a@b.com", password: "secret1" });
  const t = login.body.token;
  console.log("login", login.status, "wrong pw", (await call("POST", "/auth/login", { email: "a@b.com", password: "x" })).status);
  console.log("create", JSON.stringify(await call("POST", "/tasks", { title: "Learn React Native" }, t)));
  console.log("patch", JSON.stringify(await call("PATCH", "/tasks/1", { done: true }, t)));
  console.log("list", JSON.stringify(await call("GET", "/tasks", undefined, t)));
  console.log("delete", (await call("DELETE", "/tasks/1", undefined, t)).status, "missing", (await call("DELETE", "/tasks/9", undefined, t)).status);
  server.close();
}
main();
