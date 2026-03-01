"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"

interface TelegramUser {
  id: number
  first_name: string
  last_name?: string
  username?: string
  photo_url?: string
  auth_date: number
  hash: string
}

export function TelegramLoginButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Define the global callback that the Telegram Widget will call
    (window as unknown as Record<string, unknown>).onTelegramAuth = async (user: TelegramUser) => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch("/api/auth/telegram", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(user),
        })

        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.error || "Authentication failed")
        }

        router.push("/dashboard")
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : "Login failed")
        setLoading(false)
      }
    }

    // Load the Telegram Login Widget script
    const script = document.createElement("script")
    script.src = "https://telegram.org/js/telegram-widget.js?22"
    script.setAttribute("data-telegram-login", process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "TeleRankBot")
    script.setAttribute("data-size", "large")
    script.setAttribute("data-onauth", "onTelegramAuth(user)")
    script.setAttribute("data-request-access", "write")
    script.setAttribute("data-radius", "8")
    script.async = true

    if (containerRef.current) {
      containerRef.current.innerHTML = ""
      containerRef.current.appendChild(script)
    }

    return () => {
      delete (window as unknown as Record<string, unknown>).onTelegramAuth
    }
  }, [router])

  if (loading) {
    return (
      <Button disabled className="w-full gap-2 bg-[#229ED9] text-white">
        <Loader2 className="h-4 w-4 animate-spin" />
        Authenticating...
      </Button>
    )
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div ref={containerRef} className="flex justify-center" />
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  )
}
