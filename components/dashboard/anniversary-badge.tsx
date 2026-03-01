import { Card, CardContent } from "@/components/ui/card"
import { Cake, Star, Award, Crown } from "lucide-react"

interface AnniversaryBadgeProps {
  channelCreatedAt: string | null
}

function getAnniversary(dateStr: string | null): { label: string; icon: typeof Cake; years: number } | null {
  if (!dateStr) return null
  const created = new Date(dateStr)
  const now = new Date()
  const years = now.getFullYear() - created.getFullYear()
  if (years < 1) return null

  const badges = [
    { min: 1, label: "1 Year", icon: Star },
    { min: 2, label: "2 Years", icon: Award },
    { min: 5, label: "5 Years", icon: Crown },
    { min: 10, label: "10 Years", icon: Crown },
  ]

  const badge = [...badges].reverse().find((b) => years >= b.min)
  if (!badge) return null

  return { label: `${badge.label} on Telegram`, icon: badge.icon, years }
}

export function AnniversaryBadge({ channelCreatedAt }: AnniversaryBadgeProps) {
  const anniversary = getAnniversary(channelCreatedAt)
  if (!anniversary) return null

  const Icon = anniversary.icon

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="flex items-center gap-3 p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-sm font-semibold text-card-foreground">{anniversary.label}</p>
          <p className="text-xs text-muted-foreground">
            Channel anniversary milestone
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
