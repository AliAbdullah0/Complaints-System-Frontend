"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import {
  getMe, getSummary, getByDepartment, getByCategory, getOverTime, getKeywords,
} from "@/lib/api";

const W = 800, H = 240;

export default function AnalyticsContent() {
  const [me, setMe] = useState<{ id: number; role: string; username: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [byDept, setByDept] = useState<{ department: string; count: number }[]>([]);
  const [byCat, setByCat] = useState<{ category: string; count: number }[]>([]);
  const [overTime, setOverTime] = useState<{ date: string; count: number }[]>([]);
  const [keywords, setKeywords] = useState<{ word: string; count: number }[]>([]);
  const [range, setRange] = useState(90);
  const [anchor, setAnchor] = useState<Date | null>(null);

  useEffect(() => {
    setAnchor(new Date());
    const interval = setInterval(() => setAnchor(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  const load = async (user: { id: number; role: string }) => {
    try {
      const [sum, dept, cat, ot, kw] = await Promise.all([
        getSummary(),
        getByDepartment(),
        getByCategory(),
        getOverTime(),
        getKeywords(),
      ]);
      setSummary(sum);
      setByDept(dept);
      setByCat(cat);
      setOverTime(ot);
      setKeywords(kw);
    } catch {
      setError("Could not load analytics data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getMe().then((u) => {
      if (!u) { setError("Session expired."); setLoading(false); return; }
      setMe(u);
      load(u);
    });
  }, []);

  const total = summary.total || 0;
  const resolved = summary.Resolved || 0;
  const pending = (summary.Submitted || 0) + (summary["Under Review"] || 0) + (summary["In Progress"] || 0);
  const rate = total ? (resolved / total) * 100 : 0;

  const series = useMemo(() => {
    if (anchor === null) return [];
    const cutoff = new Date(anchor);
    cutoff.setDate(cutoff.getDate() - range);
    const cutoffStr = cutoff.toISOString().slice(0, 10);
    const filtered = overTime.filter((o) => o.date >= cutoffStr);
    const map = new Map(filtered.map((o) => [o.date, o.count]));
    const out: { date: string; count: number }[] = [];
    for (let d = new Date(cutoff); d <= new Date(anchor); d.setDate(d.getDate() + 1)) {
      const key = d.toISOString().slice(0, 10);
      out.push({ date: key, count: map.get(key) || 0 });
    }
    return out.length > 400 ? out.slice(-400) : out;
  }, [overTime, range, anchor]);

  const chart = useMemo(() => {
    const vals = series.map((s) => s.count);
    const n = vals.length;
    const max = Math.max(...vals, 1) * 1.15;
    const x = (i: number) => (W * i) / Math.max(n - 1, 1);
    const y = (v: number) => H - (v / max) * H;
    const grid = [0, 1, 2, 3, 4].map((i) =>
      `<line x1="0" x2="${W}" y1="${(H * i) / 4}" y2="${(H * i) / 4}" stroke="#222429" stroke-dasharray="3 5" vector-effect="non-scaling-stroke"/>`).join("");
    const area = `<path d="M${vals.map((v, i) => (i ? "L" : "M") + x(i) + " " + y(v)).join("")}L${W} ${H}L0 ${H}Z" fill="#bdeaff" opacity=".08"/>`;
    const line = `<path d="${vals.map((v, i) => (i ? "L" : "M") + x(i) + " " + y(v)).join("")}" fill="none" stroke="#bdeaff" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`;
    return { svg: grid + area + line, max };
  }, [series]);

  const deptMax = Math.max(...byDept.map((d) => d.count), 1);
  const catMax = Math.max(...byCat.map((c) => c.count), 1);
  const kwMax = Math.max(...keywords.map((k) => k.count), 1);

  return (
    <>
      <Sidebar username={me?.username || "…"} role={me?.role || "student"} />
      <header className="top" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: 18, fontWeight: 500 }}>Analytics</h2>
        <div className="sp" style={{ flex: 1 }} />
        <div className="seg">
          {[[7, "7D"], [30, "1M"], [90, "3M"], [3650, "All"]].map(([n, l]) => (
            <button key={n} className={range === n ? "on" : ""} onClick={() => setRange(n as number)}>{l}</button>
          ))}
        </div>
      </header>

      {loading ? (
        <section className="pn ld" style={{ height: 300 }} />
      ) : error ? (
        <section className="pn"><p className="err">{error}</p></section>
      ) : (
        <>
          <section className="pn strip">
            <div><small>Total</small><b>{total}</b></div>
            <div><small>Resolved</small><b className="up">{resolved}</b></div>
            <div><small>Pending</small><b>{pending}</b></div>
            <div><small>Resolution rate</small><b>{rate.toFixed(1)}%</b></div>
          </section>

          <section className="main">
            <div className="pn">
              <div className="tl">
                <h2 style={{ fontSize: 16, fontWeight: 500 }}>Complaints over time</h2>
              </div>
              <div className="cw">
                <svg dangerouslySetInnerHTML={{ __html: chart.svg }} />
                <div className="yl">
                  {Array.from({ length: 5 }, (_, i) => (
                    <span key={i} style={{ position: "absolute", left: -46, transform: `translateY(-${(H * i) / 4}px)` }}>
                      {Math.round(chart.max - (chart.max * i) / 4)}
                    </span>
                  ))}
                  
                </div>
                <div className="xl">
                  {series.filter((_, i) => i % Math.ceil(series.length / 6) === 0).map((s) => (
                    <span key={s.date} style={{ position: "absolute", transform: `translateX(${(series.findIndex((x) => x.date === s.date) / (series.length - 1)) * 100}%)` }}>
                      {s.date.slice(5)}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="side">
              <h2 style={{ fontSize: 16, fontWeight: 500 }}>By department</h2>
              {byDept.map((d) => (
                <div key={d.department} className="row">
                  <span>{d.department}</span>
                  <b>{d.count}</b>
                </div>
              ))}

              <h2 style={{ fontSize: 16, fontWeight: 500, marginTop: 20 }}>By category</h2>
              {byCat.map((c) => (
                <div key={c.category} className="row">
                  <span>{c.category}</span>
                  <b>{c.count}</b>
                </div>
              ))}

              <h2 style={{ fontSize: 16, fontWeight: 500, marginTop: 20 }}>Top keywords</h2>
              <div className="kw">
                {keywords.map((k) => (
                  <span key={k.word}>{k.word} ({k.count})</span>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </>
  );
}
