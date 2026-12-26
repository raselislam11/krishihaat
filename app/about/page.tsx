import Link from "next/link";
import {
  ArrowRight,
  Handshake,
  Leaf,
  ShieldCheck,
  Sprout,
  Truck,
  Users,
} from "lucide-react";

export const metadata = { title: "About" };

const VALUES = [
  {
    icon: Handshake,
    title: "Fair for Everyone",
    text: "Farmers earn fair prices by selling directly, and buyers get fresh produce without middleman markups.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Farmers",
    text: "Every farm operator is reviewed and verified by our admin team before listing any harvest.",
  },
  {
    icon: Leaf,
    title: "Less Food Waste",
    text: "Pre-ordering means harvests are picked for real buyers, reducing waste and returning more to farmers.",
  },
  {
    icon: Truck,
    title: "Harvest-day Freshness",
    text: "Batches are harvested close to your delivery date, so your food reaches you at peak freshness.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <section className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          <Sprout className="size-3.5" />
          About KrishiHaat
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
          Reconnecting Bangladesh with its farmers
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          KrishiHaat is a farm-to-home harvest pre-order platform. We help local
          farmers plan their harvest with real demand, while giving families
          fresh, traceable food directly from the source.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/batches"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            Browse Harvests <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/register?role=operator"
            className="inline-flex h-10 items-center gap-2 rounded-lg border bg-background px-5 text-sm font-semibold hover:bg-muted"
          >
            Join as Operator
          </Link>
        </div>
      </section>

      <section className="mt-14 grid gap-6 md:grid-cols-3">
        {[
          {
            stat: "Direct",
            label: "Farmer to buyer",
            text: "No middlemen in the supply chain",
          },
          {
            stat: "Pre-order",
            label: "Harvest planning",
            text: "Farmers know demand before picking",
          },
          {
            stat: "Secure",
            label: "SSLCommerz payments",
            text: "Safe digital payments with tracking",
          },
        ].map((item) => (
          <div key={item.stat} className="rounded-2xl border bg-card p-6 text-center shadow-sm">
            <p className="text-2xl font-bold text-primary">{item.stat}</p>
            <p className="mt-1 text-sm font-semibold">{item.label}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
          </div>
        ))}
      </section>

      <section className="mt-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            What we stand for
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Four principles guide every harvest listed on KrishiHaat.
          </p>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {VALUES.map((value) => (
            <div key={value.title} className="rounded-2xl border bg-card p-6 shadow-sm">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <value.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold">{value.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {value.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16 rounded-3xl bg-emerald-50 p-8 md:p-12">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
              <Users className="size-4" />
              For Farmers
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight">
              A fair market for your harvest
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Register as a farm operator, wait for a quick admin verification,
              then create harvest batches from active crops. Track buyer orders,
              dispatch on harvest day, and mark delivery — all in one dashboard.
            </p>
            <Link
              href="/register?role=operator"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Start selling <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <h3 className="text-sm font-semibold">How your harvest reaches buyers</h3>
            <ol className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  1
                </span>
                Admin verifies your operator account.
              </li>
              <li className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  2
                </span>
                You add a batch with harvest date, quantity and price.
              </li>
              <li className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  3
                </span>
                Buyers pre-order and pay through SSLCommerz.
              </li>
              <li className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  4
                </span>
                You dispatch and deliver — buyers see updates live.
              </li>
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
