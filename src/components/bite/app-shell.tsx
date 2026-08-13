import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  Check,
  Heart,
  Home,
  MapPin,
  Receipt,
  Search,
  ShoppingBag,
  Tag,
  User,
  UtensilsCrossed,
} from "lucide-react";
import type { ReactNode } from "react";
import { formatINR, locations, type Mode } from "@/lib/bite/data";
import { useBite } from "@/lib/bite/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/search", label: "Search", icon: Search },
  { to: "/offers", label: "Offers", icon: Tag },
  { to: "/saved", label: "Saved", icon: Heart },
  { to: "/orders", label: "Orders", icon: Receipt },
  { to: "/profile", label: "Profile", icon: User },
] as const;

const mobileNavItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/search", label: "Search", icon: Search },
  { to: "/cart", label: "Cart", icon: ShoppingBag },
  { to: "/orders", label: "Orders", icon: Receipt },
  { to: "/profile", label: "Profile", icon: User },
] as const;

export function LocationSelector({ compact }: { compact?: boolean }) {
  const { location, setLocation } = useBite();
  const [area, city] = location.split(", ");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex min-w-0 items-center gap-1.5 rounded-lg px-1 py-1.5 text-left hover:bg-muted"
        >
          <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold leading-tight">{area}</span>
            {!compact ? (
              <span className="block truncate text-xs text-muted-foreground">{city}</span>
            ) : null}
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Change delivery location</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>Choose an area</DropdownMenuLabel>
        {locations.map((l) => (
          <DropdownMenuItem key={l} onSelect={() => setLocation(l)} className="gap-2">
            <Check className={cn("h-4 w-4", l === location ? "opacity-100" : "opacity-0")} />
            {l}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ModeToggle({ className }: { className?: string }) {
  const { mode, setMode } = useBite();
  const options: { value: Mode; label: string; icon: typeof Home }[] = [
    { value: "delivery", label: "Delivery", icon: ShoppingBag },
    { value: "dining", label: "Dining Out", icon: UtensilsCrossed },
  ];
  return (
    <div
      role="tablist"
      aria-label="Browsing mode"
      className={cn("inline-flex rounded-full border border-border bg-card p-1", className)}
    >
      {options.map((o) => {
        const active = mode === o.value;
        return (
          <button
            key={o.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => setMode(o.value)}
            className={cn(
              "relative inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors",
              active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active ? (
              <motion.span
                layoutId="mode-pill"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
                className="absolute inset-0 rounded-full bg-primary"
              />
            ) : null}
            <o.icon className="relative h-4 w-4" aria-hidden="true" />
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function SearchEntry({ className }: { className?: string }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate({ to: "/search", search: { q: "" } })}
      className={cn(
        "flex h-11 w-full items-center gap-2 rounded-xl border border-border bg-card px-3 text-left text-sm text-muted-foreground hover:bg-muted",
        className,
      )}
    >
      <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="truncate">Search restaurants, cuisines or dishes</span>
    </button>
  );
}

function StickyCartBar() {
  const { summary, mode } = useBite();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hidden = summary.count === 0 || pathname === "/cart";

  return (
    <AnimatePresence>
      {!hidden ? (
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="fixed inset-x-0 bottom-16 z-40 px-4 md:bottom-5 md:left-64"
        >
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 rounded-xl bg-primary px-4 py-3 text-primary-foreground shadow-sticky">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">
                {summary.count} {summary.count === 1 ? "item" : "items"} · {formatINR(summary.itemTotal)}
              </p>
              <p className="truncate text-xs opacity-90">
                {mode === "dining" ? "Pre-order for your table" : "Extra charges may apply"}
              </p>
            </div>
            <Button asChild variant="secondary" size="sm" className="shrink-0 rounded-lg font-bold">
              <Link to="/cart">View cart</Link>
            </Button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { summary, favourites } = useBite();

  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));
  const counts: Record<string, number> = { "/cart": summary.count, "/saved": favourites.length };

  return (
    <div className="min-h-screen bg-surface md:flex">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-card px-3 py-5 md:flex">
        <Link to="/" className="mb-5 flex items-center gap-2 px-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
            <UtensilsCrossed className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <span className="text-xl font-extrabold tracking-tight">Bite</span>
        </Link>

        <nav aria-label="Main" className="flex flex-1 flex-col gap-0.5">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors",
                isActive(item.to)
                  ? "bg-primary-soft text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <item.icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {counts[item.to] ? (
                <span className="rounded-full bg-primary px-1.5 py-0.5 text-2xs font-bold text-primary-foreground tabular-nums">
                  {counts[item.to]}
                </span>
              ) : null}
            </Link>
          ))}
        </nav>

        <p className="mt-4 rounded-lg bg-muted px-3 py-2.5 text-2xs leading-relaxed text-muted-foreground">
          Demo experience — restaurants, menus and orders are sample data stored on this device. No live
          availability or payments.
        </p>
      </aside>

      <div className="min-w-0 flex-1 pb-24 md:pb-8">
        <header className="sticky top-0 z-40 border-b border-border bg-background md:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <LocationSelector />
            <div className="flex shrink-0 items-center gap-1">
              <Link
                to="/saved"
                aria-label="Saved restaurants"
                className="grid h-11 w-11 place-items-center rounded-full text-foreground"
              >
                <Heart className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link
                to="/cart"
                aria-label={`Cart, ${summary.count} items`}
                className="relative grid h-11 w-11 place-items-center rounded-full text-foreground"
              >
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                {summary.count ? (
                  <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-2xs font-bold text-primary-foreground tabular-nums">
                    {summary.count}
                  </span>
                ) : null}
              </Link>
            </div>
          </div>
        </header>

        <header className="sticky top-0 z-30 hidden border-b border-border bg-background px-6 py-3 md:block">
          <div className="mx-auto flex max-w-[1200px] items-center gap-3">
            <div className="shrink-0"><LocationSelector /></div>
            <SearchEntry className="min-w-0 max-w-xl flex-1" />
            <div className="ml-auto flex shrink-0 items-center gap-3">
              <ModeToggle className="hidden lg:inline-flex" />
              <Button asChild variant="outline" className="shrink-0 rounded-lg">
                <Link to="/cart" aria-label="Cart">
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  {summary.count ? formatINR(summary.itemTotal) : "Cart"}
                </Link>
              </Button>
            </div>
          </div>
        </header>


        <main id="main" className="mx-auto w-full max-w-[1200px] px-4 py-5 sm:py-6 md:px-6">
          {children}
        </main>
      </div>

      <StickyCartBar />

      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="grid grid-cols-5">
          {mobileNavItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "relative flex min-h-14 flex-col items-center justify-center gap-1 text-2xs font-semibold transition-colors",
                isActive(item.to) ? "text-primary" : "text-muted-foreground",
              )}
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              {item.label}
              {counts[item.to] ? (
                <span className="absolute right-[22%] top-2 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-2xs font-bold text-primary-foreground tabular-nums">
                  {counts[item.to]}
                </span>
              ) : null}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4">
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
    </div>
  );
}
