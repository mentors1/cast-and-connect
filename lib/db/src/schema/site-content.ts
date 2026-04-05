import { pgTable, text, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const siteContentTable = pgTable("site_content", {
  id: serial("id").primaryKey(),
  heroHeading: text("hero_heading").notNull().default("Land-Based Fishing Adventures"),
  heroSubtext: text("hero_subtext").notNull().default("Explore the best local fishing spots by bus with expert guidance. No boats needed. Just you, the water, and the quiet thrill of a tight line."),
  heroCtaText: text("hero_cta_text").notNull().default("View Packages"),
  heroImageUrl: text("hero_image_url").notNull().default("/hero-bg.png"),
  aboutHeading: text("about_heading").notNull().default("More than just fishing. It's about the connection."),
  aboutText: text("about_text").notNull().default("Cast & Connect offers unique land-based fishing tours. We take you to the best local fishing spots in our tour bus — no boats needed. Perfect for beginners, families, and experienced anglers looking for a relaxed and guided experience."),
  contactHeading: text("contact_heading").notNull().default("Book Your Trip"),
  contactEmail: text("contact_email").notNull().default("bookings@castandconnect.com"),
  contactPhone: text("contact_phone").notNull().default("0400 000 000"),
  footerText: text("footer_text").notNull().default("© 2026 Cast & Connect. All rights reserved."),
  packagesHeading: text("packages_heading").notNull().default("Our Packages"),
  packagesSubtext: text("packages_subtext").notNull().default("Whether you're a seasoned angler or a complete beginner, we have a guided experience tailored for you."),
  spotsHeading: text("spots_heading").notNull().default("Top Fishing Spots in Cairns"),
  spotsSubtext: text("spots_subtext").notNull().default("Discover the best land-based fishing locations around Cairns and Far North Queensland."),
  contactBodyText: text("contact_body_text").notNull().default("Ready to drop a line? Get in touch with our friendly team to reserve your spot on the bus. Spaces are limited, so book early!"),
  contactImageUrl: text("contact_image_url").notNull().default("/package-family.jpg"),
  stat1Value: text("stat_1_value").notNull().default("100%"),
  stat1Label: text("stat_1_label").notNull().default("Expert Guides"),
  stat2Value: text("stat_2_value").notNull().default("Land-Based"),
  stat2Label: text("stat_2_label").notNull().default("No Boats Needed"),
  stat3Value: text("stat_3_value").notNull().default("Fully Equipped"),
  stat3Label: text("stat_3_label").notNull().default("All Gear Provided"),
  stat4Value: text("stat_4_value").notNull().default("Family Friendly"),
  stat4Label: text("stat_4_label").notNull().default("Smiles Guaranteed"),
  juniorGuidesHeading: text("junior_guides_heading").notNull().default("Become a Junior Guide"),
  juniorGuidesSubtext: text("junior_guides_subtext").notNull().default("A unique opportunity for young people aged 14-18 to develop real-world skills while enjoying the great outdoors."),
  juniorGuidesBody: text("junior_guides_body").notNull().default("Our Junior Guides program gives young people the chance to work alongside our experienced guides, learning leadership, teamwork, and collaboration in a hands-on outdoor setting. Whether it's helping set up gear, assisting younger anglers, or learning to read the water, our junior guides gain valuable work experience and life skills they'll carry forever."),
  juniorGuidesCta: text("junior_guides_cta").notNull().default("Express Interest"),
});

export const insertSiteContentSchema = createInsertSchema(siteContentTable).omit({ id: true });
export type InsertSiteContent = z.infer<typeof insertSiteContentSchema>;
export type SiteContent = typeof siteContentTable.$inferSelect;
