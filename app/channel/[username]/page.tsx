import { notFound } from "next/navigation"
import Link from "next/link"
import { createAdminClient } from "@/lib/supabase/admin"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Trophy, Users, Eye, Heart, MessageSquare, ExternalLink, ArrowLeft, BarChart3 } from "lucide-react"

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const admin = createAdminClient()
  const { data: channel } = await admin
    .from("channels")
    .select("title, username, member_count")
    .eq("username", username)
    .single()

  if (!channel) return { title: "Channel Not Found" }

  return {
    title: `${channel.title} (@${channel.username})`,
    description: `${channel.title} has ${channel.member_count?.toLocaleString() || 0} members on Telegram. View analytics on TeleRank.`,
  }
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M"
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K"
  return n.toString()
}

export default async function ChannelProfilePage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params
  const admin = createAdminClient()

  const { data: channel } = await admin
    .from("channels")
    .select("*")
    .eq("username", username)
    .eq("is_verified", true)
    .single()

  if (!channel) notFound()

  // Get recent posts
  const { data: recentPosts } = await admin
    .from("channel_posts")
    .select("text_preview, view_count, reaction_count, posted_at, telegram_message_id")
    .eq("channel_id", channel.id)
    .order("posted_at", { ascending: false })
    .limit(5)

  // Get member snapshots for mini growth
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const { data: snapshots } = await admin
    .from("member_snapshots")
    .select("member_count, snapshot_date")
    .eq("channel_id", channel.id)
    .gte("snapshot_date", thirtyDaysAgo.toISOString().split("T")[0])
    .order("snapshot_date", { ascending: true })

  const growth =
    snapshots && snapshots.length >= 2
      ? snapshots[snapshots.length - 1].member_count - snapshots[0].member_count
      : null

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-4xl px-4 py-8 lg:px-8">
          <Link
            href="/leaderboard"
            className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Leaderboard
          </Link>

          {/* Channel header */}
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
                <BarChart3 className="h-8 w-8 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-foreground">{channel.title}</h1>
                  {channel.rank_position && (
                    <Badge className="gap-1 bg-primary/10 text-primary border-primary/20">
                      <Trophy className="h-3 w-3" />
                      #{channel.rank_position}
                    </Badge>
                  )}
                </div>
                <a
                  href={`https://t.me/${channel.username}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-sm text-primary hover:underline"
                >
                  @{channel.username}
                  <ExternalLink className="h-3 w-3" />
                </a>
                {channel.description && (
                  <p className="mt-2 max-w-lg text-sm text-muted-foreground leading-relaxed">
                    {channel.description}
                  </p>
                )}
              </div>
            </div>
            <a href={`https://t.me/${channel.username}`} target="_blank" rel="noopener noreferrer">
              <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                Open in Telegram
                <ExternalLink className="h-4 w-4" />
              </Button>
            </a>
          </div>

          {/* Stats grid */}
          <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Card className="border-border bg-card">
              <CardContent className="flex flex-col items-center p-4 text-center">
                <Users className="mb-2 h-5 w-5 text-primary" />
                <p className="text-2xl font-bold text-card-foreground">{formatNumber(channel.member_count || 0)}</p>
                <p className="text-xs text-muted-foreground">Members</p>
                {growth !== null && (
                  <p className={`mt-1 text-xs font-medium ${growth >= 0 ? "text-success" : "text-destructive"}`}>
                    {growth >= 0 ? "+" : ""}{formatNumber(growth)} (30d)
                  </p>
                )}
              </CardContent>
            </Card>
            <Card className="border-border bg-card">
              <CardContent className="flex flex-col items-center p-4 text-center">
                <Eye className="mb-2 h-5 w-5 text-chart-2" />
                <p className="text-2xl font-bold text-card-foreground">{formatNumber(channel.total_views_30d || 0)}</p>
                <p className="text-xs text-muted-foreground">Views (30d)</p>
              </CardContent>
            </Card>
            <Card className="border-border bg-card">
              <CardContent className="flex flex-col items-center p-4 text-center">
                <Heart className="mb-2 h-5 w-5 text-chart-3" />
                <p className="text-2xl font-bold text-card-foreground">{formatNumber(channel.total_reactions_30d || 0)}</p>
                <p className="text-xs text-muted-foreground">Reactions (30d)</p>
              </CardContent>
            </Card>
            <Card className="border-border bg-card">
              <CardContent className="flex flex-col items-center p-4 text-center">
                <MessageSquare className="mb-2 h-5 w-5 text-chart-4" />
                <p className="text-2xl font-bold text-card-foreground">{formatNumber(channel.total_posts || 0)}</p>
                <p className="text-xs text-muted-foreground">Total Posts</p>
              </CardContent>
            </Card>
          </div>

          {/* Recent posts */}
          {recentPosts && recentPosts.length > 0 && (
            <div>
              <h2 className="mb-4 text-lg font-semibold text-foreground">Recent Posts</h2>
              <div className="flex flex-col gap-2">
                {recentPosts.map((post, i) => (
                  <a
                    key={i}
                    href={`https://t.me/${channel.username}/${post.telegram_message_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-accent/50"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm text-card-foreground">
                        {post.text_preview || "Media post"}
                      </p>
                      <div className="mt-1 flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {formatNumber(post.view_count || 0)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Heart className="h-3 w-3" />
                          {formatNumber(post.reaction_count || 0)}
                        </span>
                        <span>
                          {new Date(post.posted_at).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                    <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
