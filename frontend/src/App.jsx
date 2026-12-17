import React, { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, BarChart3, Bell, ChevronDown,
  Cloud, Compass, Download, Droplets, Globe2, Leaf, MapPin, Menu,
  Search, ShieldCheck, SlidersHorizontal, Sparkles, Sun, Wind
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";
const navItems = [
  ["Overview", Compass], ["Air quality", Wind], ["Climate", Sun],
  ["Satellite watch", Globe2], ["Regional risk", ShieldCheck]
];

function MiniChart({ values, color = "#a8c5a0" }) {
  const points = values.map((v, i) => `${(i / Math.max(values.length - 1, 1)) * 280},${82 - (v / Math.max(...values)) * 66}`).join(" ");
  return <svg className="mini-chart" viewBox="0 0 280 90" role="img" aria-label="Recent trend chart">
    <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".24"/><stop offset="100%" stopColor={color} stopOpacity="0"/></linearGradient></defs>
    <polygon points={`0,90 ${points} 280,90`} fill="url(#chartFill)" />
    <polyline points={points} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

function MetricCard({ item, icon: Icon, series }) {
  const up = item.direction === "up";
  return <article className="metric-card">
    <div className="metric-top"><span className="metric-icon"><Icon size={17}/></span><span className="eyebrow">{item.label}</span><button className="dots" aria-label="More options">···</button></div>
    <div className="metric-value">{item.value}<small>{item.unit}</small></div>
    <div className="metric-bottom"><span className={`change ${up ? "warm" : "cool"}`}>{up ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>} {item.change}</span><span className="muted">vs. prior period</span></div>
    <MiniChart values={series}/>
  </article>;
}

function App() {
  const [data, setData] = useState(null);
  const [series, setSeries] = useState([]);
  const [metric, setMetric] = useState("aqi");
  const [forecastData, setForecastData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiState, setApiState] = useState("connecting");
  const [active, setActive] = useState("Overview");
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/api/overview`).then(r => { if (!r.ok) throw new Error(); return r.json(); }),
      fetch(`${API}/api/series/aqi`).then(r => { if (!r.ok) throw new Error(); return r.json(); })
    ]).then(([overview, timeline]) => {
      setData(overview); setSeries(timeline.observations.map(p => p.value)); setApiState("connected");
    }).catch(() => setApiState("offline"))
      .finally(() => setLoading(false));
  }, []);

  async function changeMetric(next) {
    setMetric(next); setForecastData(null);
    try {
      const r = await fetch(`${API}/api/series/${next}`);
      const result = await r.json();
      setSeries(result.observations.map(p => p.value));
    } catch { setSeries([]); }
  }

  async function runForecast() {
    try {
      const r = await fetch(`${API}/api/forecast`, {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({metric, region:"Delhi NCR", horizon_days:7})
      });
      if (!r.ok) throw new Error("Forecast service unavailable");
      setForecastData(await r.json());
    } catch { setForecastData({error:"Start the FastAPI backend to run a forecast."}); }
  }

  const metrics = data?.metrics || [
    {key:"aqi",label:"Regional AQI index",value:"—",unit:"index",change:"Awaiting API",direction:"flat"},
    {key:"temperature",label:"Mean temperature",value:"—",unit:"°C",change:"Awaiting API",direction:"flat"},
    {key:"rainfall",label:"Daily precipitation",value:"—",unit:"mm",change:"Awaiting API",direction:"flat"},
    {key:"coverage",label:"Regions monitored",value:"—",unit:"regions",change:"Awaiting API",direction:"flat"}
  ];
  const chartValues = series.length ? series : [28,35,31,45,42,54,48,60,55,66,62,72,68,76];
  const selectedMetric = metrics.find(m => m.key === metric) || metrics[0];

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Leaf size={20}/></div><div><strong>earthscope<span>ai</span></strong><small>ENVIRONMENTAL INTELLIGENCE</small></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{navItems.map(([label, Icon]) => <button key={label} onClick={() => {setActive(label);setMobileNav(false);}} className={`nav-link ${active===label?"selected":""}`}><Icon size={17}/><span>{label}</span>{label==="Overview" && <i/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="region-card"><div className="region-icon"><MapPin size={16}/></div><div><small>ACTIVE REGION</small><strong>Delhi NCR, India</strong></div><ChevronDown size={15}/></div><div className="profile"><div className="avatar">DK</div><div><strong>Research workspace</strong><small>Local environment</small></div><button aria-label="Workspace settings">···</button></div></div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu" onClick={()=>setMobileNav(!mobileNav)} aria-label="Toggle navigation"><Menu size={20}/></button>
        <div className="breadcrumb">Workspace <span>/</span> <strong>{active}</strong></div>
        <div className="top-actions"><div className={`connection ${apiState}`}><i/>{apiState==="connected"?"API connected":apiState==="offline"?"API offline":"Connecting"}</div><button className="icon-button" aria-label="Search"><Search size={18}/></button><button className="icon-button" aria-label="Notifications"><Bell size={18}/></button><div className="top-avatar">DK</div></div>
      </header>

      <div className="content">
        <section className="page-heading">
          <div><div className="overline"><span className="live-dot"/> ENVIRONMENTAL MONITORING / INDIA</div><h1>Good evening. <em>Here's the outlook.</em></h1><p>A clear view of changing environmental conditions across your monitored regions.</p></div>
          <button className="date-button"><Activity size={15}/> Last 14 days <ChevronDown size={14}/></button>
        </section>

        <section className="notice"><div className="notice-icon"><ShieldCheck size={17}/></div><div><strong>Development data environment</strong><span>{data?.source || "Connect the API to load sample observations."} · Values are illustrative, not live measurements.</span></div><span className="notice-tag">DEMO</span></section>

        <section className="section-heading"><div><span className="section-kicker">AT A GLANCE</span><h2>Regional indicators</h2></div><button className="text-button"><SlidersHorizontal size={15}/> Customize view</button></section>
        <section className="metrics-grid">
          <MetricCard item={metrics[0]} icon={Wind} series={chartValues}/>
          <MetricCard item={metrics[1]} icon={Sun} series={chartValues.map((v,i)=>v*.4+18+Math.sin(i)*4)}/>
          <MetricCard item={metrics[2]} icon={Droplets} series={chartValues.map((v,i)=>Math.max(3,90-v+i*2))}/>
          <MetricCard item={metrics[3]} icon={Globe2} series={chartValues.map((v,i)=>v*.25+10+i)}/>
        </section>

        <section className="analysis-grid">
          <article className="panel trend-panel">
            <div className="panel-heading"><div><span className="section-kicker">ENVIRONMENTAL SIGNAL</span><h2>Indicator trends</h2></div><div className="segmented">{[["aqi","Air quality"],["temperature","Temperature"],["rainfall","Rainfall"]].map(([key,label])=><button key={key} className={metric===key?"active":""} onClick={()=>changeMetric(key)}>{label}</button>)}</div></div>
            <div className="chart-summary"><div><span className="muted">{selectedMetric.label}</span><strong>{selectedMetric.value} <small>{selectedMetric.unit}</small></strong></div><span className="chart-period">14-DAY HISTORY</span></div>
            <div className="large-chart"><div className="y-labels"><span>180</span><span>135</span><span>90</span><span>45</span><span>0</span></div><div className="chart-area"><div className="grid-lines"><i/><i/><i/><i/><i/></div><svg viewBox="0 0 700 220" preserveAspectRatio="none" aria-label="Environmental indicator history"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#91b18c" stopOpacity=".28"/><stop offset="100%" stopColor="#91b18c" stopOpacity="0"/></linearGradient></defs><polygon points={`0,220 ${chartValues.map((v,i)=>`${i/(chartValues.length-1)*700},${210-(v/190)*190}`).join(" ")} 700,220`} fill="url(#area)"/><polyline points={chartValues.map((v,i)=>`${i/(chartValues.length-1)*700},${210-(v/190)*190}`).join(" ")} fill="none" stroke="#a9c79f" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round"/></svg><div className="x-labels"><span>14 days ago</span><span>7 days ago</span><span>Today</span></div></div></div>
            <div className="chart-foot"><span><i className="legend-dot"/> Observed sample</span><span>Source: synthetic development series</span></div>
          </article>

          <article className="panel forecast-panel">
            <div className="panel-heading"><div><span className="section-kicker">MACHINE LEARNING</span><h2>Short-range outlook</h2></div><span className="model-badge">BASELINE MODEL</span></div>
            <div className="forecast-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="forecast-core"><Sparkles size={25}/></div><span className="orbit-point point-a"/><span className="orbit-point point-b"/></div>
            <p className="forecast-copy">Explore a seven-day trend estimate for the selected environmental indicator.</p>
            <button className="primary-button" onClick={runForecast}>Generate forecast <ArrowUpRight size={16}/></button>
            {forecastData && <div className="forecast-result">{forecastData.error || <><strong>Forecast ready · {forecastData.points.length} days</strong><span>{forecastData.note}</span></>}</div>}
            <div className="model-meta"><span>Method</span><strong>Linear trend + uncertainty band</strong></div>
          </article>
        </section>

        <section className="panel regions-panel">
          <div className="panel-heading"><div><span className="section-kicker">GEOGRAPHIC OVERVIEW</span><h2>Regional conditions</h2></div><button className="text-button">View all regions <ArrowUpRight size={14}/></button></div>
          <div className="region-table-wrap"><table><thead><tr><th>LOCATION</th><th>AQI INDEX</th><th>TEMPERATURE</th><th>RAINFALL</th><th>ASSESSMENT</th></tr></thead><tbody>{(data?.regions || []).map((r)=><tr key={r.name}><td><div className="location-cell"><span className="location-pin"><MapPin size={14}/></span><strong>{r.name}</strong><small>{r.country}</small></div></td><td>{r.aqi}</td><td>{r.temperature}°C</td><td>{r.rainfall} mm</td><td><span className={`risk ${r.risk.toLowerCase()}`}>{r.risk}</span></td></tr>)}</tbody></table>{!data?.regions && <div className="empty-state">Regional sample will appear when the API is running.</div>}</div>
        </section>
        <footer className="page-footer"><span>EARTHSCOPE AI <i/> ENVIRONMENTAL INTELLIGENCE</span><span>Built for evidence-led exploration</span></footer>
      </div>
    </main>
    <div className="developer-credit">Developed by <strong>Deepak Sharma</strong></div>
  </div>;
}

export default App;
