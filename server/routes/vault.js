/* ─────────────────────────────────────────────────────────────────────────
   server/routes/vault.js  —  Encrypted vault notes + PIN management
   PIN is stored as a bcrypt hash in UserSettings.vaultPinHash
   Default PIN "1234" is set on first use.
───────────────────────────────────────────────────────────────────────── */
const router = require("express").Router();
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");
const auth   = require("../middleware/auth");

const prisma = new PrismaClient();

const fmtNote = (n) => ({
  id:     n.id,
  title:  n.title,
  blocks: (n.blocks || [])
    .sort((a, b) => a.blockOrder - b.blockOrder)
    .map(b => ({ id: b.id, type: b.type, content: b.content, src: b.src, fileSize: b.fileSize })),
});

// ── POST /api/vault/verify-pin ──────────────────────────────────────────────
// Returns { ok: true } if PIN matches (or if no PIN has been set yet — default "1234")
router.post("/verify-pin", auth, async (req, res, next) => {
  try {
    const { pin } = req.body;
    if (!pin) return res.status(400).json({ error: "PIN required" });

    let s = await prisma.userSettings.findUnique({ where: { userId: req.user.id } });
    if (!s) s = await prisma.userSettings.create({ data: { userId: req.user.id } });

    if (!s.vaultPinHash) {
      // No PIN set — default 1234
      if (pin === "1234") {
        const hash = await bcrypt.hash("1234", 10);
        await prisma.userSettings.update({ where: { userId: req.user.id }, data: { vaultPinHash: hash } });
        return res.json({ ok: true });
      }
      return res.status(401).json({ error: "Wrong PIN" });
    }

    const ok = await bcrypt.compare(pin, s.vaultPinHash);
    if (!ok) return res.status(401).json({ error: "Wrong PIN" });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ── PUT /api/vault/pin ──────────────────────────────────────────────────────
router.put("/pin", auth, async (req, res, next) => {
  try {
    const { currentPin, newPin } = req.body;
    if (!newPin) return res.status(400).json({ error: "New PIN required" });

    const s = await prisma.userSettings.findUnique({ where: { userId: req.user.id } });
    if (s?.vaultPinHash) {
      const ok = await bcrypt.compare(currentPin || "", s.vaultPinHash);
      if (!ok) return res.status(401).json({ error: "Current PIN is wrong" });
    }

    const hash = await bcrypt.hash(newPin, 10);
    await prisma.userSettings.upsert({
      where:  { userId: req.user.id },
      update: { vaultPinHash: hash },
      create: { userId: req.user.id, vaultPinHash: hash },
    });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ── GET /api/vault/notes ────────────────────────────────────────────────────
router.get("/notes", auth, async (req, res, next) => {
  try {
    const notes = await prisma.vaultNote.findMany({
      where:   { userId: req.user.id },
      include: { blocks: true },
      orderBy: { id: "asc" },
    });
    res.json(notes.map(fmtNote));
  } catch (e) { next(e); }
});

// ── POST /api/vault/notes ───────────────────────────────────────────────────
router.post("/notes", auth, async (req, res, next) => {
  try {
    const { title = "🔒 Secret", blocks = [] } = req.body;
    const note = await prisma.vaultNote.create({
      data: {
        userId: req.user.id,
        title,
        blocks: {
          create: blocks.length
            ? blocks.map((b, i) => ({ type: b.type || "text", content: b.content || "", src: b.src || null, fileSize: b.fileSize || null, blockOrder: i }))
            : [{ type: "text", content: "", blockOrder: 0 }],
        },
      },
      include: { blocks: true },
    });
    res.status(201).json(fmtNote(note));
  } catch (e) { next(e); }
});

// ── PUT /api/vault/notes/:id ────────────────────────────────────────────────
router.put("/notes/:id", auth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.vaultNote.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: "Vault note not found" });

    const { title, blocks = [] } = req.body;
    await prisma.vaultBlock.deleteMany({ where: { vaultNoteId: id } });
    await prisma.vaultNote.update({
      where: { id },
      data: {
        title: title ?? existing.title,
        blocks: {
          create: blocks.map((b, i) => ({ type: b.type || "text", content: b.content || "", src: b.src || null, fileSize: b.fileSize || null, blockOrder: i })),
        },
      },
    });

    const updated = await prisma.vaultNote.findUnique({ where: { id }, include: { blocks: true } });
    res.json(fmtNote(updated));
  } catch (e) { next(e); }
});

// ── DELETE /api/vault/notes/:id ─────────────────────────────────────────────
router.delete("/notes/:id", auth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.vaultNote.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: "Vault note not found" });
    await prisma.vaultNote.delete({ where: { id } });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
