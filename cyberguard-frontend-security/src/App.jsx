import { useMemo, useState } from "react";
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  Activity, AlertTriangle, Bell, BrainCircuit, Check, CheckCircle2, ChevronDown,
  CircleHelp, Clock3, CloudDownload, Cpu, Download, FileBarChart, Filter, Laptop,
  LayoutDashboard, LockKeyhole, LogOut, Menu, Monitor, MonitorSmartphone, MoreHorizontal,
  Plus, Search, Settings, Shield, ShieldAlert, ShieldCheck, Smartphone, Sparkles,
  Wifi, X, Zap
} from "lucide-react";
import {
  Chart as ChartJS, ArcElement, Tooltip as ChartTooltip, Legend, CategoryScale,
  LinearScale, BarElement, PointElement, LineElement, Filler
} from "chart.js";
import { Doughnut, Bar, Line } from "react-chartjs-2";

ChartJS.register(ArcElement, ChartTooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler);

const initialDevices = [
  { id: "DEV-001", name: "Windows Workstation", owner: "Cameron Lee", os: "Windows 11", type: "Laptop", status: "Active", risk: "Low", lastSeen: "2 min ago", ip: "192.168.1.24", compliance: "Compliant" },
  { id: "DEV-002", name: "MacBook Pro 14", owner: "Olivia Chen", os: "macOS Sonoma", type: "Laptop", status: "Active", risk: "Medium", lastSeen: "8 min ago", ip: "192.168.1.31", compliance: "Needs update" },
  { id: "DEV-003", name: "Samsung Galaxy S24", owner: "Noah Patel", os: "Android 14", type: "Mobile", status: "Active", risk: "High", lastSeen: "12 min ago", ip: "192.168.1.42", compliance: "Non-compliant" },
  { id: "DEV-004", name: "iPhone 15", owner: "Ava Wilson", os: "iOS 18", type: "Mobile", status: "Inactive", risk: "Low", lastSeen: "2 days ago", ip: "192.168.1.55", compliance: "Compliant" },
  { id: "DEV-005", name: "Ubuntu Server", owner: "IT Operations", os: "Ubuntu 24.04", type: "Server", status: "Isolated", risk: "High", lastSeen: "1 hour ago", ip: "10.0.0.18", compliance: "Under review" },
  { id: "DEV-006", name: "HP EliteBook", owner: "Mia Garcia", os: "Windows 10", type: "Laptop", status: "Active", risk: "Medium", lastSeen: "21 min ago", ip: "192.168.1.61", compliance: "Needs update" }
];

const initialAlerts = [
  { id: "ALT-1042", title: "Outdated operating system detected", device: "Samsung Galaxy S24", severity: "High", time: "10 min ago", status: "Open" },
  { id: "ALT-1041", title: "Multiple failed login attempts", device: "MacBook Pro 14", severity: "Medium", time: "34 min ago", status: "Open" },
  { id: "ALT-1040", title: "Antivirus definition is outdated", device: "HP EliteBook", severity: "Medium", time: "1 hour ago", status: "Acknowledged" },
  { id: "ALT-1039", title: "Unusual network connection", device: "Ubuntu Server", severity: "High", time: "3 hours ago", status: "Open" },
  { id: "ALT-1038", title: "Device check-in missed", device: "iPhone 15", severity: "Low", time: "Yesterday", status: "Resolved" }
];

const navItems = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Devices", path: "/devices", icon: MonitorSmartphone },
  { label: "Security", path: "/security", icon: ShieldCheck },
  { label: "AI Analysis", path: "/ai-analysis", icon: BrainCircuit },
  { label: "Alerts", path: "/alerts", icon: Bell, count: 3 },
  { label: "Lost Device", path: "/lost-device", icon: Smartphone },
  { label: "Reports", path: "/reports", icon: FileBarChart },
  { label: "Settings", path: "/settings", icon: Settings }
];

function cx(...classes) { return classes.filter(Boolean).join(" "); }

