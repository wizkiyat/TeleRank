"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"

interface GrowthChartProps {
  snapshots: Array<{ member_count: number; snapshot_date: string }>
}

export function GrowthChart({ snapshots }: GrowthChartProps) {
  const data = snapshots.map((s) => ({
    date: new Date(s.snapshot_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    members: s.member_count,
  }))

  if (data.length === 0) {
    return (
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-card-foreground">Member Growth</CardTitle>
        </CardHeader>
        <CardContent className="flex h-48 items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Growth data will appear as we collect daily snapshots.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-card-foreground">Member Growth</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="memberGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.65 0.19 240)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="oklch(0.65 0.19 240)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(0.25 0.015 260)"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                tick={{ fill: "oklch(0.60 0.02 260)", fontSize: 12 }}
                axisLine={{ stroke: "oklch(0.25 0.015 260)" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "oklch(0.60 0.02 260)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) =>
                  v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v.toString()
                }
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "oklch(0.17 0.008 260)",
                  border: "1px solid oklch(0.25 0.015 260)",
                  borderRadius: "8px",
                  color: "oklch(0.95 0.01 260)",
                  fontSize: "13px",
                }}
                labelStyle={{ color: "oklch(0.60 0.02 260)" }}
              />
              <Area
                type="monotone"
                dataKey="members"
                stroke="oklch(0.65 0.19 240)"
                strokeWidth={2}
                fill="url(#memberGradient)"
                name="Members"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
