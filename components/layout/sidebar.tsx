"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderOpen,
  Archive,
  Settings,
} from "lucide-react";
import LogoIcon from "@/components/svg/Logo";
import { cn } from "@/lib/utils";

const navItems = [
  {
    href: "/dashboard",
    label: "대시보드",
    icon: LayoutDashboard,
  },
  {
    href: "/projects",
    label: "축제 프로젝트",
    icon: FolderOpen,
  },
  {
    href: "/archives",
    label: "아카이브",
    icon: Archive,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 border-r border-border bg-card flex flex-col shrink-0">
      {/* Logo */}
      <div className="h-14 flex items-center px-5 border-b border-border">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
            <LogoIcon width={20} height={20} fill="white" />
          </div>
          <span className="font-semibold text-sm tracking-tight">FESTA Loop</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-border">
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors",
            "text-muted-foreground hover:bg-accent hover:text-foreground"
          )}
        >
          <Settings className="w-4 h-4" />
          설정
        </Link>
        <div className="mt-2 px-3 py-2">
          <p className="text-xs text-muted-foreground font-medium">김천시 문화관광과</p>
          <p className="text-xs text-muted-foreground">김민준 (기획담당)</p>
        </div>
      </div>
    </aside>
  );
}
