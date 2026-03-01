import { NextRequest, NextResponse } from "next/server"
import { setWebhook, getMe } from "@/lib/telegram/bot"

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "Webhook URL is required" }, { status: 400 })
    }

    const webhookUrl = `${url}/api/telegram/webhook`

    // Test bot connection first
    const me = await getMe()

    // Set the webhook
    const result = await setWebhook(webhookUrl)

    return NextResponse.json({
      success: result,
      bot: me,
      webhook_url: webhookUrl,
    })
  } catch (err) {
    console.error("Webhook setup error:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to set webhook" },
      { status: 500 }
    )
  }
}
