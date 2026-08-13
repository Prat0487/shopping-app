import { Star } from "lucide-react";
import { formatINR, type MenuItem } from "@/lib/bite/data";
import { QuantityStepper } from "./quantity-stepper";
import { VegNonVegMarker } from "./primitives";

export function FoodItemCard({
  item,
  qty,
  onAdd,
  onIncrement,
  onDecrement,
  fallbackImage,
}: {
  item: MenuItem;
  qty: number;
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  fallbackImage?: string;
}) {
  return (
    <article className="flex gap-4 border-b border-border py-5 last:border-b-0">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <VegNonVegMarker veg={item.veg} />
          {item.bestseller ? (
            <span className="text-2xs font-bold uppercase tracking-wide text-rating-average">
              Bestseller
            </span>
          ) : null}
        </div>
        <h3 className="mt-1.5 text-base font-bold">{item.name}</h3>
        <p className="mt-0.5 text-sm font-semibold tabular-nums">{formatINR(item.price)}</p>
        {item.rating ? (
          <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-rating-good">
            <Star className="h-3 w-3 fill-current" aria-hidden="true" />
            {item.rating.toFixed(1)}
          </p>
        ) : null}
        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
        {item.serves ? <p className="mt-1 text-xs text-muted-foreground">{item.serves}</p> : null}
      </div>

      <div className="flex w-[104px] shrink-0 flex-col items-center gap-2 sm:w-32">
        {item.image || fallbackImage ? (
          <img
            src={item.image ?? fallbackImage}
            alt={item.name}
            width={800}
            height={600}
            loading="lazy"
            decoding="async"
            className="h-24 w-full rounded-lg object-cover sm:h-28"
          />
        ) : (
          <div className="h-24 w-full rounded-lg bg-muted sm:h-28" aria-hidden="true" />
        )}
        <QuantityStepper
          qty={qty}
          label={item.name}
          onAdd={onAdd}
          onIncrement={onIncrement}
          onDecrement={onDecrement}
          className="-mt-6 w-[92px] shadow-raised"
        />
      </div>
    </article>
  );
}
