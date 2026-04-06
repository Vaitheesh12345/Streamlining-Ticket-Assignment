import { useState, useEffect, useCallback, useRef } from "react";

// ── CONFIG ──────────────────────────────────────────────────────────────────
const API = "http://localhost:3001/api";

// ── STYLES ──────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@300;400;500&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #080a0f;
    --surface: #0f1117;
    --card: #141820;
    --border: #1e2433;
    --border-l: #2a3347;
    --text: #e2e8f8;
    --muted: #5a6580;
    --accent: #4f8ef7;
    --accent-d: #3170e0;
    --green: #2ecc87;
    --orange: #f4a540;
    --red: #f0506e;
    --violet: #9b72f5;
    --cyan: #38c9d4;
    --r: 8px;
    --r-lg: 14px;
    --mono: 'JetBrains Mono', monospace;
    --sans: 'DM Sans', sans-serif;
    --display: 'Syne', sans-serif;
    --shadow: 0 4px 24px rgba(0,0,0,.4);
  }
  html, body, #root { height: 100%; }
  body {
    background: var(--bg);
    color: var(--text);
    font-family: var(--sans);
    font-size: 14px;
    line-height: 1.6;
    overflow: hidden;
  }
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border-l); border-radius: 3px; }

  @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
  @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:.35} }
  @keyframes slideIn { from { transform:translateX(60px); opacity:0; } to { transform:translateX(0); opacity:1; } }
  @keyframes spin { to { transform:rotate(360deg); } }
  @keyframes scaleIn { from { transform:scale(.94); opacity:0; } to { transform:scale(1); opacity:1; } }
