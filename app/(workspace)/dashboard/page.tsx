"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Sidebar from "@/components/Sidebar";
import HexagonLogo from "@/components/HexagonLogo";
import {
  getMe, getComplaints, getComplaint, createComplaint,
  getCategories, getDepartments, getOverTime, getKeywords,
  suggestCategory, Complaint, Category, Department,
} from "@/lib/api";

const RESOLVED = "Resolved";
const PENDING = ["Submitted", "Under Review", "In Progress"];
const OVERDUE_DAYS = 7;

type Me = { id: number; role: string; username: string };

function daysBetween(a: string, b: string) {
  return Math.floor((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

function statusClass(s: string) {
  return "pill " + s.replace(/\s+/g, "");
}

export default function DashboardPage() {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [overTime, setOverTime] = useState<{ date: string; count: number }[]>([]);
  const [keywords, setKeywords] = useState<{ word: string; count: number }[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  const [kind, setKind] = useState<"submitted" | "resolved">("submitted");
  const [range, setRange] = useState(30);
  const [showOverdue, setShowOverdue] = useState(true);
  const [showAvg, setShowAvg] = useState(false);
  const cwRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const [mode, setMode] = useState<"submit" | "track">("submit");
  const [subject, setSubject] = useState("");
  const [categoryId, setCategoryId] = useState<number>(0);
  const [departmentId, setDepartmentId] = useState<number>(0);
  const [description, setDescription] = useState("");
  const [suggestion, setSuggestion] = useState<{ category: string; categoryId: number | null } | null>(null);
  const [trackQuery, setTrackQuery] = useState("");
  const [trackResult, setTrackResult] = useState<Complaint | null>(null);
  const [trackError, setTrackError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (user: Me) => {
    try {
      const [comps, ot, kw, cats, deps] = await Promise.all([
        getComplaints(user.role === "staff" ? undefined : { studentId: user.id }),
        getOverTime(),
        getKeywords(),
        getCategories(),
        getDepartments(),
      ]);
      setComplaints(comps);
      setOverTime(ot);
      setKeywords(kw);
      setCategories(cats);
      setDepartments(deps);
      if (cats[0]) setCategoryId((c) => c || cats[0].id);
      if (deps[0]) setDepartmentId((d) => d || deps[0].id);
    } catch {
      setError("Could not load dashboard data. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getMe().then((u) => {
      if (!u) {
        setError("Session expired. Please log in again.");
        setLoading(false);
        return;
      }
      setMe(u);
      load(u);
    });
  }, [load]);

  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const interval = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  const stats = useMemo(() => {
    if (now === null) return null;
    const total = complaints.length;
    const resolved = complaints.filter((c) => c.status === RESOLVED);
    const pendingList = complaints.filter((c) => PENDING.includes(c.status));
    const overdue = pendingList.filter(
      (c) => (now - new Date(c.createdAt).getTime()) / 86400000 > OVERDUE_DAYS
    );
    const resDays = resolved
      .map((c) => {
        const h = c.statusHistory?.find((x) => x.newStatus === RESOLVED);
        return h ? daysBetween(c.createdAt, h.createdAt) : null;
      })
      .filter((d): d is number => d !== null && d >= 0);
    const avg = resDays.length ? resDays.reduce((a, b) => a + b, 0) / resDays.length : null;

    const deptCounts = new Map<string, number>();
    complaints.forEach((c) => {
      const name = c.department?.name || "Unassigned";
      deptCounts.set(name, (deptCounts.get(name) || 0) + 1);
    });
    const topDept = [...deptCounts.entries()].sort((a, b) => b[1] - a[1])[0];

    return {
      total, resolved: resolved.length, pending: pendingList.length,
      overdue: overdue.length, avg, rate: total ? (resolved.length / total) * 100 : 0,
      topDept: topDept?.[0] || "—",
    };
  }, [complaints, now]);

  const series = useMemo(() => {
    if (now === null) return [];
    const byDate = new Map<string, { submitted: number; resolved: number; overdue: number }>();
    const day = (d: Date) => {
      try {
        return d.toISOString().slice(0, 10);
      } catch {
        return "";
      }
    };
    const anchor = new Date(now);
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date(anchor); d.setDate(d.getDate() - i);
      const key = day(d);
      if (key) byDate.set(key, { submitted: 0, resolved: 0, overdue: 0 });
    }
    overTime.forEach((o) => {
      const e = byDate.get(o.date);
      if (e) e.submitted = o.count;
    });
    complaints.forEach((c) => {
      const isRes = c.statusHistory?.some((h) => h.newStatus === RESOLVED);
      if (isRes) {
        const h = c.statusHistory!.filter((x) => x.newStatus === RESOLVED).pop()!;
        const e = byDate.get(day(new Date(h.createdAt)));
        if (e) e.resolved += 1;
      } else if (PENDING.includes(c.status)) {
        const e = byDate.get(day(new Date(c.createdAt)));
        if (e && (now - new Date(c.createdAt).getTime()) / 86400000 > OVERDUE_DAYS) e.overdue += 1;
      }
    });
    return [...byDate.entries()].map(([date, v]) => ({ date, ...v }));
  }, [overTime, complaints, range, now]);

  const W = 800, H = 330;
  const chart = useMemo(() => {
    const vals = series.map((s) => (kind === "submitted" ? s.submitted : s.resolved));
    const n = vals.length;
    const max = Math.max(...vals, 1) * 1.15;
    const x = (i: number) => (W * i) / Math.max(n - 1, 1);
    const y = (v: number) => H - (v / max) * H;
    const grid = [0, 1, 2, 3, 4]
      .map((i) => `<line x1="0" x2="${W}" y1="${(H * i) / 4}" y2="${(H * i) / 4}" stroke="#222429" stroke-dasharray="3 5" vector-effect="non-scaling-stroke"/>`)
      .join("");
    const overdue = showOverdue
      ? series.map((s, i) => s.overdue > 0 ? `<rect x="${x(i) - W / n * 0.3}" y="${y(s.overdue)}" width="${(W / n) * 0.6}" height="${H - y(s.overdue)}" fill="#8c88d4" opacity=".45"/>` : "").join("")
      : "";
    let avgPath = "";
    if (showAvg) {
      const a = vals.map((_, i) => {
        const w = vals.slice(Math.max(0, i - 6), i + 1);
        return w.reduce((p, c) => p + c, 0) / w.length;
      });
      avgPath = `<path d="${a.map((v, i) => (i ? "L" : "M") + x(i) + " " + y(v)).join("")}" fill="none" stroke="#8c88d4" stroke-dasharray="6 5" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`;
    }
    const line = `<path d="${vals.map((v, i) => (i ? "L" : "M") + x(i) + " " + y(v)).join("")}" fill="none" stroke="#bdeaff" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`;
    const cross = `<line id="cr" y1="0" y2="${H}" stroke="#555" stroke-dasharray="4 4" vector-effect="non-scaling-stroke" hidden/>`;
    return { svg: grid + overdue + avgPath + line + cross, max, n, x, y };
  }, [series, kind, showOverdue, showAvg]);

  const onChartMove = (e: React.MouseEvent) => {
    const el = cwRef.current;
    if (!el || chart.n === 0) return;
    const r = el.getBoundingClientRect();
    const i = Math.max(0, Math.min(chart.n - 1, Math.round(((e.clientX - r.left) / r.width) * (chart.n - 1))));
    setHover(i);
    const cr = document.getElementById("cr");
    if (cr) {
      cr.hidden = false;
      cr.setAttribute("x1", String(chart.x(i)));
      cr.setAttribute("x2", String(chart.x(i)));
    }
  };
  const onChartLeave = () => {
    setHover(null);
    const cr = document.getElementById("cr");
    if (cr) cr.hidden = true;
  };

  const fmtDay = (date: string) =>
    new Date(date + "T00:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "short" });

  const monthly = useMemo(() => {
    const m = new Map<string, number>();
    overTime.forEach((o) => {
      const key = o.date.slice(0, 7);
      m.set(key, (m.get(key) || 0) + o.count);
    });
    return [...m.entries()].sort().slice(-12).map(([k, v]) => ({ label: k.slice(5), v, key: k }));
  }, [overTime]);

  const weekly = useMemo(() => {
    const w: number[] = Array(12).fill(0);
    complaints.forEach((c) => {
      const h = c.statusHistory?.filter((x) => x.newStatus === RESOLVED).pop();
      if (!h) return;
      const weeksAgo = Math.floor((Date.now() - new Date(h.createdAt).getTime()) / (7 * 86400000));
      if (weeksAgo >= 0 && weeksAgo < 12) w[11 - weeksAgo] += 1;
    });
    return w;
  }, [complaints]);

  const suggest = async (text: string) => {
    if (text.trim().length < 10) { setSuggestion(null); return; }
    try {
      const s = await suggestCategory(text);
      setSuggestion({ category: s.category, categoryId: s.categoryId });
    } catch { setSuggestion(null); }
  };

  const submitComplaint = async () => {
    if (!me || !subject.trim() || !description.trim() || !categoryId || !departmentId) return;
    setBusy(true);
    setNotice("");
    try {
      const c = await createComplaint({
        subject, description, categoryId, departmentId, studentId: me.id,
      });
      setNotice(`Complaint submitted: ${c.referenceNumber}`);
      setSubject(""); setDescription(""); setSuggestion(null);
      await load(me);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Submit failed");
    } finally {
      setBusy(false);
    }
  };

  const track = async () => {
    setTrackError(""); setTrackResult(null);
    const q = trackQuery.trim();
    if (!q) return;
    try {
      if (/^\d+$/.test(q)) {
        setTrackResult(await getComplaint(Number(q)));
      } else {
        const found = complaints.find((c) => c.referenceNumber.toLowerCase() === q.toLowerCase());
        if (found) setTrackResult(found);
        else setTrackError("No complaint found with that reference");
      }
    } catch {
      setTrackError("Complaint not found");
    }
  };

  const avgRes = stats && stats.avg !== null && stats.avg !== undefined ? `${stats.avg.toFixed(1)} days` : "—";
  const topTerm = keywords[0]?.word || "—";
  const monthMax = Math.max(...monthly.map((m) => m.v), 1);
  const weekMax = Math.max(...weekly, 1);

  return (
    <>
      <Sidebar username={me?.username || "…"} role={me?.role || "student"} />
      {loading || stats === null ? (
        <section className="pn strip ld" style={{ marginTop: 16 }} />
      ) : error ? (
        <section className="pn" style={{ marginTop: 16 }}>
          <p className="err">{error}</p>
        </section>
      ) : (
        <>
          <header className="top">
            <label className="search">
              <input
                placeholder="Search complaints"
                aria-label="Search"
                onKeyDown={(e) => {
                  if (e.key === "Enter") window.location.href = `/complaints?q=${encodeURIComponent((e.target as HTMLInputElement).value)}`;
                }}
              />
              <kbd>/</kbd>
            </label>
            <div className="tl" style={{ flex: 1, marginLeft: 0, marginBottom: 0 }}>
              <div className="sp" />
              <small>{stats?.total ?? 0} complaint{(stats?.total ?? 0) === 1 ? "" : "s"}</small>
            </div>
            <div className="end">
              <button className="w" onClick={() => { setMode("submit"); document.getElementById("subj")?.focus(); }}>
                New complaint
              </button>
              <span className="av">{(me?.username || "?").slice(0, 2).toUpperCase()}</span>
            </div>
          </header>

          <section className="pn strip">
            <div><small>Total</small><b>{stats?.total ?? 0}</b></div>
            <div><small>Resolved</small><b className="up">{stats?.resolved ?? 0}</b></div>
            <div><small>Pending</small><b>{stats?.pending ?? 0}</b></div>
            <div><small>Overdue</small><b className="dn">{stats?.overdue ?? 0}</b></div>
            <div><small>Avg. resolution</small><b>{avgRes}</b></div>
            <div><small>Resolution rate</small><b>{stats?.rate?.toFixed(1) ?? 0}%</b></div>
            <div><small>Top department</small><b>{stats?.topDept ?? "—"}</b></div>
          </section>

          <section className="main">
            <div className="pn">
              <div className="tl">
                <div className="seg">
                  <button className={kind === "submitted" ? "on" : ""} onClick={() => setKind("submitted")}>Submitted</button>
                  <button className={kind === "resolved" ? "on" : ""} onClick={() => setKind("resolved")}>Resolved</button>
                </div>
                <div className="sp" />
                <label className="sw"><input type="checkbox" checked={showOverdue} onChange={(e) => setShowOverdue(e.target.checked)} />Overdue</label>
                <label className="sw"><input type="checkbox" checked={showAvg} onChange={(e) => setShowAvg(e.target.checked)} />7-day average</label>
                <div className="seg">
                  {[[7, "7D"], [30, "1M"], [90, "3M"], [365, "All"]].map(([n, label]) => (
                    <button key={n} className={range === n ? "on" : ""} onClick={() => setRange(n as number)}>{label}</button>
                  ))}
                </div>
              </div>
              <div
                className="cw"
                ref={cwRef}
                onMouseMove={onChartMove}
                onMouseLeave={onChartLeave}
              >
                <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" dangerouslySetInnerHTML={{ __html: chart.svg }} />
                {series.map((s, i) => (
                  <span key={s.date} className="yl" style={{ top: `${(i / Math.max(series.length - 1, 1)) * 100}%` }}>
                    {Math.round(chart.max * (1 - i / 4))}
                  </span>
                ))}
                {series.filter((_, i) => i % Math.ceil(series.length / 6) === 0).map((s) => (
                  <span key={s.date} className="xl" style={{ left: `${(series.indexOf(s) / Math.max(series.length - 1, 1)) * 100}%` }}>
                    {fmtDay(s.date)}
                  </span>
                ))}
                {hover !== null && series[hover] && (
                  <div className="tip" style={{ left: `${(chart.x(hover) / W) * 100}%`, top: 30 }}>
                    {fmtDay(series[hover].date)}<br />
                    {kind === "submitted" ? "Submitted" : "Resolved"}: {kind === "submitted" ? series[hover].submitted : series[hover].resolved}
                    <br /><span className="mu">Overdue: {series[hover].overdue}</span>
                  </div>
                )}
              </div>
              <div style={{ height: 22 }} />
            </div>

            <aside className="pn side">
              <h2>New complaint</h2>
              <div className="seg">
                <button className={mode === "submit" ? "on" : ""} style={{ flex: 1 }} onClick={() => setMode("submit")}>Submit</button>
                <button className={mode === "track" ? "on" : ""} style={{ flex: 1 }} onClick={() => setMode("track")}>Track</button>
              </div>

              {mode === "submit" ? (
                <>
                  <label>Subject<input id="subj" placeholder="Short summary" value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
                  <label>Category
                    <select value={categoryId} onChange={(e) => setCategoryId(Number(e.target.value))}>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </label>
                  <label>Department
                    <select value={departmentId} onChange={(e) => setDepartmentId(Number(e.target.value))}>
                      {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </label>
                  <label>Description
                    <textarea rows={4} value={description} onChange={(e) => { setDescription(e.target.value); suggest(e.target.value); }} />
                  </label>
                  {suggestion && (
                    <div className="row">Suggested category<b>{suggestion.category}</b></div>
                  )}
                  <div className="row">Average resolution<b>{avgRes}</b></div>
                  {notice && <p className={notice.startsWith("Complaint submitted") ? "up" : "err"} style={{ fontSize: 12 }}>{notice}</p>}
                  <button className="w" disabled={busy || !subject.trim() || !description.trim()} onClick={submitComplaint}>
                    {busy ? "Submitting…" : "Submit complaint"}
                  </button>
                </>
              ) : (
                <>
                  <label>Reference number or ID
                    <input placeholder="CMP-2026-001 or 1" value={trackQuery} onChange={(e) => setTrackQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && track()} />
                  </label>
                  <button className="w" onClick={track}>Track</button>
                  {trackError && <p className="err">{trackError}</p>}
                  {trackResult && (
                    <div className="pn" style={{ padding: 14 }}>
                      <div className="row"><span>Ref</span><b>{trackResult.referenceNumber}</b></div>
                      <div className="row"><span>Subject</span><b>{trackResult.subject}</b></div>
                      <div className="row"><span>Status</span><b><span className={statusClass(trackResult.status)}>{trackResult.status}</span></b></div>
                      <div className="row"><span>Submitted</span><b>{new Date(trackResult.createdAt).toLocaleDateString()}</b></div>
                      {trackResult.category && <div className="row"><span>Category</span><b>{trackResult.category.name}</b></div>}
                      {trackResult.department && <div className="row"><span>Department</span><b>{trackResult.department.name}</b></div>}
                    </div>
                  )}
                </>
              )}
            </aside>
          </section>

          <section className="bot">
            <div className="pn">
              <div className="bh"><div><h3>Complaints by month</h3><small>{stats.total} total</small></div></div>
              <div className="mb">
                {monthly.length === 0 && <small className="mu">No data yet</small>}
                {monthly.map((m, i) => (
                  <div key={m.key} data-v={m.v} className={i === monthly.length - 1 ? "hi" : ""}>
                    <i style={{ ["--v" as string]: `${(m.v / monthMax) * 100}%` }} />
                    {m.label}
                  </div>
                ))}
              </div>
            </div>
            <div className="pn">
              <div className="bh"><div><h3>Text analysis</h3></div></div>
              <div className="nums">
                <div><b>{topTerm}</b><small>Top term</small></div>
                <div><b>{categories.length}</b><small>Categories</small></div>
                <div><b>{keywords.length}</b><small>Keywords</small></div>
              </div>
              <div className="gauge">
                <svg viewBox="0 0 200 110">
                  <path d="M12 104A88 88 0 0 1 188 104" fill="none" stroke="#2a2c31" strokeWidth="12" strokeLinecap="round" />
                  <path d="M12 104A88 88 0 0 1 188 104" pathLength={100} strokeDasharray={`${stats.rate} 100`} fill="none" stroke="#bdeaff" strokeWidth="12" strokeLinecap="round" />
                </svg>
                <strong>{stats.rate.toFixed(1)}%</strong>
                <small>Resolution rate</small>
              </div>
              <div className="lg">
                <span style={{ ["--c" as string]: "#bdeaff" }}>Resolved</span>
                <span style={{ ["--c" as string]: "#c4a267" }}>In progress</span>
                <span style={{ ["--c" as string]: "#8aa4c8" }}>Submitted</span>
              </div>
              {keywords.length > 0 && (
                <div className="kw" style={{ marginTop: 12 }}>
                  {keywords.slice(0, 12).map((k) => <span key={k.word}>{k.word} ×{k.count}</span>)}
                </div>
              )}
            </div>
            <div className="pn">
              <div className="bh"><div><h3>Resolved per week</h3><small>Last 12 weeks</small></div></div>
              <svg viewBox="0 0 400 170" preserveAspectRatio="none" style={{ width: "100%", height: 170 }}>
                {(() => {
                  const p = weekly.map((v, i) => [400 * i / 11, 170 - (v / weekMax) * 160] as const);
                  const line = p.map((q, i) => (i ? "L" : "M") + q[0] + " " + q[1]).join("");
                  return (
                    <>
                      <path d={`M${line}L400 170L0 170Z`} fill="#bdeaff" opacity=".08" />
                      <path d={`M${line}`} fill="none" stroke="#bdeaff" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
                    </>
                  );
                })()}
              </svg>
              <div className="row"><span>Week 1</span><span>Week 12</span></div>
            </div>
          </section>
        </>
      )}
    </>
  );
}
