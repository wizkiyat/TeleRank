"use client"

import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import useSWR from "swr"
import { createClient } from "@/lib/supabase/client"
import { ShareableCard } from "@/components/shareable-card"

async function fetchMyChannels() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data } = await supabase
    .from("channels")
    .select("id, title, username, member_count, total_views_30d, total_reactions_30d, rank_position, engagement_score")
    .eq("owner_id", user.id)
    .order("engagement_score", { ascending: false })

  return data || []
}

export default function CardsPage() {
  const { data: channels, isLoading } = useSWR("my-channels-cards", fetchMyChannels)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <Link
        href="/dashboard"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Shareable Stat Cards</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Download stat cards for your channels to share on social media.
        </p>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-6">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-xl bg-card border border-border" />
          ))}
        </div>
      ) : !channels?.length ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No channels yet. Add a channel to generate shareable stat cards.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {channels.map((ch) => (
            <div key={ch.id}>
              <h3 className="mb-3 text-sm font-medium text-muted-foreground">{ch.title}</h3>
              <ShareableCard channel={ch} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
