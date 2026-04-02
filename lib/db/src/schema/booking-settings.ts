import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";

export const bookingSettingsTable = pgTable("booking_settings", {
  id: serial("id").primaryKey(),
  timeSlots: text("time_slots").array().notNull(),
  closedDays: integer("closed_days").array().notNull(),
  blockedDates: text("blocked_dates").array().notNull(),
});

export type BookingSettings = typeof bookingSettingsTable.$inferSelect;
