import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * ADD button that morphs into a quantity stepper in place.
 * The wrapper keeps a fixed footprint so nothing around it shifts.
 */
export function QuantityStepper({
  qty,
  onAdd,
  onIncrement,
  onDecrement,
  label,
  className,
}: {
  qty: number;
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  label: string;
  className?: string;
}) {
  return (
    <div className={cn("relative h-11 w-[104px] shrink-0", className)}>
      <AnimatePresence initial={false} mode="wait">
        {qty === 0 ? (
          <motion.button
            key="add"
            type="button"
            onClick={onAdd}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
            aria-label={`Add ${label}`}
            className="absolute inset-0 rounded-lg border border-primary bg-card text-sm font-bold uppercase tracking-wide text-primary transition-colors hover:bg-primary-soft active:bg-primary-soft"
          >
            Add
          </motion.button>
        ) : (
          <motion.div
            key="stepper"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-between rounded-lg border border-primary bg-primary-soft"
          >
            <button
              type="button"
              onClick={onDecrement}
              aria-label={`Remove one ${label}`}
              className="grid h-full w-10 place-items-center rounded-l-lg text-primary"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span aria-live="polite" className="min-w-6 text-center text-sm font-bold text-primary tabular-nums">
              {qty}
            </span>
            <button
              type="button"
              onClick={onIncrement}
              aria-label={`Add one more ${label}`}
              className="grid h-full w-10 place-items-center rounded-r-lg text-primary"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
