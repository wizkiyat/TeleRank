"use client"

import { useRef, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, Copy, Check, BarChart3, Users, Eye, Heart, Trophy } from "lucide-react"

interface ShareableCardProps {
  channel: {
    title: string
    username: string
    member_count: number
    total_views_30d: number
    total_reactions_30d: number
    rank_position: number | null
    engagement_score: number
  }
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M"
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K"
  return n.toString()
}

export function ShareableCard({ channel }: ShareableCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [copied, setCopied] = useState(false)

  async function handleDownload() {
    if (!cardRef.current) return

    const canvas = document.createElement("canvas")
    const scale = 2
    canvas.width = cardRef.current.offsetWidth * scale
    canvas.height = cardRef.current.offsetHeight * scale

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.scale(scale, scale)
    ctx.fillStyle = "#0d1117"
    ctx.fillRect(0, 0, cardRef.current.offsetWidth, cardRef.current.offsetHeight)

    // Draw card background
    const w = cardRef.current.offsetWidth
    const h = cardRef.current.offsetHeight

    // Background
    ctx.fillStyle = "#161b22"
    ctx.beginPath()
    ctx.roundRect(16, 16, w - 32, h - 32, 16)
    ctx.fill()

    // Border
    ctx.strokeStyle = "#30363d"
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.roundRect(16, 16, w - 32, h - 32, 16)
    ctx.stroke()

    // Title
    ctx.fillStyle = "#229ED9"
    ctx.font = "bold 24px Geist, sans-serif"
    ctx.fillText(channel.title, 40, 60)

    // Username
    ctx.fillStyle = "#8b949e"
    ctx.font = "14px Geist, sans-serif"
    ctx.fillText(`@${channel.username}`, 40, 82)

    // Stats
    const stats = [
      { label: "Members", value: formatNumber(channel.member_count) },
      { label: "Views 30d", value: formatNumber(channel.total_views_30d) },
      { label: "Reactions 30d", value: formatNumber(channel.total_reactions_30d) },
      { label: "Rank", value: channel.rank_position ? `#${channel.rank_position}` : "N/A" },
    ]

    const statWidth = (w - 80) / 4
    stats.forEach((stat, i) => {
      const x = 40 + i * statWidth
      ctx.fillStyle = "#f0f6fc"
      ctx.font = "bold 22px Geist, sans-serif"
      ctx.fillText(stat.value, x, 130)
      ctx.fillStyle = "#8b949e"
      ctx.font = "12px Geist, sans-serif"
      ctx.fillText(stat.label, x, 148)
    })

    // TeleRank branding
    ctx.fillStyle = "#8b949e"
    ctx.font = "11px Geist, sans-serif"
    ctx.fillText("Powered by TeleRank", 40, h - 35)

    const link = document.createElement("a")
    link.download = `${channel.username}-telerank.png`
    link.href = canvas.toDataURL("image/png")
    link.click()
  }

  function handleCopyLink() {
    const url = `${window.location.origin}/channel/${channel.username}`
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Preview card */}
      <div
        ref={cardRef}
        className="overflow-hidden rounded-xl border border-border bg-background p-4"
        style={{ width: "480px", maxWidth: "100%" }}
      >
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-start gap-3 mb-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <BarChart3 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-bold text-card-foreground">{channel.title}</h3>
              <p className="text-sm text-muted-foreground">@{channel.username}</p>
            </div>
            {channel.rank_position && (
              <div className="ml-auto flex items-center gap-1 rounded-lg bg-primary/10 px-2 py-1 text-xs font-bold text-primary">
                <Trophy className="h-3 w-3" />
                #{channel.rank_position}
              </div>
            )}
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <Users className="mx-auto mb-1 h-4 w-4 text-muted-foreground" />
              <p className="text-lg font-bold text-card-foreground">{formatNumber(channel.member_count)}</p>
              <p className="text-xs text-muted-foreground">Members</p>
            </div>
            <div className="text-center">
              <Eye className="mx-auto mb-1 h-4 w-4 text-muted-foreground" />
              <p className="text-lg font-bold text-card-foreground">{formatNumber(channel.total_views_30d)}</p>
              <p className="text-xs text-muted-foreground">Views</p>
            </div>
            <div className="text-center">
              <Heart className="mx-auto mb-1 h-4 w-4 text-muted-foreground" />
              <p className="text-lg font-bold text-card-foreground">{formatNumber(channel.total_reactions_30d)}</p>
              <p className="text-xs text-muted-foreground">Reactions</p>
            </div>
            <div className="text-center">
              <Trophy className="mx-auto mb-1 h-4 w-4 text-muted-foreground" />
              <p className="text-lg font-bold text-card-foreground">
                {channel.engagement_score > 0 ? (channel.engagement_score * 100).toFixed(0) : "0"}
              </p>
              <p className="text-xs text-muted-foreground">Score</p>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">Powered by TeleRank</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={handleDownload} className="gap-2 border-border text-muted-foreground hover:text-foreground">
          <Download className="h-4 w-4" />
          Download PNG
        </Button>
        <Button variant="outline" size="sm" onClick={handleCopyLink} className="gap-2 border-border text-muted-foreground hover:text-foreground">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied!" : "Copy Link"}
        </Button>
      </div>
    </div>
  )
}
