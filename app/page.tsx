import Link from "next/link"
import { BarChart3, Trophy, TrendingUp, Zap, ArrowRight, Users, Eye, Shield, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { createAdminClient } from "@/lib/supabase/admin"

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M"
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K"
  return n.toString()
}

async function getTopChannels() {
  try {
    const admin = createAdminClient()
    const { data } = await admin
      .from("channels")
      .select("id, title, username, member_count, engagement_score, rank_position")
      .eq("is_verified", true)
      .order("engagement_score", { ascending: false })
      .limit(5)
    return data || []
  } catch {
    return []
  }
}

export default async function LandingPage() {
  const topChannels = await getTopChannels()

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-24 lg:px-8 lg:py-32">
          <div className="flex flex-col items-center text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary">
              <Zap className="h-3.5 w-3.5" />
              Real-time Telegram channel analytics
            </div>

            <h1 className="max-w-3xl text-4xl font-bold text-foreground leading-tight tracking-tight md:text-5xl lg:text-6xl text-balance">
              Track, Analyze & Rank Your{" "}
              <span className="text-primary">Telegram</span> Channels
            </h1>

            <p className="mt-6 max-w-xl text-lg text-muted-foreground leading-relaxed text-pretty">
              TeleRank gives channel owners powerful insights into growth,
              engagement, and content performance -- then ranks them on a
              global leaderboard.
            </p>

            <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row">
              <Link href="/login">
                <Button size="lg" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 text-base px-6">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/leaderboard">
                <Button size="lg" variant="outline" className="gap-2 border-border text-foreground hover:bg-accent text-base px-6">
                  <Trophy className="h-4 w-4" />
                  View Leaderboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-border/50 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-foreground tracking-tight">
              Everything you need to grow
            </h2>
            <p className="mt-3 text-muted-foreground">
              Comprehensive analytics built for Telegram channel owners.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: TrendingUp,
                title: "Growth Tracking",
                desc: "Daily member snapshots with beautiful growth charts showing your channel's trajectory over time.",
              },
              {
                icon: Eye,
                title: "Content Analytics",
                desc: "Track views, reactions, and engagement for every post. Know what content your audience loves.",
              },
              {
                icon: Trophy,
                title: "Global Rankings",
                desc: "Compete on the public leaderboard. Channels are scored by members, views, and engagement.",
              },
              {
                icon: BarChart3,
                title: "Engagement Score",
                desc: "A composite score that combines member count, views, and reactions into one clear metric.",
              },
              {
                icon: Shield,
                title: "Telegram Auth",
                desc: "Login securely with your Telegram account. No passwords, no email signup required.",
              },
              {
                icon: Users,
                title: "Channel Profiles",
                desc: "Each channel gets a public profile page with stats, rank badge, and shareable stat cards.",
              },
            ].map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/30"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-card-foreground">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="border-t border-border/50">
        <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-foreground tracking-tight">
              Get started in 3 steps
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Login with Telegram",
                desc: "Authenticate securely using your Telegram account. One click, no passwords.",
              },
              {
                step: "02",
                title: "Add your channel",
                desc: "Add our bot as an admin to your channel, then submit your channel username.",
              },
              {
                step: "03",
                title: "Track & compete",
                desc: "Watch your analytics grow and climb the global leaderboard rankings.",
              },
            ].map((s) => (
              <div key={s.step} className="flex flex-col gap-3">
                <span className="text-4xl font-bold text-primary/30">{s.step}</span>
                <h3 className="text-lg font-semibold text-foreground">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Leaderboard Preview */}
      {topChannels.length > 0 && (
        <section className="border-t border-border/50 bg-card/30">
          <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-foreground tracking-tight">Top Channels</h2>
                <p className="mt-1 text-muted-foreground">The highest ranked Telegram channels on TeleRank.</p>
              </div>
              <Link href="/leaderboard">
                <Button variant="ghost" className="gap-1 text-primary hover:text-primary/90">
                  View all
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="flex flex-col gap-3">
              {topChannels.map((ch, i) => (
                <Link key={ch.id} href={`/channel/${ch.username}`}>
                  <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-accent/50">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="truncate font-semibold text-card-foreground">{ch.title}</p>
                      <p className="text-sm text-muted-foreground">@{ch.username}</p>
                    </div>
                    <div className="hidden items-center gap-6 sm:flex">
                      <div className="text-right">
                        <p className="text-sm font-medium text-card-foreground">{formatNumber(ch.member_count || 0)}</p>
                        <p className="text-xs text-muted-foreground">members</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="border-t border-border/50">
        <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
          <div className="flex flex-col items-center gap-6 rounded-2xl border border-primary/20 bg-primary/5 p-12 text-center">
            <h2 className="text-3xl font-bold text-foreground tracking-tight text-balance">
              Ready to rank your channel?
            </h2>
            <p className="max-w-md text-muted-foreground">
              Join TeleRank today and start tracking your Telegram channel analytics with powerful insights.
            </p>
            <Link href="/login">
              <Button size="lg" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 text-base px-8">
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
