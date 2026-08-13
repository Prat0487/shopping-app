import { OG_IMAGE, SITE_URL, pageSeo } from "@/lib/bite/seo";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Clock,
  Heart,
  MapPin,
  Percent,
  Share2,
  Star,
  Utensils,
} from "lucide-react";
import { toast } from "sonner";
import { formatINR, getRestaurant } from "@/lib/bite/data";
import { useBite } from "@/lib/bite/store";
import { AppShell } from "@/components/bite/app-shell";
import { FoodItemCard } from "@/components/bite/food-item-card";
import { FilterChip, OfferBadge, RatingBadge } from "@/components/bite/primitives";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/restaurant/$restaurantId")({
  loader: ({ params }) => {
    const restaurant = getRestaurant(params.restaurantId);
    if (!restaurant) throw notFound();
    return { restaurant };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Restaurant unavailable — Bite" }, { name: "robots", content: "noindex" }] };
    }
    const r = loaderData.restaurant;
    const description = `${r.cuisines.join(", ")} in ${r.area}. ${r.rating.toFixed(1)} rated, ${formatINR(
      r.priceForTwo,
    )} for two. Browse the menu and order on Bite.`;
    const seo = pageSeo(`/restaurant/${r.id}`);
    return {
      meta: [
        { title: `${r.name} — ${r.cuisines[0]} in ${r.area} | Bite` },
        { name: "description", content: description },
        { property: "og:title", content: `${r.name} — ${r.cuisines[0]} in ${r.area}` },
        { property: "og:description", content: description },
        { property: "og:type", content: "restaurant.restaurant" },
        ...seo.meta,
      ],
      links: seo.links,
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Restaurant",
            name: r.name,
            image: OG_IMAGE,
            url: `${SITE_URL}/restaurant/${r.id}`,
            servesCuisine: r.cuisines,
            priceRange: "₹₹",
            description: r.about,
            address: { "@type": "PostalAddress", addressLocality: r.area, addressCountry: "IN" },
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: r.rating,
              reviewCount: r.ratingCount,
              bestRating: 5,
            },
          }),
        },
      ],
    };
  },
  component: RestaurantPage,
});

