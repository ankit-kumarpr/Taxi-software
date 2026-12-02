import { Clock3, HeartHandshake, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const commitments = [
  {
    icon: ShieldCheck,
    title: "Safety First",
    text: "Verified drivers, maintained vehicles and route-aware planning for city, hill and highway travel.",
  },
  {
    icon: HeartHandshake,
    title: "Clear Communication",
    text: "Quotes, vehicle options and pickup details confirmed before you travel — no last-minute surprises.",
  },
  {
    icon: Clock3,
    title: "On-Time Focus",
    text: "Reliable coordination for airport transfers, local rides and long outstation journeys across India.",
  },
];

export function AboutCommitment() {
  return (
    <section className="section-pad bg-bg-main">
      <div className="container-site">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-orange">
              Our promise
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-text-main md:text-4xl">
              Our Commitment to Better Travel
            </h2>
            <p className="mt-3 text-base text-text-secondary">The People Behind Your Journey.</p>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
              We do not publish individual staff profiles here. What we do share is the service
              standard every TrueWay Taxi journey is built on.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {commitments.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.06}>
              <article className="group h-full overflow-hidden rounded-[1.5rem] border border-border bg-bg-card p-6 shadow-[0_14px_36px_rgba(15,39,68,0.06)] transition duration-300 hover:-translate-y-1 hover:border-blue/30 hover:shadow-[0_18px_44px_rgba(37,99,235,0.12)]">
                <div className="relative mb-5 aspect-[16/10] overflow-hidden rounded-2xl bg-gradient-to-br from-[#eaf2ff] via-white to-[#fff5f5]">
                  <div
                    aria-hidden
                    className="absolute inset-0 opacity-70 transition duration-500 group-hover:scale-105"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 30% 30%, rgba(37,99,235,0.18), transparent 45%), radial-gradient(circle at 75% 65%, rgba(225,29,46,0.12), transparent 40%)",
                    }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-blue shadow-md ring-1 ring-border">
                      <item.icon className="h-7 w-7" />
                    </span>
                  </span>
                </div>
                <h3 className="text-lg font-bold text-text-main">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{item.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