function App() {
  const [user, setUser] = useState(() => localStorage.getItem("cyberguard-user") || "");
  const [devices, setDevices] = useState(initialDevices);
  const [alerts, setAlerts] = useState(initialAlerts);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState("");
  const location = useLocation();

  function notify(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  }

  function signIn(email) {
    setUser(email);
    localStorage.setItem("cyberguard-user", email);
  }

  function signOut() {
    setUser("");
    localStorage.removeItem("cyberguard-user");
    notify("You have signed out.");
  }

  if (!user) {
    return <AuthPage onSignIn={signIn} />;
  }

  const pageName = navItems.find((item) => item.path === location.pathname)?.label || "Dashboard";

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} onSignOut={signOut} />
      {sidebarOpen && <button className="mobile-backdrop" aria-label="Close menu" onClick={() => setSidebarOpen(false)} />}
      <div className="main-area">
        <Header pageName={pageName} onMenu={() => setSidebarOpen(true)} user={user} />
        <main className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard devices={devices} alerts={alerts} />} />
            <Route path="/devices" element={<DevicesPage devices={devices} setDevices={setDevices} notify={notify} />} />
            <Route path="/security" element={<SecurityPage devices={devices} notify={notify} />} />
            <Route path="/ai-analysis" element={<AIPage devices={devices} notify={notify} />} />
            <Route path="/alerts" element={<AlertsPage alerts={alerts} setAlerts={setAlerts} />} />
            <Route path="/lost-device" element={<LostDevicePage notify={notify} />} />
            <Route path="/reports" element={<ReportsPage devices={devices} alerts={alerts} notify={notify} />} />
            <Route path="/settings" element={<SettingsPage notify={notify} user={user} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="footer">CYBERGUARD AI <span>•</span> FRONTEND DEMO <span>•</span> SAMPLE DATA</footer>
      </div>
      {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
    </div>
  );
}

