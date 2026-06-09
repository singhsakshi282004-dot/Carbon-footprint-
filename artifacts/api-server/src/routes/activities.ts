import { Router, type IRouter } from "express";
import { eq, desc, sql, and, gte } from "drizzle-orm";
import { db, activitiesTable } from "@workspace/db";
import {
  ListActivitiesQueryParams,
  CreateActivityBody,
  GetActivityParams,
  GetActivityResponse,
  UpdateActivityParams,
  UpdateActivityBody,
  UpdateActivityResponse,
  DeleteActivityParams,
  ListActivitiesResponse,
  GetFootprintSummaryResponse,
  GetWeeklyStatsResponse,
  ListCategoriesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/activities", async (req, res): Promise<void> => {
  const query = ListActivitiesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [];
  if (query.data.category) {
    conditions.push(eq(activitiesTable.category, query.data.category));
  }

  const dbQuery = db
    .select()
    .from(activitiesTable)
    .orderBy(desc(activitiesTable.date), desc(activitiesTable.createdAt))
    .limit(query.data.limit ?? 100);

  const rows =
    conditions.length > 0
      ? await dbQuery.where(and(...conditions))
      : await dbQuery;

  const mapped = rows.map((r) => ({
    ...r,
    co2Kg: parseFloat(r.co2Kg),
  }));
  res.json(ListActivitiesResponse.parse(mapped));
});

router.post("/activities", async (req, res): Promise<void> => {
  const parsed = CreateActivityBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [activity] = await db
    .insert(activitiesTable)
    .values({
      category: parsed.data.category,
      label: parsed.data.label,
      co2Kg: String(parsed.data.co2Kg),
      date: String(parsed.data.date),
      notes: parsed.data.notes ?? null,
    })
    .returning();

  res.status(201).json(GetActivityResponse.parse({ ...activity, co2Kg: parseFloat(activity.co2Kg) }));
});

router.get("/activities/:id", async (req, res): Promise<void> => {
  const params = GetActivityParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [activity] = await db
    .select()
    .from(activitiesTable)
    .where(eq(activitiesTable.id, params.data.id));

  if (!activity) {
    res.status(404).json({ error: "Activity not found" });
    return;
  }

  res.json(GetActivityResponse.parse({ ...activity, co2Kg: parseFloat(activity.co2Kg) }));
});

router.patch("/activities/:id", async (req, res): Promise<void> => {
  const params = UpdateActivityParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateActivityBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.category !== undefined) updateData["category"] = parsed.data.category;
  if (parsed.data.label !== undefined) updateData["label"] = parsed.data.label;
  if (parsed.data.co2Kg !== undefined) updateData["co2Kg"] = String(parsed.data.co2Kg);
  if (parsed.data.date !== undefined) updateData["date"] = parsed.data.date;
  if (parsed.data.notes !== undefined) updateData["notes"] = parsed.data.notes;

  const [activity] = await db
    .update(activitiesTable)
    .set(updateData)
    .where(eq(activitiesTable.id, params.data.id))
    .returning();

  if (!activity) {
    res.status(404).json({ error: "Activity not found" });
    return;
  }

  res.json(UpdateActivityResponse.parse({ ...activity, co2Kg: parseFloat(activity.co2Kg) }));
});

