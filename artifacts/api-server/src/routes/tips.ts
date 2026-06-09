import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, tipsTable } from "@workspace/db";
import { ListTipsQueryParams, ListTipsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/tips", async (req, res): Promise<void> => {
  const query = ListTipsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const rows =
    query.data.category
      ? await db.select().from(tipsTable).where(eq(tipsTable.category, query.data.category))
      : await db.select().from(tipsTable);

  const mapped = rows.map((r) => ({
    ...r,
    impactKg: parseFloat(r.impactKg),
  }));

  res.json(ListTipsResponse.parse(mapped));
});

export default router;
