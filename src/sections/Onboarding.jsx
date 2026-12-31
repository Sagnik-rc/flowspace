import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { RESPAWN_COLORS } from "../respawn/design";

const prompts = [
  { key: "goal", title: "What comeback are you here for?", placeholder: "I want to become good at machine learning by December...", type: "textarea" },
  { key: "why", title: "Why does this matter to you?", placeholder: "Because I want to feel proud of the work I can do.", type: "textarea" },
  { key: "availability", title: "How much time can you protect most days?", placeholder: "45", type: "number" },
];

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ goal: "", why: "", availability: "45" });
  const prompt = prompts[step];
  const value = answers[prompt.key];
  const update = event => setAnswers(current => ({ ...current, [prompt.key]: event.target.value }));
  const next = () => step === prompts.length - 1 ? onComplete(answers) : setStep(current => current + 1);
  return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: RESPAWN_COLORS.midnight, color: RESPAWN_COLORS.text }}><section style={{ width: "100%", maxWidth: 680, background: "#211c3a", border: "1px solid #ffffff18", borderRadius: 28, padding: "clamp(24px, 6vw, 58px)" }}><div style={{ color: RESPAWN_COLORS.lime, display: "flex", gap: 8, alignItems: "center", fontWeight: 700 }}><Sparkles size={18} /> Familiar's campfire · {step + 1}/{prompts.length}</div><div style={{ height: 4, background: "#ffffff12", borderRadius: 99, margin: "24px 0 36px" }}><div style={{ height: "100%", width: `${((step + 1) / prompts.length) * 100}%`, background: RESPAWN_COLORS.lime, borderRadius: 99, transition: "width .3s" }} /></div><h1 style={{ fontSize: "clamp(32px, 6vw, 56px)", letterSpacing: "-.05em", margin: 0 }}>{prompt.title}</h1><p style={{ color: RESPAWN_COLORS.muted, lineHeight: 1.6, margin: "14px 0 26px" }}>No perfect answer needed. We’ll shape the first route around your real life.</p>{prompt.type === "textarea" ? <textarea autoFocus rows={5} value={value} onChange={update} placeholder={prompt.placeholder} style={fieldStyle} /> : <input autoFocus type="number" min="10" max="240" value={value} onChange={update} placeholder={prompt.placeholder} style={fieldStyle} />}<button disabled={!value.trim()} onClick={next} style={{ marginTop: 24, width: "100%", padding: 15, border: 0, borderRadius: 14, background: RESPAWN_COLORS.lime, color: RESPAWN_COLORS.midnight, fontWeight: 800, cursor: value.trim() ? "pointer" : "not-allowed", opacity: value.trim() ? 1 : .45 }}>Continue <ArrowRight size={17} style={{ verticalAlign: "middle" }} /></button></section></main>;
}

const fieldStyle = { width: "100%", padding: 15, resize: "vertical", borderRadius: 14, border: "1px solid #ffffff20", background: RESPAWN_COLORS.midnight, color: RESPAWN_COLORS.text, font: "inherit", fontSize: 16, lineHeight: 1.5 };
