import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1", 10)
    const limit = parseInt(searchParams.get("limit") || "25", 10)
    const search = searchParams.get("search") || ""
    const sortBy = searchParams.get("sort") || "engagement_score"

    const validSorts = ["engagement_score", "member_count", "total_views_30d", "total_reactions_30d"]
    const orderBy = validSorts.includes(sortBy) ? sortBy : "engagement_score"

    const from = (page - 1) * limit
    const to = from + limit - 1

    const admin = createAdminClient()

    let query = admin
      .from("channels")
      .select("id, title, username, description, photo_url, member_count, total_posts, total_views_30d, total_reactions_30d, engagement_score, rank_position, is_verified, created_at", { count: "exact" })
      .eq("is_verified", true)
      .order(orderBy, { ascending: false })
      .range(from, to)

    if (search) {
      query = query.or(`title.ilike.%${search}%,username.ilike.%${search}%`)
    }

    const { data, count, error } = await query

    if (error) {
      console.error("Leaderboard query error:", error)
      return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 })
    }

    return NextResponse.json({
      channels: data || [],
      total: count || 0,
      page,
      limit,
      totalPages: Math.ceil((count || 0) / limit),
    })
  } catch (err) {
    console.error("Leaderboard error:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
