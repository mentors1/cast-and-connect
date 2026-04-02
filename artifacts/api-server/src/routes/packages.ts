import { Router, type IRouter } from "express";
import { db, packagesTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/require-admin";
import {
  ListPackagesResponse,
  CreatePackageBody,
  GetPackageParams,
  GetPackageResponse,
  UpdatePackageParams,
  UpdatePackageBody,
  UpdatePackageResponse,
  DeletePackageParams,
  ReorderPackagesBody,
  ReorderPackagesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/packages", async (req, res): Promise<void> => {
  const packages = await db
    .select()
    .from(packagesTable)
    .orderBy(asc(packagesTable.sortOrder));
  res.json(ListPackagesResponse.parse(packages));
});

router.post("/packages", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreatePackageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db.select().from(packagesTable);
  const maxOrder = existing.reduce((max, p) => Math.max(max, p.sortOrder), -1);

  const [pkg] = await db
    .insert(packagesTable)
    .values({ ...parsed.data, sortOrder: maxOrder + 1 })
    .returning();

  res.status(201).json(GetPackageResponse.parse(pkg));
});

router.get("/packages/:id", async (req, res): Promise<void> => {
  const params = GetPackageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [pkg] = await db
    .select()
    .from(packagesTable)
    .where(eq(packagesTable.id, params.data.id));

  if (!pkg) {
    res.status(404).json({ error: "Package not found" });
    return;
  }

  res.json(GetPackageResponse.parse(pkg));
});

router.patch("/packages/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdatePackageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdatePackageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [pkg] = await db
    .update(packagesTable)
    .set(parsed.data)
    .where(eq(packagesTable.id, params.data.id))
    .returning();

  if (!pkg) {
    res.status(404).json({ error: "Package not found" });
    return;
  }

  res.json(UpdatePackageResponse.parse(pkg));
});

router.delete("/packages/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeletePackageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [pkg] = await db
    .delete(packagesTable)
    .where(eq(packagesTable.id, params.data.id))
    .returning();

  if (!pkg) {
    res.status(404).json({ error: "Package not found" });
    return;
  }

  res.sendStatus(204);
});

router.put("/packages/reorder", requireAdmin, async (req, res): Promise<void> => {
  const parsed = ReorderPackagesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { packageIds } = parsed.data;

  for (let i = 0; i < packageIds.length; i++) {
    await db
      .update(packagesTable)
      .set({ sortOrder: i })
      .where(eq(packagesTable.id, packageIds[i]));
  }

  const packages = await db
    .select()
    .from(packagesTable)
    .orderBy(asc(packagesTable.sortOrder));

  res.json(ReorderPackagesResponse.parse(packages));
});

export default router;
