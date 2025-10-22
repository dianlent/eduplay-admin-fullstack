import { NextRequest } from "next/server";
import { db } from "@/db";
import { user, account } from "@/db/schema/auth";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  updateUserSchema,
  userIdSchema,
  UpdateUserInput
} from "../lib/validation";
import {
  requireAdmin,
  createSuccessResponse,
  createErrorResponse,
  createUnauthorizedResponse,
  createForbiddenResponse,
  checkUserExists,
} from "../lib/auth-helpers";

// PUT - Update a user
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check admin permissions
    await requireAdmin(request);

    const userId = params.id;
    const validatedId = userIdSchema.parse({ id: userId });

    // Check if user exists
    const existingUser = await checkUserExists(validatedId.id);
    if (!existingUser) {
      return createErrorResponse("User not found", 404);
    }

    const body = await request.json();
    const validatedData = updateUserSchema.parse(body) as UpdateUserInput;

    // If updating email, check if it's already taken by another user
    if (validatedData.email && validatedData.email !== existingUser.email) {
      const emailTaken = await db
        .select({ id: user.id })
        .from(user)
        .where(and(eq(user.email, validatedData.email)))
        .limit(1);

      if (emailTaken.length > 0) {
        return createErrorResponse("Email already taken by another user", 409);
      }
    }

    // Prepare update data
    const updateData: any = {
      updatedAt: new Date(),
    };

    if (validatedData.name !== undefined) {
      updateData.name = validatedData.name;
    }
    if (validatedData.email !== undefined) {
      updateData.email = validatedData.email;
    }
    if (validatedData.role !== undefined) {
      updateData.role = validatedData.role;
    }

    // Update user
    const [updatedUser] = await db
      .update(user)
      .set(updateData)
      .where(eq(user.id, validatedId.id))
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

    // If updating password, also update the account record
    if (validatedData.password) {
      const passwordHash = await auth.api.hashPassword({
        password: validatedData.password,
      });

      await db
        .update(account)
        .set({
          password: passwordHash,
          updatedAt: new Date(),
        })
        .where(and(eq(account.userId, validatedId.id), eq(account.providerId, "credential")));
    }

    return createSuccessResponse(updatedUser, "User updated successfully");
  } catch (error) {
    console.error("Error updating user:", error);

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

    return createErrorResponse("Failed to update user", 500);
  }
}

// DELETE - Delete a user (soft delete)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check admin permissions
    await requireAdmin(request);

    const userId = params.id;
    const validatedId = userIdSchema.parse({ id: userId });

    // Check if user exists
    const existingUser = await checkUserExists(validatedId.id);
    if (!existingUser) {
      return createErrorResponse("User not found", 404);
    }

    // Prevent deleting yourself
    const currentUser = await requireAdmin(request);
    if (currentUser.id === validatedId.id) {
      return createErrorResponse("Cannot delete your own account", 400);
    }

    // Soft delete by marking email as deleted and adding timestamp
    const deletedEmail = `deleted_${existingUser.email}_${Date.now()}`;

    await db
      .update(user)
      .set({
        email: deletedEmail,
        name: `[Deleted] ${existingUser.name}`,
        updatedAt: new Date(),
      })
      .where(eq(user.id, validatedId.id));

    return createSuccessResponse(null, "User deleted successfully");
  } catch (error) {
    console.error("Error deleting user:", error);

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

    return createErrorResponse("Failed to delete user", 500);
  }
}