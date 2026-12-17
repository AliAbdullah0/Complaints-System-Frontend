import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const POST = async (req: NextRequest) => {
  const { username, password } = await req.json();

  const res = await fetch(`${API_URL}/api/auth/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  if (!res.ok) {
    const detail = await res.json().catch(() => ({}));
    return NextResponse.json(
      { error: detail.detail || "Invalid credentials" },
      { status: 401 }
    );
  }

  const user = await res.json();

  const response = NextResponse.json({ user });
  const opts = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
  response.cookies.set("user_id", String(user.id), opts);
  response.cookies.set("user_role", user.role || "student", { ...opts, httpOnly: false });
  response.cookies.set("user_name", user.username || "", { ...opts, httpOnly: false });

  return response;
};
