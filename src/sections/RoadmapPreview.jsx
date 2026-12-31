import { Check, Map, Sparkles } from "lucide-react";
import { RESPAWN_COLORS } from "../respawn/design";

const makeQuests = goal => [
  { title: "Define your starting line", detail: `Write down what “${goal || "your goal"}” looks like in practice.`, xp: 10 },
  { title: "Build the first small habit", detail: "Protect one focused session and record what you learned.", xp: 25 },
  { title: "Ship a tiny proof", detail: "Create or complete one concrete artifact that shows progress.", xp: 25 },
  { title: "Chapter checkpoint", detail: "Review the evidence, adjust the route and choose the next challenge.", xp: 50 },
];

export default function RoadmapPreview({ answers, onApprove }) {
  const quests = makeQuests(answers.goal);
  return <main style={{ minHeight: "100vh", padding: "50px 24px", background: RESPAWN_COLORS.midnight, color: RESPAWN_COLORS.text }}><section style={{ maxWidth: 880, margin: "0 auto" }}><div style={{ color: RESPAWN_COLORS.lime, display: "flex", gap: 8, alignItems: "center", fontWeight: 700 }}><Sparkles size={18} /> Deterministic roadmap preview</div><h1 style={{ fontSize: "clamp(36px, 7vw, 72px)", letterSpacing: "-.06em", margin: "18px 0 10px" }}>Your first chapter.</h1><p style={{ color: RESPAWN_COLORS.muted, maxWidth: 650, lineHeight: 1.6 }}>This starter route is generated locally from your answers. AI roadmap generation will plug into the same approval flow when a provider is configured.</p><div style={{ marginTop: 38, display: "grid", gap: 12 }}>{quests.map((quest, index) => <article key={quest.title} style={{ display: "grid", gridTemplateColumns: "42px 1fr auto", gap: 16, alignItems: "center", padding: 18, borderRadius: 18, background: index === 0 ? "#2a2449" : "#211c3a", border: `1px solid ${index === 0 ? RESPAWN_COLORS.lime + "55" : "#ffffff12"}` }}><div style={{ width: 34, height: 34, display: "grid", placeItems: "center", borderRadius: "50%", background: index === 0 ? RESPAWN_COLORS.lime : "#ffffff12", color: index === 0 ? RESPAWN_COLORS.midnight : RESPAWN_COLORS.muted }}>{index === 0 ? <Map size={17} /> : index + 1}</div><div><h2 style={{ fontSize: 17, margin: 0 }}>{quest.title}</h2><p style={{ color: RESPAWN_COLORS.muted, margin: "5px 0 0", lineHeight: 1.4 }}>{quest.detail}</p></div><span style={{ color: RESPAWN_COLORS.gold, fontWeight: 800 }}>+{quest.xp} XP</span></article>)}</div><button onClick={() => onApprove({ ...answers, quests })} style={{ marginTop: 28, width: "100%", padding: 16, border: 0, borderRadius: 14, background: RESPAWN_COLORS.lime, color: RESPAWN_COLORS.midnight, fontWeight: 800, cursor: "pointer" }}><Check size={17} style={{ verticalAlign: "middle" }} /> Approve this route</button></section></main>;
}
