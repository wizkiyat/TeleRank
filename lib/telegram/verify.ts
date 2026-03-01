import crypto from "crypto"

export interface TelegramLoginData {
  id: number
  first_name: string
  last_name?: string
  username?: string
  photo_url?: string
  auth_date: number
  hash: string
}

export function verifyTelegramLogin(data: TelegramLoginData): boolean {
  const botToken = process.env.TELEGRAM_BOT_TOKEN!
  const secret = crypto.createHash("sha256").update(botToken).digest()

  const checkArr = Object.entries(data)
    .filter(([key]) => key !== "hash")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)

  const checkString = checkArr.join("\n")
  const hmac = crypto.createHmac("sha256", secret).update(checkString).digest("hex")

  if (hmac !== data.hash) return false

  // Check auth_date is not older than 1 day
  const now = Math.floor(Date.now() / 1000)
  if (now - data.auth_date > 86400) return false

  return true
}
