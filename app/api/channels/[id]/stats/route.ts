import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const admin = createAdminClient()

    // Get channel info
    const { data: channel, error } = await admin
      .from("channels")
      .select("*")
      .eq("id", id)
      .single()

    if (error || !channel) {
      return NextResponse.json({ error: "Channel not found" }, { status: 404 })
    }

    // Get member snapshots (last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const { data: snapshots } = await admin
      .from("member_snapshots")
      .select("member_count, snapshot_date")
      .eq("channel_id", id)
      .gte("snapshot_date", thirtyDaysAgo.toISOString().split("T")[0])
      .order("snapshot_date", { ascending: true })

    // Get top posts (by views)
    const { data: topPosts } = await admin
      .from("channel_posts")
      .select("id, telegram_message_id, text_preview, view_count, reaction_count, posted_at")
      .eq("channel_id", id)
      .order("view_count", { ascending: false })
      .limit(10)

    // Get reaction breakdown
    const { data: reactions } = await admin
      .from("post_reactions")
      .select("emoji, count")
      .in(
        "post_id",
        (topPosts || []).map((p) => p.id)
      )

    // Aggregate reactions by emoji
    const reactionMap: Record<string, number> = {}
    for (const r of reactions || []) {
      reactionMap[r.emoji] = (reactionMap[r.emoji] || 0) + r.count
    }
    const reactionBreakdown = Object.entries(reactionMap)
      .map(([emoji, count]) => ({ emoji, count }))
      .sort((a, b) => b.count - a.count)

    return NextResponse.json({
      channel,
      snapshots: snapshots || [],
      topPosts: topPosts || [],
      reactionBreakdown,
    })
  } catch (err) {
    console.error("Channel stats error:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
