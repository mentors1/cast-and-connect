import { Router, type IRouter } from "express";
import { db, spotsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/require-admin";
import {
  ListSpotsResponse,
  UpdateSpotParams,
  UpdateSpotBody,
  UpdateSpotResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/spots", async (req, res): Promise<void> => {
  const spots = await db
    .select()
    .from(spotsTable)
    .orderBy(asc(spotsTable.sortOrder));
  res.json(ListSpotsResponse.parse(spots));
});

router.patch("/spots/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateSpotParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateSpotBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [spot] = await db
    .update(spotsTable)
    .set(parsed.data)
    .where(eq(spotsTable.id, params.data.id))
    .returning();

  if (!spot) {
    res.status(404).json({ error: "Spot not found" });
    return;
  }

  res.json(UpdateSpotResponse.parse(spot));
});

router.delete("/spots/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateSpotParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(spotsTable)
    .where(eq(spotsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Spot not found" });
    return;
  }

  res.json({ success: true });
});

export default router;
