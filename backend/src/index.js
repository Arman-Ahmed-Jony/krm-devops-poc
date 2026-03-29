import cors from "cors";
import express from "express";
import { v4 as uuidv4 } from "uuid";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

/** @type {Map<string, { id: string; text: string; completed: boolean }>} */
const todos = new Map();

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((s) => s.trim())
  : ["http://localhost:5173", "http://127.0.0.1:5173"];

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) {
        cb(null, true);
      } else {
        cb(new Error("Not allowed by CORS"));
      }
    },
  }),
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/todos", (_req, res) => {
  res.json([...todos.values()]);
});

app.post("/api/todos", (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text) {
    res.status(400).json({ error: "text is required" });
    return;
  }
  const id = uuidv4();
  const todo = { id, text, completed: false };
  todos.set(id, todo);
  res.status(201).json(todo);
});

app.patch("/api/todos/:id", (req, res) => {
  const { id } = req.params;
  const existing = todos.get(id);
  if (!existing) {
    res.status(404).json({ error: "not found" });
    return;
  }
  const { text, completed } = req.body ?? {};
  if (text !== undefined) {
    if (typeof text !== "string" || !text.trim()) {
      res.status(400).json({ error: "text must be a non-empty string" });
      return;
    }
    existing.text = text.trim();
  }
  if (completed !== undefined) {
    if (typeof completed !== "boolean") {
      res.status(400).json({ error: "completed must be boolean" });
      return;
    }
    existing.completed = completed;
  }
  todos.set(id, existing);
  res.json(existing);
});

app.delete("/api/todos/:id", (req, res) => {
  const { id } = req.params;
  if (!todos.has(id)) {
    res.status(404).json({ error: "not found" });
    return;
  }
  todos.delete(id);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`Todo API listening on http://localhost:${PORT}`);
});
