"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Car, Clock, IndianRupee, ShieldCheck, Star, Users, Award } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { BookingForm } from "@/components/booking/BookingForm";
import { siteConfig } from "@/lib/site";

const HERO_TAXI = "/images/hero-taxi-main.jpg";

const features = [
  { icon: ShieldCheck, title: "Verified Drivers", subtitle: "100% Safety" },
  { icon: IndianRupee, title: "Fixed Fare", subtitle: "No Hidden Charges" },
  { icon: Clock, title: "24/7 Support", subtitle: "Always Available" },
  { icon: Car, title: "Clean & Comfy", subtitle: "Well Maintained" },
];

export function HeroSection() {
  const reduce = useReducedMotion();

  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-[#f4f7fb] pt-16 md:pt-[72px]">
      <Image
        src={HERO_TAXI}
        alt="TrueWay Taxi cab service across India"
        fill
        priority
        quality={90}
        sizes="100vw"
        className="object-cover object-[78%_42%] lg:object-[68%_38%]"
      />
      {/* Strong left wash so copy stays readable over busy taxi art */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#f4f7fb] from-0% via-[#f4f7fb]/95 via-[38%] to-transparent to-[72%]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#eef3fa]/90 via-transparent to-[#f4f7fb]/45 lg:to-[#f4f7fb]/25" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[min(100%,42rem)] bg-gradient-to-r from-[#f4f7fb]/70 to-transparent max-lg:w-full" />

      <div className="container-site relative grid items-center gap-8 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:py-16">
        {/* Mobile: form first · Desktop: content left, form right */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="order-2 lg:order-1"
        >
          {/* Desktop only — phone pe badge form ke upar hai */}
          <div className="mb-5 hidden lg:block">
            <Badge>
              <Star className="h-3.5 w-3.5 fill-orange text-orange" />
              TrueWay Taxi — Trusted Cab Service Across India
            </Badge>
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-[#0f2744] [text-shadow:0_1px_0_rgba(255,255,255,0.7)] sm:text-5xl lg:text-6xl">
            BOOK YOUR TAXI
            <span className="mt-1 block text-blue">ANYWHERE IN</span>
            <span className="mt-1 block text-orange">INDIA</span>
          </h1>

          <p className="mt-5 max-w-xl rounded-xl bg-[#f4f7fb]/85 px-3 py-2 text-base font-medium text-[#1e3a5f] backdrop-blur-[2px] md:text-lg md:leading-7">
            Safe, reliable & comfortable journeys for local, outstation and airport travel — all over India.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {features.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-border bg-white/95 p-3 shadow-sm backdrop-blur-sm transition hover:border-blue/40"
              >
                <item.icon className="h-5 w-5 text-orange" />
                <p className="mt-2 text-sm font-semibold text-text-main">{item.title}</p>
                <p className="text-[11px] text-text-secondary">{item.subtitle}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-border/70 bg-white/90 px-4 py-3 text-sm text-[#334155] shadow-sm backdrop-blur-sm">
            <div className="inline-flex items-center gap-2">
              <Users className="h-4 w-4 text-blue" />
              <span>
                <span className="font-semibold text-[#0f2744]">{siteConfig.travellers}</span> Happy Travellers
              </span>
            </div>
            <div className="inline-flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-black text-[#4285F4] shadow-sm ring-1 ring-border">
                G
              </span>
              <span>
                Google Rating <span className="font-semibold text-[#0f2744]">{siteConfig.rating}</span>
              </span>
            </div>
            <div className="inline-flex items-center gap-2">
              <Award className="h-4 w-4 text-orange" />
              <span>
                <span className="font-semibold text-[#0f2744]">{siteConfig.years}</span> Years of Trust
              </span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12, ease: "easeOut" }}
          className="order-1 w-full max-w-xl space-y-3 lg:order-2 lg:ml-auto lg:space-y-0"
        >
          {/* Phone only: badge above inquiry form */}
          <div className="lg:hidden">
            <Badge className="max-w-full text-[11px] leading-snug">
              <Star className="h-3.5 w-3.5 shrink-0 fill-orange text-orange" />
              <span className="min-w-0">TrueWay Taxi — Trusted Cab Service Across India</span>
            </Badge>
          </div>
          <BookingForm compact />
        </motion.div>
      </div>
    </section>
  );
}
