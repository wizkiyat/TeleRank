"use client"

import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, RefreshCw, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { GrowthChart } from "@/components/dashboard/growth-chart"
import { TopPosts } from "@/components/dashboard/top-posts"
import { ReactionInsights } from "@/components/dashboard/reaction-insights"
import { AnniversaryBadge } from "@/components/dashboard/anniversary-badge"
import Link from "next/link"
import useSWR from "swr"
import { useState } from "react"

async function fetchStats(url: string) {
  const res = await fetch(url)
  if (!res.ok) throw new Error("Failed to fetch stats")
  return res.json()
}

export default function ChannelDashboardPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [refreshing, setRefreshing] = useState(false)

  const { data, error, isLoading, mutate } = useSWR(
    id ? `/api/channels/${id}/stats` : null,
    fetchStats
  )

  async function handleRefresh() {
    setRefreshing(true)
    try {
      await fetch(`/api/channels/${id}/refresh`, { method: "POST" })
      await mutate()
    } catch {
      // handle silently
    } finally {
      setRefreshing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <div className="flex flex-col gap-6">
          <div className="h-8 w-48 animate-pulse rounded bg-muted" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-card border border-border" />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-xl bg-card border border-border" />
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <div className="flex flex-col items-center gap-4 py-16">
          <p className="text-sm text-muted-foreground">Failed to load channel data.</p>
          <Button variant="outline" onClick={() => router.push("/dashboard")}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  const { channel, snapshots, topPosts, reactionBreakdown } = data

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <Link
            href="/dashboard"
            className="mb-2 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-foreground">{channel.title}</h1>
          <div className="flex items-center gap-2">
            {channel.username && (
              <a
                href={`https://t.me/${channel.username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-primary hover:underline"
              >
                @{channel.username}
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
        <Button
          variant="outline"
          className="gap-2 border-border text-muted-foreground hover:text-foreground"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh Data
        </Button>
      </div>

      {/* Anniversary */}
      <div className="mb-6">
        <AnniversaryBadge channelCreatedAt={channel.channel_created_at} />
      </div>

      {/* Stats */}
      <div className="mb-6">
        <StatsCards
          memberCount={channel.member_count || 0}
          totalPosts={channel.total_posts || 0}
          totalViews30d={channel.total_views_30d || 0}
          totalReactions30d={channel.total_reactions_30d || 0}
          rankPosition={channel.rank_position}
          engagementScore={channel.engagement_score || 0}
        />
      </div>

      {/* Growth Chart */}
      <div className="mb-6">
        <GrowthChart snapshots={snapshots} />
      </div>

      {/* Bottom section: Top Posts + Reactions */}
      <div className="grid gap-6 lg:grid-cols-2">
        <TopPosts posts={topPosts} channelUsername={channel.username} />
        <ReactionInsights reactions={reactionBreakdown} />
      </div>
    </div>
  )
}
