import { Award, MapPinned, Star, Users } from "lucide-react";
import { siteConfig } from "@/lib/site";

const stats = [
  {
    icon: Award,
    value: siteConfig.years,
    label: "Years of Experience",
  },
  {
    icon: Users,
    value: siteConfig.travellers,
    label: "Happy Travellers",
  },
  {
    icon: Star,
    value: siteConfig.rating,
    label: "Google Rating",
  },
  {
    icon: MapPinned,
    value: "All India",
    label: "Service Coverage",
  },
];

export function AboutAchievements() {
  return (
    <section className="section-pad bg-bg-secondary" aria-labelledby="about-achievements-heading">
      <div className="container-site">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-orange">
            Milestones
          </p>
          <h2
            id="about-achievements-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-text-main sm:text-3xl md:text-4xl"
          >
            Our Achievements
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
            Building better travel experiences through reliable service and customer-focused
            journeys across India.
          </p>
        </div>

        <div className="relative mt-8 overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-[#0f2744] via-[#16365c] to-[#1d4ed8] p-4 shadow-[0_20px_50px_rgba(15,39,68,0.2)] sm:mt-10 sm:rounded-[1.75rem] sm:p-6 md:p-10">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 60% 50% at 20% 20%, rgba(225,29,46,0.35), transparent 55%), radial-gradient(ellipse 50% 40% at 90% 80%, rgba(255,255,255,0.12), transparent 50%)",
            }}
          />

          <ul className="relative grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {stats.map((stat) => (
              <li
                key={stat.label}
                className="flex flex-col items-center rounded-xl bg-white/5 px-2.5 py-4 text-center ring-1 ring-white/10 sm:px-4 sm:py-6"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-orange ring-1 ring-white/15 sm:h-12 sm:w-12">
                  <stat.icon className="h-4 w-4 sm:h-6 sm:w-6" aria-hidden />
                </span>
                <p className="mt-3 text-xl font-black tracking-tight text-white sm:mt-4 sm:text-3xl md:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-[11px] font-medium leading-snug text-white/75 sm:mt-2 sm:text-sm">
                  {stat.label}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
