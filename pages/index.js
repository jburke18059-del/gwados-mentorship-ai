import { useState, useRef, useEffect } from "react";
import Head from "next/head";

const PHASES = [
  { id: 1, icon: "🏗️", label: "Foundation", sub: "Identity & Setup" },
  { id: 2, icon: "💰", label: "Royalties", sub: "PROs & Distribution" },
  { id: 3, icon: "📱", label: "Social Media", sub: "Setup & Strategy" },
  { id: 4, icon: "📈", label: "Organic Growth", sub: "Algorithm & Audience" },
  { id: 5, icon: "🤝", label: "Face-to-Face", sub: "Real World Marketing" },
  { id: 6, icon: "🎨", label: "Branding", sub: "Identity & Press" },
  { id: 7, icon: "💸", label: "Income", sub: "Multiple Revenue" },
];

const QUICK_PROMPTS = [
  { icon: "🎯", label: "90-Day Plan", text: "Give me a complete 90-day action plan for where I am right now." },
  { icon: "💰", label: "Royalty Accounts", text: "Walk me step by step through every royalty and money account I need to set up." },
  { icon: "📱", label: "Content This Week", text: "Give me 7 content ideas I can post this week with captions and hashtags." },
  { icon: "📈", label: "Grow Organically", text: "Give me the full organic growth playbook I should follow daily on social media." },
  { icon: "🤝", label: "Networking Tips", text: "Give me scripts and strategies for marketing myself face to face at events." },
  { icon: "🎨", label: "Brand Checklist", text: "Give me a complete brand building checklist I can go through step by step." },
  { icon: "💸", label: "Make Money Now", text: "What are all the ways I can start making money right now in music?" },
  { icon: "🔥", label: "Social Audit", text: "Help me audit my social media and tell me exactly what to fix." },
];

const RESOURCES = [
  { cat: "PRO & Royalties", items: [["ASCAP", "ascap.com"], ["BMI", "bmi.com"], ["SoundExchange", "soundexchange.com"], ["Copyright Office", "copyright.gov"]] },
  { cat: "Distribution", items: [["DistroKid", "distrokid.com"], ["TuneCore", "tunecore.com"], ["CD Baby", "cdbaby.com"]] },
  { cat: "Beat Platforms", items: [["BeatStars", "beatstars.com"], ["Airbit", "airbit.com"], ["Traktrain", "traktrain.com"]] },
  { cat: "Engineering", items: [["SoundBetter", "soundbetter.com"], ["AirGigs", "airgigs.com"]] },
  { cat: "Social Tools", items: [["Beacons.ai", "beacons.ai"], ["NameCheckr", "namecheckr.com"], ["SubmitHub", "submithub.com"]] },
  { cat: "Invoicing", items: [["Wave", "waveapps.com"], ["HoneyBook", "honeybook.com"]] },
];

