import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import { verifyTelegramLogin, type TelegramLoginData } from "@/lib/telegram/verify"
import crypto from "crypto"

function derivePassword(telegramId: number): string {
  const secret = process.env.TELEGRAM_AUTH_SECRET || "telerank-default-secret"
  return crypto
    .createHmac("sha256", secret)
    .update(`telegram-user-${telegramId}`)
    .digest("hex")
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as TelegramLoginData

    // Verify the Telegram login hash
    if (!verifyTelegramLogin(body)) {
      return NextResponse.json({ error: "Invalid Telegram auth data" }, { status: 401 })
    }

    const adminClient = createAdminClient()
    const email = `telegram_${body.id}@telerank.app`
    const password = derivePassword(body.id)

    // Try to sign in first (existing user)
    const supabase = await createClient()
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInData?.user) {
      // Update profile with latest Telegram data
      await adminClient
        .from("profiles")
        .upsert({
          id: signInData.user.id,
          telegram_id: body.id,
          telegram_username: body.username || null,
          first_name: body.first_name,
          last_name: body.last_name || null,
          photo_url: body.photo_url || null,
        })

      return NextResponse.json({ success: true, user: signInData.user })
    }

    // User doesn't exist, create one
    if (signInError) {
      const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          telegram_id: body.id,
          first_name: body.first_name,
          last_name: body.last_name,
          username: body.username,
          photo_url: body.photo_url,
        },
      })

      if (createError) {
        return NextResponse.json({ error: "Failed to create user" }, { status: 500 })
      }

      // Insert profile
      if (newUser.user) {
        await adminClient
          .from("profiles")
          .upsert({
            id: newUser.user.id,
            telegram_id: body.id,
            telegram_username: body.username || null,
            first_name: body.first_name,
            last_name: body.last_name || null,
            photo_url: body.photo_url || null,
          })
      }

      // Now sign in the newly created user
      const { data: newSignIn, error: newSignInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (newSignInError || !newSignIn.user) {
        return NextResponse.json({ error: "Created user but sign-in failed" }, { status: 500 })
      }

      return NextResponse.json({ success: true, user: newSignIn.user })
    }

    return NextResponse.json({ error: "Authentication failed" }, { status: 500 })
  } catch (err) {
    console.error("Telegram auth error:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
