import { useState, useEffect } from "react";
import Upload from "./Upload";
import Login from "./Login";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const threatData = [
  { time: "00:00", threats: 3 }, { time: "04:00", threats: 7 },
  { time: "08:00", threats: 12 }, { time: "10:00", threats: 5 },
  { time: "12:00", threats: 19 }, { time: "14:00", threats: 8 },
  { time: "16:00", threats: 23 }, { time: "18:00", threats: 14 },
  { time: "20:00", threats: 31 }, { time: "22:00", threats: 9 },
];

const assetTypeData = [
  { name: "Images", value: 42 }, { name: "Videos", value: 28 },
  { name: "Documents", value: 18 }, { name: "Audio", value: 12 },
];

const COLORS = ["#00f5c4", "#0ea5e9", "#f59e0b", "#ef4444"];

const alerts = [
  { id: 1, asset: "ipl_final_highlights.mp4", type: "Video", status: "Unauthorized Repost", severity: "high", site: "piratecontent.io", time: "2 min ago", explanation: null },
  { id: 2, asset: "epl_matchday_thumbnail.jpg", type: "Image", status: "Copyright Violation", severity: "medium", site: "resharecdn.net", time: "11 min ago", explanation: null },
  { id: 3, asset: "champions_league_clip.mp4", type: "Video", status: "Piracy Detected", severity: "high", site: "leakstreams.ru", time: "34 min ago", explanation: null },
  { id: 4, asset: "official_broadcast_audio.mp3", type: "Audio", status: "Duplicate Detected", severity: "low", site: "freesports.cc", time: "1 hr ago", explanation: null },
];

const severityColors = {
  high: { bg: "rgba(239,68,68,0.12)", border: "#ef4444", text: "#ef4444" },
  medium: { bg: "rgba(245,158,11,0.12)", border: "#f59e0b", text: "#f59e0b" },
  low: { bg: "rgba(0,245,196,0.12)", border: "#00f5c4", text: "#00f5c4" },
};

const statCards = [
  { label: "Assets Monitored", value: "3,841", icon: "🛡️", delta: "+24 today" },
  { label: "Piracy Alerts", value: "57", icon: "⚠️", delta: "+8 this hour", alert: true },
  { label: "Takedowns Requested", value: "312", icon: "✅", delta: "last 7 days" },
  { label: "Risk Score", value: "81/100", icon: "📊", delta: "High Risk", alert: true },
];

