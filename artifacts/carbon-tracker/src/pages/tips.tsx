import { useState } from "react";
import { motion } from "framer-motion";
import { useListTips } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CATEGORY_ICONS, CATEGORY_LABELS } from "@/lib/constants";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ArrowDownToLine } from "lucide-react";

export default function Tips() {
  const [filter, setFilter] = useState<string>("all");
  
  const { data: tips, isLoading } = useListTips(
    filter !== "all" ? { category: filter } : {}
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto space-y-8"
    >
      <div className="space-y-2">
        <h1 className="text-3xl font-serif font-bold tracking-tight">Reduction Tips</h1>
        <p className="text-muted-foreground">Practical, meaningful ways to lower your environmental impact.</p>
      </div>

      <div className="flex overflow-x-auto pb-2">
        <ToggleGroup type="single" value={filter} onValueChange={(v) => v && setFilter(v)} className="justify-start">
          <ToggleGroupItem value="all" aria-label="All Categories">
            All
          </ToggleGroupItem>
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <ToggleGroupItem key={key} value={key} aria-label={`Filter by ${label}`}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-1/3 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))
        ) : tips && tips.length > 0 ? (
          tips.map((tip, i) => {
            const Icon = CATEGORY_ICONS[tip.category] || CATEGORY_ICONS['other'];
            return (
              <motion.div
                key={tip.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="h-full flex flex-col hover:border-primary/50 transition-colors">
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-2 rounded bg-secondary text-primary inline-flex">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex items-center text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/50 px-2 py-1 rounded-full">
                        <ArrowDownToLine className="h-3 w-3 mr-1" />
                        {tip.impactKg} kg CO₂ / mo
                      </div>
                    </div>
                    <CardTitle className="text-xl">{tip.title}</CardTitle>
                    <CardDescription className="text-xs uppercase tracking-wider font-semibold">
                      {CATEGORY_LABELS[tip.category] || tip.category}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {tip.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })
        ) : (
          <div className="col-span-full py-12 text-center border rounded-lg bg-card/50 border-dashed">
            <p className="text-muted-foreground">No tips available for this category right now.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
