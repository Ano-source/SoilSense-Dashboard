import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar, Legend } from "recharts";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=JetBrains+Mono:wght@300;400;500&display=swap');`;

const STYLES = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  :root {
    --soil-deep: #0f0d0a; --soil-dark: #1a1510; --soil-mid: #2a1f14;
    --soil-warm: #3d2b1a; --moss: #3a5a32; --moss-light: #5c8a4e;
    --amber: #d4820a; --clay: #8b5e3c; --sand: #c8a97e;
    --text-primary: #e8d5b0; --text-muted: #8a7560;
    --danger: #c0392b; --success: #27ae60;
    --border: rgba(200,169,126,0.12);
  }
  body { background: var(--soil-deep); font-family: 'JetBrains Mono', monospace; color: var(--text-primary); min-height: 100vh; overflow-x: hidden; }
  .grain { position: fixed; inset: 0; pointer-events: none; z-index: 0; background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E"); opacity: 0.6; }
  .dashboard { position: relative; z-index: 1; max-width: 1280px; margin: 0 auto; padding: 0 16px 40px; }
  .header { padding: 24px 0 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; animation: fadeDown 0.6s ease both; }
  .logo-area { display: flex; align-items: center; gap: 12px; }
  .logo-icon { width: 44px; height: 44px; border-radius: 12px; background: linear-gradient(135deg, var(--moss), var(--soil-warm)); display: flex; align-items: center; justify-content: center; font-size: 20px; border: 1px solid var(--moss-light); box-shadow: 0 0 20px rgba(58,90,50,0.4); flex-shrink: 0; }
  .logo-text h1 { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 900; color: var(--text-primary); }
  .logo-text p { font-size: 9px; color: var(--text-muted); letter-spacing: 2px; text-transform: uppercase; margin-top: 2px; }
  .live-badge { display: flex; align-items: center; gap: 8px; background: rgba(39,174,96,0.1); border: 1px solid rgba(39,174,96,0.3); padding: 6px 14px; border-radius: 20px; font-size: 11px; color: var(--success); letter-spacing: 1px; text-transform: uppercase; white-space: nowrap; }
  .live-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--success); animation: pulse 2s infinite; }
  .section-label { font-size: 9px; letter-spacing: 3px; text-transform: uppercase; color: var(--text-muted); margin: 24px 0 12px; display: flex; align-items: center; gap: 12px; }
  .section-label::after { content: ''; flex: 1; height: 1px; background: var(--border); }
  .farm-bar { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; animation: fadeUp 0.6s 0.1s ease both; }
  @media(min-width: 640px) { .farm-bar { grid-template-columns: repeat(4, 1fr); } }
  .farm-stat { background: var(--soil-mid); border: 1px solid var(--border); border-radius: 14px; padding: 16px; transition: border-color 0.3s; }
  .farm-stat:hover { border-color: var(--clay); }
  .farm-stat-label { font-size: 9px; letter-spacing: 2px; color: var(--text-muted); text-transform: uppercase; }
  .farm-stat-val { font-family: 'Playfair Display', serif; font-size: 26px; font-weight: 700; margin: 4px 0 2px; line-height: 1; }
  .farm-stat-sub { font-size: 10px; color: var(--text-muted); }
  .main-grid { display: grid; grid-template-columns: 1fr; gap: 16px; animation: fadeUp 0.6s 0.2s ease both; }
  @media(min-width: 900px) { .main-grid { grid-template-columns: 1fr 320px; } }
  .sensor-map-card { background: var(--soil-mid); border: 1px solid var(--border); border-radius: 18px; padding: 20px; }
  .card-title { font-family: 'Playfair Display', serif; font-size: 15px; font-weight: 700; margin-bottom: 4px; }
  .card-sub { font-size: 10px; color: var(--text-muted); letter-spacing: 1px; margin-bottom: 16px; }
  .field-map { position: relative; width: 100%; height: 280px; background: linear-gradient(145deg, #1a2e14 0%, #0f1f0a 40%, #1a2a0e 70%, #141e0a 100%); border-radius: 12px; border: 1px solid rgba(58,90,50,0.3); }
  @media(min-width: 640px) { .field-map { height: 320px; } }
  .crop-rows { position: absolute; inset: 0; border-radius: 12px; background-image: repeating-linear-gradient(0deg, transparent, transparent 22px, rgba(58,90,50,0.08) 22px, rgba(58,90,50,0.08) 24px); }
  .field-label { position: absolute; top: 10px; left: 14px; font-size: 9px; letter-spacing: 2px; color: rgba(200,169,126,0.4); text-transform: uppercase; z-index: 1; }
  .sensor-node { position: absolute; cursor: pointer; transform: translate(-50%, -50%); transition: transform 0.2s; z-index: 10; }
  .sensor-node:hover { transform: translate(-50%, -50%) scale(1.2); }
  .node-ring { position: absolute; inset: -10px; border-radius: 50%; border: 1px solid; animation: ripple 3s infinite; pointer-events: none; }
  .node-dot { width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; position: relative; z-index: 2; border: 2px solid; }
  .node-label { position: absolute; top: 28px; left: 50%; transform: translateX(-50%); font-size: 8px; white-space: nowrap; letter-spacing: 1px; background: rgba(10,8,5,0.85); padding: 2px 7px; border-radius: 4px; z-index: 3; }
  .side-panel { display: flex; flex-direction: column; gap: 14px; }
  .sensor-detail { background: var(--soil-mid); border: 1px solid var(--border); border-radius: 18px; padding: 20px; }
  .sensor-id { font-size: 9px; letter-spacing: 2px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: center; }
  .sensor-signal { display: flex; gap: 3px; align-items: flex-end; }
  .signal-bar { width: 4px; border-radius: 2px; background: var(--moss-light); }
  .metric-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .metric-item { background: var(--soil-warm); border-radius: 10px; padding: 12px; border: 1px solid var(--border); }
  .metric-name { font-size: 9px; color: var(--text-muted); letter-spacing: 1.5px; text-transform: uppercase; }
  .metric-val { font-size: 20px; font-weight: 500; margin: 4px 0 2px; }
  .metric-unit { font-size: 9px; color: var(--text-muted); }
  .metric-bar-bg { height: 3px; background: rgba(255,255,255,0.05); border-radius: 2px; margin-top: 8px; overflow: hidden; }
  .metric-bar-fill { height: 100%; border-radius: 2px; transition: width 1.2s cubic-bezier(0.4,0,0.2,1); }
  .reco-card { background: var(--soil-mid); border: 1px solid var(--border); border-radius: 18px; padding: 18px; }
  .reco-item { display: flex; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); }
  .reco-item:last-child { border-bottom: none; padding-bottom: 0; }
  .reco-icon { width: 32px; height: 32px; border-radius: 8px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-size: 14px; }
  .reco-title { font-size: 11px; font-weight: 500; color: var(--text-primary); margin-bottom: 2px; }
  .reco-desc { font-size: 10px; color: var(--text-muted); line-height: 1.5; }
  .chart-row { animation: fadeUp 0.6s 0.35s ease both; }
  .chart-grid { display: grid; grid-template-columns: 1fr; gap: 16px; }
  @media(min-width: 768px) { .chart-grid { grid-template-columns: 1fr 1fr; } }
  .chart-card { background: var(--soil-mid); border: 1px solid var(--border); border-radius: 18px; padding: 20px; }
  .chart-tabs { display: flex; gap: 4px; flex-wrap: wrap; }
  .chart-tab { padding: 5px 12px; border-radius: 8px; font-size: 10px; letter-spacing: 1px; text-transform: uppercase; cursor: pointer; border: 1px solid transparent; transition: all 0.2s; background: none; color: var(--text-muted); font-family: 'JetBrains Mono', monospace; }
  .chart-tab.active { background: var(--soil-warm); border-color: var(--clay); color: var(--text-primary); }
  .alerts-row { display: grid; grid-template-columns: 1fr; gap: 10px; animation: fadeUp 0.6s 0.45s ease both; }
  @media(min-width: 640px) { .alerts-row { grid-template-columns: repeat(3, 1fr); } }
  .alert-card { border-radius: 14px; padding: 14px 16px; border-left: 3px solid; position: relative; overflow: hidden; }
  .alert-card::before { content: ''; position: absolute; inset: 0; opacity: 0.06; background: currentColor; }
  .alert-type { font-size: 9px; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 6px; }
  .alert-msg { font-size: 11px; line-height: 1.5; color: var(--text-primary); }
  .alert-time { font-size: 9px; margin-top: 8px; opacity: 0.5; }
  .footer { text-align: center; color: var(--text-muted); font-size: 9px; letter-spacing: 2px; text-transform: uppercase; margin-top: 40px; padding-top: 20px; border-top: 1px solid var(--border); }
  .custom-tooltip { background: var(--soil-dark); border: 1px solid var(--border); border-radius: 10px; padding: 10px 14px; font-size: 11px; font-family: 'JetBrains Mono', monospace; }
  @keyframes fadeDown { from { opacity:0; transform:translateY(-14px); } to { opacity:1; transform:none; } }
  @keyframes fadeUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:none; } }
  @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(0.9)} }
  @keyframes ripple { 0%{transform:scale(0.8);opacity:0.5} 100%{transform:scale(2.5);opacity:0} }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: var(--soil-deep); }
  ::-webkit-scrollbar-thumb { background: var(--soil-warm); border-radius: 4px; }
