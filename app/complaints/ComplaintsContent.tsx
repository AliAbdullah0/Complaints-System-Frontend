"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import {
  getMe, getComplaints, getComplaint, getCategories, getDepartments,
  updateComplaintStatus, addResponse,
  Complaint, Category, Department,
} from "@/lib/api";

const STATUSES = ["Submitted", "Under Review", "In Progress", "Resolved", "Rejected"];

function statusClass(s: string) {
  return "pill " + s.replace(/\s+/g, "");
}

export default function ComplaintsContent() {
  const params = useSearchParams();
  const [me, setMe] = useState<{ id: number; role: string; username: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  const [q, setQ] = useState(params.get("q") || "");
  const [statusFilter, setStatusFilter] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [catFilter, setCatFilter] = useState("");

  const [selected, setSelected] = useState<Complaint | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [responseText, setResponseText] = useState("");
  const [actionMsg, setActionMsg] = useState("");
  const [actionBusy, setActionBusy] = useState(false);

  const isStaff = me?.role === "staff";

  const load = useCallback(async (user: { id: number; role: string }) => {
    try {
      const [comps, cats, deps] = await Promise.all([
        getComplaints(user.role === "staff" ? undefined : { studentId: user.id }),
        getCategories(),
        getDepartments(),
      ]);
      setComplaints(comps);
      setCategories(cats);
      setDepartments(deps);
    } catch {
      setError("Could not load complaints. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getMe().then((u) => {
      if (!u) { setError("Session expired."); setLoading(false); return; }
      setMe(u);
      load(u);
    });
  }, [load]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return complaints.filter((c) => {
      if (statusFilter && c.status !== statusFilter) return false;
      if (deptFilter && String(c.departmentId) !== deptFilter) return false;
      if (catFilter && String(c.categoryId) !== catFilter) return false;
      if (query) {
        const hay = `${c.referenceNumber} ${c.subject} ${c.description}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [complaints, q, statusFilter, deptFilter, catFilter]);

  const openDetail = async (c: Complaint) => {
    setSelected(c);
    setNewStatus(c.status);
    setResponseText("");
    setActionMsg("");
    setDetailLoading(true);
    try {
      const full = await getComplaint(c.id);
      setSelected(full);
      setNewStatus(full.status);
    } catch { } finally {
      setDetailLoading(false);
    }
  };

  const changeStatus = async () => {
    if (!selected || !me || newStatus === selected.status) return;
    setActionBusy(true);
    setActionMsg("");
    try {
      await updateComplaintStatus(selected.id, newStatus, me.id);
      setActionMsg(`Status updated to ${newStatus}`);
      await load(me);
      const full = await getComplaint(selected.id);
      setSelected(full);
      setNewStatus(full.status);
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : "Update failed");
    } finally {
      setActionBusy(false);
    }
  };

  const sendResponse = async () => {
    if (!selected || !me || !responseText.trim()) return;
    setActionBusy(true);
    setActionMsg("");
    try {
      await addResponse(selected.id, me.id, responseText.trim());
      setResponseText("");
      setActionMsg("Response sent");
      const full = await getComplaint(selected.id);
      setSelected(full);
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : "Response failed");
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <>
      <Sidebar username={me?.username || "…"} role={me?.role || "student"} />
      <section className="pn">
        <h1 style={{ fontSize: 22, fontWeight: 500, marginBottom: 16 }}>Complaints</h1>
        <div className="tl" style={{ marginBottom: 16, marginLeft: 0 }}>
          <label className="search" style={{ width: 320, marginBottom: 0 }}>
            <input placeholder="Search complaints" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ width: 160 }}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} style={{ width: 160 }}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} style={{ width: 160 }}>
            <option value="">All departments</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <div className="sp" />
          <small>{filtered.length} complaint{filtered.length === 1 ? "" : "s"}</small>
        </div>

        {loading ? (
          <div className="ld" style={{ height: 200, borderRadius: 10 }} />
        ) : error ? (
          <p className="err">{error}</p>
        ) : filtered.length === 0 ? (
          <p className="mu" style={{ padding: "30px 0", textAlign: "center" }}>
            No complaints found{q || statusFilter || catFilter || deptFilter ? " matching your filters" : " yet — submit one from the Dashboard"}.
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="tbl">
              <thead>
                <tr>
                  <th>Ref</th><th>Subject</th><th>Category</th><th>Department</th>
                  {isStaff && <th>Student</th>}
                  <th>Status</th><th>Priority</th><th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className="click" onClick={() => openDetail(c)}>
                    <td style={{ whiteSpace: "nowrap" }}>{c.referenceNumber}</td>
                    <td style={{ maxWidth: 260 }}>{c.subject}</td>
                    <td>{c.category?.name || "—"}</td>
                    <td>{c.department?.name || "—"}</td>
                    {isStaff && <td>#{c.studentId}</td>}
                    <td><span className={statusClass(c.status)}>{c.status}</span></td>
                    <td>{c.priority}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{new Date(c.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </section>

      {selected && (
        <div className="modal-bg" onClick={() => setSelected(null)}>
          <div className="pn modal" onClick={(e) => e.stopPropagation()}>
            <div className="bh">
              <div>
                <h3>{selected.subject}</h3>
                <small>{selected.referenceNumber} · {new Date(selected.createdAt).toLocaleString()}</small>
              </div>
              <button onClick={() => setSelected(null)}>✕</button>
            </div>

            {detailLoading ? (
              <div className="ld" style={{ height: 120, borderRadius: 10 }} />
            ) : (
              <>
                <p style={{ whiteSpace: "pre-wrap", marginBottom: 12 }}>{selected.description}</p>
                <div className="row"><span>Category</span><b>{selected.category?.name || "—"}</b></div>
                <div className="row"><span>Department</span><b>{selected.department?.name || "—"}</b></div>
                <div className="row"><span>Status</span><b><span className={statusClass(selected.status)}>{selected.status}</span></b></div>
                {isStaff && <div className="row"><span>Student</span><b>#{selected.studentId}</b></div>}

                {selected.statusHistory && selected.statusHistory.length > 0 && (
                  <div className="hist">
                    <small>Status history</small>
                    {[...selected.statusHistory].reverse().map((h) => {
                      const dateStr = h.createdAt ? new Date(h.createdAt).toLocaleString() : "Invalid Date";
                      return (
                        <div key={h.id}>
                          <span>{dateStr}</span>
                          <b>{h.oldStatus} → {h.newStatus}</b>
                        </div>
                      );
                    })}
                  </div>
                )}

                {selected.responses && selected.responses.length > 0 && (
                  <div className="hist">
                    <small>Responses</small>
                    {selected.responses.map((r) => {
                      const dateStr = r.createdAt ? new Date(r.createdAt).toLocaleString() : "Invalid Date";
                      return (
                        <div key={r.id} style={{ display: "block", marginBottom: 8 }}>
                          <b>{r.staff?.username || "Staff"}</b>{" "}
                          <span>{dateStr}</span>
                          <div style={{ color: "var(--tx)", marginTop: 4 }}>{r.text}</div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {isStaff && (
                  <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "end" }}>
                      <label style={{ flex: 1 }}>Set status
                        <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </label>
                      <button disabled={actionBusy || newStatus === selected.status} onClick={changeStatus}>Update</button>
                    </div>
                    <label>Add response
                      <textarea rows={2} value={responseText} onChange={(e) => setResponseText(e.target.value)} placeholder="Reply to the student…" />
                    </label>
                    <button disabled={actionBusy || !responseText.trim()} onClick={sendResponse}>Send response</button>
                  </div>
                )}

                {actionMsg && <p className={actionMsg.includes("failed") ? "err" : "up"} style={{ marginTop: 10, fontSize: 12 }}>{actionMsg}</p>}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
