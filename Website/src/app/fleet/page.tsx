import Link from "next/link";
import { BriefcaseBusiness, Car, Users } from "lucide-react";
import { MediaImage } from "@/components/common/MediaImage";
import { CardCtaActions } from "@/components/common/CardCtaActions";
import { PageHero } from "@/components/common/PageHero";
import { listPublishedVehicleCategories } from "@/lib/vehicleCategories";
import { createMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata = createMetadata({
  title: "Taxi Fleet Across India",
  description: "Explore our taxi categories — sedans, SUVs, Innova and group vehicles.",
  path: "/fleet",
});

export default async function FleetPage() {
  const { categories } = await listPublishedVehicleCategories({ page: 1, limit: 48 });

  return (
    <>
      <PageHero
        title="Our Taxi Fleet"
        description="Choose a vehicle category that fits your group size, luggage and route."
        crumbs={[{ label: "Home", href: "/" }, { label: "Fleet" }]}
      />
      <main className="section-pad bg-bg-main">
        <div className="container-site">
          {categories.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-bg-card px-6 py-20 text-center">
              <Car className="mb-3 h-10 w-10 text-text-secondary/50" aria-hidden />
              <p className="text-lg font-semibold text-text-main">No vehicle categories published yet</p>
              <p className="mt-2 max-w-md text-sm text-text-secondary">
                Published vehicle categories from the admin Website panel will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((vehicle) => (
                <article
                  key={vehicle.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border bg-bg-card"
                >
                  <Link
                    href={`/fleet/${vehicle.slug}`}
                    className="relative block aspect-[16/10] bg-black/30"
                  >
                    {vehicle.image ? (
                      <MediaImage
                        src={vehicle.image}
                        alt={vehicle.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 25vw"
                        className="object-cover transition duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-text-secondary/40">
                        <Car className="h-10 w-10" />
                      </div>
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <Link href={`/fleet/${vehicle.slug}`}>
                      <h2 className="text-xl font-bold text-text-main hover:text-orange">
                        {vehicle.name}
                      </h2>
                    </Link>
                    <div className="mt-3 flex flex-wrap gap-3 text-sm text-text-secondary">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-orange" />
                        {vehicle.seats ? `${vehicle.seats} seats` : "Seats on request"}
                      </span>
                      {vehicle.luggage ? (
                        <span className="inline-flex items-center gap-1.5">
                          <BriefcaseBusiness className="h-4 w-4 text-orange" />
                          {vehicle.luggage}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-3 flex-1 text-sm leading-6 text-text-secondary">
                      {vehicle.summary}
                    </p>
                    <CardCtaActions
                      learnMoreHref={`/fleet/${vehicle.slug}`}
                      learnMoreLabel="View details"
                      contextLabel={`Vehicle: ${vehicle.name}`}
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
