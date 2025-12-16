"use client"

import { useState } from "react"
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Pill } from 'lucide-react'
import { setCurrentUser } from "@/lib/store"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/lib/i18n"
import { Header } from "@/components/layout/header"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const { t } = useLanguage()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Call server API for authentication
      const res = await fetch('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }), headers: { 'Content-Type': 'application/json' } })
      const body = await res.json()
      if (!res.ok || !body.success) {
        toast({ variant: 'destructive', title: t('common.error'), description: t('login.invalidCredentials') })
        return
      }

      const user = body.user
      // Save to local storage for client session
      setCurrentUser(user)
      toast({ title: t('common.success'), description: t('login.welcomeBack') })

      switch (user.role) {
        case 'patient':
          router.push('/patient')
          break
        case 'pharmacy':
          router.push('/pharmacy')
          break
        case 'doctor':
          router.push('/doctor/choose-facility')
          break
        case 'facility':
          router.push('/facility')
          break
        case 'admin':
          router.push('/admin')
          break
        default:
          router.push('/')
      }
    } catch (error) {
      console.error("Login failed:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("login.loginError"),
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Header />
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-teal-50 to-white p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-teal-600 p-4 rounded-2xl">
                <Pill className="h-12 w-12 text-white" />
              </div>
            </div>
            <CardTitle className="text-3xl">{t("login.welcomeBack")}</CardTitle>
            <CardDescription>{t("login.signInSubtitle")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">{t("login.emailLabel")}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder={t("login.emailLabel")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  dir="ltr"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">{t("login.passwordLabel")}</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder={t("login.passwordLabel")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  dir="ltr"
                />
              </div>
              
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? t("login.signingIn") : t("login.signIn")}
              </Button>
            </form>
            
            <div className="mt-4 text-center text-sm">
              {t("login.noAccount")}{" "}
              <Link href="/register" className="text-teal-600 hover:underline">
                {t("login.createAccount")}
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
