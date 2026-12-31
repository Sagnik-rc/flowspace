/* ─────────────────────────────────────────────────────────────────────────
   server/routes/pomodoro.js  —  Session history + active task list
───────────────────────────────────────────────────────────────────────── */
const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const auth   = require("../middleware/auth");

const prisma = new PrismaClient();

// ── GET /api/pomodoro/sessions ──────────────────────────────────────────────
router.get("/sessions", auth, async (req, res, next) => {
  try {
    const sessions = await prisma.pomSession.findMany({
      where:   { userId: req.user.id },
      orderBy: { createdAt: "desc" },
      take:    20,
    });
    res.json(sessions.map(s => ({
      id:       s.id,
      fmt:      s.fmtName,
      fmtEmoji: s.fmtEmoji,
      sessions: s.sessions,
      tasks:    JSON.parse(s.tasksJson),
      endTime:  s.endTime,
      endDate:  s.endDate,
    })));
  } catch (e) { next(e); }
});

// ── POST /api/pomodoro/sessions ─────────────────────────────────────────────
router.post("/sessions", auth, async (req, res, next) => {
  try {
    const { fmt, fmtEmoji = "🍅", sessions, tasks = [], endTime, endDate } = req.body;
    const s = await prisma.pomSession.create({
      data: {
        userId:   req.user.id,
        fmtName:  fmt || "Custom",
        fmtEmoji,
        sessions: sessions || 0,
        tasksJson: JSON.stringify(tasks),
        endTime:  endTime || new Date().toLocaleTimeString(),
        endDate:  endDate || new Date().toLocaleDateString(),
      },
    });
    res.status(201).json({ id: s.id });
  } catch (e) { next(e); }
});

// ── GET /api/pomodoro/tasks ─────────────────────────────────────────────────
router.get("/tasks", auth, async (req, res, next) => {
  try {
    const tasks = await prisma.task.findMany({
      where:   { userId: req.user.id },
      orderBy: { taskOrder: "asc" },
    });
    res.json(tasks.map(t => ({ id: t.id, title: t.title, done: t.done })));
  } catch (e) { next(e); }
});

// ── PUT /api/pomodoro/tasks ─────────────────────────────────────────────────
// Full replacement: delete all and recreate
router.put("/tasks", auth, async (req, res, next) => {
  try {
    const { tasks = [] } = req.body;
    await prisma.task.deleteMany({ where: { userId: req.user.id } });
    if (tasks.length) {
      await prisma.task.createMany({
        data: tasks.map((t, i) => ({ userId: req.user.id, title: t.title, done: !!t.done, taskOrder: i })),
      });
    }
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