function Sidebar({ open, onClose, onSignOut }) {
  return (
    <aside className={cx("sidebar", open && "sidebar-open")}>
      <div className="brand">
        <div className="brand-mark"><ShieldCheck size={23} /></div>
        <div className="brand-copy"><strong>CyberGuard <span>AI</span></strong><small>DEVICE SECURITY PLATFORM</small></div>
        <button className="sidebar-close" onClick={onClose} aria-label="Close navigation"><X size={19} /></button>
      </div>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="side-nav">
        {navItems.map(({ label, path, icon: Icon, count }) => (
          <NavLink key={path} to={path} onClick={onClose} className={({ isActive }) => cx("nav-link", isActive && "active")}>
            <Icon size={18} strokeWidth={2.1} /><span>{label}</span>{count && <b className="nav-count">{count}</b>}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="protection-box">
          <div className="protection-head"><ShieldCheck size={17} /><strong>Protection overview</strong></div>
          <p>Your workspace is running in demo mode. Connect the backend to display live security data.</p>
          <span><i /> Demo environment</span>
        </div>
        <button className="nav-link signout" onClick={onSignOut}><LogOut size={18} /><span>Sign out</span></button>
        <div className="sidebar-version">CYBERGUARD • PREVIEW 1.0</div>
      </div>
    </aside>
  );
}

function Header({ pageName, onMenu, user }) {
  const [query, setQuery] = useState("");
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="menu-toggle" onClick={onMenu} aria-label="Open navigation"><Menu size={21} /></button>
        <div><div className="breadcrumb">Workspace <span>/</span> {pageName}</div><h1>{pageName === "Dashboard" ? `Welcome back, ${user.split("@")[0] || "Admin"}` : pageName}</h1></div>
      </div>
      <div className="topbar-actions">
        <label className="search-field"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search devices, users or settings..." /></label>
        <button className="icon-action" aria-label="Notifications"><Bell size={19} /><i /></button>
        <button className="profile-button"><span className="avatar">{(user[0] || "A").toUpperCase()}</span><span className="profile-text"><b>{user.split("@")[0] || "Admin User"}</b><small>Administrator</small></span><ChevronDown size={15} /></button>
      </div>
    </header>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2>{description && <p>{description}</p>}</div>{action}</div>;
}

function StatCard({ label, value, note, icon: Icon, tone, trend }) {
  return <article className="stat-card">
    <div className="stat-card-top"><span>{label}</span><div className={`stat-icon ${tone}`}><Icon size={20} /></div></div>
    <div className="stat-value">{value}</div>
    <div className="stat-note"><span className={trend === "warn" ? "note-warn" : "note-good"}>{trend === "warn" ? <AlertTriangle size={13} /> : <Activity size={13} />}</span>{note}</div>
  </article>;
}

const chartTooltip = { backgroundColor: "#17243a", titleColor: "#fff", bodyColor: "#dce5f2", padding: 12, cornerRadius: 9 };
const axisOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: chartTooltip }, scales: { x: { grid: { display: false }, ticks: { color: "#8994a7", font: { size: 10 } } }, y: { grid: { color: "#edf0f5" }, ticks: { color: "#8994a7", font: { size: 10 } }, border: { display: false } } } };

function Dashboard({ devices, alerts }) {
  const active = devices.filter(d => d.status === "Active").length;
  const inactive = devices.filter(d => d.status === "Inactive").length;
  const isolated = devices.filter(d => d.status === "Isolated").length;
  const highRisk = devices.filter(d => d.risk === "High").length;
  const statusData = { labels: ["Active", "Inactive", "Isolated"], datasets: [{ data: [42, 8, 4], backgroundColor: ["#24c47b", "#cbd2dc", "#ef4444"], borderWidth: 0, hoverOffset: 5 }] };
  const riskData = { labels: ["High Risk", "Medium Risk", "Low Risk"], datasets: [{ data: [42, 18, 26], backgroundColor: ["#e5484d", "#f59e0b", "#26bd78"], borderRadius: 8, barThickness: 12 }] };
  const osData = { labels: ["Windows", "macOS", "Android", "iOS", "Linux"], datasets: [{ data: [30, 10, 6, 4, 4], backgroundColor: "#2563eb", borderRadius: 5, barThickness: 17 }] };
  const activityData = { labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], datasets: [
    { label: "Security events", data: [32, 52, 47, 78, 68, 88, 73], borderColor: "#24b8d8", backgroundColor: "rgba(36,184,216,.12)", fill: true, tension: .4, pointRadius: 0 },
    { label: "Threat indicators", data: [12, 18, 16, 31, 27, 40, 33], borderColor: "#8b83e6", backgroundColor: "rgba(139,131,230,.08)", fill: true, tension: .4, pointRadius: 0 }
  ] };
  const lineOptions = { ...axisOptions, plugins: { ...axisOptions.plugins, legend: { display: true, position: "top", align: "start", labels: { usePointStyle: true, boxWidth: 7, color: "#7c8799", font: { size: 10 } } } } };

  return <>
    <PageHeading eyebrow="SECURITY OVERVIEW" title="Your security at a glance" description="Monitor device health, security posture and endpoint activity." action={<div className="heading-actions"><span className="live-pill"><i /> DEMO ENVIRONMENT</span><button className="button button-secondary" onClick={() => window.print()}><Download size={15} /> Export view</button></div>} />
    <section className="stats-grid">
      <StatCard label="All Devices" value="54" note="Total devices in workspace" icon={MonitorSmartphone} tone="purple" />
      <StatCard label="Active Devices" value="42" note="More devices active this week" icon={Zap} tone="green" />
      <StatCard label="Inactive Devices" value="8" note="Review inactive endpoints" icon={Monitor} tone="blue" />
      <StatCard label="Isolated Devices" value="4" note="Network isolation enabled" icon={Wifi} tone="orange" trend="warn" />
      <StatCard label="Devices At Risk" value="10" note="Review open risk indicators" icon={ShieldAlert} tone="red" trend="warn" />
    </section>

    <section className="charts-grid">
      <article className="panel chart-panel">
        <div className="panel-heading"><div><h3>Device Status</h3><p>Endpoint distribution</p></div><button className="more-button" aria-label="More options"><MoreHorizontal size={19} /></button></div>
        <div className="donut-wrap"><div className="donut-chart"><Doughnut data={statusData} options={{ responsive: true, maintainAspectRatio: false, cutout: "68%", plugins: { legend: { display: false }, tooltip: chartTooltip } }} /><div className="donut-center"><strong>54</strong><span>Total Devices</span></div></div><div className="legend-list"><LegendItem color="#24c47b" label="Active Devices" value="42" /><LegendItem color="#cbd2dc" label="Inactive Devices" value="8" /><LegendItem color="#ef4444" label="Isolated Devices" value="4" /></div></div>
      </article>
      <article className="panel chart-panel">
        <div className="panel-heading"><div><h3>Risk Levels</h3><p>Device risk classification</p></div><span className="muted-tag">54 devices</span></div>
        <div className="risk-chart"><Bar data={riskData} options={{ ...axisOptions, indexAxis: "y", scales: { x: { display: false, max: 60 }, y: { grid: { display: false }, ticks: { color: "#697589", font: { size: 11 } } } } }} /></div>
      </article>
      <article className="panel chart-panel">
        <div className="panel-heading"><div><h3>OS Distribution</h3><p>Operating systems by endpoint</p></div><span className="muted-tag">All platforms</span></div>
        <div className="os-chart"><Bar data={osData} options={{ ...axisOptions, indexAxis: "y", scales: { x: { display: false, max: 35 }, y: { grid: { display: false }, ticks: { color: "#697589", font: { size: 11 } } } } }} /></div>
      </article>
    </section>

    <section className="insight-grid">
      <InfoCard title="Non-Compliant Devices" value="42" description="Devices requiring attention" icon={ShieldAlert} items={["10 failed vulnerability scans", "25 missing latest OS patch", "9 antivirus disabled"]} tone="red" />
      <InfoCard title="Pending Critical Patches" value="31" description="Devices with uninstalled patches" icon={CloudDownload} items={["14 Windows OS updates", "8 macOS security updates", "9 application vulnerabilities"]} tone="orange" />
      <InfoCard title="Enforced Policies" value="7" description="Policies applied to endpoints" icon={ShieldCheck} items={["Auto updates enabled", "Antivirus active", "Firewall enforced"]} tone="green" />
      <article className="panel overview-panel"><div className="panel-heading"><h3>Device, Patch & Risk Overview</h3><span className="live-dot" /></div><ul className="overview-list"><li>Devices synced <b>50 / 54</b> — last check-in 5 min ago</li><li>Backups enabled <b>47 / 54</b> — 3 missed backups</li><li>Fully patched devices <b>42 / 54</b> — 7 critical missing</li><li>High severity vulnerabilities <b>5</b> — last scan 1 hr ago</li><li>Policy enforcement active <b>6 / 7</b></li></ul></article>
    </section>

    <section className="panel activity-panel">
      <div className="panel-heading"><div><h3>Security Activity</h3><p>Weekly network activity overview</p></div><span className="period-pill">LAST 7 DAYS</span></div>
      <div className="activity-chart"><Line data={activityData} options={lineOptions} /></div>
    </section>

    <section className="panel table-panel">
      <div className="panel-heading"><div><h3>Recent Security Alerts</h3><p>Latest events that may need your attention</p></div><span className="muted-tag">{alerts.filter(a => a.status === "Open").length} open alerts</span></div>
      <div className="table-scroll"><table><thead><tr><th>ALERT</th><th>DEVICE</th><th>SEVERITY</th><th>TIME</th><th>STATUS</th></tr></thead><tbody>{alerts.slice(0, 4).map(a => <tr key={a.id}><td><strong>{a.title}</strong><small>{a.id}</small></td><td>{a.device}</td><td><Severity value={a.severity} /></td><td>{a.time}</td><td><Status value={a.status} /></td></tr>)}</tbody></table></div>
    </section>
  </>;
}

