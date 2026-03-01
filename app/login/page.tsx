import { BarChart3, Shield, TrendingUp, Zap } from "lucide-react"
import { TelegramLoginButton } from "@/components/telegram-login-button"

export const metadata = {
  title: "Login",
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="flex w-full max-w-md flex-col items-center gap-8">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary">
            <BarChart3 className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            Tele<span className="text-primary">Rank</span>
          </h1>
          <p className="text-center text-sm text-muted-foreground leading-relaxed">
            Login with your Telegram account to access your channel analytics dashboard.
          </p>
        </div>

        {/* Login card */}
        <div className="w-full rounded-xl border border-border bg-card p-6">
          <div className="flex flex-col items-center gap-6">
            <TelegramLoginButton />

            <div className="flex w-full items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">Secure Telegram Auth</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <div className="flex flex-col gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <span>Your data is verified by Telegram</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span>Track channel growth and engagement</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                <span>Get ranked on the global leaderboard</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
