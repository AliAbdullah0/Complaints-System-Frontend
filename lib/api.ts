const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed (${res.status})`);
  }
  return res.json();
}

export interface User {
  id: number;
  username: string;
  role: string;
  email?: string;
  studentId?: string;
  department?: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface Department {
  id: number;
  name: string;
}

export interface Complaint {
  id: number;
  referenceNumber: string;
  subject: string;
  description: string;
  status: string;
  priority: string;
  studentId: number;
  categoryId?: number;
  departmentId?: number;
  createdAt: string;
  updatedAt: string;
  student?: { id: number; username: string; role: string; studentId?: string; department?: string; email?: string };
  category?: Category;
  department?: Department;
  responses?: { id: number; text: string; staffId: number; staff?: { id: number; username: string }; createdAt: string }[];
  statusHistory?: { id: number; oldStatus: string; newStatus: string; changedBy?: number; createdAt: string }[];
}

// ---------- auth (Next.js routes, cookie-based) ----------
export const getMe = () =>
  fetch("/api/auth/me").then((r) => (r.ok ? r.json() : null));

export const logout = () => fetch("/api/auth/logout", { method: "POST" });

// ---------- lookups ----------
export const getCategories = () => req<Category[]>("/api/categories");
export const getDepartments = () => req<Department[]>("/api/departments");

// ---------- complaints ----------
export const getComplaints = (filters?: {
  status?: string;
  departmentId?: number;
  categoryId?: number;
  studentId?: number;
}) => {
  const q = new URLSearchParams();
  if (filters?.status) q.set("status", filters.status);
  if (filters?.departmentId) q.set("departmentId", String(filters.departmentId));
  if (filters?.categoryId) q.set("categoryId", String(filters.categoryId));
  if (filters?.studentId) q.set("studentId", String(filters.studentId));
  const qs = q.toString();
  return req<Complaint[]>(`/api/complaints${qs ? `?${qs}` : ""}`);
};

export const getComplaint = (id: number) => req<Complaint>(`/api/complaints/${id}`);

export const createComplaint = (data: {
  subject: string;
  description: string;
  categoryId: number;
  departmentId: number;
  studentId: number;
  priority?: string;
}) =>
  req<Complaint>("/api/complaints", {
    method: "POST",
    body: JSON.stringify({ status: "Submitted", priority: "medium", ...data }),
  });

export const updateComplaintStatus = (id: number, status: string, staffId: number) =>
  req<Complaint>(`/api/complaints/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status, staffId }),
  });

export const addResponse = (id: number, staffId: number, text: string) =>
  req(`/api/complaints/${id}/response`, {
    method: "POST",
    body: JSON.stringify({ staffId, text }),
  });

// ---------- reports ----------
export const getSummary = () =>
  req<Record<string, number>>("/api/reports/summary");

export const getByDepartment = () =>
  req<{ department: string; count: number }[]>("/api/reports/by-department");

export const getByCategory = () =>
  req<{ category: string; count: number }[]>("/api/reports/by-category");

export const getOverTime = () =>
  req<{ date: string; count: number }[]>("/api/reports/over-time");

// ---------- analysis ----------
export const suggestCategory = (description: string) =>
  req<{ category: string; categoryId: number | null; confidence: number }>(
    "/api/analysis/suggest-category",
    { method: "POST", body: JSON.stringify({ description }) }
  );

export const getKeywords = () =>
  req<{ word: string; count: number }[]>("/api/analysis/keywords");

export const getSimilar = (id: number) =>
  req<{ id: number; subject: string; score: number }[]>(`/api/analysis/similar/${id}`);
