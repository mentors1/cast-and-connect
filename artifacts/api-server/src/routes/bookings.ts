import { Router } from "express";
import { db } from "@workspace/db";
import { bookingsTable, insertBookingSchema } from "@workspace/db/schema";
import { desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/require-admin";
import { sendBookingNotification } from "../lib/email";

const router = Router();

router.post("/bookings", async (req, res) => {
  const parsed = insertBookingSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid booking data", details: parsed.error.issues });
    return;
  }

  const [booking] = await db.insert(bookingsTable).values(parsed.data).returning();

  sendBookingNotification({
    name: booking.name,
    email: booking.email,
    phone: booking.phone,
    date: booking.date,
    time: booking.time,
    packageName: booking.packageName,
    spotName: booking.spotName,
    guests: booking.guests,
    message: booking.message,
  }).catch(() => {});

  res.status(201).json(booking);
});

router.get("/bookings", requireAdmin, async (_req, res) => {
  const rows = await db.select().from(bookingsTable).orderBy(desc(bookingsTable.createdAt));
  res.json(rows);
});

export default router;
