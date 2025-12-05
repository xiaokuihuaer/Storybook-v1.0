"use client"

import { cn } from "@/lib/utils"
import { Globe, Activity, Play, Settings } from "lucide-react"
import type { TabType } from "@/app/page"

interface SidebarProps {
  activeTab: TabType
  onTabChange: (tab: TabType) => void
}

const navItems = [
  {
    id: "world-chars" as TabType,
    label: "设定管理",
    subtitle: "World & Chars",
    icon: Globe,
  },
  {
    id: "story-state" as TabType,
    label: "剧情控制台",
    subtitle: "Story State",
    icon: Activity,
  },
  {
    id: "simulation" as TabType,
    label: "推演沙盘",
    subtitle: "Simulation",
    icon: Play,
  },
  {
    id: "settings" as TabType,
    label: "设置与数据",
    subtitle: "Settings",
    icon: Settings,
  },
]

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <aside className="w-64 h-full border-r border-border bg-card flex flex-col">
      {/* Logo 区域 */}
      <div className="p-6 border-b border-border">
        <h1 className="text-xl font-semibold text-foreground tracking-tight">Story Engine</h1>
        <p className="text-xs text-muted-foreground mt-1">AI 剧情推演系统</p>
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200",
                isActive
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
              )}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <div className="flex flex-col">
                <span className="text-sm font-medium">{item.label}</span>
                <span className="text-xs opacity-60">{item.subtitle}</span>
              </div>
            </button>
          )
        })}
      </nav>

      {/* 底部信息 */}
      <div className="p-4 border-t border-border">
        <p className="text-xs text-muted-foreground text-center">v0.1.0 · Made with AI</p>
      </div>
    </aside>
  )
}
