"use client"

import { Button } from "@/components/ui/button"
import { 
  Users, 
  Building2, 
  FileText, 
  History, 
  BarChart3,
  Shield,
  Package,
  Stethoscope
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export function AdminNav() {
  const pathname = usePathname()
  
  const navItems = [
    { href: "/admin", label: "Dashboard", icon: BarChart3 },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/facilities", label: "Facilities", icon: Building2 },
    { href: "/admin/prescriptions", label: "Prescriptions", icon: FileText },
    { href: "/admin/activity-log", label: "Activity Log", icon: History },
    { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/admin/government-dashboard", label: "Government Dashboard", icon: Shield },
    { href: "/admin/organization-dashboard", label: "Organization Dashboard", icon: Building2 },
    { href: "/admin/hospital-dashboard", label: "Hospital Dashboard", icon: Building2 },
    { href: "/admin/pharmacy-dashboard", label: "Pharmacy Dashboard", icon: Package },
    { href: "/admin/doctor-dashboard", label: "Doctor Dashboard", icon: Stethoscope },
    { href: "/admin/patient-dashboard", label: "Patient Dashboard", icon: Users },
  ]
  
  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {navItems.map((item) => {
        const Icon = item.icon
        const isActive = pathname === item.href
        
        return (
          <Button
            key={item.href}
            variant={isActive ? "default" : "outline"}
            asChild
            className={isActive ? "bg-teal-600 hover:bg-teal-700" : ""}
          >
            <Link href={item.href}>
              <Icon className="h-4 w-4 mr-2" />
              {item.label}
            </Link>
          </Button>
        )
      })}
    </div>
  )
}