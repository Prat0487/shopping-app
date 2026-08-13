import { pageSeo } from "@/lib/bite/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Percent, Tag } from "lucide-react";
import { formatINR, restaurants } from "@/lib/bite/data";
import { useBite } from "@/lib/bite/store";
import { AppShell } from "@/components/bite/app-shell";
import { EmptyState, RatingBadge } from "@/components/bite/primitives";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/offers")({
  head: () => ({
    meta: [
      { title: "Food offers & coupons — Bite" },
      {
        name: "description",
        content: "Every running deal across Bite's sample restaurants, with coupon codes and conditions.",
      },
      { property: "og:title", content: "Food offers & coupons — Bite" },
      { property: "og:description", content: "Discounts, free delivery and coupon codes in one list." },
      ...pageSeo("/offers").meta,
    ],
    links: pageSeo("/offers").links,
  }),
  component: OffersPage,
});

function OffersPage() {
  const { mode } = useBite();
  const list = restaurants.filter((r) => r.modes.includes(mode) && r.offers.length > 0);

  return (
    <AppShell>
      <h1 className="text-2xl font-extrabold tracking-tight">Offers</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Coupons apply automatically at checkout when you pick them in the cart.
      </p>

      {list.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Tag}
            title="No offers in this mode"
            description="Switch between Delivery and Dining Out to see other running deals."
            action={
              <Button asChild className="rounded-lg">
                <Link to="/">Back to discovery</Link>
              </Button>
            }
          />
        </div>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {list.map((r) => (
            <li key={r.id} className="overflow-hidden rounded-xl border border-border bg-card">
              <Link to="/restaurant/$restaurantId" params={{ restaurantId: r.id }} className="flex gap-3 p-3">
                <img
                  src={r.image}
                  alt=""
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="h-20 w-20 shrink-0 rounded-lg object-cover"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className="truncate text-base font-bold">{r.name}</span>
                    <RatingBadge rating={r.rating} />
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                    {r.cuisines.join(", ")} · {formatINR(r.priceForTwo)} for two
                  </span>
                </span>
              </Link>
              <ul className="border-t border-dashed border-border">
                {r.offers.map((o) => (
                  <li key={o.label} className="flex items-start gap-2 px-3 py-2.5">
                    <Percent className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-primary">{o.label}</span>
                      <span className="block text-xs text-muted-foreground">
                        {o.detail}
                        {o.code ? ` · Code ${o.code}` : ""}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}
