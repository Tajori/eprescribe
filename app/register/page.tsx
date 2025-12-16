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

export default function RegisterPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<"patient" | "doctor" | "pharmacy">("patient")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const { t } = useLanguage()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role }),
        headers: { 'Content-Type': 'application/json' }
      })
      const body = await res.json()
      if (!res.ok || body.error) {
        const msg = typeof body?.error === 'string' ? body.error : t('register.registrationError')
        toast({ variant: 'destructive', title: t('common.error'), description: msg })
        return
      }

      toast({ title: t('common.success'), description: t('register.registrationSuccess') })
      router.push('/login')
    } catch (error) {
      console.error("Registration failed:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("register.registrationError"),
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
            <CardTitle className="text-3xl">{t("register.title")}</CardTitle>
            <CardDescription>{t("register.subtitle")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t("register.nameLabel")}</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder={t("register.nameLabel")}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">{t("register.emailLabel")}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder={t("register.emailLabel")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  dir="ltr"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">{t("register.passwordLabel")}</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder={t("register.passwordLabel")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  dir="ltr"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">{t("register.roleLabel")}</Label>
                <select
                  id="role"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                  value={role}
                  onChange={(e) => setRole(e.target.value as "patient" | "doctor" | "pharmacy")}
                >
                  <option value="patient">{t("register.rolePatient")}</option>
                  <option value="doctor">{t("register.roleDoctor")}</option>
                  <option value="pharmacy">{t("register.rolePharmacy")}</option>
                </select>
              </div>
              
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? t("register.creatingAccount") : t("register.createAccount")}
              </Button>
            </form>
            
            <div className="mt-4 text-center text-sm">
              {t("register.haveAccount")}{" "}
              <Link href="/login" className="text-teal-600 hover:underline">
                {t("register.signIn")}
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
