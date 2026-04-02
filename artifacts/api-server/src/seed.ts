import { db } from "@workspace/db";
import { packagesTable, spotsTable } from "@workspace/db/schema";
import { logger } from "./lib/logger";

const DEFAULT_PACKAGES = [
  {
    title: "Gear & Go",
    description: "Perfect for those who just need the essentials.",
    features: ["Transport (pick up & drop off)", "Gear hire + setup support", "Esky with water"],
    duration: "4 or 8hrs",
    imageUrl: "/package-gear.jpg",
    sortOrder: 0,
  },
  {
    title: "Family Fishing",
    description: "A great day out for all ages.",
    features: ["Family-friendly locations", "Safe & relaxed environment", "Transport + gear included"],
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
  {
    name: "Machans Beach",
    location: "15 min north of Cairns",
    description: "A quiet stretch of tropical coastline popular with local anglers. Wade out on the sandy flats at low tide or cast from the shore for barramundi, queenfish, and fingermark. A hidden gem away from the tourist crowds.",
    highlights: ["Barramundi off the beach", "Sandy flats wading", "Quiet & uncrowded"],
    imageUrl: "/spot-machans.png",
    sortOrder: 2,
  },
  {
    name: "Yorkeys Knob",
    location: "15 min north of Cairns",
    description: "Rocky headlands and a long sandy beach make this spot versatile for land-based anglers. Target GT, queenfish, and fingermark off the rocks, or cast into the surf for whiting.",
    highlights: ["Giant Trevally", "Rock fishing", "Surf casting"],
    imageUrl: "/spot-yorkeys.png",
    sortOrder: 3,
  },
];

export async function seedDatabase() {
  try {
    const existingPkgs = await db.select().from(packagesTable);
    if (existingPkgs.length === 0) {
      logger.info("Seeding packages table with default data...");
      await db.insert(packagesTable).values(DEFAULT_PACKAGES);
      logger.info(`Seeded ${DEFAULT_PACKAGES.length} packages`);
    }

    const existingSpots = await db.select().from(spotsTable);
    if (existingSpots.length === 0) {
      logger.info("Seeding spots table with default data...");
      await db.insert(spotsTable).values(DEFAULT_SPOTS);
      logger.info(`Seeded ${DEFAULT_SPOTS.length} spots`);
    }
  } catch (err) {
    logger.error({ err }, "Failed to seed database");
  }
}
