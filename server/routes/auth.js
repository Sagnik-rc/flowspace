/* ─────────────────────────────────────────────────────────────────────────
   server/routes/auth.js  —  Register, Login, Me
───────────────────────────────────────────────────────────────────────── */
const router  = require("express").Router();
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");
const auth    = require("../middleware/auth");

const prisma  = new PrismaClient();

const signToken = (user) =>
  jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "30d" });

// ── POST /api/auth/register ─────────────────────────────────────────────────
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, provider = "email" } = req.body;
    if (!email) return res.status(400).json({ error: "Email required" });

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return res.status(409).json({ error: "Email already registered" });

    const passwordHash = password ? await bcrypt.hash(password, 10) : null;
    const user = await prisma.user.create({
      data: { name: name || email.split("@")[0], email, passwordHash, provider }
    });

    // Create default settings row
    await prisma.userSettings.create({ data: { userId: user.id } });

    // Create a welcome note
    const note = await prisma.note.create({
      data: { userId: user.id, title: "🌊 Welcome to FlowSpace", date: new Date().toLocaleDateString() }
    });
    await prisma.noteBlock.create({
      data: { noteId: note.id, type: "text", content: "Your productivity hub. Hover the left edge for the sidebar.\n\nLet's get into the flow 🌊", blockOrder: 0 }
    });

    res.status(201).json({ token: signToken(user), user: { id: user.id, name: user.name, email: user.email, provider: user.provider, isPro: user.isPro, subPlan: user.subPlan } });
  } catch (e) { next(e); }
});

// ── POST /api/auth/login ────────────────────────────────────────────────────
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email) return res.status(400).json({ error: "Email required" });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    if (user.passwordHash) {
      const ok = await bcrypt.compare(password || "", user.passwordHash);
      if (!ok) return res.status(401).json({ error: "Invalid credentials" });
    }

    res.json({ token: signToken(user), user: { id: user.id, name: user.name, email: user.email, provider: user.provider, isPro: user.isPro, subPlan: user.subPlan } });
  } catch (e) { next(e); }
});

// ── GET /api/auth/me ────────────────────────────────────────────────────────
router.get("/me", auth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ id: user.id, name: user.name, email: user.email, provider: user.provider, isPro: user.isPro, subPlan: user.subPlan });
  } catch (e) { next(e); }
});

// ── PUT /api/auth/subscription ──────────────────────────────────────────────
router.put("/subscription", auth, async (req, res, next) => {
  try {
    const { isPro, subPlan } = req.body;
    const user = await prisma.user.update({ where: { id: req.user.id }, data: { isPro, subPlan } });
    res.json({ isPro: user.isPro, subPlan: user.subPlan });
  } catch (e) { next(e); }
});

module.exports = router;
