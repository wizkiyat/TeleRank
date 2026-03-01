import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getChat, getChatMemberCount, getChatAdministrators, sendMessage } from "@/lib/telegram/bot"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { username } = await request.json()
    if (!username || typeof username !== "string") {
      return NextResponse.json({ error: "Channel username is required" }, { status: 400 })
    }

    const cleanUsername = username.replace(/^@/, "").trim()
    if (!cleanUsername) {
      return NextResponse.json({ error: "Invalid username" }, { status: 400 })
    }

    // Check if the channel is already registered
    const admin = createAdminClient()
    const { data: existing } = await admin
      .from("channels")
      .select("id")
      .eq("username", cleanUsername)
      .single()

    if (existing) {
      return NextResponse.json({ error: "This channel is already registered" }, { status: 409 })
    }

    // Verify channel exists and bot is admin
    let chat
    try {
      chat = await getChat(`@${cleanUsername}`)
    } catch {
      return NextResponse.json(
        { error: "Could not find this channel. Make sure the bot is added as an admin." },
        { status: 404 }
      )
    }

    if (chat.type !== "channel") {
      return NextResponse.json({ error: "This is not a channel. Only channels are supported." }, { status: 400 })
    }

    // Verify bot is admin
    let isAdmin = false
    try {
      const admins = await getChatAdministrators(chat.id)
      isAdmin = admins.some((a) => a.user.is_bot && a.status === "administrator")
    } catch {
      return NextResponse.json(
        { error: "Could not check admins. Make sure the bot is an administrator of the channel." },
        { status: 403 }
      )
    }

    if (!isAdmin) {
      return NextResponse.json(
        { error: "The bot is not an administrator of this channel. Please add the bot as admin first." },
        { status: 403 }
      )
    }

    // Get member count
    let memberCount = 0
    try {
      memberCount = await getChatMemberCount(chat.id)
    } catch {
      // Non-critical, continue
    }

    // Get user's profile for owner_id
    const { data: profile } = await admin
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    // Register the channel
    const { data: channel, error: insertError } = await admin
      .from("channels")
      .insert({
        telegram_chat_id: chat.id,
        title: chat.title || cleanUsername,
        username: cleanUsername,
        description: chat.description || null,
        owner_id: profile.id,
        is_verified: true,
        member_count: memberCount,
      })
      .select()
      .single()

    if (insertError) {
      console.error("Channel insert error:", insertError)
      return NextResponse.json({ error: "Failed to register channel" }, { status: 500 })
    }

    // Insert initial member snapshot
    await admin.from("member_snapshots").insert({
      channel_id: channel.id,
      member_count: memberCount,
      snapshot_date: new Date().toISOString().split("T")[0],
    })

    // Send verification message
    try {
      await sendMessage(
        chat.id,
        `<b>TeleRank Verified</b>\n\nThis channel has been registered on TeleRank and is now being tracked for analytics and rankings.\n\nView stats: ${process.env.NEXT_PUBLIC_APP_URL || "https://telerank.app"}/channel/${cleanUsername}`
      )
    } catch {
      // Non-critical if message fails
    }

    return NextResponse.json({ success: true, channel })
  } catch (err) {
    console.error("Channel submit error:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
