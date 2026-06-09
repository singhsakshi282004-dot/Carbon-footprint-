import { useGetFootprintSummary, useGetWeeklyStats, useListActivities } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCO2, CATEGORY_COLORS, CATEGORY_ICONS, CATEGORY_LABELS } from "@/lib/constants";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis, PieChart, Pie, Cell } from "recharts";
import { format, parseISO } from "date-fns";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: summary, isLoading: isSummaryLoading } = useGetFootprintSummary();
  const { data: weekly, isLoading: isWeeklyLoading } = useGetWeeklyStats();
  const { data: recent, isLoading: isRecentLoading } = useListActivities({ limit: 5 });

  const renderTrendIcon = (trend?: string) => {
    if (trend === 'improving') return <TrendingDown className="h-4 w-4 text-primary" />;
    if (trend === 'worsening') return <TrendingUp className="h-4 w-4 text-destructive" />;
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 max-w-6xl mx-auto"
    >
      <div className="space-y-2">
        <h1 className="text-3xl font-serif font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Your personal environmental impact at a glance.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Footprint</CardTitle>
          </CardHeader>
          <CardContent>
            {isSummaryLoading ? <Skeleton className="h-8 w-24" /> : (
              <div className="text-2xl font-bold" data-testid="stat-total-co2">
                {summary ? formatCO2(summary.totalCo2Kg) : '0 kg CO₂'}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">All time logged</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
          </CardHeader>
          <CardContent>
            {isSummaryLoading ? <Skeleton className="h-8 w-24" /> : (
              <div className="text-2xl font-bold text-primary" data-testid="stat-month-co2">
                {summary ? formatCO2(summary.thisMonthCo2Kg) : '0 kg CO₂'}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Current calendar month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
          </CardHeader>
          <CardContent>
            {isSummaryLoading ? <Skeleton className="h-8 w-24" /> : (
              <div className="text-2xl font-bold" data-testid="stat-week-co2">
                {summary ? formatCO2(summary.thisWeekCo2Kg) : '0 kg CO₂'}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Past 7 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trend</CardTitle>
            {summary && renderTrendIcon(summary.trend)}
          </CardHeader>
          <CardContent>
             {isSummaryLoading ? <Skeleton className="h-8 w-24" /> : (
              <div className="text-2xl font-bold capitalize" data-testid="stat-trend">
                {summary?.trend || 'Stable'}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Compared to previous period</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Weekly Trend</CardTitle>
            <CardDescription>Your carbon footprint over the last 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              {isWeeklyLoading ? <Skeleton className="h-full w-full" /> : (
                weekly && weekly.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weekly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="date" 
                        tickFormatter={(val) => format(parseISO(val), 'MMM d')}
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        dy={10}
                      />
                      <YAxis 
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        dx={-10}
                      />
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                        labelFormatter={(val) => format(parseISO(val as string), 'MMM d, yyyy')}
                        formatter={(val: number) => [`${val.toFixed(1)} kg CO₂`, 'Impact']}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="co2Kg" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={2}
                        fillOpacity={1} 
                        fill="url(#colorCo2)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground">
                    No data for the past week
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>By Category</CardTitle>
            <CardDescription>Breakdown of your total impact</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] w-full mb-4">
              {isSummaryLoading ? <Skeleton className="h-full w-full rounded-full" /> : (
                summary?.byCategory && summary.byCategory.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={summary.byCategory}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="co2Kg"
                        nameKey="category"
                        stroke="none"
                      >
                        {summary.byCategory.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={`hsl(${CATEGORY_COLORS[entry.category] || CATEGORY_COLORS['other']})`} />
                        ))}
                      </Pie>
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                        formatter={(val: number) => [`${val.toFixed(1)} kg CO₂`, 'Impact']}
                        labelFormatter={(label) => CATEGORY_LABELS[label as string] || label}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground">
                    No data to display
                  </div>
                )
              )}
            </div>
            
            <div className="space-y-3">
              {summary?.byCategory?.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.category] || CATEGORY_ICONS['other'];
                return (
                  <div key={cat.category} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: `hsl(${CATEGORY_COLORS[cat.category] || CATEGORY_COLORS['other']})` }} />
                      <span className="text-muted-foreground">{CATEGORY_LABELS[cat.category] || cat.category}</span>
                    </div>
                    <span className="font-medium">{formatCO2(cat.co2Kg)} ({Math.round(cat.percentage)}%)</span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activities</CardTitle>
          <CardDescription>Your latest logged actions</CardDescription>
        </CardHeader>
        <CardContent>
          {isRecentLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : (
            recent && recent.length > 0 ? (
              <div className="space-y-4">
                {recent.map(activity => {
                  const Icon = CATEGORY_ICONS[activity.category] || CATEGORY_ICONS['other'];
                  return (
                    <div key={activity.id} className="flex items-center justify-between p-4 rounded-lg border bg-card/50" data-testid={`recent-activity-${activity.id}`}>
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-full bg-secondary text-primary">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">{activity.label}</p>
                          <p className="text-xs text-muted-foreground">{format(parseISO(activity.date), 'MMMM d, yyyy')}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold font-mono">{formatCO2(activity.co2Kg)}</p>
                        <p className="text-xs text-muted-foreground">{CATEGORY_LABELS[activity.category] || activity.category}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground border border-dashed rounded-lg">
                <p>No activities logged yet.</p>
              </div>
            )
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
