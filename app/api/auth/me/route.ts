import { NextRequest, NextResponse } from "next/server"

export const GET = async (req: NextRequest) => {
  const userId = req.cookies.get("user_id")?.value;
  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  return NextResponse.json({
    id: Number(userId),
    role: req.cookies.get("user_role")?.value || "student",
    username: req.cookies.get("user_name")?.value || "",
  });
}
