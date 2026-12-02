import type { Metadata } from "next";
import { BriefcaseBusiness, CheckCircle2, Users } from "lucide-react";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/booking/BookingForm";
import { MediaImage } from "@/components/common/MediaImage";
import { PageHero } from "@/components/common/PageHero";
import {
  getAllVehicleCategorySlugs,
  getPublishedVehicleCategoryBySlug,
} from "@/lib/vehicleCategories";
import { breadcrumbJsonLd, createMetadata } from "@/lib/seo";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await getAllVehicleCategorySlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = await getPublishedVehicleCategoryBySlug(slug);
  if (!vehicle) return {};
  return createMetadata({
    title: vehicle.metaTitle || `${vehicle.name} Taxi`,
    description: vehicle.metaDescription || vehicle.summary,
    path: `/fleet/${slug}`,
    image: vehicle.image || undefined,
  });
}

export default async function FleetDetailPage({ params }: Props) {
  const { slug } = await params;
  const vehicle = await getPublishedVehicleCategoryBySlug(slug);
  if (!vehicle) notFound();

  const jsonLd = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Fleet", path: "/fleet" },
    { name: vehicle.name, path: `/fleet/${slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageHero
        title={vehicle.name}
        description={vehicle.summary}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Fleet", href: "/fleet" },
          { label: vehicle.name },
        ]}
      />
      <main className="section-pad bg-bg-main">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_380px]">
          <article>
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border bg-black/30">
              {vehicle.image ? (
                <MediaImage
                  src={vehicle.image}
                  alt={vehicle.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 65vw"
                  className="object-cover"
                />
              ) : null}
            </div>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-text-secondary">
              {vehicle.seats ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-bg-card px-4 py-2">
                  <Users className="h-4 w-4 text-orange" />
                  {vehicle.seats} seats
                </span>
              ) : null}
              {vehicle.luggage ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-bg-card px-4 py-2">
                  <BriefcaseBusiness className="h-4 w-4 text-orange" />
                  {vehicle.luggage}
                </span>
              ) : null}
            </div>
            {vehicle.description ? (
              <p className="mt-6 leading-7 text-text-secondary">{vehicle.description}</p>
            ) : null}
            {vehicle.sampleFareNote ? (
              <p className="mt-4 rounded-xl border border-orange/30 bg-orange/10 p-4 text-sm text-text-secondary">
                <strong className="text-orange">Fare information:</strong> {vehicle.sampleFareNote}
              </p>
            ) : null}
            {vehicle.features.length > 0 ? (
              <>
                <h2 className="mt-10 text-2xl font-bold">Vehicle features</h2>
                <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                  {vehicle.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-3 rounded-xl border border-border bg-bg-card p-4 text-text-secondary"
                    >
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-orange" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </article>
          <aside aria-label="Request a vehicle quote">
            <BookingForm compact />
          </aside>
        </div>
      </main>
    </>
  );
}
