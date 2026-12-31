/* ─────────────────────────────────────────────────────────────────────────
   server/routes/settings.js  —  User preferences (theme, font, accent…)
───────────────────────────────────────────────────────────────────────── */
const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const auth   = require("../middleware/auth");

const prisma = new PrismaClient();

// ── GET /api/settings ───────────────────────────────────────────────────────
router.get("/", auth, async (req, res, next) => {
  try {
    let s = await prisma.userSettings.findUnique({ where: { userId: req.user.id } });
    if (!s) s = await prisma.userSettings.create({ data: { userId: req.user.id } });
    res.json(s);
  } catch (e) { next(e); }
});

// ── PUT /api/settings ───────────────────────────────────────────────────────
router.put("/", auth, async (req, res, next) => {
  try {
    const { mode, accent, bodyFont, fontSize, bgImage, vaultPinHash, autoLockSecs } = req.body;
    const data = {};
    if (mode         !== undefined) data.mode         = mode;
    if (accent       !== undefined) data.accent       = accent;
    if (bodyFont     !== undefined) data.bodyFont     = bodyFont;
    if (fontSize     !== undefined) data.fontSize     = fontSize;
    if (bgImage      !== undefined) data.bgImage      = bgImage;
    if (vaultPinHash !== undefined) data.vaultPinHash = vaultPinHash;
    if (autoLockSecs !== undefined) data.autoLockSecs = autoLockSecs;

    const s = await prisma.userSettings.upsert({
      where:  { userId: req.user.id },
      update: data,
      create: { userId: req.user.id, ...data },
    });
    res.json(s);
  } catch (e) { next(e); }
});

module.exports = router;
