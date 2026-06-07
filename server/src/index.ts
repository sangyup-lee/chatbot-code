import "dotenv/config";
import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { conversationsRouter } from "./routes/conversations.js";
import { chatRouter } from "./routes/chat.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// In production the client is built into client/dist and copied next to the
// server entry point (see deploy notes in README) so a single process can
// serve both the API and the static frontend.
const CLIENT_DIST = path.join(__dirname, "../client-dist");

// Node's bundled DNS resolver fails to look up MongoDB Atlas SRV records on
// some Windows networks even though the OS resolver succeeds; pointing it at
// the OS-configured DNS server fixes the SRV lookup.
dns.setServers(["168.126.63.1"]);

const PORT = process.env.PORT ?? 3001;
const MONGODB_URI = process.env.MONGODB_URI ?? "mongodb://localhost:27017/chatbot";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/conversations", conversationsRouter);
app.use("/api/chat", chatRouter);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

// Serve the built React app, falling back to index.html for client-side routes.
// Only enabled when a build has been placed alongside the server (production);
// in local dev the client runs separately under Vite.
if (fs.existsSync(path.join(CLIENT_DIST, "index.html"))) {
  app.use(express.static(CLIENT_DIST));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(CLIENT_DIST, "index.html"));
  });
}

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
