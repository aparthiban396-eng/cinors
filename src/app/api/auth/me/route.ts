import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}
