"use client"

import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Pill } from 'lucide-react'
import { useLanguage } from "@/lib/i18n"
import { LanguageSwitcher } from "@/components/language-switcher"

export default function HomePage() {
  const router = useRouter()
  const { t } = useLanguage()

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white">
      <div className="absolute top-4 right-4">
        <LanguageSwitcher />
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-teal-600 p-6 rounded-3xl">
              <Pill className="h-16 w-16 text-white" />
            </div>
          </div>
          
          <h1 className="text-5xl font-bold mb-4 text-balance">
            {t("home.title")}
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            {t("home.subtitle")}
          </p>
        </div>

        <div className="flex justify-center gap-4 mb-12">
          <Button size="lg" onClick={() => router.push("/login")}>
            {t("home.signIn")}
          </Button>
          <Button size="lg" variant="outline" onClick={() => router.push("/register")}>
            {t("home.register")}
          </Button>
          <Button size="lg" variant="secondary" onClick={() => router.push("/doctor/quick-login")}>
            {t("home.quickLoginDoctor")}
          </Button>
        </div>
      </div>
    </div>
  )
}
