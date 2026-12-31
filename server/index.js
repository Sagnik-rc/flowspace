/* ─────────────────────────────────────────────────────────────────────────
   server/index.js  —  FlowSpace Express API server
───────────────────────────────────────────────────────────────────────── */
require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const path    = require("path");

const app  = express();
const PORT = process.env.PORT || 4000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: "*", methods: ["GET","POST","PUT","DELETE","PATCH"] }));
app.use(express.json({ limit: "50mb" }));       // allow large base64 blobs
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/auth",      require("./routes/auth"));
app.use("/api/notes",     require("./routes/notes"));
app.use("/api/vault",     require("./routes/vault"));
app.use("/api/pomodoro",  require("./routes/pomodoro"));
app.use("/api/code",      require("./routes/code"));
app.use("/api/files",     require("./routes/files"));
app.use("/api/settings",  require("./routes/settings"));

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/api/health", (_, res) => res.json({ status: "ok", ts: Date.now() }));

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error("[error]", err.message);
  res.status(err.status || 500).json({ error: err.message || "Server error" });
});

app.listen(PORT, () => console.log(`🚀 FlowSpace API running on http://localhost:${PORT}`));
