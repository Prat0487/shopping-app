import { pageSeo } from "@/lib/bite/seo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Bike, Check, ChefHat, PackageCheck, Receipt, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import {
  formatINR,
  getRestaurant,
  orderStatusFlow,
  orderStatusLabel,
  type Order,
  type OrderStatus,
} from "@/lib/bite/data";
import { useBite } from "@/lib/bite/store";
import { AppShell } from "@/components/bite/app-shell";
import { EmptyState, VegNonVegMarker } from "@/components/bite/primitives";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "Your orders & tracking — Bite" },
      {
        name: "description",
        content: "Track the status of current Bite orders and reorder past favourites in a tap.",
      },
      { property: "og:title", content: "Your orders & tracking — Bite" },
      { property: "og:description", content: "Order timeline, bill details and one-tap reorder." },
      ...pageSeo("/orders").meta,
    ],
    links: pageSeo("/orders").links,
  }),
  component: OrdersPage,
});

const statusIcon: Record<OrderStatus, typeof Check> = {
  placed: Check,
  preparing: ChefHat,
  on_the_way: Bike,
  delivered: PackageCheck,
  cancelled: RotateCcw,
};

function OrderStatusTimeline({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <p className="rounded-lg bg-muted px-3 py-2 text-sm font-semibold text-muted-foreground">
        This order was cancelled.
      </p>
    );
  }
  const currentIndex = orderStatusFlow.indexOf(status);
  return (
    <ol className="space-y-0">
      {orderStatusFlow.map((s, i) => {
        const done = i <= currentIndex;
        const Icon = statusIcon[s];
        return (
          <li key={s} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "grid h-7 w-7 shrink-0 place-items-center rounded-full border",
                  done ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground",
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              {i < orderStatusFlow.length - 1 ? (
                <span className={cn("h-8 w-px", i < currentIndex ? "bg-primary" : "bg-border")} />
              ) : null}
            </div>
            <p
              className={cn(
                "pt-1 text-sm",
                done ? "font-semibold text-foreground" : "text-muted-foreground",
                i === currentIndex && "text-primary",
              )}
            >
              {orderStatusLabel[s]}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

function OrderCard({ order, active }: { order: Order; active: boolean }) {
  const { reorder } = useBite();
  const navigate = useNavigate();
  const restaurant = getRestaurant(order.restaurantId);
  const placed = new Date(order.placedAt);

  return (
    <article className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-start gap-3 border-b border-border p-4">
        {restaurant ? (
          <img
            src={restaurant.image}
            alt=""
            width={800}
            height={600}
            loading="lazy"
            decoding="async"
            className="h-14 w-14 shrink-0 rounded-lg object-cover"
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-bold">
            {restaurant ? (
              <Link to="/restaurant/$restaurantId" params={{ restaurantId: order.restaurantId }}>
                {restaurant.name}
              </Link>
            ) : (
              "Restaurant"
            )}
          </h3>
          <p className="truncate text-xs text-muted-foreground">
            {order.id} ·{" "}
            {placed.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} ·{" "}
            {order.mode === "dining" ? "Dining out" : "Delivery"}
          </p>
        </div>
        <p className="shrink-0 text-sm font-extrabold tabular-nums">{formatINR(order.total)}</p>
      </div>

      <div className="p-4">
        {active ? (
          <>
            <p className="mb-3 text-sm font-bold text-primary">{order.etaText}</p>
            <OrderStatusTimeline status={order.status} />
            {order.rider ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Delivery partner: <span className="font-semibold text-foreground">{order.rider}</span>
              </p>
            ) : null}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">{order.etaText}</p>
        )}

        <ul className="mt-4 space-y-1.5">
          {order.items.map((i) => (
            <li key={i.itemId} className="flex items-center gap-2 text-sm">
              <VegNonVegMarker veg={i.veg} />
              <span className="min-w-0 flex-1 truncate">
                {i.name} × {i.qty}
              </span>
              <span className="tabular-nums text-muted-foreground">{formatINR(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
          <Button
            variant="outline"
            size="sm"
            className="rounded-lg font-semibold"
            onClick={() => {
              reorder(order.id);
              toast.success("Items added to your cart");
              void navigate({ to: "/cart" });
            }}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reorder
          </Button>
          {restaurant ? (
            <Button asChild variant="ghost" size="sm" className="rounded-lg">
              <Link to="/restaurant/$restaurantId" params={{ restaurantId: restaurant.id }}>
                View menu
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function OrdersPage() {
  const { orders, hydrated } = useBite();
  const active = orders.filter((o) => o.status !== "delivered" && o.status !== "cancelled");
  const past = orders.filter((o) => o.status === "delivered" || o.status === "cancelled");

  return (
    <AppShell>
      <h1 className="text-2xl font-extrabold tracking-tight">Orders</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Status updates are simulated for this demo — no live restaurant connection.
      </p>

      {hydrated && orders.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Receipt}
            title="No orders yet"
            description="Once you place an order it will show up here with a live-style status timeline."
            action={
              <Button asChild className="rounded-lg font-bold">
                <Link to="/">Order something</Link>
              </Button>
            }
          />
        </div>
      ) : null}

      {active.length ? (
        <section className="mt-6">
          <h2 className="mb-3 text-lg font-bold">In progress</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {active.map((o) => (
              <OrderCard key={o.id} order={o} active />
            ))}
          </div>
        </section>
      ) : null}

      {past.length ? (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-bold">Past orders</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {past.map((o) => (
              <OrderCard key={o.id} order={o} active={false} />
            ))}
          </div>
        </section>
      ) : null}
    </AppShell>
  );
}
