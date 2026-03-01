import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { LeaderboardTable } from "@/components/leaderboard-table"

export const metadata = {
  title: "Leaderboard",
  description: "See the top ranked Telegram channels by engagement, members, and views.",
}

export default function LeaderboardPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground tracking-tight">Leaderboard</h1>
            <p className="mt-2 text-muted-foreground">
              The top Telegram channels ranked by engagement score.
            </p>
          </div>
          <LeaderboardTable />
        </div>
      </main>
      <Footer />
    </div>
  )
}
