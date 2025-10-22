import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { user, account } from "@/db/schema/auth";
import { eq, desc, like, or } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  createUserSchema,
  updateUserSchema,
  userIdSchema,
  CreateUserInput,
  UpdateUserInput
} from "./lib/validation";
import {
  requireAdmin,
  createSuccessResponse,
  createErrorResponse,
  createUnauthorizedResponse,
  createForbiddenResponse,
} from "./lib/auth-helpers";

// GET - List all users
export async function GET(request: NextRequest) {
  try {
    // Check admin permissions
    await requireAdmin(request);

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role");

    const offset = (page - 1) * limit;

    // Build query conditions
    const conditions = [];

    if (search) {
      conditions.push(
        or(
          like(user.name, `%${search}%`),
          like(user.email, `%${search}%`)
        )
      );
    }

    if (role && ["admin", "teacher", "student"].includes(role)) {
      conditions.push(eq(user.role, role as any));
    }

    // Get total count
    const totalUsers = await db
      .select({ count: user.id })
      .from(user)
      .where(conditions.length > 0 ? conditions[0] : undefined);

    const count = totalUsers.length;

    // Get users with pagination and filtering
    const users = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
        image: user.image,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      })
      .from(user)
      .where(conditions.length > 0 ? conditions[0] : undefined)
      .orderBy(desc(user.createdAt))
      .limit(limit)
      .offset(offset);

    return createSuccessResponse({
      users,
      pagination: {
        page,
        limit,
        total: parseInt(count as string),
        totalPages: Math.ceil(parseInt(count as string) / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching users:", error);

    if (error instanceof Error) {
      if (error.message.includes("Authentication required")) {
        return createUnauthorizedResponse();
      }
      if (error.message.includes("Admin access required")) {
        return createForbiddenResponse();
      }
    }

    return createErrorResponse("Failed to fetch users", 500);
  }
}

// POST - Create a new user
export async function POST(request: NextRequest) {
  try {
    // Check admin permissions
    await requireAdmin(request);

    const body = await request.json();
    const validatedData = createUserSchema.parse(body) as CreateUserInput;

    // Check if email already exists
    const existingUser = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, validatedData.email))
      .limit(1);

    if (existingUser.length > 0) {
      return createErrorResponse("User with this email already exists", 409);
    }

    // Generate user ID
    const userId = crypto.randomUUID();

    // Hash password using better-auth
    const passwordHash = await auth.api.hashPassword({
      password: validatedData.password,
    });

    // Create user
    const [newUser] = await db
      .insert(user)
      .values({
        id: userId,
        name: validatedData.name,
        email: validatedData.email,
        role: validatedData.role,
        createdAt: new Date(),
        updatedAt: new Date(),
        emailVerified: false,
      })
      .returning({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
        image: user.image,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      });

    // Create account record for password authentication
    await db.insert(account).values({
      id: crypto.randomUUID(),
      userId: newUser.id,
      providerId: "credential",
      accountId: newUser.email,
      password: passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return createSuccessResponse(newUser, "User created successfully");
  } catch (error) {
    console.error("Error creating user:", error);

    if (error instanceof Error) {
      if (error.message.includes("Authentication required")) {
        return createUnauthorizedResponse();
      }
      if (error.message.includes("Admin access required")) {
        return createForbiddenResponse();
      }
    }

    if (error instanceof z.ZodError) {
      return createErrorResponse(error.errors[0].message, 400);
    }

    return createErrorResponse("Failed to create user", 500);
  }
}