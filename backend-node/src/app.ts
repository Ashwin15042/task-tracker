import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import { AuthRequest, requireAuth, signToken } from "./auth";

type Db = { query: (sql: string, params?: unknown[]) => Promise<{ rows: any[]; rowCount?: number | null }> };

export function createApp(db: Db) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  app.post("/auth/register", async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password || password.length < 6) {
      return res.status(400).json({ detail: "Email and a password of at least 6 characters are required" });
    }
    const existing = await db.query("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.rows.length) return res.status(409).json({ detail: "Email already registered" });
    const hash = await bcrypt.hash(password, 10);
    const result = await db.query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id",
      [email, hash]
    );
    res.status(201).json({ token: signToken(result.rows[0].id) });
  });

  app.post("/auth/login", async (req, res) => {
    const { email, password } = req.body || {};
    const result = await db.query("SELECT id, password_hash FROM users WHERE email = $1", [email]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password || "", user.password_hash))) {
      return res.status(401).json({ detail: "Wrong email or password" });
    }
    res.json({ token: signToken(user.id) });
  });

  // Every route below needs a valid token
  app.use("/tasks", requireAuth);

  app.get("/tasks", async (req: AuthRequest, res) => {
    const result = await db.query(
      "SELECT id, title, done FROM node_tasks WHERE user_id = $1 ORDER BY id",
      [req.userId]
    );
    res.json(result.rows);
  });

  app.post("/tasks", async (req: AuthRequest, res) => {
    const title = (req.body?.title || "").trim();
    if (!title) return res.status(400).json({ detail: "title is required" });
    const result = await db.query(
      "INSERT INTO node_tasks (user_id, title) VALUES ($1, $2) RETURNING id, title, done",
      [req.userId, title]
    );
    res.status(201).json(result.rows[0]);
  });

  app.patch("/tasks/:id", async (req: AuthRequest, res) => {
    const { title, done } = req.body || {};
    const result = await db.query(
      `UPDATE node_tasks
         SET title = COALESCE($1, title), done = COALESCE($2, done)
       WHERE id = $3 AND user_id = $4
       RETURNING id, title, done`,
      [title ?? null, done ?? null, Number(req.params.id), req.userId]
    );
    if (!result.rows.length) return res.status(404).json({ detail: "Task not found" });
    res.json(result.rows[0]);
  });

  app.delete("/tasks/:id", async (req: AuthRequest, res) => {
    const result = await db.query(
      "DELETE FROM node_tasks WHERE id = $1 AND user_id = $2 RETURNING id",
      [Number(req.params.id), req.userId]
    );
    if (!result.rows.length) return res.status(404).json({ detail: "Task not found" });
    res.status(204).send();
  });

  return app;
}
