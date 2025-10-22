import { auth } from "@/lib/auth";
import { db } from "@/db";
import { user } from "@/db/schema/auth";
import { eq } from "drizzle-orm";
import { UserRole } from "@/db/schema/auth";

export async function getCurrentUser(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  return session?.user || null;
}

export async function requireAdmin(request: Request) {
  const currentUser = await getCurrentUser(request);

  if (!currentUser) {
    throw new Error("Authentication required");
  }

  const [userRecord] = await db
    .select({ role: user.role })
    .from(user)
    .where(eq(user.id, currentUser.id))
    .limit(1);

  if (!userRecord || userRecord.role !== "admin") {
    throw new Error("Admin access required");
  }

  return currentUser;
}

export async function checkUserExists(userId: string) {
  const [userRecord] = await db
    .select()
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  return userRecord || null;
}

export function createSuccessResponse<T>(data: T, message?: string) {
  return Response.json({
    success: true,
    data,
    message: message || "Operation successful",
  });
}

export function createErrorResponse(message: string, status: number = 400) {
  return Response.json(
    {
      success: false,
      error: message,
    },
    { status }
  );
}

export function createUnauthorizedResponse() {
  return createErrorResponse("Unauthorized", 401);
}

export function createForbiddenResponse() {
  return createErrorResponse("Forbidden - Admin access required", 403);
}