import { SITE_URL, pageSeo } from "@/lib/bite/seo";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search as SearchIcon, SlidersHorizontal, TrendingUp, X } from "lucide-react";
import {
  allMenuItems,
  cuisines,
  restaurants,
  trendingSearches,
  type Restaurant,
} from "@/lib/bite/data";
import { useBite } from "@/lib/bite/store";
import { AppShell, ModeToggle } from "@/components/bite/app-shell";
import { RestaurantRow } from "@/components/bite/restaurant-card";
import { EmptyState, FilterChip, SectionHeading } from "@/components/bite/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type SortKey = "relevance" | "rating" | "eta" | "cost_low" | "cost_high";

const sortLabels: Record<SortKey, string> = {
  relevance: "Relevance",
  rating: "Rating",
  eta: "Delivery time",
  cost_low: "Cost: low to high",
  cost_high: "Cost: high to low",
};

export const Route = createFileRoute("/search")({
  validateSearch: (s: Record<string, unknown>) => ({
    q: typeof s["q"] === "string" ? (s["q"] as string) : "",
  }),
  head: () => ({
    meta: [
      { title: "Search restaurants & dishes — Bite" },
      {
        name: "description",
        content:
          "Search Bite's sample catalogue of restaurants, cuisines and dishes. Filter by rating, cost, delivery time and veg-only.",
      },
      { property: "og:title", content: "Search restaurants & dishes — Bite" },
      {
        property: "og:description",
        content: "Find kitchens by cuisine, rating, cost for two and delivery time.",
      },
      ...pageSeo("/search").meta,
    ],
    links: pageSeo("/search").links,
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Search restaurants & dishes on Bite",
          url: `${SITE_URL}/search`,
          about: "Restaurants, cuisines and dishes available on Bite",
          mainEntity: {
            "@type": "ItemList",
            itemListElement: restaurants.slice(0, 10).map((r, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: `${SITE_URL}/restaurant/${r.id}`,
              name: r.name,
            })),
          },
        }),
      },
    ],
  }),
  component: SearchPage,
});

function matches(r: Restaurant, q: string) {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return (
    r.name.toLowerCase().includes(needle) ||
    r.area.toLowerCase().includes(needle) ||
    r.cuisines.some((c) => c.toLowerCase().includes(needle)) ||
    r.tags.some((t) => t.toLowerCase().includes(needle)) ||
    allMenuItems(r).some((i) => i.name.toLowerCase().includes(needle))
  );
}

function FiltersPanel({
  minRating,
  setMinRating,
  maxCost,
  setMaxCost,
  vegOnly,
  setVegOnly,
  fastOnly,
  setFastOnly,
  offersOnly,
  setOffersOnly,
}: {
  minRating: number;
  setMinRating: (n: number) => void;
  maxCost: number;
  setMaxCost: (n: number) => void;
  vegOnly: boolean;
  setVegOnly: (b: boolean) => void;
  fastOnly: boolean;
  setFastOnly: (b: boolean) => void;
  offersOnly: boolean;
  setOffersOnly: (b: boolean) => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <Label className="text-sm font-bold">Minimum rating: {minRating.toFixed(1)}</Label>
        <Slider
          className="mt-3"
          value={[minRating]}
          min={0}
          max={5}
          step={0.1}
          onValueChange={([v]) => setMinRating(v ?? 0)}
          aria-label="Minimum rating"
        />
      </div>
      <div>
        <Label className="text-sm font-bold">Cost for two up to ₹{maxCost}</Label>
        <Slider
          className="mt-3"
          value={[maxCost]}
          min={200}
          max={2000}
          step={50}
          onValueChange={([v]) => setMaxCost(v ?? 2000)}
          aria-label="Maximum cost for two"
        />
      </div>
      <div className="space-y-3">
        {[
          { id: "veg", label: "Pure veg only", value: vegOnly, set: setVegOnly },
          { id: "fast", label: "Delivery under 30 min", value: fastOnly, set: setFastOnly },
          { id: "offers", label: "Has offers", value: offersOnly, set: setOffersOnly },
        ].map((row) => (
          <div key={row.id} className="flex items-center justify-between gap-3">
            <Label htmlFor={`f-${row.id}`} className="text-sm font-medium">
              {row.label}
            </Label>
            <Switch id={`f-${row.id}`} checked={row.value} onCheckedChange={row.set} />
          </div>
        ))}
      </div>
    </div>
  );
}

function SearchPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate({ from: "/search" });
  const { mode, recentSearches, addRecentSearch, clearRecentSearches } = useBite();

  const [query, setQuery] = useState(q);
  const [sort, setSort] = useState<SortKey>("relevance");
  const [minRating, setMinRating] = useState(0);
  const [maxCost, setMaxCost] = useState(2000);
  const [vegOnly, setVegOnly] = useState(false);
  const [fastOnly, setFastOnly] = useState(false);
  const [offersOnly, setOffersOnly] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const results = useMemo(() => {
    let list = restaurants.filter((r) => r.modes.includes(mode) && matches(r, query));
    list = list.filter(
      (r) =>
        r.rating >= minRating &&
        r.priceForTwo <= maxCost &&
        (!vegOnly || r.pureVeg) &&
        (!fastOnly || r.etaMins <= 30) &&
        (!offersOnly || r.offers.length > 0),
    );
    const sorted = [...list];
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
    if (sort === "eta") sorted.sort((a, b) => a.etaMins - b.etaMins);
    if (sort === "cost_low") sorted.sort((a, b) => a.priceForTwo - b.priceForTwo);
    if (sort === "cost_high") sorted.sort((a, b) => b.priceForTwo - a.priceForTwo);
    return sorted;
  }, [query, mode, sort, minRating, maxCost, vegOnly, fastOnly, offersOnly]);

  const activeFilterCount =
    (minRating > 0 ? 1 : 0) +
    (maxCost < 2000 ? 1 : 0) +
    (vegOnly ? 1 : 0) +
    (fastOnly ? 1 : 0) +
    (offersOnly ? 1 : 0);

  const submit = (value: string) => {
    setQuery(value);
    if (value.trim()) addRecentSearch(value.trim());
    void navigate({ search: { q: value } });
  };

  const filterProps = {
    minRating,
    setMinRating,
    maxCost,
    setMaxCost,
    vegOnly,
    setVegOnly,
    fastOnly,
    setFastOnly,
    offersOnly,
    setOffersOnly,
  };

  return (
    <AppShell>
      <h1 className="text-2xl font-extrabold tracking-tight">Search</h1>

      <form
        role="search"
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit(query);
        }}
      >
        <div className="relative min-w-0 flex-1">
          <SearchIcon
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Restaurant, cuisine or dish"
            aria-label="Search restaurants, cuisines or dishes"
            className="h-11 rounded-xl pl-9 pr-9"
          />
          {query ? (
            <button
              type="button"
              onClick={() => submit("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <Button type="submit" className="h-11 shrink-0 rounded-xl px-4 font-bold sm:px-5">
          <SearchIcon className="h-4 w-4 sm:hidden" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Search</span>
        </Button>
      </form>

      <div className="mt-3 flex items-center justify-between gap-3 md:hidden">
        <ModeToggle />
      </div>

      <div
        aria-label="Filters and sorting"
        className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0"
      >

        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <FilterChip active={activeFilterCount > 0}>
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filters{activeFilterCount ? ` (${activeFilterCount})` : ""}
            </FilterChip>
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-2xl md:max-w-md">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>Narrow results by rating, cost and availability.</SheetDescription>
            </SheetHeader>
            <div className="px-4">
              <FiltersPanel {...filterProps} />
            </div>
            <SheetFooter className="flex-row gap-2">
              <Button
                variant="outline"
                className="flex-1 rounded-lg"
                onClick={() => {
                  setMinRating(0);
                  setMaxCost(2000);
                  setVegOnly(false);
                  setFastOnly(false);
                  setOffersOnly(false);
                }}
              >
                Clear all
              </Button>
              <Button className="flex-1 rounded-lg font-bold" onClick={() => setSheetOpen(false)}>
                Show {results.length} places
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>

        {(Object.keys(sortLabels) as SortKey[]).map((k) => (
          <FilterChip key={k} active={sort === k} onClick={() => setSort(k)}>
            {sortLabels[k]}
          </FilterChip>
        ))}
      </div>

      {!query ? (
        <div className="mt-6 space-y-6">
          {recentSearches.length ? (
            <section>
              <SectionHeading
                title="Recent searches"
                action={
                  <button
                    type="button"
                    onClick={clearRecentSearches}
                    className="text-sm font-semibold text-primary"
                  >
                    Clear
                  </button>
                }
              />
              <ul className="flex flex-wrap gap-2">
                {recentSearches.map((r) => (
                  <li key={r}>
                    <FilterChip onClick={() => submit(r)}>{r}</FilterChip>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section>
            <SectionHeading title="Trending searches" />
            <ul className="flex flex-wrap gap-2">
              {trendingSearches.map((t) => (
                <li key={t}>
                  <FilterChip onClick={() => submit(t)}>
                    <TrendingUp className="h-4 w-4" aria-hidden="true" />
                    {t}
                  </FilterChip>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <SectionHeading title="Browse cuisines" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {cuisines.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => submit(c.name)}
                  className="overflow-hidden rounded-xl border border-border bg-card text-left"
                >
                  <img
                    src={c.image}
                    alt=""
                    width={800}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    className="h-24 w-full object-cover"
                  />
                  <span className="block p-2.5 text-sm font-semibold">{c.name}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      <section className="mt-6" aria-live="polite">
        {query ? (
          <SectionHeading
            title={`${results.length} ${results.length === 1 ? "result" : "results"} for "${query}"`}
          />
        ) : (
          <SectionHeading title={`All ${mode === "delivery" ? "delivery" : "dining"} places`} />
        )}

        {results.length === 0 ? (
          <EmptyState
            icon={SearchIcon}
            title="No places match that"
            description="Try a different dish, relax the filters, or switch between Delivery and Dining Out."
            action={
              <Button
                className="rounded-lg"
                onClick={() => {
                  setMinRating(0);
                  setMaxCost(2000);
                  setVegOnly(false);
                  setFastOnly(false);
                  setOffersOnly(false);
                  submit("");
                }}
              >
                Reset search
              </Button>
            }
          />
        ) : (
          <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {results.map((r) => (
              <li key={r.id}>
                <RestaurantRow restaurant={r} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </AppShell>
  );
}
