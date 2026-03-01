"use client"

import { Users, Eye, Heart, MessageSquare, Trophy, TrendingUp, TrendingDown } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

interface StatsCardsProps {
  memberCount: number
  totalPosts: number
  totalViews30d: number
  totalReactions30d: number
  rankPosition: number | null
  engagementScore: number
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M"
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K"
  return n.toString()
}

export function StatsCards({
  memberCount,
  totalPosts,
  totalViews30d,
  totalReactions30d,
  rankPosition,
  engagementScore,
}: StatsCardsProps) {
  const stats = [
    {
      label: "Members",
      value: formatNumber(memberCount),
      icon: Users,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Rank",
      value: rankPosition ? `#${rankPosition}` : "Unranked",
      icon: Trophy,
      color: "text-warning",
      bg: "bg-warning/10",
    },
    {
      label: "Views (30d)",
      value: formatNumber(totalViews30d),
      icon: Eye,
      color: "text-chart-2",
      bg: "bg-chart-2/10",
    },
    {
      label: "Reactions (30d)",
      value: formatNumber(totalReactions30d),
      icon: Heart,
      color: "text-chart-3",
      bg: "bg-chart-3/10",
    },
    {
      label: "Total Posts",
      value: formatNumber(totalPosts),
      icon: MessageSquare,
      color: "text-chart-4",
      bg: "bg-chart-4/10",
    },
    {
      label: "Engagement",
      value: engagementScore > 0 ? (engagementScore * 100).toFixed(1) + "%" : "N/A",
      icon: engagementScore > 0.5 ? TrendingUp : TrendingDown,
      color: engagementScore > 0.5 ? "text-success" : "text-muted-foreground",
      bg: engagementScore > 0.5 ? "bg-success/10" : "bg-muted",
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.label} className="border-border bg-card">
            <CardContent className="flex items-center gap-3 p-4">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${stat.bg}`}>
                <Icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="text-xl font-bold text-card-foreground">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
