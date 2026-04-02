import { Router } from "express";
import { eq } from "drizzle-orm";
import { db } from "@workspace/db";
import { bookingSettingsTable } from "@workspace/db/schema";
import { requireAdmin } from "../middlewares/require-admin";

const DEFAULT_TIME_SLOTS = [
  "6:00 AM", "7:00 AM", "8:00 AM", "9:00 AM", "10:00 AM",
  "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM",
];
const DEFAULT_CLOSED_DAYS = [0];
const DEFAULT_BLOCKED_DATES: string[] = [];

async function getOrCreateSettings() {
  const rows = await db.select().from(bookingSettingsTable);
  if (rows.length > 0) return rows[0];

  const [row] = await db.insert(bookingSettingsTable).values({
    timeSlots: DEFAULT_TIME_SLOTS,
    closedDays: DEFAULT_CLOSED_DAYS,
    blockedDates: DEFAULT_BLOCKED_DATES,
  }).returning();
  return row;
}

const router = Router();

router.get("/booking-settings", async (_req, res) => {
  const settings = await getOrCreateSettings();
  res.json(settings);
});

router.put("/booking-settings", requireAdmin, async (req, res) => {
  const { timeSlots, closedDays, blockedDates } = req.body;

  if (!Array.isArray(timeSlots) || !Array.isArray(closedDays) || !Array.isArray(blockedDates)) {
    res.status(400).json({ error: "timeSlots, closedDays, and blockedDates must be arrays" });
    return;
  }

  const current = await getOrCreateSettings();
  const [updated] = await db.update(bookingSettingsTable)
    .set({ timeSlots, closedDays, blockedDates })
    .where(eq(bookingSettingsTable.id, current.id))
    .returning();

  res.json(updated);
});

export default router;
