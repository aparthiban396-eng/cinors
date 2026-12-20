import { NextResponse } from "next/server";
import { getSessionUser, SessionUser } from "./auth";
import { DatabaseNotConfiguredError } from "./db";
import { hasPermission, Permission } from "./rbac";

export async function requireApiPermission(
  permission: Permission
): Promise<
  { user: SessionUser; errorResponse?: never } | { user?: never; errorResponse: NextResponse }
> {
  try {
    const user = await getSessionUser();
    if (!user) {
      return {
        errorResponse: NextResponse.json(
          { error: "Authentication required" },
          { status: 401 }
        ),
      };
    }

    if (!hasPermission(user.role, permission)) {
      return {
        errorResponse: NextResponse.json(
          { error: "You do not have permission for this action" },
          { status: 403 }
        ),
      };
    }

    return { user };
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return {
        errorResponse: NextResponse.json({ error: err.message }, { status: 503 }),
      };
    }
    return {
      errorResponse: NextResponse.json(
        { error: "Internal server error" },
        { status: 500 }
      ),
    };
  }
}

export function handleApiError(err: unknown): NextResponse {
  if (err instanceof DatabaseNotConfiguredError) {
    return NextResponse.json({ error: err.message }, { status: 503 });
  }
  console.error("[Admin API Error]", err);
  return NextResponse.json(
    { error: "An unexpected server error occurred" },
    { status: 500 }
  );
}