function LegendItem({ color, label, value }) {
  return <div className="legend-item"><span style={{ background: color }} /><span>{label}</span><b>{value}</b></div>;
}

function InfoCard({ title, value, description, items, icon: Icon, tone }) {
  return <article className="panel info-card"><div className="panel-heading"><h3>{title}</h3><Icon size={18} className={`info-icon ${tone}`} /></div><div className="info-value">{value}</div><p>{description}</p><ul>{items.map(item => <li key={item}><span className={`mini-bullet ${tone}`}>{tone === "green" ? <Check size={12} /> : "!"}</span>{item}</li>)}</ul></article>;
}

function Severity({ value }) { return <span className={`severity severity-${value.toLowerCase()}`}>{value}</span>; }
function Status({ value }) { return <span className={`status status-${value.toLowerCase().replace(" ", "-")}`}>{value}</span>; }

function DevicesPage({ devices, setDevices, notify }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", owner: "", os: "Windows 11", type: "Laptop" });
  const filtered = devices.filter(d => (filter === "All" || d.status === filter) && `${d.name} ${d.owner} ${d.id}`.toLowerCase().includes(search.toLowerCase()));
  function addDevice(e) {
    e.preventDefault();
    const device = { ...form, id: `DEV-${String(Date.now()).slice(-4)}`, status: "Active", risk: "Low", lastSeen: "Just now", ip: "Pending", compliance: "Pending review" };
    setDevices(old => [device, ...old]); setShowAdd(false); setForm({ name: "", owner: "", os: "Windows 11", type: "Laptop" }); notify("Device added to demo inventory.");
  }
  return <>
    <PageHeading eyebrow="ENDPOINT MANAGEMENT" title="Device overview" description="View and manage devices registered in your workspace." action={<button className="button button-primary" onClick={() => setShowAdd(true)}><Plus size={16} /> Add device</button>} />
    <div className="toolbar"><label className="search-field table-search"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search devices or owners..." /></label><div className="filter-wrap"><Filter size={15} /><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Active</option><option>Inactive</option><option>Isolated</option></select></div><span className="result-count">{filtered.length} devices</span></div>
    <div className="panel table-panel"><div className="table-scroll"><table><thead><tr><th>DEVICE</th><th>OWNER</th><th>OPERATING SYSTEM</th><th>STATUS</th><th>RISK</th><th>LAST SEEN</th><th></th></tr></thead><tbody>{filtered.map(d => <tr key={d.id}><td><div className="device-cell"><span className="device-icon">{d.type === "Mobile" ? <Smartphone size={18} /> : d.type === "Server" ? <Cpu size={18} /> : <Laptop size={18} />}</span><span><strong>{d.name}</strong><small>{d.id}</small></span></div></td><td>{d.owner}</td><td>{d.os}</td><td><Status value={d.status} /></td><td><Severity value={d.risk} /></td><td>{d.lastSeen}</td><td><button className="text-button" onClick={() => setSelected(d)}>Details</button></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="empty-state">No devices match your search.</div>}</div></div>
    {selected && <Modal title="Device details" onClose={() => setSelected(null)}><div className="detail-grid">{Object.entries(selected).map(([key, value]) => <div key={key}><small>{key.replace(/[A-Z]/g, m => ` ${m}`).toUpperCase()}</small><strong>{value}</strong></div>)}</div><div className="modal-actions"><button className="button button-secondary" onClick={() => setSelected(null)}>Close</button></div></Modal>}
    {showAdd && <Modal title="Add a device" onClose={() => setShowAdd(false)}><form onSubmit={addDevice} className="form-stack"><label>Device name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Dell Latitude" /></label><label>Owner<input required value={form.owner} onChange={e => setForm({ ...form, owner: e.target.value })} placeholder="Owner name" /></label><label>Operating system<select value={form.os} onChange={e => setForm({ ...form, os: e.target.value })}><option>Windows 11</option><option>Windows 10</option><option>macOS Sonoma</option><option>Android 14</option><option>iOS 18</option><option>Ubuntu 24.04</option></select></label><label>Device type<select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}><option>Laptop</option><option>Mobile</option><option>Server</option></select></label><div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => setShowAdd(false)}>Cancel</button><button className="button button-primary">Add device</button></div></form></Modal>}
  </>;
}

function Modal({ title, children, onClose }) {
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}><section className="modal"><div className="modal-head"><h3>{title}</h3><button onClick={onClose} aria-label="Close"><X size={19} /></button></div>{children}</section></div>;
}

function SecurityPage({ devices, notify }) {
  const [scanning, setScanning] = useState(false);
  const [done, setDone] = useState(false);
  function scan() {
    setScanning(true); setDone(false);
    window.setTimeout(() => { setScanning(false); setDone(true); notify("Demo security scan completed."); }, 1500);
  }
  return <>
    <PageHeading eyebrow="PROTECTION CENTER" title="Security management" description="Review endpoint protection status and run a simulated security check." action={<button className="button button-primary" onClick={scan} disabled={scanning}>{scanning ? <><span className="spinner" /> Scanning...</> : <><ShieldCheck size={16} /> Start security scan</>}</button>} />
    <div className="security-summary"><div className="security-score"><div className="score-ring"><strong>{done ? "92" : "86"}</strong><span>Security score</span></div><div><h3>{done ? "Scan completed" : "Good protection posture"}</h3><p>{done ? "The demo scan has finished. Review the sample findings below." : "Some endpoints need attention to improve your security posture."}</p><span className="live-pill"><i /> DEMO SCAN</span></div></div><div className="score-metrics"><div><b>{devices.length}</b><span>Devices reviewed</span></div><div><b>5</b><span>Sample findings</span></div><div><b>2</b><span>High priority</span></div></div></div>
    <div className="content-grid two-col"><article className="panel"><div className="panel-heading"><h3>Security checks</h3><span className="muted-tag">Sample results</span></div><div className="check-list">{["Operating system updates","Antivirus protection","Firewall configuration","Disk encryption","Device compliance"].map((item,i) => <div className="check-row" key={item}><span className={i === 2 ? "check-icon warn" : "check-icon"}>{i === 2 ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}</span><span>{item}</span><b className={i === 2 ? "text-orange" : "text-green"}>{i === 2 ? "Needs review" : "Passed"}</b></div>)}</div></article><article className="panel"><div className="panel-heading"><h3>Recommended actions</h3></div><div className="recommendations"><Recommendation title="Install pending updates" desc="Review operating system and application patches." /><Recommendation title="Review firewall policy" desc="Confirm that all endpoints use approved firewall rules." /><Recommendation title="Check high-risk devices" desc="Investigate devices marked with high risk." /></div></article></div>
    <div className="demo-disclaimer"><CircleHelp size={17} /><span>Security scans on this frontend are simulated. Connect a verified backend security scanner before using this for real device protection.</span></div>
  </>;
}

function Recommendation({ title, desc }) { return <div className="recommendation"><span><Zap size={16} /></span><div><strong>{title}</strong><p>{desc}</p></div></div>; }

function AIPage({ devices, notify }) {
  const [device, setDevice] = useState(devices[0]?.id || "");
  const [analysis, setAnalysis] = useState(false);
  const [result, setResult] = useState(false);
  function run() { setAnalysis(true); setResult(false); window.setTimeout(() => { setAnalysis(false); setResult(true); notify("Sample AI risk analysis generated."); }, 1400); }
  return <>
    <PageHeading eyebrow="INTELLIGENCE CENTER" title="AI security analysis" description="Review sample risk insights and generate a demonstration analysis." />
    <div className="ai-hero"><div className="ai-orb"><BrainCircuit size={32} /></div><div><span className="eyebrow">AI-ASSISTED SECURITY</span><h2>Understand your security risks</h2><p>Choose an endpoint to view a sample risk assessment. Live AI analysis requires a connected backend model.</p></div></div>
    <div className="panel ai-form"><label>Select device<select value={device} onChange={e => setDevice(e.target.value)}>{devices.map(d => <option key={d.id} value={d.id}>{d.name} — {d.id}</option>)}</select></label><button className="button button-primary" onClick={run} disabled={analysis || !device}>{analysis ? <><span className="spinner" /> Analyzing...</> : <><Sparkles size={16} /> Analyze device</>}</button></div>
    {result && <div className="panel analysis-result"><div className="panel-heading"><div><h3>Sample analysis result</h3><p>Generated locally for demonstration</p></div><Severity value="Medium" /></div><h4>Potential security exposure detected</h4><p>The selected endpoint should be reviewed for missing updates, endpoint protection status and unusual sign-in activity.</p><div className="analysis-actions"><Recommendation title="Apply pending security updates" desc="Confirm update status with your endpoint management service." /><Recommendation title="Review recent authentication events" desc="Check for unusual login locations or repeated failures." /></div></div>}
    <div className="demo-disclaimer"><CircleHelp size={17} /><span>This is a sample AI workflow, not a real machine-learning assessment. Connect your teammate's AI API to display genuine results.</span></div>
  </>;
}

function AlertsPage({ alerts, setAlerts }) {
  const [filter, setFilter] = useState("All");
  const visible = alerts.filter(a => filter === "All" || a.status === filter);
  function update(id, status) { setAlerts(old => old.map(a => a.id === id ? { ...a, status } : a)); }
  return <>
    <PageHeading eyebrow="THREAT MONITORING" title="Alerts management" description="Review, acknowledge and resolve security events." />
    <div className="alert-summary"><div><b>{alerts.filter(a => a.status === "Open").length}</b><span>Open alerts</span></div><div><b>{alerts.filter(a => a.severity === "High").length}</b><span>High severity</span></div><div><b>{alerts.filter(a => a.status === "Resolved").length}</b><span>Resolved</span></div></div>
    <div className="toolbar"><div className="filter-wrap"><Filter size={15} /><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Open</option><option>Acknowledged</option><option>Resolved</option></select></div><span className="result-count">{visible.length} alerts</span></div>
    <div className="panel table-panel"><div className="table-scroll"><table><thead><tr><th>ALERT</th><th>DEVICE</th><th>SEVERITY</th><th>TIME</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{visible.map(a => <tr key={a.id}><td><strong>{a.title}</strong><small>{a.id}</small></td><td>{a.device}</td><td><Severity value={a.severity} /></td><td>{a.time}</td><td><Status value={a.status} /></td><td><select className="row-select" value={a.status} onChange={e => update(a.id, e.target.value)}><option>Open</option><option>Acknowledged</option><option>Resolved</option></select></td></tr>)}</tbody></table></div></div>
  </>;
}

function LostDevicePage({ notify }) {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ device: "", owner: "", contact: "", details: "" });
  function submit(e) { e.preventDefault(); setSubmitted(true); notify("Lost device report saved in this demo session."); }
  return <>
    <PageHeading eyebrow="DEVICE RECOVERY" title="Lost device reporting" description="Submit a report so your administrator can coordinate the next steps." />
    <div className="content-grid two-col">
      <section className="panel form-panel"><div className="panel-heading"><h3>Report a lost device</h3><span className="muted-tag">Demo form</span></div><form className="form-stack" onSubmit={submit}><label>Device name or ID<input required value={form.device} onChange={e => setForm({ ...form, device: e.target.value })} placeholder="e.g. DEV-002 or MacBook Pro" /></label><label>Device owner<input required value={form.owner} onChange={e => setForm({ ...form, owner: e.target.value })} placeholder="Owner name" /></label><label>Contact email or phone<input required value={form.contact} onChange={e => setForm({ ...form, contact: e.target.value })} placeholder="Contact details" /></label><label>Additional details<textarea rows="4" value={form.details} onChange={e => setForm({ ...form, details: e.target.value })} placeholder="Last known location, time, or other details..." /></label><button className="button button-primary">Submit lost device report</button></form>{submitted && <div className="inline-success"><CheckCircle2 size={16} /> Report recorded in demo state.</div>}</section>
      <section className="panel safety-panel"><div className="safety-icon"><LockKeyhole size={23} /></div><h3>Recommended response</h3><ul><li>Notify your organization administrator.</li><li>Change passwords for accounts used on the device.</li><li>Ask your IT team to revoke active sessions.</li><li>Use approved device-management tools to lock or wipe the device when authorized.</li></ul><div className="demo-disclaimer"><AlertTriangle size={16} /><span>This form does not locate, lock, or erase a real device.</span></div></section>
    </div>
  </>;
}

