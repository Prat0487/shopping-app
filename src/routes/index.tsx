import { OG_IMAGE, SITE_URL, pageSeo } from "@/lib/bite/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Percent, Star, UtensilsCrossed } from "lucide-react";
import { collections, cuisines, formatINR, restaurants } from "@/lib/bite/data";
import { useBite } from "@/lib/bite/store";
import { AppShell, ModeToggle, SearchEntry } from "@/components/bite/app-shell";
import { RestaurantCard } from "@/components/bite/restaurant-card";
import { EmptyState, SectionHeading } from "@/components/bite/primitives";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bite — Order food & discover restaurants near you" },
      {
        name: "description",
        content:
          "Browse top-rated restaurants, fast delivery kitchens and dining offers across Indian cities. Sample data demo.",
      },
      { property: "og:title", content: "Bite — Order food & discover restaurants near you" },
      {
        property: "og:description",
        content: "Delivery and dining out discovery with menus, offers and order tracking.",
      },
      ...pageSeo("/").meta,
    ],
    links: pageSeo("/").links,
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              name: "Bite",
              url: SITE_URL,
              logo: OG_IMAGE,
            },
            {
              "@type": "WebSite",
              name: "Bite",
              url: SITE_URL,
              potentialAction: {
                "@type": "SearchAction",
                target: `${SITE_URL}/search?q={search_term_string}`,
                "query-input": "required name=search_term_string",
              },
            },
          ],
        }),
      },
    ],
  }),
  component: HomePage,
});

function CategoryScroller() {
  return (
    <nav aria-label="Cuisines" className="-mx-4 md:mx-0">
      <ul className="no-scrollbar flex gap-4 overflow-x-auto px-4 pb-1 md:px-0">
        {cuisines.map((c) => (
          <li key={c.id} className="shrink-0">
            <Link
              to="/search"
              search={{ q: c.name }}
              className="flex w-[76px] flex-col items-center gap-2 text-center"
            >
              <img
                src={c.image}
                alt=""
                width={800}
                height={600}
                loading="lazy"
                decoding="async"
                className="h-[76px] w-[76px] rounded-full border border-border object-cover"
              />
              <span className="text-xs font-semibold leading-tight">{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Rail({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle?: string;
  items: typeof restaurants;
}) {
  if (items.length === 0) return null;
  return (
    <section className="mt-8">
      <SectionHeading
        title={title}
        action={
          <Link
            to="/search"
            search={{ q: "" }}
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary"
          >
            See all <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />
      {subtitle ? <p className="-mt-2 mb-3 text-sm text-muted-foreground">{subtitle}</p> : null}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.slice(0, 6).map((r) => (
          <RestaurantCard key={r.id} restaurant={r} />
        ))}
      </div>
    </section>
  );
}

function HomePage() {
  const { mode, location, orders, hydrated } = useBite();

  const area = location.split(",")[0];
  const available = restaurants.filter((r) => r.modes.includes(mode));
  const topRated = [...available].sort((a, b) => b.rating - a.rating);
  const fast = [...available].filter((r) => r.etaMins <= 30).sort((a, b) => a.etaMins - b.etaMins);
  const nearby = [...available].sort((a, b) => a.distanceKm - b.distanceKm);
  const withOffers = available.filter((r) => r.offers.length > 0);
  const activeOrder = orders.find((o) => o.status !== "delivered" && o.status !== "cancelled");

  return (
    <AppShell>
      <div className="lg:hidden">
        <div className="md:hidden">
          <SearchEntry />
        </div>
        <div className="mt-3 flex justify-center md:mt-0 md:justify-start">
          <ModeToggle className="w-full max-w-xs justify-center md:w-auto" />
        </div>
      </div>


      <header className="mt-5">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {mode === "delivery" ? `Food delivered to ${area}` : `Dining out in ${area}`}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {mode === "delivery"
            ? "Menus, offers and ETAs from kitchens around you."
            : "Book a table, browse menus and check price for two."}
        </p>
      </header>

      {hydrated && activeOrder ? (
        <Link
          to="/orders"
          className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-primary bg-primary-soft p-3"
        >
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-primary">{activeOrder.etaText}</span>
            <span className="block truncate text-xs text-muted-foreground">
              Order {activeOrder.id} · track live status
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        </Link>
      ) : null}

      <section className="mt-6">
        <SectionHeading title="What's on your mind?" />
        <CategoryScroller />
      </section>

      <section className="mt-8">
        <SectionHeading title="Collections" />
        <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-2 md:px-0 lg:grid-cols-4">
          {collections.map((c) => (
            <Link
              key={c.id}
              to="/search"
              search={{ q: c.title.split(",")[0] as string }}
              className="relative w-56 shrink-0 overflow-hidden rounded-xl border border-border md:w-auto"
            >
              <img
                src={c.image}
                alt=""
                width={800}
                height={600}
                loading="lazy"
                decoding="async"
                className="h-32 w-full object-cover"
              />
              <span className="block bg-card p-3">
                <span className="block text-sm font-bold">{c.title}</span>
                <span className="block text-xs text-muted-foreground">{c.subtitle}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-label="Quick filters" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[
          { icon: Star, label: "Top rated", hint: `${topRated.length} places`, q: "" },
          { icon: Clock, label: "Under 30 min", hint: `${fast.length} kitchens`, q: "" },
          { icon: Percent, label: "Offers", hint: `${withOffers.length} deals`, q: "" },
        ].map((s) => (
          <Link
            key={s.label}
            to="/search"
            search={{ q: s.q }}
            className="rounded-xl border border-border bg-card p-3 transition-colors hover:bg-muted"
          >
            <s.icon className="h-4.5 w-4.5 text-primary" aria-hidden="true" />
            <p className="mt-2 text-sm font-bold leading-tight">{s.label}</p>
            <p className="text-xs text-muted-foreground">{s.hint}</p>
          </Link>
        ))}
      </section>


      <Rail title="Top rated near you" items={topRated} />
      {mode === "delivery" ? (
        <Rail title="Fast delivery" subtitle="Reaching you in 30 minutes or less" items={fast} />
      ) : (
        <Rail title="Closest to you" subtitle="Walkable, or a short ride away" items={nearby} />
      )}
      <Rail title="Great for dinner" items={nearby.filter((r) => r.priceForTwo >= 500)} />
      <Rail title="Offers you can use" items={withOffers} />

      {available.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={UtensilsCrossed}
            title="Nothing available in this mode"
            description="Try switching between Delivery and Dining Out to see more places."
            action={
              <Button asChild className="rounded-lg">
                <Link to="/search" search={{ q: "" }}>
                  Browse all restaurants
                </Link>
              </Button>
            }
          />
        </div>
      ) : null}

      <section className="mt-10 rounded-xl border border-border bg-card p-4">
        <h2 className="text-base font-bold">Popular cuisines in {area}</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {cuisines.map((c) => (
            <li key={c.id}>
              <Link
                to="/search"
                search={{ q: c.name }}
                className="inline-flex min-h-9 items-center rounded-full border border-border px-3.5 text-sm font-medium hover:bg-muted"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted-foreground">
          Average price for two across listed places:{" "}
          {formatINR(
            Math.round(available.reduce((s, r) => s + r.priceForTwo, 0) / Math.max(1, available.length)),
          )}
          . Sample data — no live availability.
        </p>
      </section>
    </AppShell>
  );
}
