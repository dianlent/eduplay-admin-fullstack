import { z } from "zod";
import { UserRole } from "@/db/schema/auth";

export const createUserSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name too long"),
  email: z.string().email("Invalid email address"),
  role: z.enum(["admin", "teacher", "student"] as const),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const updateUserSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name too long").optional(),
  email: z.string().email("Invalid email address").optional(),
  role: z.enum(["admin", "teacher", "student"] as const).optional(),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
});

export const userIdSchema = z.object({
  id: z.string().min(1, "User ID is required"),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;