function RestaurantPage() {
  const { restaurant } = Route.useLoaderData();
  const { mode, summary, qtyOf, addToCart, setQty, forceAddToCart, isFavourite, toggleFavourite, preferences } =
    useBite();

  const [pending, setPending] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>("all");
  const [vegOnly, setVegOnly] = useState(preferences.vegOnly);
  const saved = isFavourite(restaurant.id);

  const otherRestaurantName = summary.restaurantId ? getRestaurant(summary.restaurantId)?.name : null;

  const handleAdd = (itemId: string) => {
    const result = addToCart(restaurant.id, itemId);
    if (result === "conflict") setPending(itemId);
  };

  const sections = restaurant.menu
    .map((s) => ({
      ...s,
      items: vegOnly ? s.items.filter((i) => i.veg) : s.items,
    }))
    .filter((s) => s.items.length > 0)
    .filter((s) => activeSection === "all" || s.id === activeSection);

  return (
    <AppShell>
      <nav aria-label="Breadcrumb" className="mb-3">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to discovery
        </Link>
      </nav>

      <header className="overflow-hidden rounded-xl border border-border bg-card">
        <img
          src={restaurant.image}
          alt={`${restaurant.cuisines.join(", ")} served at ${restaurant.name}`}
          width={800}
          height={600}
          decoding="async"
          className="h-44 w-full object-cover sm:h-64"
        />
        <div className="p-4">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-extrabold tracking-tight">{restaurant.name}</h1>
              <p className="mt-1 truncate text-sm text-muted-foreground">
                {restaurant.cuisines.join(", ")} · {restaurant.area}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">Open till {restaurant.openTill}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <motion.button
                type="button"
                whileTap={{ scale: 0.86 }}
                aria-pressed={saved}
                aria-label={saved ? "Remove from favourites" : "Save to favourites"}
                onClick={() => {
                  const added = toggleFavourite(restaurant.id);
                  toast[added ? "success" : "message"](added ? "Saved to favourites" : "Removed");
                }}
                className="grid h-11 w-11 place-items-center rounded-full border border-border"
              >
                <Heart className={cn("h-5 w-5", saved && "fill-primary text-primary")} aria-hidden="true" />
              </motion.button>
              <button
                type="button"
                aria-label="Copy link to this restaurant"
                onClick={() => {
                  void navigator.clipboard?.writeText(window.location.href);
                  toast.success("Link copied");
                }}
                className="grid h-11 w-11 place-items-center rounded-full border border-border"
              >
                <Share2 className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-3 text-sm">
            <RatingBadge rating={restaurant.rating} count={restaurant.ratingCount} size="md" />
            <span className="inline-flex items-center gap-1.5 text-muted-foreground tabular-nums">
              <Clock className="h-4 w-4" aria-hidden="true" />
              {restaurant.etaMins} min
            </span>
            <span className="inline-flex items-center gap-1.5 text-muted-foreground tabular-nums">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {restaurant.distanceKm} km
            </span>
            <span className="inline-flex items-center gap-1.5 text-muted-foreground tabular-nums">
              <Utensils className="h-4 w-4" aria-hidden="true" />
              {formatINR(restaurant.priceForTwo)} for two
            </span>
          </div>

          <p className="mt-3 text-sm text-muted-foreground">{restaurant.about}</p>
        </div>
      </header>

      {restaurant.offers.length ? (
        <section className="mt-4">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
            Deals for you
          </h2>
          <ul className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
            {restaurant.offers.map((o) => (
              <li
                key={o.label}
                className="w-64 shrink-0 rounded-xl border border-dashed border-primary/40 bg-primary-soft p-3"
              >
                <p className="inline-flex items-center gap-1.5 text-sm font-bold text-primary">
                  <Percent className="h-4 w-4" aria-hidden="true" />
                  {o.label}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{o.detail}</p>
                {o.code ? (
                  <p className="mt-2 text-xs font-semibold uppercase tracking-wide">Code {o.code}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {mode === "dining" ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">
            Dining out mode — pre-order dishes and request a table at the venue.
          </p>
          <Button
            className="rounded-lg font-bold"
            onClick={() => toast.success("Table request noted for your next visit")}
          >
            Request a table
          </Button>
        </div>
      ) : null}

      <div className="no-scrollbar sticky top-14 z-20 -mx-4 mt-6 flex gap-2 overflow-x-auto bg-surface px-4 py-2 md:top-16 md:mx-0 md:px-0">
        <FilterChip active={activeSection === "all"} onClick={() => setActiveSection("all")}>
          Full menu
        </FilterChip>
        {restaurant.menu.map((s) => (
          <FilterChip key={s.id} active={activeSection === s.id} onClick={() => setActiveSection(s.id)}>
            {s.title}
          </FilterChip>
        ))}
        <FilterChip active={vegOnly} onClick={() => setVegOnly(!vegOnly)}>
          <span className="grid h-4 w-4 place-items-center rounded-[3px] border border-veg">
            <span className="block h-2 w-2 rounded-full bg-veg" />
          </span>
          Veg only
        </FilterChip>
      </div>

      {sections.length === 0 ? (
        <p className="mt-8 rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
          No vegetarian dishes in this section. Turn off the veg filter to see everything.
        </p>
      ) : (
        sections.map((section) => (
          <section key={section.id} className="mt-6 max-w-3xl">
            <h2 className="text-lg font-bold">
              {section.title}{" "}
              <span className="text-sm font-medium text-muted-foreground tabular-nums">
                ({section.items.length})
              </span>
            </h2>
            <div className="mt-2 rounded-xl border border-border bg-card px-4">

              {section.items.map((item) => (
                <FoodItemCard
                  key={item.id}
                  item={item}
                  qty={qtyOf(item.id)}
                  onAdd={() => handleAdd(item.id)}
                  onIncrement={() => setQty(item.id, qtyOf(item.id) + 1)}
                  onDecrement={() => setQty(item.id, qtyOf(item.id) - 1)}
                  fallbackImage={restaurant.image}
                />
              ))}
            </div>
          </section>
        ))
      )}

      <p className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Star className="h-3.5 w-3.5" aria-hidden="true" />
        Menu, prices and ratings are sample data for this demo.
      </p>

      {summary.count > 0 ? <div className="h-16 md:h-0" aria-hidden="true" /> : null}

      <AlertDialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Start a new order?</AlertDialogTitle>
            <AlertDialogDescription>
              Your cart has items from {otherRestaurantName}. Adding this dish will clear that cart.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep current cart</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pending) forceAddToCart(restaurant.id, pending);
                setPending(null);
              }}
            >
              Clear and add
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
