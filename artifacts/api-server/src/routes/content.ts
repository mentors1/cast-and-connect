import { Router, type IRouter } from "express";
import { db, siteContentTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  GetSiteContentResponse,
  UpdateSiteContentBody,
  UpdateSiteContentResponse,
} from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/require-admin";

const router: IRouter = Router();

router.get("/content", async (req, res): Promise<void> => {
  let [content] = await db.select().from(siteContentTable).limit(1);

  if (!content) {
    [content] = await db.insert(siteContentTable).values({}).returning();
  }

  res.json(GetSiteContentResponse.parse(content));
});

router.put("/content", requireAdmin, async (req, res): Promise<void> => {
  const parsed = UpdateSiteContentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let [existing] = await db.select().from(siteContentTable).limit(1);
  if (!existing) {
    [existing] = await db.insert(siteContentTable).values({}).returning();
  }

  const [updated] = await db
    .update(siteContentTable)
    .set(parsed.data)
    .where(eq(siteContentTable.id, existing.id))
    .returning();

  res.json(UpdateSiteContentResponse.parse(updated));
});

export default router;