router.delete("/activities/:id", async (req, res): Promise<void> => {
  const params = DeleteActivityParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [activity] = await db
    .delete(activitiesTable)
    .where(eq(activitiesTable.id, params.data.id))
    .returning();

  if (!activity) {
    res.status(404).json({ error: "Activity not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/summary", async (req, res): Promise<void> => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .split("T")[0];
  const startOfWeek = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const [totals] = await db
    .select({
      totalCo2Kg: sql<number>`coalesce(sum(co2_kg::numeric), 0)`,
      activityCount: sql<number>`count(*)`,
    })
    .from(activitiesTable);

  const [monthTotals] = await db
    .select({
      thisMonthCo2Kg: sql<number>`coalesce(sum(co2_kg::numeric), 0)`,
    })
    .from(activitiesTable)
    .where(gte(activitiesTable.date, startOfMonth));

  const [weekTotals] = await db
    .select({
      thisWeekCo2Kg: sql<number>`coalesce(sum(co2_kg::numeric), 0)`,
    })
    .from(activitiesTable)
    .where(gte(activitiesTable.date, startOfWeek));

  const categoryRows = await db
    .select({
      category: activitiesTable.category,
      co2Kg: sql<number>`coalesce(sum(co2_kg::numeric), 0)`,
      count: sql<number>`count(*)`,
    })
    .from(activitiesTable)
    .groupBy(activitiesTable.category)
    .orderBy(sql`sum(co2_kg::numeric) desc`);

  const total = Number(totals.totalCo2Kg) || 0;
  const byCategory = categoryRows.map((r) => ({
    category: r.category,
    co2Kg: Number(r.co2Kg),
    count: Number(r.count),
    percentage: total > 0 ? Math.round((Number(r.co2Kg) / total) * 100) : 0,
  }));

  // Trend: compare this week vs previous week
  const prevWeekStart = new Date(now.getTime() - 13 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];
  const [prevWeekTotals] = await db
    .select({
      co2Kg: sql<number>`coalesce(sum(co2_kg::numeric), 0)`,
    })
    .from(activitiesTable)
    .where(
      and(
        gte(activitiesTable.date, prevWeekStart),
        sql`date < ${startOfWeek}`
      )
    );

  const thisWeek = Number(weekTotals.thisWeekCo2Kg) || 0;
  const prevWeek = Number(prevWeekTotals.co2Kg) || 0;
  let trend = "stable";
  if (prevWeek > 0) {
    if (thisWeek < prevWeek * 0.95) trend = "improving";
    else if (thisWeek > prevWeek * 1.05) trend = "worsening";
  }

  res.json(
    GetFootprintSummaryResponse.parse({
      totalCo2Kg: total,
      thisMonthCo2Kg: Number(monthTotals.thisMonthCo2Kg) || 0,
      thisWeekCo2Kg: thisWeek,
      activityCount: Number(totals.activityCount) || 0,
      byCategory,
      trend,
    })
  );
});

router.get("/stats/weekly", async (_req, res): Promise<void> => {
  const rows: Array<{ date: string; co2Kg: number; count: number }> = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];

    const [r] = await db
      .select({
        co2Kg: sql<number>`coalesce(sum(co2_kg::numeric), 0)`,
        count: sql<number>`count(*)`,
      })
      .from(activitiesTable)
      .where(eq(activitiesTable.date, dateStr));

    rows.push({
      date: dateStr,
      co2Kg: Number(r?.co2Kg) || 0,
      count: Number(r?.count) || 0,
    });
  }

  res.json(GetWeeklyStatsResponse.parse(rows));
});

router.get("/categories", async (_req, res): Promise<void> => {
  const categoryRows = await db
    .select({
      category: activitiesTable.category,
      co2Kg: sql<number>`coalesce(sum(co2_kg::numeric), 0)`,
      count: sql<number>`count(*)`,
    })
    .from(activitiesTable)
    .groupBy(activitiesTable.category)
    .orderBy(sql`sum(co2_kg::numeric) desc`);

  const [totals] = await db
    .select({ total: sql<number>`coalesce(sum(co2_kg::numeric), 0)` })
    .from(activitiesTable);

  const total = Number(totals?.total) || 0;
  const result = categoryRows.map((r) => ({
    category: r.category,
    co2Kg: Number(r.co2Kg),
    count: Number(r.count),
    percentage: total > 0 ? Math.round((Number(r.co2Kg) / total) * 100) : 0,
  }));

  res.json(ListCategoriesResponse.parse(result));
});

export default router;
