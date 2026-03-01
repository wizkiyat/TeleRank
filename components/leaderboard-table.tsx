"use client"

import { useState } from "react"
import Link from "next/link"
import useSWR from "swr"
import { Trophy, Users, Eye, Heart, Search, ChevronLeft, ChevronRight, ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

interface Channel {
  id: string
  title: string
  username: string
  member_count: number
  total_views_30d: number
  total_reactions_30d: number
  engagement_score: number
  rank_position: number | null
  is_verified: boolean
}

interface LeaderboardData {
  channels: Channel[]
  total: number
  page: number
  totalPages: number
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M"
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K"
  return n.toString()
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function LeaderboardTable() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState("engagement_score")

  const searchParam = search ? `&search=${encodeURIComponent(search)}` : ""
  const { data, isLoading } = useSWR<LeaderboardData>(
    `/api/leaderboard?page=${page}&limit=25&sort=${sort}${searchParam}`,
    fetcher
  )

  const sortOptions = [
    { value: "engagement_score", label: "Engagement", icon: ArrowUpDown },
    { value: "member_count", label: "Members", icon: Users },
    { value: "total_views_30d", label: "Views", icon: Eye },
    { value: "total_reactions_30d", label: "Reactions", icon: Heart },
  ]

  function getRankStyle(rank: number | null) {
    if (!rank) return ""
    if (rank === 1) return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
    if (rank === 2) return "bg-slate-400/10 text-slate-400 border-slate-400/20"
    if (rank === 3) return "bg-amber-600/10 text-amber-600 border-amber-600/20"
    return "bg-muted text-muted-foreground"
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Search & Sort */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search channels..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            className="pl-9 bg-card border-border text-foreground"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Sort by:</span>
          {sortOptions.map((opt) => (
            <Button
              key={opt.value}
              variant={sort === opt.value ? "default" : "ghost"}
              size="sm"
              onClick={() => {
                setSort(opt.value)
                setPage(1)
              }}
              className={
                sort === opt.value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-card border border-border" />
          ))}
        </div>
      ) : !data?.channels?.length ? (
        <div className="flex flex-col items-center gap-4 py-16 rounded-xl border border-border bg-card">
          <Trophy className="h-12 w-12 text-muted-foreground/50" />
          <div className="text-center">
            <h3 className="text-lg font-semibold text-card-foreground">No channels found</h3>
            <p className="text-sm text-muted-foreground">
              {search ? "Try a different search term." : "Be the first to add your channel."}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {data.channels.map((ch, i) => {
            const rank = ch.rank_position || (page - 1) * 25 + i + 1
            return (
              <Link key={ch.id} href={`/channel/${ch.username}`}>
                <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-accent/50 cursor-pointer">
                  {/* Rank */}
                  <Badge
                    variant="outline"
                    className={`h-8 w-8 shrink-0 items-center justify-center rounded-lg font-bold text-xs ${getRankStyle(rank)}`}
                  >
                    {rank}
                  </Badge>

                  {/* Channel info */}
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-semibold text-card-foreground">{ch.title}</p>
                    <p className="text-sm text-muted-foreground">@{ch.username}</p>
                  </div>

                  {/* Stats */}
                  <div className="hidden items-center gap-6 md:flex">
                    <div className="flex items-center gap-1.5 text-sm">
                      <Users className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="font-medium text-card-foreground">{formatNumber(ch.member_count)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm">
                      <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="font-medium text-card-foreground">{formatNumber(ch.total_views_30d)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm">
                      <Heart className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="font-medium text-card-foreground">{formatNumber(ch.total_reactions_30d)}</span>
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right">
                    <p className="text-sm font-bold text-primary">
                      {ch.engagement_score > 0 ? (ch.engagement_score * 100).toFixed(0) : "0"}
                    </p>
                    <p className="text-xs text-muted-foreground">score</p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {(page - 1) * 25 + 1}-{Math.min(page * 25, data.total)} of {data.total}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="border-border"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground">
              {page} / {data.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page === data.totalPages}
              onClick={() => setPage(page + 1)}
              className="border-border"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
