import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Plus, Users, BarChart3, Eye, Heart, Trophy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export const metadata = {
  title: "Dashboard",
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M"
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K"
  return n.toString()
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  const { data: channels } = await supabase
    .from("channels")
    .select("*")
    .eq("owner_id", user.id)
    .order("engagement_score", { ascending: false })

  const channelList = channels || []
  const totalMembers = channelList.reduce((sum, c) => sum + (c.member_count || 0), 0)
  const totalViews = channelList.reduce((sum, c) => sum + (c.total_views_30d || 0), 0)
  const totalReactions = channelList.reduce((sum, c) => sum + (c.total_reactions_30d || 0), 0)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {profile?.first_name || "there"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {channelList.length === 0
              ? "Add your first channel to get started."
              : `Managing ${channelList.length} channel${channelList.length > 1 ? "s" : ""}`}
          </p>
        </div>
        <Link href="/dashboard/submit">
          <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="h-4 w-4" />
            Add Channel
          </Button>
        </Link>
      </div>

      {/* Summary cards */}
      {channelList.length > 0 && (
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Card className="border-border bg-card">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <BarChart3 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Channels</p>
                <p className="text-xl font-bold text-card-foreground">{channelList.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border bg-card">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Members</p>
                <p className="text-xl font-bold text-card-foreground">{formatNumber(totalMembers)}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border bg-card">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Eye className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Views (30d)</p>
                <p className="text-xl font-bold text-card-foreground">{formatNumber(totalViews)}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border bg-card">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Heart className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Reactions (30d)</p>
                <p className="text-xl font-bold text-card-foreground">{formatNumber(totalReactions)}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Channel list */}
      {channelList.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
              <BarChart3 className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-semibold text-card-foreground">No channels yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Add your Telegram channel to start tracking analytics and get ranked.
              </p>
            </div>
            <Link href="/dashboard/submit">
              <Button className="gap-2 bg-primary text-primary-foreground">
                <Plus className="h-4 w-4" />
                Add Your First Channel
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-foreground">Your Channels</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {channelList.map((channel) => (
              <Link key={channel.id} href={`/dashboard/channel/${channel.id}`}>
                <Card className="border-border bg-card transition-colors hover:bg-accent/50 cursor-pointer">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex flex-col gap-1">
                        <CardTitle className="text-base text-card-foreground">{channel.title}</CardTitle>
                        <p className="text-sm text-muted-foreground">@{channel.username}</p>
                      </div>
                      {channel.rank_position && (
                        <Badge variant="secondary" className="gap-1 bg-primary/10 text-primary border-0">
                          <Trophy className="h-3 w-3" />
                          #{channel.rank_position}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="text-lg font-bold text-card-foreground">{formatNumber(channel.member_count || 0)}</p>
                        <p className="text-xs text-muted-foreground">Members</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-card-foreground">{formatNumber(channel.total_views_30d || 0)}</p>
                        <p className="text-xs text-muted-foreground">Views</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-card-foreground">{formatNumber(channel.total_reactions_30d || 0)}</p>
                        <p className="text-xs text-muted-foreground">Reactions</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
