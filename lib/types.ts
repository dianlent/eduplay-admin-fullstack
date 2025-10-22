import { type UserRole } from '@/db/schema/auth';

export type { UserRole };

// Additional user-related types
export interface UserWithRole {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Role permissions
export interface RolePermissions {
  canManageUsers: boolean;
  canCreateContent: boolean;
  canViewAnalytics: boolean;
  canManageSettings: boolean;
}

export const rolePermissions: Record<UserRole, RolePermissions> = {
  admin: {
    canManageUsers: true,
    canCreateContent: true,
    canViewAnalytics: true,
    canManageSettings: true,
  },
  teacher: {
    canManageUsers: false,
    canCreateContent: true,
    canViewAnalytics: false,
    canManageSettings: false,
  },
  student: {
    canManageUsers: false,
    canCreateContent: false,
    canViewAnalytics: false,
    canManageSettings: false,
  },
};