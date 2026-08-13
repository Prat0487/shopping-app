import { Star, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function RatingBadge({
  rating,
  count,
  size = "sm",
  className,
}: {
  rating: number;
  count?: number;
  size?: "sm" | "md";
  className?: string;
}) {
  const tone =
    rating >= 4.0 ? "bg-rating-good" : rating >= 3.0 ? "bg-rating-average" : "bg-rating-poor";
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <span
        className={cn(
          "inline-flex items-center gap-0.5 rounded-md font-semibold text-white tabular-nums",
          tone,
          size === "sm" ? "px-1.5 py-0.5 text-xs" : "px-2 py-1 text-sm",
        )}
      >
        {rating.toFixed(1)}
        <Star className={cn("fill-current", size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5")} aria-hidden="true" />
      </span>
      {count ? (
        <span className="text-xs text-muted-foreground tabular-nums">
          ({count >= 1000 ? `${(count / 1000).toFixed(1)}K` : count})
        </span>
      ) : null}
      <span className="sr-only">rating out of 5</span>
    </span>
  );
}

export function VegNonVegMarker({ veg, className }: { veg: boolean; className?: string }) {
  return (
    <span
      role="img"
      aria-label={veg ? "Vegetarian" : "Non-vegetarian"}
      className={cn(
        "grid h-4 w-4 shrink-0 place-items-center rounded-[3px] border",
        veg ? "border-veg" : "border-nonveg",
        className,
      )}
    >
      <span className={cn("block h-2 w-2 rounded-full", veg ? "bg-veg" : "bg-nonveg")} />
    </span>
  );
}

export function OfferBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md bg-offer px-2 py-0.5 text-xs font-semibold text-offer-foreground",
        className,
      )}
    >
      {label}
    </span>
  );
}

export function FilterChip({
  active,
  children,
  onClick,
  ...props
}: {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary-soft text-primary"
          : "border-border bg-card text-foreground hover:bg-muted",
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function SectionHeading({
  title,
  action,
  className,
}: {
  title: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-3 flex items-end justify-between gap-3", className)}>
      <h2 className="text-lg font-bold sm:text-xl">{title}</h2>
      {action}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card px-6 py-14 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-muted text-muted-foreground">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-bold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
      <div className="space-y-2 p-3">
        <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

export function CardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
