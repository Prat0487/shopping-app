import { pageSeo } from "@/lib/bite/seo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { BadgePercent, ShoppingBag, Wallet } from "lucide-react";
import { toast } from "sonner";
import { formatINR, getRestaurant } from "@/lib/bite/data";
import { useBite } from "@/lib/bite/store";
import { AppShell } from "@/components/bite/app-shell";
import { EmptyState, VegNonVegMarker } from "@/components/bite/primitives";
import { QuantityStepper } from "@/components/bite/quantity-stepper";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your cart — Bite" },
      {
        name: "description",
        content: "Review your Bite order, adjust quantities, apply an offer and see the bill breakdown.",
      },
      { property: "og:title", content: "Your cart — Bite" },
      { property: "og:description", content: "Order summary, offers and bill details before checkout." },
      ...pageSeo("/cart").meta,
    ],
    links: pageSeo("/cart").links,
  }),
  component: CartPage,
});

function CartPage() {
  const navigate = useNavigate();
  const {
    summary,
    setQty,
    clearCart,
    appliedOffer,
    applyOffer,
    placeOrder,
    addresses,
    mode,
    hydrated,
  } = useBite();
  const [placing, setPlacing] = useState(false);

  const restaurant = summary.restaurantId ? getRestaurant(summary.restaurantId) : undefined;
  const address = addresses.find((a) => a.isDefault) ?? addresses[0];
  const offers = restaurant?.offers.filter((o) => o.code) ?? [];

  if (hydrated && summary.lines.length === 0) {
    return (
      <AppShell>
        <h1 className="mb-4 text-2xl font-extrabold tracking-tight">Your cart</h1>
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Add dishes from any restaurant and they'll show up here with the full bill breakdown."
          action={
            <Button asChild className="rounded-lg font-bold">
              <Link to="/">Browse restaurants</Link>
            </Button>
          }
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <h1 className="text-2xl font-extrabold tracking-tight">Your cart</h1>
      {restaurant ? (
        <p className="mt-1 text-sm text-muted-foreground">
          From{" "}
          <Link
            to="/restaurant/$restaurantId"
            params={{ restaurantId: restaurant.id }}
            className="font-semibold text-foreground underline underline-offset-2"
          >
            {restaurant.name}
          </Link>{" "}
          · {restaurant.area}
        </p>
      ) : null}

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-base font-bold">Items</h2>
            <ul className="mt-2 divide-y divide-border">
              {summary.lines.map(({ line, name, price, veg }) => (
                <li key={line.itemId} className="flex items-center gap-3 py-3">
                  <VegNonVegMarker veg={veg} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{name}</p>
                    <p className="text-xs text-muted-foreground tabular-nums">{formatINR(price)} each</p>
                  </div>
                  <QuantityStepper
                    qty={line.qty}
                    label={name}
                    onAdd={() => setQty(line.itemId, 1)}
                    onIncrement={() => setQty(line.itemId, line.qty + 1)}
                    onDecrement={() => setQty(line.itemId, line.qty - 1)}
                    className="w-[96px]"
                  />
                  <p className="w-16 shrink-0 text-right text-sm font-bold tabular-nums">
                    {formatINR(price * line.qty)}
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" className="rounded-lg" onClick={clearCart}>
                Clear cart
              </Button>
              {restaurant ? (
                <Button asChild variant="ghost" size="sm" className="rounded-lg">
                  <Link to="/restaurant/$restaurantId" params={{ restaurantId: restaurant.id }}>
                    Add more items
                  </Link>
                </Button>
              ) : null}
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="inline-flex items-center gap-2 text-base font-bold">
              <BadgePercent className="h-4.5 w-4.5 text-primary" aria-hidden="true" />
              Offers
            </h2>
            {offers.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No coupons available at this restaurant.</p>
            ) : (
              <RadioGroup
                className="mt-3 gap-2"
                value={appliedOffer ?? "none"}
                onValueChange={(v) => applyOffer(v === "none" ? null : v)}
              >
                {offers.map((o) => (
                  <label
                    key={o.code}
                    htmlFor={`offer-${o.code}`}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-lg border p-3",
                      appliedOffer === o.code ? "border-primary bg-primary-soft" : "border-border",
                    )}
                  >
                    <RadioGroupItem id={`offer-${o.code}`} value={o.code as string} className="mt-0.5" />
                    <span className="min-w-0">
                      <span className="block text-sm font-bold">{o.label}</span>
                      <span className="block text-xs text-muted-foreground">{o.detail}</span>
                    </span>
                  </label>
                ))}
                <label
                  htmlFor="offer-none"
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3"
                >
                  <RadioGroupItem id="offer-none" value="none" />
                  <span className="text-sm font-medium">No offer</span>
                </label>
              </RadioGroup>
            )}
          </section>

          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-base font-bold">
              {mode === "dining" ? "Dining at" : "Deliver to"}
            </h2>
            {address ? (
              <p className="mt-1 text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{address.label}</span> · {address.line},{" "}
                {address.area}
              </p>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">No address saved yet.</p>
            )}
            <Button asChild variant="outline" size="sm" className="mt-3 rounded-lg">
              <Link to="/profile">Manage addresses</Link>
            </Button>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-base font-bold">Bill details</h2>
            <dl className="mt-3 space-y-2 text-sm">
              {[
                { k: "Item total", v: formatINR(summary.itemTotal) },
                {
                  k: mode === "dining" ? "Service" : "Delivery fee",
                  v: summary.deliveryFee ? formatINR(summary.deliveryFee) : "Free",
                },
                { k: "Taxes (5%)", v: formatINR(summary.taxes) },
              ].map((row) => (
                <div key={row.k} className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">{row.k}</dt>
                  <dd className="font-medium tabular-nums">{row.v}</dd>
                </div>
              ))}
              {summary.discount > 0 ? (
                <div className="flex justify-between gap-3 text-rating-good">
                  <dt>Offer discount</dt>
                  <dd className="font-semibold tabular-nums">-{formatINR(summary.discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-3 border-t border-border pt-3 text-base font-extrabold">
                <dt>To pay</dt>
                <dd className="tabular-nums">{formatINR(summary.total)}</dd>
              </div>
            </dl>

            <Button
              className="mt-4 h-12 w-full rounded-xl text-base font-bold"
              disabled={placing}
              onClick={() => {
                setPlacing(true);
                const id = placeOrder();
                if (id) {
                  toast.success(`Order ${id} placed`);
                  void navigate({ to: "/orders" });
                } else {
                  toast.error("Could not place this order");
                }
                setPlacing(false);
              }}
            >
              <Wallet className="h-5 w-5" aria-hidden="true" />
              {placing ? "Placing order…" : `Pay ${formatINR(summary.total)}`}
            </Button>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Demo checkout — no payment is processed and no order is sent to a restaurant.
            </p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
