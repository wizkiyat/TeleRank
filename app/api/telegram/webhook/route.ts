import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

interface TelegramUpdate {
  update_id: number
  channel_post?: {
    message_id: number
    chat: { id: number; title?: string; username?: string; type: string }
    date: number
    text?: string
    caption?: string
    forward_from_chat?: unknown
  }
  my_chat_member?: {
    chat: { id: number; title?: string; username?: string; type: string }
    from: { id: number; first_name: string }
    new_chat_member: { user: { id: number; is_bot: boolean }; status: string }
  }
}

export async function POST(request: NextRequest) {
  try {
    const update: TelegramUpdate = await request.json()
    const admin = createAdminClient()

    // Handle channel posts
    if (update.channel_post) {
      const post = update.channel_post
      const chatId = post.chat.id
      const textPreview = (post.text || post.caption || "").slice(0, 200)

      // Find the channel in our database
      const { data: channel } = await admin
        .from("channels")
        .select("id")
        .eq("telegram_chat_id", chatId)
        .single()

      if (channel) {
        // Insert the post
        await admin.from("channel_posts").insert({
          channel_id: channel.id,
          telegram_message_id: post.message_id,
          text_preview: textPreview || null,
          view_count: 0,
          reaction_count: 0,
          posted_at: new Date(post.date * 1000).toISOString(),
        })

        // Update total_posts count
        await admin.rpc("calculate_ranking_score")
      }
    }

    // Handle bot being added/removed as admin
    if (update.my_chat_member) {
      const member = update.my_chat_member
      const status = member.new_chat_member.status

      if (status === "administrator" || status === "member") {
        // Bot was added to a channel - update channel record if exists
        const { data: channel } = await admin
          .from("channels")
          .select("id")
          .eq("telegram_chat_id", member.chat.id)
          .single()

        if (channel) {
          await admin
            .from("channels")
            .update({ is_verified: true })
            .eq("id", channel.id)
        }
      }
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("Webhook error:", err)
    return NextResponse.json({ ok: true }) // Always return 200 to Telegram
  }
}
