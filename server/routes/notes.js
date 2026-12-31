/* ─────────────────────────────────────────────────────────────────────────
   server/routes/notes.js  —  CRUD for Notes + NoteBlocks
───────────────────────────────────────────────────────────────────────── */
const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const auth   = require("../middleware/auth");

const prisma = new PrismaClient();

// helper: build client-compatible note object
const fmt = (n) => ({
  id:     n.id,
  title:  n.title,
  date:   n.date,
  blocks: (n.blocks || [])
    .sort((a, b) => a.blockOrder - b.blockOrder)
    .map(b => ({ id: b.id, type: b.type, content: b.content, checked: b.checked, src: b.src, fileSize: b.fileSize, fileType: b.fileType })),
});

// ── GET /api/notes ──────────────────────────────────────────────────────────
router.get("/", auth, async (req, res, next) => {
  try {
    const notes = await prisma.note.findMany({
      where:   { userId: req.user.id },
      include: { blocks: true },
      orderBy: { id: "asc" },
    });
    res.json(notes.map(fmt));
  } catch (e) { next(e); }
});

// ── POST /api/notes ─────────────────────────────────────────────────────────
router.post("/", auth, async (req, res, next) => {
  try {
    const { title = "Untitled Note", blocks = [] } = req.body;
    const note = await prisma.note.create({
      data: {
        userId: req.user.id,
        title,
        date: new Date().toLocaleDateString(),
        blocks: {
          create: blocks.length
            ? blocks.map((b, i) => ({ type: b.type || "text", content: b.content || "", checked: b.checked || false, src: b.src || null, fileSize: b.fileSize || null, fileType: b.fileType || null, blockOrder: i }))
            : [{ type: "text", content: "", blockOrder: 0 }],
        },
      },
      include: { blocks: true },
    });
    res.status(201).json(fmt(note));
  } catch (e) { next(e); }
});

// ── PUT /api/notes/:id ──────────────────────────────────────────────────────
router.put("/:id", auth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.note.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: "Note not found" });

    const { title, blocks = [] } = req.body;

    // Replace all blocks
    await prisma.noteBlock.deleteMany({ where: { noteId: id } });
    await prisma.note.update({
      where: { id },
      data: {
        title: title ?? existing.title,
        date:  new Date().toLocaleDateString(),
        blocks: {
          create: blocks.map((b, i) => ({ type: b.type || "text", content: b.content || "", checked: b.checked || false, src: b.src || null, fileSize: b.fileSize || null, fileType: b.fileType || null, blockOrder: i })),
        },
      },
    });

    const updated = await prisma.note.findUnique({ where: { id }, include: { blocks: true } });
    res.json(fmt(updated));
  } catch (e) { next(e); }
});

// ── DELETE /api/notes/:id ───────────────────────────────────────────────────
router.delete("/:id", auth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.note.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: "Note not found" });
    await prisma.note.delete({ where: { id } }); // cascades blocks
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