const C = {
  bg: "#08000f",
  surface: "#0f0020",
  card: "rgba(88,28,135,0.2)",
  border: "#2d1050",
  borderLight: "#4a1a7a",
  purple: "#a855f7",
  purpleDark: "#7c3aed",
  purpleLight: "#c084fc",
  gold: "#facc15",
  text: "#f3e8ff",
  textMuted: "#9d7ec7",
  textDim: "#5b3d8a",
  green: "#22c55e",
};

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState(null);
  const [activePhase, setActivePhase] = useState(null);
  const [started, setStarted] = useState(false);
  const [tab, setTab] = useState("chat");
  const [notes, setNotes] = useState("");
  const [notesSaved, setNotesSaved] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const chatRef = useRef(null);

  useEffect(() => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  }, [messages, loading]);

  useEffect(() => {
    const handleResize = () => {
      if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;
    setInput("");
    setTab("chat");
    if (inputRef.current) inputRef.current.style.height = "auto";

    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setMessages([...newMessages, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setMessages([...newMessages, { role: "assistant", content: `⚠️ ${e.message || "Something went wrong. Try again."}` }]);
    }
    setLoading(false);
  };

  const startSession = () => {
    setStarted(true);
    const intro = role
      ? `Ayy, welcome to Gwado's Mentorship! You're coming in as a ${role} — let's build you up from the ground up. 🔥\n\nWhat's your name, and where are you at right now — total beginner, some experience, or experienced but stuck?`
      : `Ayy, welcome to Gwado's Mentorship Program! 🎵\n\nI'm your personal music business mentor. What's your name, and are you a Producer, Engineer, or Artist?`;
    setMessages([{ role: "assistant", content: intro }]);
  };

  const jumpToPhase = (phase) => {
    setActivePhase(phase.id);
    setTab("chat");
    sendMessage(`Take me through Phase ${phase.id}: ${phase.label}. Give me the full breakdown and what I need to do right now.`);
  };

  const renderInline = (text) => {
    const parts = text.split(/\*\*(.+?)\*\*/g);
    return parts.map((p, i) => i % 2 === 1
      ? <strong key={i} style={{ color: "#e9d5ff" }}>{p}</strong>
      : p
    );
  };

  const formatMessage = (text) => {
    return text.split("\n").map((line, i) => {
      if (!line.trim()) return <div key={i} style={{ height: 5 }} />;
      if (line.startsWith("### ")) return <div key={i} style={{ color: C.purpleLight, fontWeight: 800, fontSize: "0.82rem", margin: "12px 0 4px", textTransform: "uppercase", letterSpacing: 0.4 }}>{line.replace("### ", "")}</div>;
      if (line.startsWith("## ")) return <div key={i} style={{ color: C.purple, fontWeight: 900, fontSize: "0.95rem", margin: "14px 0 5px" }}>{line.replace("## ", "")}</div>;
      if (line === "---") return <hr key={i} style={{ border: "none", borderTop: `1px solid ${C.border}`, margin: "8px 0" }} />;
      if (line.match(/^\d+\.\s/)) return (
        <div key={i} style={{ display: "flex", gap: 8, margin: "4px 0", lineHeight: 1.6 }}>
          <span style={{ color: C.purple, fontWeight: 700, flexShrink: 0 }}>{line.match(/^\d+/)[0]}.</span>
          <span style={{ fontSize: "0.875rem" }}>{renderInline(line.replace(/^\d+\.\s/, ""))}</span>
        </div>
      );
      if (line.startsWith("- ")) return (
        <div key={i} style={{ display: "flex", gap: 8, margin: "3px 0", lineHeight: 1.6 }}>
          <span style={{ color: C.gold, flexShrink: 0 }}>›</span>
          <span style={{ fontSize: "0.875rem" }}>{renderInline(line.slice(2))}</span>
        </div>
      );
      return <div key={i} style={{ margin: "3px 0", lineHeight: 1.65, fontSize: "0.875rem" }}>{renderInline(line)}</div>;
    });
  };

  // ── ONBOARDING ──────────────────────────────────────────────
  if (!started) {
    return (
      <>
        <Head>
          <title>Gwado's Mentorship AI</title>
          <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
          <meta name="theme-color" content="#08000f" />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        </Head>
        <div style={{ minHeight: "100dvh", background: C.bg, display: "flex", flexDirection: "column", fontFamily: "'Segoe UI', system-ui, sans-serif", color: C.text }}>
          <div style={{ padding: "max(24px, env(safe-area-inset-top)) 20px 20px", background: C.surface, borderBottom: `1px solid ${C.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 48, height: 48, background: `linear-gradient(135deg, ${C.purpleDark}, ${C.gold})`, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: "1.3rem", color: "white", flexShrink: 0 }}>G</div>
              <div>
                <div style={{ fontWeight: 900, fontSize: "1.05rem" }}>GWADO'S MENTORSHIP AI</div>
                <div style={{ color: C.textMuted, fontSize: "0.75rem", marginTop: 2 }}>Music Business · Brand · Growth</div>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "20px", WebkitOverflowScrolling: "touch" }}>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: "16px", marginBottom: 20 }}>
              <div style={{ color: C.text, fontSize: "0.88rem", lineHeight: 1.7 }}>
                Your personal music industry mentor. 7 phases covering <strong style={{ color: C.purpleLight }}>royalty accounts, brand building, social media growth, face-to-face marketing</strong>, and real income streams — built for producers, engineers & artists.
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ color: C.purpleLight, fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>What's your role?</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[
                  { r: "Artist", icon: "🎤", desc: "Performer, songwriter" },
                  { r: "Producer", icon: "🎛️", desc: "Beat maker, track creator" },
                  { r: "Engineer", icon: "🎚️", desc: "Mixer, mastering, recording" },
                  { r: null, icon: "🤷", desc: "Not sure — help me figure it out" },
                ].map(({ r, icon, desc }) => (
                  <button key={r || "none"} onClick={() => setRole(r)}
                    style={{ padding: "14px 12px", borderRadius: 14, border: `2px solid ${role === r ? C.purple : C.border}`, background: role === r ? "rgba(168,85,247,0.18)" : "rgba(88,28,135,0.1)", cursor: "pointer", textAlign: "left", minHeight: 80 }}>
                    <div style={{ fontSize: "1.3rem", marginBottom: 5 }}>{icon}</div>
                    <div style={{ color: C.text, fontWeight: 700, fontSize: "0.85rem" }}>{r || "Not Sure"}</div>
                    <div style={{ color: C.textMuted, fontSize: "0.72rem", marginTop: 2, lineHeight: 1.3 }}>{desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <div style={{ color: C.purpleLight, fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>7 Program Phases</div>
              {PHASES.map(p => (
                <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: `1px solid ${C.border}` }}>
                  <span style={{ fontSize: "1.2rem", width: 28, textAlign: "center" }}>{p.icon}</span>
                  <div>
                    <div style={{ color: C.text, fontWeight: 700, fontSize: "0.82rem" }}>Phase {p.id}: {p.label}</div>
                    <div style={{ color: C.textDim, fontSize: "0.7rem" }}>{p.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ padding: "16px 20px", paddingBottom: "max(20px, env(safe-area-inset-bottom))", background: C.bg, borderTop: `1px solid ${C.border}` }}>
            <button onClick={startSession}
              style={{ width: "100%", padding: "18px", background: `linear-gradient(90deg, ${C.purpleDark}, ${C.purple})`, border: "none", borderRadius: 16, color: "white", fontWeight: 900, fontSize: "1.05rem", cursor: "pointer", boxShadow: "0 0 30px rgba(168,85,247,0.3)" }}>
              🎵 Start My Mentorship Session
            </button>
          </div>
        </div>
        <style>{`* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; } body { margin: 0; background: #08000f; overscroll-behavior: none; }`}</style>
      </>
    );
  }

  // ── MAIN APP ────────────────────────────────────────────────
  return (
    <>
      <Head>
        <title>Gwado's Mentorship AI{studentName ? ` — ${studentName}` : ""}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#08000f" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </Head>

      <div style={{ height: "100dvh", display: "flex", flexDirection: "column", background: C.bg, fontFamily: "'Segoe UI', system-ui, sans-serif", color: C.text, overflow: "hidden" }}>

        {/* TOP BAR */}
        <div style={{ padding: "12px 16px", paddingTop: "max(12px, env(safe-area-inset-top))", background: C.surface, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <div style={{ width: 36, height: 36, background: `linear-gradient(135deg, ${C.purpleDark}, ${C.gold})`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: "1rem", color: "white", flexShrink: 0 }}>G</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: "0.88rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {activePhase ? `${PHASES[activePhase - 1].icon} Phase ${activePhase}: ${PHASES[activePhase - 1].label}` : "Gwado's Mentorship AI"}
            </div>
            <div style={{ color: C.textMuted, fontSize: "0.68rem" }}>
              {studentName ? `${studentName} · ` : ""}{role || "All Tracks"} · Online
            </div>
          </div>
          <button onClick={() => setShowMenu(!showMenu)}
            style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${C.border}`, background: showMenu ? C.card : "transparent", color: C.textMuted, fontWeight: 700, fontSize: "1.2rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            ⋯
          </button>
        </div>

        {/* DROPDOWN MENU */}
        {showMenu && (
          <>
            <div onClick={() => setShowMenu(false)} style={{ position: "fixed", inset: 0, zIndex: 99 }} />
            <div style={{ position: "absolute", top: 60, right: 12, zIndex: 100, background: C.surface, border: `1px solid ${C.borderLight}`, borderRadius: 14, padding: "8px", minWidth: 190, boxShadow: "0 8px 32px rgba(0,0,0,0.6)" }}>
              {[
                { label: "🔄 New Session", action: () => { setStarted(false); setMessages([]); setRole(null); setStudentName(""); setActivePhase(null); setNotes(""); setShowMenu(false); } },
              ].map(item => (
                <button key={item.label} onClick={item.action}
                  style={{ width: "100%", padding: "13px 14px", background: "transparent", border: "none", color: C.text, fontWeight: 600, fontSize: "0.88rem", cursor: "pointer", textAlign: "left", borderRadius: 10 }}>
                  {item.label}
                </button>
              ))}
            </div>
          </>
        )}

        {/* CONTENT AREA */}
        <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>

          {/* ── CHAT ── */}
          {tab === "chat" && (
            <>
              {messages.length <= 1 && (
                <div style={{ padding: "12px 14px 0", flexShrink: 0 }}>
                  <div style={{ fontSize: "0.7rem", color: C.textDim, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>Quick Start</div>
                  <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, scrollbarWidth: "none" }}>
                    {QUICK_PROMPTS.map(q => (
                      <button key={q.label} onClick={() => sendMessage(q.text)}
                        style={{ flexShrink: 0, padding: "10px 12px", background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, cursor: "pointer", textAlign: "left", minWidth: 108 }}>
                        <div style={{ fontSize: "1rem", marginBottom: 4 }}>{q.icon}</div>
                        <div style={{ color: C.text, fontWeight: 700, fontSize: "0.7rem", lineHeight: 1.3 }}>{q.label}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={chatRef} style={{ flex: 1, overflowY: "auto", padding: "14px", display: "flex", flexDirection: "column", gap: 16, WebkitOverflowScrolling: "touch" }}>
                {messages.map((m, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, justifyContent: m.role === "user" ? "flex-end" : "flex-start", alignItems: "flex-end" }}>
                    {m.role === "assistant" && (
                      <div style={{ width: 30, height: 30, borderRadius: 9, background: `linear-gradient(135deg, ${C.purpleDark}, ${C.gold})`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: "0.8rem", color: "white", flexShrink: 0 }}>G</div>
                    )}
                    <div style={{ maxWidth: "80%", padding: "12px 15px", borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px", background: m.role === "user" ? `linear-gradient(135deg, ${C.purpleDark}, ${C.purple})` : C.card, border: m.role === "user" ? "none" : `1px solid ${C.border}`, color: C.text, wordBreak: "break-word" }}>
                      {m.role === "assistant" ? formatMessage(m.content) : <span style={{ fontSize: "0.875rem", lineHeight: 1.5 }}>{m.content}</span>}
                    </div>
                    {m.role === "user" && (
                      <div style={{ width: 30, height: 30, borderRadius: 9, background: "rgba(168,85,247,0.25)", border: `1px solid ${C.borderLight}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: "0.8rem", color: C.purple, flexShrink: 0 }}>
                        {studentName ? studentName[0].toUpperCase() : "U"}
                      </div>
                    )}
                  </div>
                ))}
                {loading && (
                  <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
                    <div style={{ width: 30, height: 30, borderRadius: 9, background: `linear-gradient(135deg, ${C.purpleDark}, ${C.gold})`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: "0.8rem", color: "white", flexShrink: 0 }}>G</div>
                    <div style={{ padding: "12px 16px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "18px 18px 18px 4px", display: "flex", gap: 5, alignItems: "center" }}>
                      {[0, 1, 2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: C.purple, animation: "pulse 1.2s ease-in-out infinite", animationDelay: `${i * 0.2}s` }} />)}
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              <div style={{ padding: "10px 12px", paddingBottom: "max(12px, env(safe-area-inset-bottom))", borderTop: `1px solid ${C.border}`, background: "rgba(8,0,15,0.98)", display: "flex", gap: 10, alignItems: "flex-end", flexShrink: 0 }}>
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 100) + "px"; }}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                  placeholder="Ask your mentor anything..."
                  rows={1}
                  style={{ flex: 1, background: "rgba(88,28,135,0.18)", border: `1px solid ${C.borderLight}`, borderRadius: 20, padding: "11px 16px", color: C.text, fontSize: "16px", resize: "none", outline: "none", fontFamily: "inherit", lineHeight: 1.5, maxHeight: 100, overflowY: "auto" }}
                />
                <button onClick={() => sendMessage()} disabled={loading || !input.trim()}
                  style={{ width: 44, height: 44, borderRadius: "50%", background: loading || !input.trim() ? "rgba(88,28,135,0.25)" : `linear-gradient(135deg, ${C.purpleDark}, ${C.purple})`, border: "none", color: "white", fontWeight: 900, fontSize: "1.1rem", cursor: loading || !input.trim() ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: !loading && input.trim() ? "0 0 16px rgba(168,85,247,0.4)" : "none" }}>
                  ↑
                </button>
              </div>
            </>
          )}

          {/* ── PHASES ── */}
          {tab === "phases" && (
            <div style={{ flex: 1, overflowY: "auto", padding: "14px", WebkitOverflowScrolling: "touch" }}>
              <div style={{ color: C.textMuted, fontSize: "0.8rem", lineHeight: 1.5, marginBottom: 14, padding: "12px 14px", background: C.card, borderRadius: 12, border: `1px solid ${C.border}` }}>
                Tap any phase to jump straight in. The AI will give you the full breakdown and your next steps.
              </div>
              {PHASES.map(p => (
                <button key={p.id} onClick={() => jumpToPhase(p)}
                  style={{ width: "100%", padding: "16px", background: activePhase === p.id ? "rgba(168,85,247,0.2)" : C.card, border: `1px solid ${activePhase === p.id ? C.purple : C.border}`, borderRadius: 14, cursor: "pointer", textAlign: "left", marginBottom: 10, display: "flex", alignItems: "center", gap: 14 }}>
                  <span style={{ fontSize: "1.6rem", width: 38, textAlign: "center" }}>{p.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: activePhase === p.id ? C.purple : C.text, fontWeight: 800, fontSize: "0.9rem" }}>Phase {p.id}: {p.label}</div>
                    <div style={{ color: C.textDim, fontSize: "0.74rem", marginTop: 2 }}>{p.sub}</div>
                  </div>
                  <span style={{ color: C.textDim, fontSize: "1.1rem" }}>›</span>
                </button>
              ))}

              <div style={{ marginTop: 8 }}>
                <div style={{ color: C.purpleLight, fontSize: "0.74rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>📝 Session Notes</div>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Take notes during your session..."
                  style={{ width: "100%", minHeight: 130, background: "rgba(88,28,135,0.12)", border: `1px solid ${C.border}`, borderRadius: 12, padding: "12px", color: C.text, fontSize: "0.875rem", resize: "none", outline: "none", fontFamily: "inherit", lineHeight: 1.6, boxSizing: "border-box" }}
                />
                <button onClick={() => { setNotesSaved(true); setTimeout(() => setNotesSaved(false), 2000); }}
                  style={{ marginTop: 8, width: "100%", padding: "13px", background: notesSaved ? "rgba(34,197,94,0.15)" : "rgba(168,85,247,0.15)", border: `1px solid ${notesSaved ? C.green : C.borderLight}`, borderRadius: 12, color: notesSaved ? C.green : C.purple, fontWeight: 700, fontSize: "0.85rem", cursor: "pointer" }}>
                  {notesSaved ? "✓ Saved!" : "Save Notes"}
                </button>
              </div>
            </div>
          )}

          {/* ── RESOURCES ── */}
          {tab === "resources" && (
            <div style={{ flex: 1, overflowY: "auto", padding: "14px", WebkitOverflowScrolling: "touch" }}>
              <div style={{ color: C.textMuted, fontSize: "0.8rem", marginBottom: 16 }}>Every platform and tool in your mentorship program. Tap to open.</div>
              {RESOURCES.map(({ cat, items }) => (
                <div key={cat} style={{ marginBottom: 20 }}>
                  <div style={{ color: C.purpleLight, fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>{cat}</div>
                  {items.map(([name, url]) => (
                    <a key={name} href={`https://${url}`} target="_blank" rel="noopener noreferrer"
                      style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "13px 0", borderBottom: `1px solid ${C.border}`, textDecoration: "none" }}>
                      <span style={{ color: C.text, fontWeight: 600, fontSize: "0.88rem" }}>{name}</span>
                      <span style={{ color: C.purple, fontSize: "0.75rem" }}>{url} →</span>
                    </a>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* BOTTOM TAB BAR */}
        <div style={{ display: "flex", borderTop: `1px solid ${C.border}`, background: C.surface, flexShrink: 0, paddingBottom: "env(safe-area-inset-bottom)" }}>
          {[
            { id: "chat", icon: "💬", label: "Chat" },
            { id: "phases", icon: "📋", label: "Phases" },
            { id: "resources", icon: "🔗", label: "Resources" },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{ flex: 1, padding: "12px 4px 10px", background: "transparent", border: "none", borderTop: tab === t.id ? `2px solid ${C.purple}` : "2px solid transparent", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              <span style={{ fontSize: "1.2rem" }}>{t.icon}</span>
              <span style={{ color: tab === t.id ? C.purple : C.textDim, fontSize: "0.65rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.3 }}>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      <style>{`
        * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
        body { margin: 0; background: #08000f; overscroll-behavior: none; }
        @keyframes pulse { 0%,100%{opacity:0.3;transform:scale(0.8)} 50%{opacity:1;transform:scale(1)} }
        ::-webkit-scrollbar { display: none; }
        textarea::placeholder { color: #3d1f6b; }
        input::placeholder { color: #3d1f6b; }
        button { -webkit-tap-highlight-color: transparent; }
        a { -webkit-tap-highlight-color: transparent; }
      `}</style>
    </>
  );
}