function ReportsPage({ devices, alerts, notify }) {
  const rows = [
    { title: "Device inventory report", desc: "Current endpoint list and device status", date: "Available now", type: "Inventory" },
    { title: "Security alerts report", desc: "Alert history, severity and resolution status", date: "Available now", type: "Security" },
    { title: "Device compliance summary", desc: "Compliance overview for registered devices", date: "Available now", type: "Compliance" }
  ];
  function download(title) {
    const csv = title.includes("alerts")
      ? ["ID,Title,Device,Severity,Status", ...alerts.map(a => [a.id, a.title, a.device, a.severity, a.status].map(v => `"${String(v).replaceAll('"','""')}"`).join(","))].join("\n")
      : ["ID,Name,Owner,OS,Status,Risk", ...devices.map(d => [d.id, d.name, d.owner, d.os, d.status, d.risk].map(v => `"${String(v).replaceAll('"','""')}"`).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = `${title.toLowerCase().replaceAll(" ", "-")}.csv`; a.click(); URL.revokeObjectURL(url);
    notify("CSV report downloaded.");
  }
  return <>
    <PageHeading eyebrow="INSIGHTS & EXPORTS" title="Reports" description="Export sample device and security information as CSV files." />
    <div className="report-grid">{rows.map(row => <article className="panel report-card" key={row.title}><div className="report-icon"><FileBarChart size={21} /></div><span className="eyebrow">{row.type}</span><h3>{row.title}</h3><p>{row.desc}</p><div className="report-bottom"><span><Clock3 size={14} /> {row.date}</span><button className="button button-secondary" onClick={() => download(row.title)}><Download size={15} /> Export CSV</button></div></article>)}</div>
  </>;
}

function SettingsPage({ notify, user }) {
  const [name, setName] = useState(user.split("@")[0] || "Admin User");
  const [email, setEmail] = useState(user);
  const [alerts, setAlerts] = useState(true);
  const [weekly, setWeekly] = useState(false);
  return <>
    <PageHeading eyebrow="WORKSPACE PREFERENCES" title="Settings" description="Manage your profile and notification preferences." />
    <div className="content-grid two-col">
      <section className="panel form-panel"><div className="panel-heading"><h3>Profile information</h3></div><form className="form-stack" onSubmit={e => { e.preventDefault(); notify("Profile preferences saved in this demo session."); }}><label>Display name<input value={name} onChange={e => setName(e.target.value)} /></label><label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} /></label><button className="button button-primary">Save changes</button></form></section>
      <section className="panel form-panel"><div className="panel-heading"><h3>Notifications</h3></div><Toggle label="Security alert notifications" desc="Receive a notification when a new alert is created." checked={alerts} onChange={setAlerts} /><Toggle label="Weekly security summary" desc="Receive a weekly overview of workspace security." checked={weekly} onChange={setWeekly} /><div className="demo-disclaimer"><CircleHelp size={16} /><span>Preferences are held locally in this demo. Backend persistence will be added during API integration.</span></div></section>
    </div>
  </>;
}

function Toggle({ label, desc, checked, onChange }) {
  return <div className="toggle-row"><div><strong>{label}</strong><p>{desc}</p></div><button type="button" className={cx("toggle", checked && "toggle-on")} onClick={() => onChange(!checked)} aria-pressed={checked}><i /></button></div>;
}

function AuthPage({ onSignIn }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    if (!email.trim() || !password.trim() || (mode === "register" && !name.trim())) { setError("Please complete all required fields."); return; }
    onSignIn(email.trim());
  }
  return <div className="auth-screen"><div className="auth-decoration"><div className="auth-brand"><div className="brand-mark"><ShieldCheck size={25} /></div><div><strong>CyberGuard AI</strong><small>DEVICE SECURITY PLATFORM</small></div></div><div className="auth-message"><div className="auth-kicker"><span /> SECURITY OPERATIONS CENTER</div><h1>Stay ahead of<br /><em>every threat.</em></h1><p>One workspace to monitor endpoints, understand risk and manage your organization's security posture.</p><div className="auth-feature"><ShieldCheck size={18} /> Centralized device visibility</div><div className="auth-feature"><BrainCircuit size={18} /> AI-assisted risk insights</div><div className="auth-feature"><Activity size={18} /> Security activity monitoring</div></div><div className="auth-decoration-foot">CYBERGUARD AI • FRONTEND DEMO</div></div><div className="auth-form-side"><form className="auth-card" onSubmit={submit}><div className="auth-mobile-brand"><ShieldCheck size={24} /> CyberGuard AI</div><span className="eyebrow">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</span><h2>{mode === "login" ? "Sign in to your workspace" : "Create your account"}</h2><p className="auth-subtitle">{mode === "login" ? "Enter your details to access the security dashboard." : "Register a demo account to explore the frontend."}</p>{mode === "register" && <label>Full name<input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" /></label>}<label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@example.com" /></label><label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" /></label>{error && <div className="form-error">{error}</div>}<button className="button button-primary auth-submit">{mode === "login" ? "Sign in" : "Create account"}</button><div className="auth-switch">{mode === "login" ? "New to CyberGuard?" : "Already have an account?"} <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Create an account" : "Sign in"}</button></div><div className="auth-demo-note"><LockKeyhole size={14} /> Demo mode: any non-empty email and password will work. No real account is created.</div></form></div></div>;
}

export default App;
