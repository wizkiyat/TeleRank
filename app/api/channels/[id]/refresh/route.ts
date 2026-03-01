import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getChat, getChatMemberCount } from "@/lib/telegram/bot"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const admin = createAdminClient()
    const { data: channel } = await admin
      .from("channels")
      .select("*")
      .eq("id", id)
      .eq("owner_id", user.id)
      .single()

    if (!channel) {
      return NextResponse.json({ error: "Channel not found or not owned by you" }, { status: 404 })
    }

    // Fetch latest data from Telegram
    try {
      const chat = await getChat(channel.telegram_chat_id)
      const memberCount = await getChatMemberCount(channel.telegram_chat_id)

      await admin
        .from("channels")
        .update({
          title: chat.title || channel.title,
          description: chat.description || channel.description,
          member_count: memberCount,
        })
        .eq("id", id)

      // Insert member snapshot
      const today = new Date().toISOString().split("T")[0]
      await admin.from("member_snapshots").upsert(
        {
          channel_id: id,
          member_count: memberCount,
          snapshot_date: today,
        },
        { onConflict: "channel_id,snapshot_date" }
      )

      return NextResponse.json({ success: true, member_count: memberCount })
    } catch {
      return NextResponse.json(
        { error: "Failed to fetch data from Telegram. Is the bot still an admin?" },
        { status: 502 }
      )
    }
  } catch (err) {
    console.error("Channel refresh error:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
