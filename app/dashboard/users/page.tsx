"use client"

import { useState, useEffect } from "react"
import { useSession } from "@/lib/auth-client"
import { UserRole } from "@/db/schema/auth"
import { UserTable } from "@/components/users/user-table"
import { UserForm } from "@/components/users/user-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { IconPlus, IconUsers } from "@tabler/icons-react"
import { toast } from "sonner"
import { redirect } from "next/navigation"

interface User {
  id: string
  name: string
  email: string
  role: UserRole
  emailVerified: boolean
  image?: string
  createdAt: string
  updatedAt: string
}

interface UsersResponse {
  users: User[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export default function UsersPage() {
  const { data: session } = useSession()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  })

  // Check if user is admin
  useEffect(() => {
    if (session && session.user) {
      // For now, we'll assume the first user is admin
      // In a real app, this should be checked from the user role in the database
      checkAdminAccess()
    }
  }, [session])

  const checkAdminAccess = async () => {
    try {
      const response = await fetch('/api/admin/users?page=1&limit=1')
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          toast.error("You don't have permission to access this page")
          redirect('/dashboard')
        }
      }
    } catch (error) {
      console.error('Error checking admin access:', error)
      toast.error("Failed to verify permissions")
      redirect('/dashboard')
    }
  }

  const fetchUsers = async (page = 1, limit = 10, search = '', role = '') => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search }),
        ...(role && { role }),
      })

      const response = await fetch(`/api/admin/users?${params}`)

      if (!response.ok) {
        throw new Error('Failed to fetch users')
      }

      const data: UsersResponse = await response.json()
      setUsers(data.data.users)
      setPagination(data.data.pagination)
    } catch (error) {
      console.error('Error fetching users:', error)
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateUser = async (userData: {
    name: string
    email: string
    role: UserRole
    password: string
  }) => {
    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create user')
      }

      const result = await response.json()
      toast.success('User created successfully')
      setShowCreateForm(false)
      fetchUsers(pagination.page, pagination.limit)
      return result.data
    } catch (error) {
      console.error('Error creating user:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to create user')
      throw error
    }
  }

  const handleUpdateUser = async (userId: string, userData: Partial<User>) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update user')
      }

      const result = await response.json()
      toast.success('User updated successfully')
      setEditingUser(null)
      fetchUsers(pagination.page, pagination.limit)
      return result.data
    } catch (error) {
      console.error('Error updating user:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to update user')
      throw error
    }
  }

  const handleDeleteUser = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete user')
      }

      toast.success('User deleted successfully')
      fetchUsers(pagination.page, pagination.limit)
    } catch (error) {
      console.error('Error deleting user:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to delete user')
      throw error
    }
  }

  useEffect(() => {
    if (session) {
      fetchUsers()
    }
  }, [session])

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  return (
    <div className="@container/main flex flex-1 flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground">
            Manage users, roles, and permissions
          </p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          <IconPlus className="mr-2 h-4 w-4" />
          Add User
        </Button>
      </div>

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList>
          <TabsTrigger value="users">
            <IconUsers className="mr-2 h-4 w-4" />
            Users
          </TabsTrigger>
          <TabsTrigger value="roles">Roles & Permissions</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>All Users</CardTitle>
              <CardDescription>
                Manage user accounts and assign roles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <UserTable
                users={users}
                loading={loading}
                pagination={pagination}
                onEdit={setEditingUser}
                onDelete={handleDeleteUser}
                onPageChange={(page, limit) => fetchUsers(page, limit)}
                onSearch={(search, role) => fetchUsers(1, pagination.limit, search, role)}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roles" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Role Permissions</CardTitle>
              <CardDescription>
                Define what each user role can access and modify
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-3">
                  <h3 className="font-medium">Admin</h3>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Manage all users</li>
                    <li>• Create and edit content</li>
                    <li>• View analytics</li>
                    <li>• Manage system settings</li>
                  </ul>
                </div>
                <div className="space-y-3">
                  <h3 className="font-medium">Teacher</h3>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Create educational content</li>
                    <li>• Manage their classes</li>
                    <li>• View student progress</li>
                    <li>• Create quizzes and games</li>
                  </ul>
                </div>
                <div className="space-y-3">
                  <h3 className="font-medium">Student</h3>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• View assigned content</li>
                    <li>• Play educational games</li>
                    <li>• Track progress</li>
                    <li>• Complete assignments</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {showCreateForm && (
        <UserForm
          onSubmit={handleCreateUser}
          onCancel={() => setShowCreateForm(false)}
          title="Create New User"
        />
      )}

      {editingUser && (
        <UserForm
          user={editingUser}
          onSubmit={(data) => handleUpdateUser(editingUser.id, data)}
          onCancel={() => setEditingUser(null)}
          title="Edit User"
          isEditing
        />
      )}
    </div>
  )
}