import { db } from "@workspace/db";
import { packagesTable, spotsTable, siteContentTable, bookingSettingsTable } from "@workspace/db/schema";
import { eq, inArray } from "drizzle-orm";
import { logger } from "./lib/logger";

const CURRENT_SITE_CONTENT = {
  heroHeading: "Land-Based Fishing Adventures",
  heroSubtext: "Begin your fishing journey with us at Cast & Connect",
  heroCtaText: "View Packages",
  heroImageUrl: "/hero-bg.png",
  aboutHeading: "More than just fishing. It's about the connection.",
  aboutText: "With endless beaches, creeks, rivers and drains on their doorstep, Cairns locals grow up with a rod in their hand. For those who didn't grow up fishing, Cast n Connect is for you! Once you learn the basics, you can access an activity that's engaging, social, and safe. For young people, the perfect way to build independence and autonomy.",
  contactHeading: "Book Your Trip",
  contactEmail: "mentors@thriveconnectaus.com",
  contactPhone: "0423367842",
  footerText: "© 2026 Cast & Connect. All rights reserved.",
  packagesHeading: "Our Packages",
  packagesSubtext: "A rod, reel, tackle and bait will set you back $150 before you've even wet a line. If your not sure of where to go and what's biting, you're fishing blind. We take care of all of it.",
  spotsHeading: "Locations",
  spotsSubtext: "Every session is different. That's the beauty of fishing! The waters around Cairns are world-class and incredible fish are caught from beaches, jetties and wharfs every day!",
  contactBodyText: "Ready to drop a line? Get in touch with our friendly team to reserve your spot. Spaces are limited, so book early!",
  contactImageUrl: "/contact-photo.jpg",
  stat1Value: "Social & Fun",
  stat1Label: "More than fishing",
  stat2Value: "Land-Based",
  stat2Label: "No sea legs required",
  stat3Value: "Fully Equipped",
  stat3Label: "All Gear Provided",
  stat4Value: "Family Friendly",
  stat4Label: "Pass on your new skills",
  juniorGuidesHeading: "Become a Junior Guide",
  juniorGuidesSubtext: "A unique opportunity for young people aged 14-18 to develop real-world skills while enjoying the great outdoors.",
  juniorGuidesBody: "Young people in Cairns grow up on the water. They know the spots, the species, and the tides. Our Junior Guides program backs that knowledge, giving them a real role guiding sessions, mentoring younger anglers, and building work-ready skills. As a social enterprise, every trip helps us pursue our mission of improving trajectories for young people. ",
  juniorGuidesCta: "Express Interest",
};

const CURRENT_PACKAGES = [
  {
    title: "Gear & Go",
    description: "Jump on the bus and join us for a return trip to the Palm Cove Jetty ",
    features: [
      "Pick-ups from Cairns CBD & Smithfield Shopping Centre",
      "8am-1pm Wednesday, Thursday & Fridays",
      "Rod, reel, tackle and setup support",
      "Friendly guides to support",
      "Esky with water",
    ],
    duration: "5hrs",
    imageUrl: "/package-gear.jpg",
    sortOrder: 0,
  },
  {
    title: "Family Fishing",
    description: "Ditch the bus-trip and join us down on the Cairns Esplanade for a relaxing and engaging afternoon of fishing.",
    features: [
      "Wharf 1 Fishing Pier or the Trinity Inlet Wharf",
      " 2pm-6pm Wednesday, Thursday and Fridays ",
      "Rod, reel, tackle and setup support",
      "Family Friendly support and guidance ",
      "Esky with water",
    ],
    duration: "4 or 8hrs",
    imageUrl: "/package-family.jpg",
    sortOrder: 2,
  },
];

const DEFAULT_SPOTS = [
  {
    name: "Cairns Esplanade",
    location: "Cairns CBD Waterfront",
    description: "A top spot right in the heart of Cairns. Fish off the rocks along the boardwalk for bream, queenfish, and barramundi. Easy access, beautiful sunrise views, and plenty of parking nearby.",
    highlights: ["Bream & Queenfish", "Easy access from CBD", "Great sunrise spot"],
    imageUrl: "/spot-esplanade.png",
    sortOrder: 0,
  },
  {
    name: "Palm Cove",
    location: "25 min north of Cairns",
    description: "A stunning tropical beach with a jetty that's perfect for land-based fishing. Cast for trevally, flathead, and the occasional coral trout. Family-friendly with cafes right on the beach.",
    highlights: ["Trevally & Flathead", "Jetty fishing", "Family-friendly beach"],
    imageUrl: "/spot-palmcove.png",
    sortOrder: 1,
  },
];

const CURRENT_BOOKING_SETTINGS = {
  timeSlots: ["8:00 AM", "2:00 PM"],
  closedDays: [0, 1, 2, 6],
  blockedDates: ["03/04/2026", "04/04/2026", "05/04/2026", "06/04/2026", "07/04/2026", "08/04/2026", "09/04/2026", "10/04/2026", "11/04/2026"],
};

const REMOVED_SPOT_NAMES = ["Machans Beach", "Yorkeys Knob"];

export async function seedDatabase() {
  try {
    await db.delete(spotsTable).where(inArray(spotsTable.name, REMOVED_SPOT_NAMES));

    const existingContent = await db.select().from(siteContentTable);
    if (existingContent.length === 0) {
      logger.info("Seeding site_content with current data...");
      await db.insert(siteContentTable).values(CURRENT_SITE_CONTENT);
    } else {
      logger.info("Syncing site_content with latest data...");
      await db.update(siteContentTable).set(CURRENT_SITE_CONTENT).where(eq(siteContentTable.id, existingContent[0].id));
    }

    const existingPkgs = await db.select().from(packagesTable);
    logger.info("Syncing packages with current data...");
    await db.delete(packagesTable);
    await db.insert(packagesTable).values(CURRENT_PACKAGES);
    logger.info(`Synced ${CURRENT_PACKAGES.length} packages`);

    const existingSpots = await db.select().from(spotsTable);
    if (existingSpots.length === 0) {
      logger.info("Seeding spots table...");
      await db.insert(spotsTable).values(DEFAULT_SPOTS);
      logger.info(`Seeded ${DEFAULT_SPOTS.length} spots`);
    }

    const existingSettings = await db.select().from(bookingSettingsTable);
    if (existingSettings.length === 0) {
      logger.info("Seeding booking_settings...");
      await db.insert(bookingSettingsTable).values(CURRENT_BOOKING_SETTINGS);
    } else {
      logger.info("Syncing booking_settings...");
      await db.update(bookingSettingsTable).set(CURRENT_BOOKING_SETTINGS).where(eq(bookingSettingsTable.id, existingSettings[0].id));
    }

    logger.info("Database sync complete");
  } catch (err) {
    logger.error({ err }, "Failed to seed database");
  }
}
