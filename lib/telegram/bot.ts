const BOT_API = "https://api.telegram.org/bot"

function getToken() {
  return process.env.TELEGRAM_BOT_TOKEN!
}

async function callApi<T>(method: string, params?: Record<string, unknown>): Promise<T> {
  const url = `${BOT_API}${getToken()}/${method}`
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: params ? JSON.stringify(params) : undefined,
  })
  const json = await res.json()
  if (!json.ok) {
    throw new Error(`Telegram API error: ${json.description || "Unknown error"}`)
  }
  return json.result as T
}

export interface TelegramChat {
  id: number
  type: string
  title?: string
  username?: string
  description?: string
  photo?: { small_file_id: string; big_file_id: string }
}

export async function getChat(chatId: string | number): Promise<TelegramChat> {
  return callApi<TelegramChat>("getChat", { chat_id: chatId })
}

export async function getChatMemberCount(chatId: string | number): Promise<number> {
  return callApi<number>("getChatMemberCount", { chat_id: chatId })
}

export async function sendMessage(
  chatId: string | number,
  text: string,
  parseMode: string = "HTML"
): Promise<unknown> {
  return callApi("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: parseMode,
  })
}

export async function getChatAdministrators(
  chatId: string | number
): Promise<Array<{ user: { id: number; is_bot: boolean; username?: string }; status: string }>> {
  return callApi("getChatAdministrators", { chat_id: chatId })
}

export async function setWebhook(url: string): Promise<boolean> {
  return callApi<boolean>("setWebhook", {
    url,
    allowed_updates: ["channel_post", "my_chat_member", "message"],
  })
}

export async function getMe(): Promise<{ id: number; username: string; first_name: string }> {
  return callApi("getMe")
}
