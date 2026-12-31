/* ─────────────────────────────────────────────────────────────────────────
   server/routes/files.js  —  File upload + metadata (multer)
───────────────────────────────────────────────────────────────────────── */
const router = require("express").Router();
const multer = require("multer");
const path   = require("path");
const fs     = require("fs");
const { PrismaClient } = require("@prisma/client");
const auth   = require("../middleware/auth");

const prisma = new PrismaClient();

// Ensure uploads directory exists
const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename:    (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`),
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } }); // 50 MB max

const fileEmoji = (t = "") =>
  t.includes("image") ? "🖼️" : t.includes("pdf") ? "📄" : t.includes("video") ? "🎬"
  : t.includes("audio") ? "🎵" : t.includes("text") ? "📝" : "📁";

const fmtSize = (bytes) =>
  bytes > 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${(bytes / 1024).toFixed(1)} KB`;

// ── GET /api/files ──────────────────────────────────────────────────────────
router.get("/", auth, async (req, res, next) => {
  try {
    const files = await prisma.uploadedFile.findMany({
      where:   { userId: req.user.id },
      orderBy: { createdAt: "desc" },
    });
    res.json(files.map(f => ({ id: f.id, name: f.name, size: f.size, type: f.type, date: f.date, emoji: f.emoji })));
  } catch (e) { next(e); }
});

// ── POST /api/files ─────────────────────────────────────────────────────────
router.post("/", auth, upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file provided" });

    const f = await prisma.uploadedFile.create({
      data: {
        userId:   req.user.id,
        name:     req.file.originalname,
        size:     fmtSize(req.file.size),
        type:     req.file.mimetype,
        date:     new Date().toLocaleDateString(),
        emoji:    fileEmoji(req.file.mimetype),
        diskPath: req.file.path,
      },
    });

    res.status(201).json({ id: f.id, name: f.name, size: f.size, type: f.type, date: f.date, emoji: f.emoji });
  } catch (e) { next(e); }
});

// ── DELETE /api/files/:id ───────────────────────────────────────────────────
router.delete("/:id", auth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const file = await prisma.uploadedFile.findFirst({ where: { id, userId: req.user.id } });
    if (!file) return res.status(404).json({ error: "File not found" });

    // Delete from disk (best effort)
    if (file.diskPath && fs.existsSync(file.diskPath)) {
      try { fs.unlinkSync(file.diskPath); } catch {}
    }

    await prisma.uploadedFile.delete({ where: { id } });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
