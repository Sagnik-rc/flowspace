import { useApp } from "../context/AppContext";
import { ArrowRight, Compass, Flame, Map, Sparkles, Swords } from "lucide-react";
import { RESPAWN_BRAND, RESPAWN_COLORS } from "../respawn/design";

const features = [
  { icon: Map, title: "Adventure Map", text: "Turn a real goal into a route you can actually follow." },
  { icon: Swords, title: "Boss Fights", text: "Prove what you learned with meaningful milestone challenges." },
  { icon: Flame, title: "Respawn Mode", text: "Missed a day? Your comeback route adapts without erasing progress." },
];

export default function Landing() {
  const { setShowAuth } = useApp();
  const c = RESPAWN_COLORS;
  return <main style={{ minHeight: "100vh", overflowY: "auto", color: c.text, background: `radial-gradient(circle at 75% 20%, #38236b 0, transparent 32%), ${c.midnight}` }}>
    <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px clamp(20px, 6vw, 88px)" }}><div style={{ display: "flex", alignItems: "center", gap: 12, fontWeight: 800, fontSize: 22 }}><div style={{ width: 38, height: 38, borderRadius: 13, display: "grid", placeItems: "center", background: c.lime, color: c.midnight }}><Sparkles size={19} /></div>{RESPAWN_BRAND.name}</div><button onClick={() => setShowAuth(true)} style={{ color: c.text, background: "transparent", border: `1px solid ${c.text}35`, borderRadius: 999, padding: "10px 18px", cursor: "pointer" }}>Sign in</button></header>
    <section style={{ maxWidth: 1160, margin: "0 auto", padding: "clamp(70px, 12vw, 150px) clamp(20px, 6vw, 88px) 90px", display: "grid", gridTemplateColumns: "minmax(0, 1.05fr) minmax(280px, .95fr)", gap: 60, alignItems: "center" }}>
      <div><p style={{ color: c.lime, fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase", fontSize: 12 }}>A personal growth RPG</p><h1 style={{ fontSize: "clamp(54px, 8vw, 96px)", lineHeight: .94, letterSpacing: "-.07em", margin: "18px 0 26px" }}>The comeback arc starts here.</h1><p style={{ color: c.muted, fontSize: 19, lineHeight: 1.6, maxWidth: 580 }}>Respawn turns the promise you made yourself into a living adventure — with quests, a Familiar, boss fights and a plan that knows life happens.</p><button onClick={() => setShowAuth(true)} style={{ marginTop: 34, display: "inline-flex", alignItems: "center", gap: 10, border: 0, borderRadius: 999, padding: "16px 24px", background: c.lime, color: c.midnight, fontWeight: 800, cursor: "pointer", boxShadow: `0 16px 45px ${c.lime}30` }}>Begin your quest <ArrowRight size={18} /></button></div>
      <div style={{ minHeight: 390, position: "relative", display: "grid", placeItems: "center" }}><div style={{ position: "absolute", inset: "12% 8%", borderRadius: "50%", border: `1px solid ${c.lime}50`, boxShadow: `0 0 100px ${c.purple}55` }} /><div style={{ width: 190, height: 190, borderRadius: "44% 56% 52% 48%", background: `linear-gradient(145deg, ${c.lime}, #6cae58)`, display: "grid", placeItems: "center", color: c.midnight, boxShadow: `0 30px 80px ${c.lime}35` }}><div style={{ fontSize: 72 }}>✦</div></div><div style={{ position: "absolute", bottom: 18, right: "5%", background: "#211b3bdd", border: `1px solid ${c.text}20`, borderRadius: 18, padding: "14px 16px", maxWidth: 210, color: c.parchment }}>“New quest dropped. Let’s cook.”</div></div>
    </section>
    <section style={{ maxWidth: 1160, margin: "0 auto", padding: "0 clamp(20px, 6vw, 88px) 100px", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>{features.map(({ icon: Icon, title, text }) => <article key={title} style={{ padding: 24, borderRadius: 22, background: "#211c3a99", border: `1px solid ${c.text}12` }}><Icon color={c.lime} size={22} /><h2 style={{ fontSize: 19, margin: "20px 0 8px" }}>{title}</h2><p style={{ color: c.muted, lineHeight: 1.5, margin: 0 }}>{text}</p></article>)}</section>
    <footer style={{ padding: "22px clamp(20px, 6vw, 88px)", borderTop: `1px solid ${c.text}12`, color: c.muted, display: "flex", justifyContent: "space-between" }}><span>{RESPAWN_BRAND.secondaryTagline}</span><span><Compass size={15} /> Your lore begins now.</span></footer>
    <style>{`@media (max-width: 760px){section{grid-template-columns:1fr!important}footer{font-size:12px;gap:12px}}`}</style>
  </main>;
}
