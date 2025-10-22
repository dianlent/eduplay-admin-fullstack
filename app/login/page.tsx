"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { signIn } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { IconLoader } from "@tabler/icons-react"
import Image from "next/image"

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const redirectUrl = searchParams.get("redirect") || "/dashboard"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      await signIn.email({
        email,
        password,
      })

      router.push(redirectUrl)
    } catch (err) {
      setError("Invalid email or password")
    } finally {
      setLoading(false)
    }
  }

  // Demo users for quick testing
  const demoUsers = [
    { email: "admin@example.com", password: "admin123", role: "Admin" },
    { email: "teacher@example.com", password: "teacher123", role: "Teacher" },
    { email: "student@example.com", password: "student123", role: "Student" },
  ]

  const handleDemoLogin = (email: string, password: string) => {
    setEmail(email)
    setPassword(password)
    setTimeout(() => {
      const form = document.getElementById("login-form") as HTMLFormElement
      if (form) form.requestSubmit()
    }, 100)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="flex flex-col items-center">
          <Image src="/codeguide-logo.png" alt="EduPlay" width={64} height={64} className="rounded-lg mb-4" />
          <h1 className="text-3xl font-bold text-gray-900">Welcome to EduPlay</h1>
          <p className="text-gray-600 text-center mt-2">
            Interactive Education and Learning Games Platform
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sign In</CardTitle>
            <CardDescription>
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert className="mb-4 border-red-200 bg-red-50">
                <AlertDescription className="text-red-800">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            <form id="login-form" onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <IconLoader className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>

            <div className="mt-6">
              <p className="text-sm text-gray-600 text-center mb-4">
                Quick demo access:
              </p>
              <div className="space-y-2">
                {demoUsers.map((user) => (
                  <Button
                    key={user.email}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => handleDemoLogin(user.email, user.password)}
                  >
                    {user.role}: {user.email}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-600">
          Demo users are pre-configured for testing. Use any demo account above.
        </p>
      </div>
    </div>
  )
}