export default function ShieldSight() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [alertList, setAlertList] = useState(alerts);
  const [loadingId, setLoadingId] = useState(null);
  const [pulse, setPulse] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [nextRetryAt, setNextRetryAt] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setPulse((p) => !p), 2000);
    return () => clearInterval(interval);
  }, []);

  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />;


  const explainThreat = async (alert) => {
    if (Date.now() < nextRetryAt) {
      setAlertList((prev) => prev.map((a) => (
        a.id === alert.id
          ? { ...a, explanation: "Rate limit hit. Wait a few seconds, then try again." }
          : a
      )));
      return;
    }

    setLoadingId(alert.id);
    try {
      const response = await fetch("http://localhost:3001/anthropic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `You are a sports media piracy detection AI. In 2-3 sentences, explain why this content is flagged and suggest one immediate action. Be direct and concise.
Asset: ${alert.asset}, Type: ${alert.type}, Status: ${alert.status}, Severity: ${alert.severity}, Site: ${alert.site}`
          }],
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 429) {
          setNextRetryAt(Date.now() + 15000);
        }

        const details = data.details?.message;
        let message = data.error || details || "Unable to generate explanation.";

        if (response.status === 429) {
          if (details?.includes("limit: 0")) {
            message = "Gemini quota is 0 for this key/project right now. Create a new key/project or enable billing in Google AI Studio.";
          } else {
            message = details || data.error || "Gemini rate limit hit. Please wait and try again.";
          }
        }

        throw new Error(message);
      }

      const explanation = data.candidates?.[0]?.content?.parts?.[0]?.text || "Unable to generate explanation.";
      setAlertList((prev) => prev.map((a) => a.id === alert.id ? { ...a, explanation } : a));
    } catch (error) {
      const message = error.message || "Failed to fetch explanation.";
      setAlertList((prev) => prev.map((a) => a.id === alert.id ? { ...a, explanation: message } : a));
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#060d1a", color: "#e2e8f0", fontFamily: "'DM Mono', monospace" }}>
      {/* Sidebar */}
      <aside style={{ width: 200, background: "#080f1f", borderRight: "1px solid #0f2040", display: "flex", flexDirection: "column", padding: "24px 0" }}>
        <div style={{ padding: "0 20px 28px", borderBottom: "1px solid #0f2040" }}>
          <span style={{ fontSize: 20, color: "#00f5c4" }}>⬡ </span>
          <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: "0.05em" }}>ShieldSight</span>
        </div>
        <nav style={{ display: "flex", flexDirection: "column", padding: "20px 0", flex: 1 }}>
          {["overview", "assets", "alerts", "reports"].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", background: activeTab === tab ? "rgba(0,245,196,0.06)" : "transparent", border: "none", color: activeTab === tab ? "#00f5c4" : "#475569", fontSize: 13, cursor: "pointer", textAlign: "left" }}>
              {tab === "overview" ? "▦" : tab === "assets" ? "◈" : tab === "alerts" ? "◬" : "◉"} {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: 20, borderTop: "1px solid #0f2040" }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#00f5c4", boxShadow: pulse ? "0 0 8px #00f5c4" : "none", transition: "box-shadow 0.5s" }} />
          <span style={{ fontSize: 11, color: "#334155" }}>Live Monitoring</span>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, padding: "28px 32px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 20 }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>Sports Media Integrity Tracker</h1>
            <p style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>Real-time piracy detection · Updated just now</p>
          </div>
          <div style={{ padding: "6px 14px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 6, fontSize: 12, color: "#ef4444" }}>
            🔴 57 Active Threats
          </div>
        </header>

        {/* Stat Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
          {statCards.map((card) => (
            <div key={card.label} style={{ background: "#0a1628", border: `1px solid ${card.alert ? "rgba(239,68,68,0.3)" : "#0f2040"}`, borderRadius: 10, padding: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontSize: 18 }}>{card.icon}</span>
                <span style={{ fontSize: 10, color: card.alert ? "#ef4444" : "#00f5c4" }}>{card.delta}</span>
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, color: "#f1f5f9" }}>{card.value}</div>
              <div style={{ fontSize: 11, color: "#475569", marginTop: 4, textTransform: "uppercase", letterSpacing: "0.05em" }}>{card.label}</div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div style={{ display: "flex", gap: 14 }}>
          <div style={{ flex: 2, background: "#0a1628", border: "1px solid #0f2040", borderRadius: 10, padding: 18 }}>
            <h2 style={{ fontSize: 12, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Threat Activity (24h)</h2>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={threatData}>
                <defs>
                  <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f5c4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00f5c4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#334155" tick={{ fill: "#64748b", fontSize: 11 }} />
                <YAxis stroke="#334155" tick={{ fill: "#64748b", fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, color: "#e2e8f0" }} />
                <Area type="monotone" dataKey="threats" stroke="#00f5c4" fill="url(#tg)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div style={{ flex: 1, background: "#0a1628", border: "1px solid #0f2040", borderRadius: 10, padding: 18 }}>
            <h2 style={{ fontSize: 12, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>By Asset Type</h2>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <PieChart width={120} height={120}>
                <Pie data={assetTypeData} cx={55} cy={55} innerRadius={35} outerRadius={55} dataKey="value">
                  {assetTypeData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
              </PieChart>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {assetTypeData.map((item, i) => (
                  <div key={item.name} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS[i] }} />
                    <span style={{ fontSize: 12, color: "#94a3b8", flex: 1 }}>{item.name}</span>
                    <span style={{ fontSize: 12, color: "#64748b" }}>{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Alerts */}
        <div style={{ background: "#0a1628", border: "1px solid #0f2040", borderRadius: 10, padding: 18 }}>
          <h2 style={{ fontSize: 12, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>🚨 Live Piracy Alerts</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {alertList.map((alert) => {
              const sc = severityColors[alert.severity];
              return (
                <div key={alert.id} style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", padding: "12px 14px", borderRadius: 8, background: sc.bg, borderLeft: `3px solid ${sc.border}`, gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>{alert.asset}</span>
                      <span style={{ fontSize: 9, padding: "2px 7px", borderRadius: 4, color: sc.text, border: `1px solid ${sc.border}`, letterSpacing: "0.08em" }}>{alert.severity.toUpperCase()}</span>
                    </div>
                    <div style={{ display: "flex", gap: 8, fontSize: 11, color: "#94a3b8", flexWrap: "wrap" }}>
                      <span>{alert.type}</span><span style={{ color: "#94a3b8" }}>·</span>
                      <span style={{ color: sc.text }}>{alert.status}</span><span style={{ color: "#94a3b8" }}>·</span>
                      <span style={{ color: "#64748b" }}>{alert.site}</span><span style={{ color: "#94a3b8" }}>·</span>
                      <span style={{ color: "#475569" }}>{alert.time}</span>
                    </div>
                    {alert.explanation && (
                      <div style={{ marginTop: 10, padding: "10px 12px", background: "rgba(0,245,196,0.05)", border: "1px solid rgba(0,245,196,0.15)", borderRadius: 6 }}>
                        <span style={{ fontSize: 10, color: "#00f5c4", letterSpacing: "0.08em", fontWeight: 600 }}>✦ AI Explanation</span>
                        <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 4, lineHeight: 1.6 }}>{alert.explanation}</p>
                      </div>
                    )}
                  </div>
                  <button onClick={() => explainThreat(alert)} disabled={loadingId === alert.id} style={{ padding: "7px 14px", background: "rgba(0,245,196,0.08)", border: "1px solid rgba(0,245,196,0.25)", borderRadius: 6, color: "#00f5c4", fontSize: 11, cursor: "pointer", whiteSpace: "nowrap", opacity: loadingId === alert.id ? 0.6 : 1 }}>
                    {loadingId === alert.id ? "Analyzing..." : alert.explanation ? "Re-analyze" : "✦ Explain"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        {activeTab === "assets" && <Upload />}
      </main>
    </div>
  );
}
