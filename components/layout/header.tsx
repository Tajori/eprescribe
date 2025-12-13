"use client"

import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { User, LogOut, BarChart3 } from 'lucide-react'
import { getCurrentUser, logout } from "@/lib/store"
import { LanguageSwitcher } from "@/components/language-switcher"
import { useLanguage } from "@/lib/i18n"

export function Header() {
  const router = useRouter()
  const currentUser = getCurrentUser()
  const { t } = useLanguage()

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  return (
    <header className="site-header sticky top-0 z-40">
      <div className="container flex items-center justify-between py-3">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-primary w-10 h-10 flex items-center justify-center shadow">
            <span className="text-primary-foreground font-semibold">EP</span>
          </div>
          <h1 className="site-title">ePrescribe</h1>
        </div>

        <div className="flex items-center gap-4">
          {currentUser?.role === "admin" && (
            <nav className="hidden md:flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => router.push('/admin/analytics')}>
                <BarChart3 className="h-4 w-4 mr-1" />
                Analytics & Oversight
              </Button>
            </nav>
          )}
          <LanguageSwitcher />
          
          {currentUser && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem className="font-medium">
                  {currentUser.name}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  {t("common.logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  )
}