`;

const SENSOR_NODES = [
  { id: "N-01", label: "Node 01", x: 20, y: 22 },
  { id: "N-02", label: "Node 02", x: 45, y: 52 },
  { id: "N-03", label: "Node 03", x: 68, y: 18 },
  { id: "N-04", label: "Node 04", x: 80, y: 68 },
  { id: "N-05", label: "Node 05", x: 28, y: 75 },
];

const BASE_DATA = {
  "N-01": { moisture: 68, nitrogen: 42, phosphorus: 31, potassium: 58 },
  "N-02": { moisture: 34, nitrogen: 18, phosphorus: 45, potassium: 29 },
  "N-03": { moisture: 72, nitrogen: 55, phosphorus: 38, potassium: 61 },
  "N-04": { moisture: 81, nitrogen: 48, phosphorus: 52, potassium: 44 },
  "N-05": { moisture: 12, nitrogen: 8,  phosphorus: 14, potassium: 11 },
};

const IDEAL = { moisture: [60,80], nitrogen: [35,65], phosphorus: [30,55], potassium: [40,70] };

function getStatus(key, val) {
  const [lo, hi] = IDEAL[key];
  if (val < lo * 0.6 || val > hi * 1.3) return "crit";
  if (val < lo || val > hi) return "warn";
  return "ok";
}

const STATUS_COLORS = { ok: "#5c8a4e", warn: "#d4820a", crit: "#c0392b" };
const METRIC_COLORS = { moisture: "#4a9ede", nitrogen: "#5c8a4e", phosphorus: "#c8a97e", potassium: "#d4820a" };

function generate7Day(base) {
  const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  return days.map(day => ({
    day,
    moisture:   Math.max(5,  Math.min(95,  base.moisture   + (Math.random()-0.5)*20)),
    nitrogen:   Math.max(0,  Math.min(100, base.nitrogen   + (Math.random()-0.5)*15)),
    phosphorus: Math.max(0,  Math.min(100, base.phosphorus + (Math.random()-0.5)*12)),
    potassium:  Math.max(0,  Math.min(100, base.potassium  + (Math.random()-0.5)*18)),
  }));
}

function generate24hr(base) {
  return Array.from({ length: 24 }, (_, i) => ({
    time: `${i}:00`,
    value: Math.max(5, Math.min(100, base + (Math.random()-0.5)*16)),
  }));
}

const RECOS = {
  "N-01": [{ icon:"💧", title:"Moisture optimal", desc:"No irrigation needed today.", color:"#27ae60" },
           { icon:"🌱", title:"Nitrogen slightly low", desc:"Consider 20kg/ha urea next week.", color:"#d4820a" }],
  "N-02": [{ icon:"⚠️", title:"Low moisture", desc:"Irrigate 15mm within 48hrs.", color:"#c0392b" },
           { icon:"🧪", title:"Nitrogen deficiency", desc:"Apply nitrogen fertiliser ASAP.", color:"#c0392b" }],
  "N-03": [{ icon:"✅", title:"All nutrients balanced", desc:"Ideal conditions detected.", color:"#27ae60" },
           { icon:"📈", title:"Potassium elevated", desc:"Monitor over next 5 days.", color:"#d4820a" }],
  "N-04": [{ icon:"💧", title:"High moisture", desc:"Reduce irrigation frequency.", color:"#d4820a" },
           { icon:"✅", title:"NPK levels good", desc:"No fertiliser action needed.", color:"#27ae60" }],
  "N-05": [{ icon:"🚨", title:"Critical drought stress", desc:"Irrigate immediately — 25mm.", color:"#c0392b" },
           { icon:"🚨", title:"Severe NPK depletion", desc:"Full fertiliser application needed.", color:"#c0392b" }],
};

const ALERTS = [
  { type: "Critical", msg: "Node 05 — moisture critically low at 12%. Crop stress imminent.", color: "#c0392b", time: "2 min ago" },
  { type: "Warning",  msg: "Node 02 — nitrogen below optimal range. Plan fertiliser application.", color: "#d4820a", time: "18 min ago" },
  { type: "Info",     msg: "LoRa sync complete. All 5 nodes reporting. Next sync in 15 min.", color: "#4a9ede", time: "6 min ago" },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div style={{ color:"var(--text-muted)", marginBottom:4, fontSize:10 }}>{label}</div>
      {payload.map((p,i) => (
        <div key={i} style={{ color:p.color, fontWeight:500 }}>{p.name}: {typeof p.value==='number' ? p.value.toFixed(1) : p.value}</div>
      ))}
    </div>
  );
}

export default function SoilDashboard() {
  const [selected, setSelected] = useState("N-01");
  const [activeChart, setActiveChart] = useState("moisture");
  const [activeView, setActiveView] = useState("24hr");
  const [liveData, setLiveData] = useState({ ...BASE_DATA });

  useEffect(() => {
    const id = setInterval(() => {
      setLiveData(prev => {
        const next = {};
        Object.entries(prev).forEach(([k, v]) => {
          next[k] = {
            moisture:   Math.max(5,  Math.min(95,  v.moisture   + (Math.random()-0.5)*2)),
            nitrogen:   Math.max(0,  Math.min(100, v.nitrogen   + (Math.random()-0.5)*1.5)),
            phosphorus: Math.max(0,  Math.min(100, v.phosphorus + (Math.random()-0.5)*1.2)),
            potassium:  Math.max(0,  Math.min(100, v.potassium  + (Math.random()-0.5)*1.8)),
          };
        });
        return next;
      });
    }, 2000);
    return () => clearInterval(id);
  }, []);

  const selData = liveData[selected];
  const totalNodes = SENSOR_NODES.length;
  const okNodes = SENSOR_NODES.filter(n =>
    ["moisture","nitrogen","phosphorus","potassium"].every(k => getStatus(k, liveData[n.id][k]) === "ok")
  ).length;
  const avgMoisture = (Object.values(liveData).reduce((s,d) => s+d.moisture, 0) / totalNodes).toFixed(0);
  const avgN = (Object.values(liveData).reduce((s,d) => s+d.nitrogen, 0) / totalNodes).toFixed(0);

  const chart24hr = generate24hr(selData[activeChart]);
  const chart7day = generate7Day(selData);
  const chartCompare = SENSOR_NODES.map(n => ({
    node: n.id,
    moisture:   +liveData[n.id].moisture.toFixed(1),
    nitrogen:   +liveData[n.id].nitrogen.toFixed(1),
    phosphorus: +liveData[n.id].phosphorus.toFixed(1),
    potassium:  +liveData[n.id].potassium.toFixed(1),
  }));

  return (
    <>
      <style>{FONTS + STYLES}</style>
      <div className="grain" />
      <div className="dashboard">

        <header className="header">
          <div className="logo-area">
            <div className="logo-icon">🌱</div>
            <div className="logo-text">
              <h1>SoilSense</h1>
              <p>Precision Nutrient Intelligence · Thika Farm Block A</p>
            </div>
          </div>
          <div className="live-badge"><span className="live-dot" />Live · LoRa Network</div>
        </header>

        <div className="section-label">Farm overview</div>
        <div className="farm-bar">
          {[
            { label:"Active Nodes", val:`${okNodes}/${totalNodes}`, sub:"online & syncing", color:"#5c8a4e" },
            { label:"Avg Moisture", val:`${avgMoisture}%`, sub:"across paddock", color:"#4a9ede" },
            { label:"Avg Nitrogen", val:avgN, sub:"mg/kg soil", color:"#5c8a4e" },
            { label:"Alerts Active", val:"2", sub:"require attention", color:"#c0392b" },
          ].map(s => (
            <div className="farm-stat" key={s.label}>
              <div className="farm-stat-label">{s.label}</div>
              <div className="farm-stat-val" style={{ color:s.color }}>{s.val}</div>
              <div className="farm-stat-sub">{s.sub}</div>
            </div>
          ))}
        </div>

        <div className="section-label">Sensor network</div>
        <div className="main-grid">
          <div className="sensor-map-card">
            <div className="card-title">Field Map</div>
            <div className="card-sub">Tap a node to inspect readings</div>
            <div className="field-map">
              <div className="crop-rows" />
              <div className="field-label">Block A · 4.2 ha</div>
              {SENSOR_NODES.map(node => {
                const d = liveData[node.id];
                const nodeStatus = ["moisture","nitrogen","phosphorus","potassium"].reduce((worst, k) => {
                  const s = getStatus(k, d[k]);
                  if (s==="crit" || worst==="crit") return "crit";
                  if (s==="warn" || worst==="warn") return "warn";
                  return "ok";
                }, "ok");
                const color = STATUS_COLORS[nodeStatus];
                const isActive = selected === node.id;
                return (
                  <div key={node.id} className="sensor-node"
                    style={{ left:`${node.x}%`, top:`${node.y}%` }}
                    onClick={() => setSelected(node.id)}>
                    <div className="node-ring" style={{ borderColor:color, animationDelay:`${node.x*0.04}s` }} />
                    <div className="node-dot" style={{
                      background: isActive ? color : `${color}44`,
                      color: isActive ? "#fff" : color,
                      borderColor: color,
                      boxShadow: `0 0 ${isActive?20:8}px ${color}`,
                    }}>
                      {nodeStatus==="crit" ? "!" : nodeStatus==="warn" ? "~" : "✓"}
                    </div>
                    <div className="node-label" style={{ color }}>{node.label}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ display:"flex", gap:16, marginTop:14, fontSize:9, letterSpacing:"1.5px", color:"var(--text-muted)", textTransform:"uppercase", flexWrap:"wrap" }}>
              {[["#5c8a4e","Optimal"],["#d4820a","Warning"],["#c0392b","Critical"]].map(([c,l]) => (
                <div key={l} style={{ display:"flex", alignItems:"center", gap:6 }}>
                  <div style={{ width:8, height:8, borderRadius:"50%", background:c, boxShadow:`0 0 6px ${c}` }} />{l}
                </div>
              ))}
            </div>
          </div>

          <div className="side-panel">
            <div className="sensor-detail">
              <div className="sensor-id">
                <span>{selected} · {SENSOR_NODES.find(n=>n.id===selected)?.label}</span>
                <div className="sensor-signal">
                  {[3,5,7,9,11].map((h,i) => <div key={i} className="signal-bar" style={{ height:h, opacity:i<4?1:0.2 }} />)}
                </div>
              </div>
              <div className="metric-grid">
                {[
                  { key:"moisture",   label:"Moisture",   unit:"%",     color:"#4a9ede" },
                  { key:"nitrogen",   label:"Nitrogen",   unit:"mg/kg", color:"#5c8a4e" },
                  { key:"phosphorus", label:"Phosphorus", unit:"mg/kg", color:"#c8a97e" },
                  { key:"potassium",  label:"Potassium",  unit:"mg/kg", color:"#d4820a" },
                ].map(m => {
                  const val = selData[m.key];
                  const col = getStatus(m.key,val)==="ok" ? m.color : STATUS_COLORS[getStatus(m.key,val)];
                  return (
                    <div className="metric-item" key={m.key}>
                      <div className="metric-name">{m.label}</div>
                      <div className="metric-val" style={{ color:col }}>{val.toFixed(1)}</div>
                      <div className="metric-unit">{m.unit}</div>
                      <div className="metric-bar-bg">
                        <div className="metric-bar-fill" style={{ width:`${Math.min(100,val)}%`, background:col }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="reco-card">
              <div className="card-title" style={{ marginBottom:12 }}>AI Recommendations</div>
              {RECOS[selected]?.map((r,i) => (
                <div className="reco-item" key={i}>
                  <div className="reco-icon" style={{ background:`${r.color}22`, color:r.color }}>{r.icon}</div>
                  <div>
                    <div className="reco-title">{r.title}</div>
                    <div className="reco-desc">{r.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="section-label">Analytics</div>
        <div className="chart-row">
          <div className="chart-grid">
            <div className="chart-card">
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:8, marginBottom:12 }}>
                <div>
                  <div className="card-title">{selected} Trends</div>
                  <div className="card-sub">Historical data</div>
                </div>
                <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                  <div className="chart-tabs">
                    {["24hr","7day"].map(v => (
                      <button key={v} className={`chart-tab${activeView===v?" active":""}`} onClick={() => setActiveView(v)}>{v}</button>
                    ))}
                  </div>
                  {activeView==="24hr" && (
                    <div className="chart-tabs">
                      {["moisture","nitrogen","phosphorus","potassium"].map(k => (
                        <button key={k} className={`chart-tab${activeChart===k?" active":""}`} onClick={() => setActiveChart(k)}>{k.slice(0,4)}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {activeView==="24hr" ? (
                <ResponsiveContainer width="100%" height={175}>
                  <LineChart data={chart24hr} margin={{ top:8, right:8, left:-24, bottom:0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="time" tick={{ fill:"var(--text-muted)", fontSize:8 }} tickLine={false} axisLine={false} interval={5} />
                    <YAxis tick={{ fill:"var(--text-muted)", fontSize:8 }} tickLine={false} axisLine={false} domain={[0,100]} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="value" name={activeChart} stroke={METRIC_COLORS[activeChart]} strokeWidth={2} dot={false}
                      activeDot={{ r:4, fill:METRIC_COLORS[activeChart], stroke:"var(--soil-dark)" }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height={175}>
                  <LineChart data={chart7day} margin={{ top:8, right:8, left:-24, bottom:0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="day" tick={{ fill:"var(--text-muted)", fontSize:8 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill:"var(--text-muted)", fontSize:8 }} tickLine={false} axisLine={false} domain={[0,100]} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize:9, color:"var(--text-muted)" }} />
                    <Line type="monotone" dataKey="moisture"   name="Moisture"   stroke="#4a9ede" strokeWidth={1.5} dot={false} />
                    <Line type="monotone" dataKey="nitrogen"   name="Nitrogen"   stroke="#5c8a4e" strokeWidth={1.5} dot={false} />
                    <Line type="monotone" dataKey="phosphorus" name="Phosphorus" stroke="#c8a97e" strokeWidth={1.5} dot={false} />
                    <Line type="monotone" dataKey="potassium"  name="Potassium"  stroke="#d4820a" strokeWidth={1.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="chart-card">
              <div className="card-title">Node Comparison</div>
              <div className="card-sub" style={{ marginBottom:12 }}>All nodes · current readings</div>
              <div className="chart-tabs" style={{ marginBottom:14 }}>
                {["moisture","nitrogen","phosphorus","potassium"].map(k => (
                  <button key={k} className={`chart-tab${activeChart===k?" active":""}`} onClick={() => setActiveChart(k)}>{k.slice(0,4)}</button>
                ))}
              </div>
              <ResponsiveContainer width="100%" height={155}>
                <BarChart data={chartCompare} margin={{ top:4, right:8, left:-24, bottom:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="node" tick={{ fill:"var(--text-muted)", fontSize:8 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill:"var(--text-muted)", fontSize:8 }} tickLine={false} axisLine={false} domain={[0,100]} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey={activeChart} name={activeChart} fill={METRIC_COLORS[activeChart]} radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
              <div style={{ marginTop:10, fontSize:9, color:"var(--text-muted)", letterSpacing:"1px" }}>
                Ideal range: <span style={{ color:METRIC_COLORS[activeChart] }}>{IDEAL[activeChart][0]} – {IDEAL[activeChart][1]}</span>{activeChart==="moisture"?" %":" mg/kg"}
              </div>
            </div>
          </div>
        </div>

        <div className="section-label">Active alerts</div>
        <div className="alerts-row">
          {ALERTS.map((a,i) => (
            <div key={i} className="alert-card" style={{ borderColor:a.color, color:a.color, background:`${a.color}08` }}>
              <div className="alert-type">{a.type}</div>
              <div className="alert-msg">{a.msg}</div>
              <div className="alert-time">{a.time}</div>
            </div>
          ))}
        </div>

        <div className="footer">SoilSense v1.0 · 5 Nodes · LoRa 868MHz · Block A, Thika</div>
      </div>
    </>
  );
}