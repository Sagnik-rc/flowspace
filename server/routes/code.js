/* ─────────────────────────────────────────────────────────────────────────
   server/routes/code.js  —  Code editor tabs + folders
───────────────────────────────────────────────────────────────────────── */
const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const auth   = require("../middleware/auth");

const prisma = new PrismaClient();

// ── GET /api/code/folders ───────────────────────────────────────────────────
router.get("/folders", auth, async (req, res, next) => {
  try {
    const [folders, tabs] = await Promise.all([
      prisma.codeFolder.findMany({ where: { userId: req.user.id }, orderBy: { id: "asc" } }),
      prisma.codeTab.findMany({    where: { userId: req.user.id }, orderBy: { id: "asc" } }),
    ]);
    res.json({ folders, tabs: tabs.map(t => ({ id: t.id, name: t.name, code: t.code, lang: t.lang, folderId: t.folderId })) });
  } catch (e) { next(e); }
});

// ── POST /api/code/folders ──────────────────────────────────────────────────
router.post("/folders", auth, async (req, res, next) => {
  try {
    const { name = "My Project" } = req.body;
    const f = await prisma.codeFolder.create({ data: { userId: req.user.id, name } });
    res.status(201).json(f);
  } catch (e) { next(e); }
});

// ── DELETE /api/code/folders/:id ────────────────────────────────────────────
router.delete("/folders/:id", auth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const f = await prisma.codeFolder.findFirst({ where: { id, userId: req.user.id } });
    if (!f) return res.status(404).json({ error: "Folder not found" });
    // Null out folderId on tabs, then delete folder
    await prisma.codeTab.updateMany({ where: { folderId: id }, data: { folderId: null } });
    await prisma.codeFolder.delete({ where: { id } });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ── POST /api/code/tabs ─────────────────────────────────────────────────────
router.post("/tabs", auth, async (req, res, next) => {
  try {
    const { name = "main.js", code = "", lang = "javascript", folderId = null } = req.body;
    const t = await prisma.codeTab.create({ data: { userId: req.user.id, name, code, lang, folderId } });
    res.status(201).json({ id: t.id, name: t.name, code: t.code, lang: t.lang, folderId: t.folderId });
  } catch (e) { next(e); }
});

// ── PUT /api/code/tabs/:id ──────────────────────────────────────────────────
router.put("/tabs/:id", auth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.codeTab.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: "Tab not found" });

    const data = {};
    const { name, code, lang, folderId } = req.body;
    if (name     !== undefined) data.name     = name;
    if (code     !== undefined) data.code     = code;
    if (lang     !== undefined) data.lang     = lang;
    if (folderId !== undefined) data.folderId = folderId;

    const t = await prisma.codeTab.update({ where: { id }, data });
    res.json({ id: t.id, name: t.name, code: t.code, lang: t.lang, folderId: t.folderId });
  } catch (e) { next(e); }
});

// ── DELETE /api/code/tabs/:id ───────────────────────────────────────────────
router.delete("/tabs/:id", auth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.codeTab.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: "Tab not found" });
    await prisma.codeTab.delete({ where: { id } });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