`;

function injectStyles() {
  if (!document.getElementById("so-styles")) {
    const s = document.createElement("style");
    s.id = "so-styles";
    s.textContent = css;
    document.head.appendChild(s);
  }
}

// ── UTILS ───────────────────────────────────────────────────────────────────
const esc = (str = "") => String(str).replace(/[<>&"]/g, c => ({ "<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;" }[c]));
const timeAgo = (iso) => {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

// ── API CALLS ───────────────────────────────────────────────────────────────
const api = {
  get:   (path)        => fetch(`${API}${path}`).then(r => r.json()),
  post:  (path, body)  => fetch(`${API}${path}`, { method:"POST",  headers:{"Content-Type":"application/json"}, body: JSON.stringify(body) }).then(r => r.json()),
  patch: (path, body)  => fetch(`${API}${path}`, { method:"PATCH", headers:{"Content-Type":"application/json"}, body: JSON.stringify(body) }).then(r => r.json()),
  del:   (path)        => fetch(`${API}${path}`, { method:"DELETE" }).then(r => r.json()),
};

// ── ICONS ───────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 16, stroke = "currentColor", fill = "none" }) => (
  <svg width={size} height={size} fill={fill} stroke={stroke} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
  </svg>
);
const Icons = {
  grid:    "M4 6h16M4 12h8m-8 6h16",
  tickets: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
  agents:  "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  plus:    "M12 4v16m8-8H4",
  refresh: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
  bolt:    "M13 10V3L4 14h7v7l9-11h-7z",
  user:    "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
  trash:   "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16",
  search:  "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0",
  x:       "M6 18L18 6M6 6l12 12",
  check:   "M5 13l4 4L19 7",
};

// ── COLOUR MAPS ─────────────────────────────────────────────────────────────
const priorityColor = { urgent:"#f0506e", high:"#f4a540", medium:"#4f8ef7", low:"#5a6580" };
const statusColor   = { open:"#f4a540", assigned:"#4f8ef7", "in-progress":"#9b72f5", resolved:"#2ecc87", closed:"#5a6580" };
const statusBg      = { open:"rgba(244,165,64,.1)", assigned:"rgba(79,142,247,.1)", "in-progress":"rgba(155,114,245,.1)", resolved:"rgba(46,204,135,.1)", closed:"rgba(90,101,128,.1)" };

// ── COMPONENTS ──────────────────────────────────────────────────────────────

// Avatar
const Avatar = ({ initials, size = 32, style = {} }) => (
  <div style={{
    width: size, height: size, borderRadius: size * 0.28,
    background: "linear-gradient(135deg, #3170e0, #9b72f5)",
    display:"flex", alignItems:"center", justifyContent:"center",
    fontSize: size * 0.3, fontFamily:"var(--mono)", fontWeight:500,
    color:"#fff", flexShrink:0, letterSpacing:"-0.5px", ...style,
  }}>{initials}</div>
);

// Badge
const Badge = ({ label, color, bg }) => (
  <span style={{
    display:"inline-flex", alignItems:"center", gap:5,
    padding:"3px 10px", borderRadius:20,
    fontFamily:"var(--mono)", fontSize:10.5, fontWeight:500,
    color, background: bg, whiteSpace:"nowrap",
  }}>
    <span style={{ width:5, height:5, borderRadius:"50%", background:color, flexShrink:0 }} />
    {label}
  </span>
);

// Button
const Btn = ({ children, onClick, variant = "ghost", style = {}, disabled = false }) => {
  const variants = {
    primary: { background:"var(--accent)",   color:"#fff", border:"none" },
    ghost:   { background:"var(--card)",      color:"var(--text)", border:"1px solid var(--border-l)" },
    green:   { background:"rgba(46,204,135,.12)", color:"var(--green)", border:"1px solid rgba(46,204,135,.25)" },
    danger:  { background:"rgba(240,80,110,.12)", color:"var(--red)", border:"1px solid rgba(240,80,110,.25)" },
  };
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display:"inline-flex", alignItems:"center", gap:6,
        padding:"8px 16px", borderRadius:"var(--r)",
        fontFamily:"var(--sans)", fontSize:13, fontWeight:500,
        cursor: disabled ? "not-allowed" : "pointer",
        transition:"all .15s",
        opacity: disabled ? .5 : 1,
        transform: hov && !disabled ? "translateY(-1px)" : "none",
        filter: hov && !disabled ? "brightness(1.1)" : "none",
        ...variants[variant], ...style,
      }}
    >{children}</button>
  );
};

// IconBtn
const IconBtn = ({ onClick, danger, title, children }) => {
  const [hov, setHov] = useState(false);
  return (
    <button
      title={title}
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width:30, height:30, borderRadius:7, border:"none",
        cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center",
        transition:"all .15s",
        background: hov ? (danger ? "var(--red)" : "var(--accent)") : "var(--surface)",
        color: hov ? "#fff" : "var(--muted)",
      }}
    >{children}</button>
  );
};

// Stat Card
const StatCard = ({ label, value, color }) => (
  <div style={{
    background:"var(--card)", border:"1px solid var(--border)",
    borderRadius:"var(--r-lg)", padding:"18px 16px",
    position:"relative", overflow:"hidden",
    animation:"fadeUp .4s ease both",
  }}>
    <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:color }} />
    <div style={{ fontFamily:"var(--mono)", fontSize:10, color:"var(--muted)", letterSpacing:"1.2px", textTransform:"uppercase", marginBottom:8 }}>{label}</div>
    <div style={{ fontFamily:"var(--display)", fontSize:32, fontWeight:800, color, lineHeight:1 }}>{value ?? "—"}</div>
  </div>
);

// Toast
const ToastItem = ({ msg, type, onDone }) => {
  useEffect(() => { const t = setTimeout(onDone, 3500); return () => clearTimeout(t); }, []);
  const colors = { success:"var(--green)", error:"var(--red)", info:"var(--accent)" };
  const icons  = { success: Icons.check, error: Icons.x, info: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" };
  return (
    <div style={{
      background:"var(--card)", border:"1px solid var(--border-l)",
      borderLeft:`3px solid ${colors[type]}`, borderRadius:"var(--r)",
      padding:"12px 16px", display:"flex", alignItems:"center", gap:10,
      boxShadow:"var(--shadow)", animation:"slideIn .3s ease",
      minWidth:220, fontSize:13,
    }}>
      <Icon d={icons[type]} size={15} stroke={colors[type]} />
      {msg}
    </div>
  );
};

// Modal
const Modal = ({ open, onClose, title, children, width = 460 }) => {
  if (!open) return null;
  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position:"fixed", inset:0, background:"rgba(0,0,0,.75)",
        backdropFilter:"blur(5px)", zIndex:1000,
        display:"flex", alignItems:"center", justifyContent:"center",
      }}
    >
      <div style={{
        background:"var(--card)", border:"1px solid var(--border-l)",
        borderRadius:"var(--r-lg)", padding:28, width, maxWidth:"95vw",
        animation:"scaleIn .22s ease",
      }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
          <div style={{ fontFamily:"var(--display)", fontSize:18, fontWeight:700 }}>{title}</div>
          <button onClick={onClose} style={{ background:"none", border:"none", color:"var(--muted)", cursor:"pointer", display:"flex" }}>
            <Icon d={Icons.x} size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

// FormField
const Field = ({ label, children }) => (
  <div style={{ marginBottom:14 }}>
    <label style={{ display:"block", fontFamily:"var(--mono)", fontSize:10, color:"var(--muted)", letterSpacing:"1px", textTransform:"uppercase", marginBottom:6 }}>{label}</label>
    {children}
  </div>
);

const inputStyle = {
  width:"100%", background:"var(--surface)", border:"1px solid var(--border)",
  borderRadius:"var(--r)", padding:"9px 12px", color:"var(--text)",
  fontFamily:"var(--sans)", fontSize:13, outline:"none",
};

// LoadBar
const LoadBar = ({ value, max = 5 }) => {
  const pct = Math.min((value / max) * 100, 100);
  const color = value > 3 ? "var(--red)" : value > 1 ? "var(--orange)" : "var(--green)";
  return (
    <div style={{ height:3, background:"var(--border)", borderRadius:2, overflow:"hidden", marginTop:8 }}>
      <div style={{ height:"100%", width:`${pct}%`, background:color, borderRadius:2, transition:"width .4s" }} />
    </div>
  );
};

// StatusSelect
const StatusSelect = ({ value, onChange }) => (
  <select
    value={value}
    onChange={e => onChange(e.target.value)}
    style={{
      ...inputStyle, width:"auto",
      padding:"3px 8px", borderRadius:20,
      fontFamily:"var(--mono)", fontSize:10.5,
      background: statusBg[value] || "transparent",
      color: statusColor[value] || "var(--muted)",
      border: "none", cursor:"pointer",
    }}
  >
    {["open","assigned","in-progress","resolved","closed"].map(s => (
      <option key={s} value={s}>{s}</option>
    ))}
  </select>
);

// ── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  injectStyles();

  const [view,    setView]    = useState("dashboard");
  const [tickets, setTickets] = useState([]);
  const [agents,  setAgents]  = useState([]);
  const [stats,   setStats]   = useState({});
  const [toasts,  setToasts]  = useState([]);
  const [loading, setLoading] = useState(false);

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignTid,  setAssignTid]  = useState(null);
  const [selAgent,   setSelAgent]   = useState(null);

  // Filters (tickets view)
  const [search,   setSearch]   = useState("");
  const [fStatus,  setFStatus]  = useState("");
  const [fPriority,setFPriority]= useState("");
  const [fCat,     setFCat]     = useState("");

  // Filters (dashboard)
  const [dStatus,  setDStatus]  = useState("");
  const [dPriority,setDPriority]= useState("");

  // Create form
  const [form, setForm] = useState({ customer:"", title:"", description:"", category:"technical", priority:"medium" });

  const toast = useCallback((msg, type = "info") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [t, a, s] = await Promise.all([
        api.get("/tickets"),
        api.get("/agents"),
        api.get("/stats"),
      ]);
      setTickets(Array.isArray(t) ? t : []);
      setAgents(Array.isArray(a) ? a : []);
      setStats(s && !s.error ? s : {});
    } catch { toast("Backend offline — check server", "error"); }
    finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { loadAll(); }, []);

  // ── TICKET ACTIONS ────────────────────────────────────────────────────────
  const updateStatus = async (id, status) => {
    try {
      const res = await api.patch(`/tickets/${id}/status`, { status });
      if (res.error) { toast(res.error, "error"); return; }
      setTickets(ts => ts.map(t => t.id === id ? { ...t, status } : t));
      toast(`Status → ${status}`, "success");
      loadAll();
    } catch { toast("Failed", "error"); }
  };

  const deleteTicket = async (id) => {
    if (!window.confirm("Delete this ticket?")) return;
    try { await api.del(`/tickets/${id}`); await loadAll(); toast("Ticket deleted", "info"); }
    catch { toast("Delete failed", "error"); }
  };

  const autoAssignOne = async (id) => {
    try {
      const res = await api.post(`/tickets/${id}/auto-assign`, {});
      if (res.error) { toast(res.error, "error"); return; }
      toast(`Assigned to ${res.agent?.name}`, "success");
      await loadAll();
    } catch { toast("Auto-assign failed", "error"); }
  };

  const autoAssignAll = async () => {
    try {
      const res = await api.post("/tickets/auto-assign-all", {});
      toast(`${res.assigned} tickets assigned`, "success");
      await loadAll();
    } catch { toast("Auto-assign failed", "error"); }
  };

  const createTicket = async () => {
    if (!form.customer || !form.title) { toast("Customer & title required", "error"); return; }
    try {
      const res = await api.post("/tickets", form);
      if (res.error) { toast(res.error, "error"); return; }
      setCreateOpen(false);
      setForm({ customer:"", title:"", description:"", category:"technical", priority:"medium" });
      await loadAll();
      toast("Ticket created!", "success");
    } catch { toast("Create failed", "error"); }
  };

  const openAssign = (id) => { setAssignTid(id); setSelAgent(null); setAssignOpen(true); };
  const confirmAssign = async () => {
    if (!selAgent) { toast("Select an agent", "error"); return; }
    try {
      const res = await api.patch(`/tickets/${assignTid}/assign`, { agentId: selAgent });
      if (res.error) { toast(res.error, "error"); return; }
      setAssignOpen(false);
      await loadAll();
      toast(`Assigned to ${res.agent?.name}`, "success");
    } catch { toast("Assignment failed", "error"); }
  };

  // ── FILTERED LISTS ─────────────────────────────────────────────────────────
  const dashTickets = tickets.filter(t =>
    (!dStatus   || t.status   === dStatus) &&
    (!dPriority || t.priority === dPriority)
  );
  const allTickets = tickets.filter(t =>
    (!fStatus   || t.status   === fStatus) &&
    (!fPriority || t.priority === fPriority) &&
    (!fCat      || t.category === fCat) &&
    (!search    || t.title.toLowerCase().includes(search.toLowerCase()) ||
                   t.customer.toLowerCase().includes(search.toLowerCase()) ||
                   t.id.includes(search))
  );
  const assignTicket = tickets.find(t => t.id === assignTid);

  // ── NAV ───────────────────────────────────────────────────────────────────
  const navItems = [
    { id:"dashboard", label:"Dashboard",  d:Icons.grid },
    { id:"tickets",   label:"All Tickets",d:Icons.tickets },
    { id:"agents",    label:"Agents",     d:Icons.agents },
  ];

  // ── TICKET ROW ────────────────────────────────────────────────────────────
  const TicketRow = ({ t, showDate }) => {
    const [rowHov, setRowHov] = useState(false);
    return (
      <tr
        onMouseEnter={() => setRowHov(true)}
        onMouseLeave={() => setRowHov(false)}
        style={{ background: rowHov ? "rgba(255,255,255,.018)" : "transparent", transition:"background .1s" }}
      >
        <td style={{ padding:"12px 16px" }}>
          <div style={{ fontFamily:"var(--mono)", fontSize:10, color:"var(--muted)", marginBottom:2 }}>{t.id}</div>
          <div style={{ fontWeight:500, fontSize:13 }}>{t.title}</div>
          <div style={{ fontSize:11, color:"var(--muted)", marginTop:1 }}>{t.customer}</div>
        </td>
        <td style={{ padding:"12px 16px" }}>
          <Badge label={t.priority} color={priorityColor[t.priority] || "var(--muted)"} bg={`${priorityColor[t.priority]}18` || "transparent"} />
        </td>
        <td style={{ padding:"12px 16px" }}>
          <StatusSelect value={t.status} onChange={s => updateStatus(t.id, s)} />
        </td>
        <td style={{ padding:"12px 16px" }}>
          {t.agent
            ? <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <Avatar initials={t.agent.avatar} size={26} />
                <span style={{ fontSize:12 }}>{t.agent.name}</span>
              </div>
            : <span style={{ color:"var(--muted)", fontStyle:"italic", fontSize:12 }}>Unassigned</span>}
        </td>
        <td style={{ padding:"12px 16px" }}>
          <span style={{ background:"rgba(255,255,255,.05)", border:"1px solid var(--border-l)", borderRadius:4, padding:"2px 8px", fontFamily:"var(--mono)", fontSize:10, color:"var(--muted)" }}>{t.category}</span>
        </td>
        {showDate && <td style={{ padding:"12px 16px", fontFamily:"var(--mono)", fontSize:11, color:"var(--muted)", whiteSpace:"nowrap" }}>{timeAgo(t.createdAt)}</td>}
        <td style={{ padding:"12px 16px" }}>
          <div style={{ display:"flex", gap:5, opacity: rowHov ? 1 : 0, transition:"opacity .15s" }}>
            <IconBtn title="Assign" onClick={() => openAssign(t.id)}><Icon d={Icons.user} size={13}/></IconBtn>
            <IconBtn title="Auto-assign" onClick={() => autoAssignOne(t.id)}><Icon d={Icons.bolt} size={13}/></IconBtn>
            <IconBtn title="Delete" danger onClick={() => deleteTicket(t.id)}><Icon d={Icons.trash} size={13}/></IconBtn>
          </div>
        </td>
      </tr>
    );
  };

  // ── TABLE ─────────────────────────────────────────────────────────────────
  const TicketTable = ({ list, showDate }) => (
    <div style={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:"var(--r-lg)", overflow:"hidden" }}>
      <table style={{ width:"100%", borderCollapse:"collapse" }}>
        <thead>
          <tr style={{ background:"var(--surface)" }}>
            {["Ticket","Priority","Status","Assigned To","Category", ...(showDate?["Created"]:[]),"Actions"].map(h => (
              <th key={h} style={{ padding:"11px 16px", textAlign:"left", fontFamily:"var(--mono)", fontSize:10, color:"var(--muted)", letterSpacing:"1px", textTransform:"uppercase", whiteSpace:"nowrap" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.length === 0
            ? <tr><td colSpan={showDate?7:6} style={{ padding:48, textAlign:"center", color:"var(--muted)", fontFamily:"var(--mono)", fontSize:13 }}>No tickets found</td></tr>
            : list.map(t => <TicketRow key={t.id} t={t} showDate={showDate} />)}
        </tbody>
      </table>
    </div>
  );

  // ── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div style={{ display:"flex", height:"100vh", overflow:"hidden" }}>

      {/* SIDEBAR */}
      <aside style={{ width:210, minWidth:210, background:"var(--surface)", borderRight:"1px solid var(--border)", display:"flex", flexDirection:"column", padding:"24px 0" }}>
        <div style={{ fontFamily:"var(--display)", fontSize:17, fontWeight:800, padding:"0 20px 28px", letterSpacing:"-.3px" }}>
          Support<span style={{ color:"var(--accent)" }}>Ops</span>
        </div>
        <div style={{ fontFamily:"var(--mono)", fontSize:9.5, color:"var(--muted)", letterSpacing:"1.5px", textTransform:"uppercase", padding:"0 20px 8px" }}>Navigation</div>
        {navItems.map(n => (
          <div key={n.id} onClick={() => setView(n.id)} style={{
            display:"flex", alignItems:"center", gap:10,
            padding:"10px 20px", cursor:"pointer", fontSize:13.5, fontWeight:400,
            transition:"all .15s",
            color: view === n.id ? "var(--accent)" : "var(--muted)",
            background: view === n.id ? "rgba(79,142,247,.07)" : "transparent",
            borderLeft: `2px solid ${view === n.id ? "var(--accent)" : "transparent"}`,
          }}>
            <Icon d={n.d} size={15} />
            {n.label}
          </div>
        ))}
        <div style={{ marginTop:"auto", padding:"20px", borderTop:"1px solid var(--border)", fontFamily:"var(--mono)", fontSize:11, color:"var(--muted)", display:"flex", alignItems:"center", gap:8 }}>
          <span style={{ width:7, height:7, borderRadius:"50%", background:"var(--green)", display:"inline-block", animation:"pulse 2s infinite" }} />
          API Connected
        </div>
      </aside>

      {/* MAIN */}
      <div style={{ flex:1, overflow:"hidden", display:"flex", flexDirection:"column" }}>

        {/* TOPBAR */}
        <div style={{ borderBottom:"1px solid var(--border)", padding:"13px 28px", display:"flex", alignItems:"center", gap:12, flexShrink:0 }}>
          <div style={{ fontFamily:"var(--display)", fontSize:19, fontWeight:700, flex:1 }}>
            {{ dashboard:"Dashboard", tickets:"All Tickets", agents:"Agent Roster" }[view]}
            <span style={{ fontFamily:"var(--mono)", fontSize:11, color:"var(--muted)", marginLeft:10, fontWeight:400 }}>
              {{ dashboard:"Ticket Assignment Center", tickets:"Manage & Filter", agents:"Capacity Overview" }[view]}
            </span>
          </div>
          {loading && <div style={{ width:16, height:16, border:"2px solid var(--border-l)", borderTop:"2px solid var(--accent)", borderRadius:"50%", animation:"spin 1s linear infinite" }} />}
          <Btn onClick={loadAll} variant="ghost"><Icon d={Icons.refresh} size={14}/>Refresh</Btn>
          <Btn onClick={autoAssignAll} variant="green"><Icon d={Icons.bolt} size={14}/>Auto-Assign All</Btn>
          <Btn onClick={() => setCreateOpen(true)} variant="primary"><Icon d={Icons.plus} size={14}/>New Ticket</Btn>
        </div>

        {/* CONTENT */}
        <div style={{ flex:1, overflow:"auto", padding:"24px 28px" }}>

          {/* ── DASHBOARD ── */}
          {view === "dashboard" && (
            <div style={{ animation:"fadeUp .35s ease both" }}>
              {/* Stats */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:12, marginBottom:24 }}>
                <StatCard label="Total"      value={stats.total}      color="var(--accent)" />
                <StatCard label="Open"       value={stats.open}       color="var(--orange)" />
                <StatCard label="Assigned"   value={stats.assigned}   color="var(--cyan)" />
                <StatCard label="In Progress"value={stats.inProgress} color="var(--violet)" />
                <StatCard label="Resolved"   value={stats.resolved}   color="var(--green)" />
                <StatCard label="Urgent"     value={stats.urgent}     color="var(--red)" />
              </div>

              {/* Two-col */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 290px", gap:18 }}>
                <div>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
                    <span style={{ fontFamily:"var(--display)", fontWeight:700, fontSize:15 }}>Recent Tickets</span>
                    <div style={{ marginLeft:"auto", display:"flex", gap:8 }}>
                      <select value={dStatus} onChange={e=>setDStatus(e.target.value)} style={inputStyle}>
                        <option value="">All Status</option>
                        {["open","assigned","in-progress","resolved","closed"].map(s=><option key={s} value={s}>{s}</option>)}
                      </select>
                      <select value={dPriority} onChange={e=>setDPriority(e.target.value)} style={inputStyle}>
                        <option value="">All Priority</option>
                        {["urgent","high","medium","low"].map(p=><option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                  </div>
                  <TicketTable list={dashTickets} showDate={false} />
                </div>

                {/* Agent panel */}
                <div style={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:"var(--r-lg)", padding:16, overflowY:"auto" }}>
                  <div style={{ fontFamily:"var(--display)", fontWeight:700, fontSize:14, marginBottom:14 }}>Agent Roster</div>
                  {agents.map(a => (
                    <div key={a.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 10px", borderRadius:"var(--r)", marginBottom:4, transition:"background .15s", cursor:"default" }}
                      onMouseEnter={e=>e.currentTarget.style.background="var(--surface)"}
                      onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                      <Avatar initials={a.avatar} size={30} />
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontSize:12.5, fontWeight:500, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{a.name}</div>
                        <div style={{ fontSize:11, color:"var(--muted)", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{a.role}</div>
                        <LoadBar value={a.activeTickets} />
                      </div>
                      <div style={{ textAlign:"right", flexShrink:0 }}>
                        <span style={{ width:7, height:7, borderRadius:"50%", background:{online:"var(--green)",busy:"var(--orange)",offline:"var(--muted)"}[a.status], display:"inline-block" }} />
                        <div style={{ fontFamily:"var(--mono)", fontSize:10, color:"var(--muted)", marginTop:2 }}>{a.activeTickets}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── ALL TICKETS ── */}
          {view === "tickets" && (
            <div style={{ animation:"fadeUp .35s ease both" }}>
              <div style={{ display:"flex", gap:10, marginBottom:16, flexWrap:"wrap" }}>
                <div style={{ position:"relative", flex:1, minWidth:200 }}>
                  <div style={{ position:"absolute", left:11, top:"50%", transform:"translateY(-50%)", color:"var(--muted)", pointerEvents:"none" }}>
                    <Icon d={Icons.search} size={14}/>
                  </div>
                  <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tickets…"
                    style={{ ...inputStyle, paddingLeft:34 }} />
                </div>
                {[
                  { val:fStatus, set:setFStatus, opts:["open","assigned","in-progress","resolved","closed"], ph:"All Status" },
                  { val:fPriority, set:setFPriority, opts:["urgent","high","medium","low"], ph:"All Priority" },
                  { val:fCat, set:setFCat, opts:["technical","billing","account","general","bugs"], ph:"All Category" },
                ].map((f, i) => (
                  <select key={i} value={f.val} onChange={e=>f.set(e.target.value)} style={{ ...inputStyle, width:"auto" }}>
                    <option value="">{f.ph}</option>
                    {f.opts.map(o=><option key={o} value={o}>{o}</option>)}
                  </select>
                ))}
              </div>
              <TicketTable list={allTickets} showDate={true} />
            </div>
          )}

          {/* ── AGENTS ── */}
          {view === "agents" && (
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:14, animation:"fadeUp .35s ease both" }}>
              {agents.map(a => (
                <div key={a.id} style={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:"var(--r-lg)", padding:18, transition:"border-color .2s" }}
                  onMouseEnter={e=>e.currentTarget.style.borderColor="var(--border-l)"}
                  onMouseLeave={e=>e.currentTarget.style.borderColor="var(--border)"}>
                  <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:14 }}>
                    <Avatar initials={a.avatar} size={46} />
                    <div>
                      <div style={{ fontWeight:600, fontSize:14 }}>{a.name}</div>
                      <div style={{ fontSize:12, color:"var(--muted)" }}>{a.role}</div>
                      <div style={{ display:"flex", alignItems:"center", gap:5, marginTop:3 }}>
                        <span style={{ width:6, height:6, borderRadius:"50%", background:{online:"var(--green)",busy:"var(--orange)",offline:"var(--muted)"}[a.status], display:"inline-block" }} />
                        <span style={{ fontSize:11, color:"var(--muted)" }}>{a.status}</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginBottom:14 }}>
                    {a.skills.map(s => <span key={s} style={{ background:"rgba(255,255,255,.05)", border:"1px solid var(--border-l)", borderRadius:4, padding:"2px 7px", fontFamily:"var(--mono)", fontSize:9.5, color:"var(--muted)" }}>{s}</span>)}
                  </div>
                  <div style={{ display:"flex", gap:14, padding:"12px 0 0", borderTop:"1px solid var(--border)", fontFamily:"var(--mono)", fontSize:11, color:"var(--muted)" }}>
                    <div><strong style={{ color:"var(--text)", fontFamily:"var(--display)", fontSize:22, display:"block" }}>{a.activeTickets}</strong>Active</div>
                    <div><strong style={{ color:"var(--text)", fontFamily:"var(--display)", fontSize:22, display:"block" }}>{a.skills.length}</strong>Skills</div>
                  </div>
                  <LoadBar value={a.activeTickets} />
                </div>
              ))}
            </div>
          )}

        </div>
      </div>

      {/* ── CREATE MODAL ── */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create New Ticket">
        <Field label="Customer Name"><input value={form.customer} onChange={e=>setForm(f=>({...f,customer:e.target.value}))} placeholder="e.g. Raj Patel" style={inputStyle}/></Field>
        <Field label="Title"><input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="Brief description of issue" style={inputStyle}/></Field>
        <Field label="Description"><textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Detailed explanation…" style={{ ...inputStyle, resize:"vertical", minHeight:80 }}/></Field>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <Field label="Category">
            <select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} style={inputStyle}>
              {["technical","billing","account","general","bugs"].map(c=><option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Priority">
            <select value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))} style={inputStyle}>
              {["low","medium","high","urgent"].map(p=><option key={p} value={p}>{p}</option>)}
            </select>
          </Field>
        </div>
        <div style={{ display:"flex", justifyContent:"flex-end", gap:10, marginTop:20 }}>
          <Btn onClick={()=>setCreateOpen(false)} variant="ghost">Cancel</Btn>
          <Btn onClick={createTicket} variant="primary">Create Ticket</Btn>
        </div>
      </Modal>

      {/* ── ASSIGN MODAL ── */}
      <Modal open={assignOpen} onClose={()=>setAssignOpen(false)} title="Assign Ticket">
        {assignTicket && (
          <div style={{ marginBottom:14, fontSize:13, color:"var(--muted)", fontStyle:"italic" }}>
            "{assignTicket.title}" — <span style={{ color:priorityColor[assignTicket.priority] }}>{assignTicket.priority}</span> priority
          </div>
        )}
        <div style={{ display:"flex", flexDirection:"column", gap:6, maxHeight:300, overflowY:"auto" }}>
          {agents.map(a => {
            const disabled = a.status === "offline";
            const selected = selAgent === a.id;
            return (
              <div key={a.id} onClick={()=>!disabled&&setSelAgent(a.id)} style={{
                display:"flex", alignItems:"center", gap:10, padding:"10px 12px",
                borderRadius:"var(--r)", border:`1px solid ${selected?"var(--accent)":"var(--border)"}`,
                background: selected ? "rgba(79,142,247,.09)" : "var(--surface)",
                cursor: disabled ? "not-allowed" : "pointer",
                opacity: disabled ? .45 : 1,
                transition:"all .15s",
              }}>
                <Avatar initials={a.avatar} size={32} />
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:500, fontSize:13 }}>{a.name}</div>
                  <div style={{ display:"flex", gap:4, marginTop:4, flexWrap:"wrap" }}>
                    {a.skills.map(s=><span key={s} style={{ background:"rgba(255,255,255,.05)", border:"1px solid var(--border-l)", borderRadius:3, padding:"1px 6px", fontFamily:"var(--mono)", fontSize:9, color:"var(--muted)" }}>{s}</span>)}
                  </div>
                </div>
                <div style={{ textAlign:"right", flexShrink:0 }}>
                  <span style={{ width:7, height:7, borderRadius:"50%", background:{online:"var(--green)",busy:"var(--orange)",offline:"var(--muted)"}[a.status], display:"inline-block" }} />
                  <div style={{ fontFamily:"var(--mono)", fontSize:10, color:"var(--muted)", marginTop:2 }}>{a.activeTickets} active</div>
                </div>
                {selected && <Icon d={Icons.check} size={16} stroke="var(--accent)" />}
              </div>
            );
          })}
        </div>
        <div style={{ display:"flex", justifyContent:"flex-end", gap:10, marginTop:20 }}>
          <Btn onClick={()=>setAssignOpen(false)} variant="ghost">Cancel</Btn>
          <Btn onClick={confirmAssign} variant="primary" disabled={!selAgent}>Assign Agent</Btn>
        </div>
      </Modal>

      {/* ── TOASTS ── */}
      <div style={{ position:"fixed", bottom:24, right:24, zIndex:2000, display:"flex", flexDirection:"column", gap:8 }}>
        {toasts.map(t => (
          <ToastItem key={t.id} msg={t.msg} type={t.type} onDone={() => setToasts(ts => ts.filter(x=>x.id!==t.id))} />
        ))}
      </div>

    </div>
  );
}