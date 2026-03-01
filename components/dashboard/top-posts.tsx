import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Eye, Heart } from "lucide-react"

interface TopPostsProps {
  posts: Array<{
    id: string
    telegram_message_id: number
    text_preview: string | null
    view_count: number
    reaction_count: number
    posted_at: string
  }>
  channelUsername?: string
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M"
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K"
  return n.toString()
}

export function TopPosts({ posts, channelUsername }: TopPostsProps) {
  if (posts.length === 0) {
    return (
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-card-foreground">Top Posts</CardTitle>
        </CardHeader>
        <CardContent className="flex h-32 items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Post data will appear as the bot tracks new messages.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-card-foreground">Top Posts</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {posts.map((post, i) => (
          <a
            key={post.id}
            href={channelUsername ? `https://t.me/${channelUsername}/${post.telegram_message_id}` : "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-accent/50"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-muted text-xs font-bold text-muted-foreground">
              {i + 1}
            </span>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm text-card-foreground">
                {post.text_preview || "Media post"}
              </p>
              <div className="mt-1 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  {formatNumber(post.view_count)}
                </span>
                <span className="flex items-center gap-1">
                  <Heart className="h-3 w-3" />
                  {formatNumber(post.reaction_count)}
                </span>
                <span>
                  {new Date(post.posted_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            </div>
          </a>
        ))}
      </CardContent>
    </Card>
  )
}
