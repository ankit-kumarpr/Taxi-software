"use client";

import { Award, MapPinned, Star, Users } from "lucide-react";
import { ExperienceCounter } from "@/components/home/ExperienceCounter";
import { Reveal } from "@/components/ui/Reveal";
import { siteConfig } from "@/lib/site";

const yearsValue = Number.parseInt(String(siteConfig.years).replace(/\D/g, ""), 10) || 15;
const travellersValue =
  Number.parseInt(String(siteConfig.travellers).replace(/\D/g, ""), 10) || 20000;

const stats = [
  {
    icon: Award,
    label: "Years of Experience",
    kind: "years" as const,
  },
  {
    icon: Users,
    label: "Happy Travellers",
    kind: "travellers" as const,
  },
  {
    icon: Star,
    label: "Google Rating",
    kind: "rating" as const,
  },
  {
    icon: MapPinned,
    label: "Service Area",
    kind: "area" as const,
  },
];

export function AboutAchievements() {
  return (
    <section className="section-pad bg-bg-secondary">
      <div className="container-site">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-orange">
              Our Achievements
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-text-main md:text-4xl">
              Our Achievements
            </h2>
            <p className="mt-3 text-base text-text-secondary">
              Building better travel experiences through reliable service and customer-focused
              journeys.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="relative mt-10 overflow-hidden rounded-[1.75rem] border border-border bg-gradient-to-br from-[#0f2744] via-[#16365c] to-[#1d4ed8] px-5 py-10 shadow-[0_24px_60px_rgba(15,39,68,0.22)] sm:px-8 md:px-10 md:py-12">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "radial-gradient(ellipse 60% 50% at 20% 20%, rgba(225,29,46,0.35), transparent 55%), radial-gradient(ellipse 50% 40% at 90% 80%, rgba(255,255,255,0.12), transparent 50%)",
              }}
            />

            <div className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-orange ring-1 ring-white/15">
                    <stat.icon className="h-6 w-6" />
                  </span>

                  {stat.kind === "years" ? (
                    <ExperienceCounter
                      value={yearsValue}
                      suffix="+"
                      tone="dark"
                      className="mt-4 text-4xl font-black tracking-tight text-white md:text-5xl"
                    />
                  ) : null}

                  {stat.kind === "travellers" ? (
                    <ExperienceCounter
                      value={travellersValue}
                      suffix="+"
                      tone="dark"
                      className="mt-4 text-4xl font-black tracking-tight text-white md:text-5xl"
                    />
                  ) : null}

                  {stat.kind === "rating" ? (
                    <p className="mt-4 text-4xl font-black tracking-tight text-white md:text-5xl">
                      {siteConfig.rating}
                    </p>
                  ) : null}

                  {stat.kind === "area" ? (
                    <p className="mt-4 text-3xl font-black tracking-tight text-white md:text-4xl">
                      {siteConfig.serviceArea}
                    </p>
                  ) : null}

                  <p className="mt-2 text-sm font-medium text-white/75">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
