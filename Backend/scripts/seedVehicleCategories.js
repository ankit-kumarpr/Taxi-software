/**
 * Seed published website vehicle categories (idempotent by slug).
 * Usage: node scripts/seedVehicleCategories.js
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const VehicleCategory = require("../models/VehicleCategory");

function img(url) {
  return {
    url,
    originalName: url.split("/").pop() || "image.jpg",
    mimeType: "image/jpeg",
    size: 0,
    uploadedAt: new Date(),
  };
}

const rows = [
  {
    slug: "sedan",
    name: "Sedan",
    shortDescription: "Ideal for couples and small families on city or short outstation trips.",
    description:
      "Sedan-class vehicles offer comfortable, economical travel for city rides, airport transfers and short outstation trips. Models commonly include Dzire, Etios and similar AC sedans depending on availability.",
    seats: 4,
    luggage: "2 medium bags",
    features: ["AC", "Music system", "Comfortable seating", "City & highway ready"],
    sampleFareNote: "Request a quote based on your route, date and pickup location",
    sortOrder: 10,
    metaTitle: "Sedan Taxi Booking",
    metaDescription: "Book a sedan taxi for city rides, airport transfers and short outstation trips.",
    status: "PUBLISHED",
    image: img("https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=1200&q=80"),
  },
  {
    slug: "suv",
    name: "SUV",
    shortDescription: "Spacious option for hill roads, families and luggage-heavy trips.",
    description:
      "SUV category commonly preferred for longer journeys, hill routes and luggage-heavy trips across India. Models may include Creta, XUV and similar options depending on availability.",
    seats: 6,
    luggage: "4 medium bags",
    features: ["Higher ground clearance", "Extra luggage space", "Family seating", "Hill-friendly"],
    sampleFareNote: "Request a quote based on your route, date and pickup location",
    sortOrder: 20,
    metaTitle: "SUV Taxi Booking",
    metaDescription: "Book an SUV taxi for family trips, hill routes and luggage-heavy travel.",
    status: "PUBLISHED",
    image: img("https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=1200&q=80"),
  },
  {
    slug: "innova-crysta",
    name: "Innova Crysta",
    shortDescription: "Popular premium choice for outstation and group comfort.",
    description:
      "Innova Crysta-class vehicles provide generous cabin space for families and groups on longer journeys. Captain or bench seating may vary by vehicle.",
    seats: 7,
    luggage: "4–5 bags",
    features: ["Captain / bench options", "Strong AC", "Outstation favourite", "Group friendly"],
    sampleFareNote: "Request a quote to confirm vehicle availability and pricing",
    sortOrder: 30,
    metaTitle: "Innova Crysta Taxi Booking",
    metaDescription: "Book Innova Crysta taxi for premium outstation and group travel.",
    status: "PUBLISHED",
    image: img("https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=1200&q=80"),
  },
  {
    slug: "ertiga",
    name: "Ertiga",
    shortDescription: "Compact MPV for families needing more seats without a large SUV.",
    description:
      "Ertiga-class MPVs suit small families and city-to-outstation trips with better seating than a sedan and easier handling than larger vans.",
    seats: 6,
    luggage: "3 medium bags",
    features: ["6–7 seater options", "AC cabin", "Family friendly", "City & highway"],
    sampleFareNote: "Request a quote based on your route, date and pickup location",
    sortOrder: 40,
    metaTitle: "Ertiga Taxi Booking",
    metaDescription: "Book an Ertiga taxi for family travel with extra seating comfort.",
    status: "PUBLISHED",
    image: img("https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200&q=80"),
  },
  {
    slug: "hatchback",
    name: "Hatchback",
    shortDescription: "Budget-friendly option for short city rides and light travel.",
    description:
      "Hatchback-class cars are economical for local city trips, short airport runs and solo or couple travel with light luggage.",
    seats: 4,
    luggage: "1–2 small bags",
    features: ["Economical", "Easy city driving", "AC", "Ideal for short trips"],
    sampleFareNote: "Request a quote based on your route, date and pickup location",
    sortOrder: 5,
    metaTitle: "Hatchback Taxi Booking",
    metaDescription: "Book a hatchback taxi for affordable city and short-distance travel.",
    status: "PUBLISHED",
    image: img("https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80"),
  },
  {
    slug: "tempo-traveller",
    name: "Tempo Traveller",
    shortDescription: "Best for larger groups, temple tours and package itineraries.",
    description:
      "Group transport category for packages and family gatherings. Seat count can vary by vehicle configuration (9–17 seater options).",
    seats: 12,
    luggage: "Group luggage",
    features: ["Group seating", "Pushback options (varies)", "Tour packages", "Long-route capable"],
    sampleFareNote: "Request a quote based on group size, route and travel duration",
    sortOrder: 50,
    metaTitle: "Tempo Traveller Booking",
    metaDescription: "Book a Tempo Traveller for group tours, temple trips and large family travel.",
    status: "PUBLISHED",
    image: img("https://images.unsplash.com/photo-1544620341-1adc2ba02545?w=1200&q=80"),
  },
];

async function main() {
  const uri = process.env.MONGOURL || process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGOURL missing");
  await mongoose.connect(uri);

  for (const row of rows) {
    const existing = await VehicleCategory.findOne({ slug: row.slug });
    if (existing) {
      await VehicleCategory.updateOne(
        { _id: existing._id },
        {
          $set: {
            name: row.name,
            shortDescription: row.shortDescription,
            description: row.description,
            seats: row.seats,
            luggage: row.luggage,
            features: row.features,
            sampleFareNote: row.sampleFareNote,
            sortOrder: row.sortOrder,
            metaTitle: row.metaTitle,
            metaDescription: row.metaDescription,
            status: "PUBLISHED",
            ...(existing.image?.url ? {} : { image: row.image }),
          },
        }
      );
      console.log(`updated ${row.slug}`);
      continue;
    }
    await VehicleCategory.create(row);
    console.log(`created ${row.slug}`);
  }

  await mongoose.disconnect();
  console.log("done");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
