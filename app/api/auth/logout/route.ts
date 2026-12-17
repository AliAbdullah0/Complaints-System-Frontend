import { NextResponse } from "next/server";

export const POST = async () => {
  const response = NextResponse.json({ message: "Logged out" });
  response.cookies.delete("user_id");
  response.cookies.delete("user_role");
  response.cookies.delete("user_name");
  return response;
};
