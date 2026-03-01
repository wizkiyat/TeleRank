"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts"

interface ReactionInsightsProps {
  reactions: Array<{ emoji: string; count: number }>
}

const COLORS = [
  "oklch(0.65 0.19 240)",
  "oklch(0.70 0.15 180)",
  "oklch(0.60 0.18 300)",
  "oklch(0.75 0.12 140)",
  "oklch(0.80 0.15 80)",
  "oklch(0.55 0.22 27)",
]

export function ReactionInsights({ reactions }: ReactionInsightsProps) {
  if (reactions.length === 0) {
    return (
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-card-foreground">Reaction Insights</CardTitle>
        </CardHeader>
        <CardContent className="flex h-32 items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Reaction data will appear as posts receive reactions.
          </p>
        </CardContent>
      </Card>
    )
  }

  const total = reactions.reduce((sum, r) => sum + r.count, 0)

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-card-foreground">Reaction Insights</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="h-48 w-48 shrink-0 mx-auto md:mx-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={reactions}
                  dataKey="count"
                  nameKey="emoji"
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={70}
                  paddingAngle={2}
                >
                  {reactions.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(0.17 0.008 260)",
                    border: "1px solid oklch(0.25 0.015 260)",
                    borderRadius: "8px",
                    color: "oklch(0.95 0.01 260)",
                    fontSize: "13px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-1 flex-col gap-2">
            {reactions.slice(0, 6).map((r, i) => (
              <div key={r.emoji} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: COLORS[i % COLORS.length] }}
                  />
                  <span className="text-lg">{r.emoji}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-card-foreground">{r.count}</span>
                  <span className="text-muted-foreground">
                    ({total > 0 ? ((r.count / total) * 100).toFixed(1) : 0}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
