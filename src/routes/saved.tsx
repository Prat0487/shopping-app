import { pageSeo } from "@/lib/bite/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { getRestaurant } from "@/lib/bite/data";
import { useBite } from "@/lib/bite/store";
import { AppShell } from "@/components/bite/app-shell";
import { RestaurantCard } from "@/components/bite/restaurant-card";
import { CardSkeletonGrid, EmptyState } from "@/components/bite/primitives";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "Saved restaurants — Bite" },
      {
        name: "description",
        content: "Your favourite kitchens on Bite, saved on this device for quick reordering.",
      },
      { property: "og:title", content: "Saved restaurants — Bite" },
      { property: "og:description", content: "Quick access to the places you keep coming back to." },
      ...pageSeo("/saved").meta,
    ],
    links: pageSeo("/saved").links,
  }),
  component: SavedPage,
});

function SavedPage() {
  const { favourites, hydrated } = useBite();
  const list = favourites.map((id) => getRestaurant(id)).filter(Boolean);

  return (
    <AppShell>
      <h1 className="text-2xl font-extrabold tracking-tight">Saved</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {list.length} {list.length === 1 ? "place" : "places"} saved on this device.
      </p>

      <div className="mt-5">
        {!hydrated ? (
          <CardSkeletonGrid count={3} />
        ) : list.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Nothing saved yet"
            description="Tap the heart on any restaurant to keep it here for later."
            action={
              <Button asChild className="rounded-lg font-bold">
                <Link to="/">Find places to eat</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((r) => (
              <RestaurantCard key={r!.id} restaurant={r!} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
