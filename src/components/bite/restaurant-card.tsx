import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Clock, Heart, MapPin } from "lucide-react";
import { toast } from "sonner";
import { formatINR, type Restaurant } from "@/lib/bite/data";
import { useBite } from "@/lib/bite/store";
import { cn } from "@/lib/utils";
import { OfferBadge, RatingBadge } from "./primitives";

function FavouriteButton({ restaurant }: { restaurant: Restaurant }) {
  const { isFavourite, toggleFavourite } = useBite();
  const saved = isFavourite(restaurant.id);
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.86 }}
      aria-label={saved ? `Remove ${restaurant.name} from favourites` : `Save ${restaurant.name} to favourites`}
      aria-pressed={saved}
      onClick={(e) => {
        e.preventDefault();
        const added = toggleFavourite(restaurant.id);
        toast[added ? "success" : "message"](added ? "Saved to favourites" : "Removed from favourites");
      }}
      className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-background/90 text-muted-foreground shadow-card transition-colors hover:text-primary"
    >
      <Heart className={cn("h-[18px] w-[18px]", saved && "fill-primary text-primary")} aria-hidden="true" />
    </motion.button>
  );
}

export function RestaurantCard({
  restaurant,
  priority,
}: {
  restaurant: Restaurant;
  priority?: boolean;
}) {
  const { mode } = useBite();
  const offer = restaurant.offers[0];

  return (
    <article className="group relative overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-raised">
      <div className="relative">
        <Link
          to="/restaurant/$restaurantId"
          params={{ restaurantId: restaurant.id }}
          className="block focus-visible:outline-none"
        >
          <img
            src={restaurant.image}
            alt={`${restaurant.cuisines[0]} dishes at ${restaurant.name}`}
            width={800}
            height={600}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="aspect-[4/3] w-full object-cover"
          />
          {offer ? (
            <span className="absolute bottom-2 left-2 rounded-md bg-primary px-2 py-1 text-xs font-bold text-primary-foreground">
              {offer.label}
            </span>
          ) : null}
        </Link>
        <FavouriteButton restaurant={restaurant} />
      </div>

      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 truncate text-base font-bold">
            <Link
              to="/restaurant/$restaurantId"
              params={{ restaurantId: restaurant.id }}
              className="after:absolute after:inset-0 after:content-['']"
            >
              {restaurant.name}
            </Link>
          </h3>
          <RatingBadge rating={restaurant.rating} className="shrink-0" />
        </div>

        <p className="mt-1 truncate text-sm text-muted-foreground">
          {restaurant.cuisines.join(", ")}
        </p>

        <div className="mt-2 flex items-center gap-3 text-sm text-muted-foreground tabular-nums">
          {mode === "delivery" ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {restaurant.etaMins} min
            </span>
          ) : (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {restaurant.distanceKm} km
            </span>
          )}
          <span aria-hidden="true">·</span>
          <span>{formatINR(restaurant.priceForTwo)} for two</span>
        </div>
      </div>
    </article>
  );
}

export function RestaurantRow({ restaurant }: { restaurant: Restaurant }) {
  const { mode } = useBite();
  return (
    <article className="relative flex gap-3 rounded-xl border border-border bg-card p-3 transition-shadow hover:shadow-raised">
      <img
        src={restaurant.image}
        alt={`${restaurant.cuisines[0]} at ${restaurant.name}`}
        width={800}
        height={600}
        loading="lazy"
        decoding="async"
        className="h-24 w-24 shrink-0 rounded-lg object-cover sm:h-28 sm:w-28"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 truncate text-base font-bold">
            <Link
              to="/restaurant/$restaurantId"
              params={{ restaurantId: restaurant.id }}
              className="after:absolute after:inset-0 after:content-['']"
            >
              {restaurant.name}
            </Link>
          </h3>
          <RatingBadge rating={restaurant.rating} count={restaurant.ratingCount} className="shrink-0" />
        </div>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">{restaurant.cuisines.join(", ")}</p>
        <p className="mt-1 text-sm text-muted-foreground tabular-nums">
          {mode === "delivery" ? `${restaurant.etaMins} min` : `${restaurant.distanceKm} km · ${restaurant.area}`} ·{" "}
          {formatINR(restaurant.priceForTwo)} for two
        </p>
        {restaurant.offers[0] ? (
          <OfferBadge label={restaurant.offers[0].label} className="mt-2" />
        ) : null}
      </div>
    </article>
  );
}
