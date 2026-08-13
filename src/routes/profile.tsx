import { pageSeo } from "@/lib/bite/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, CreditCard, Home, MapPin, Moon, Plus, Trash2, User } from "lucide-react";
import { toast } from "sonner";
import { cuisines, formatINR } from "@/lib/bite/data";
import { useBite } from "@/lib/bite/store";
import { AppShell } from "@/components/bite/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile & preferences — Bite" },
      {
        name: "description",
        content:
          "Manage saved addresses, cuisine preferences, notifications, theme and payment preferences on Bite.",
      },
      { property: "og:title", content: "Profile & preferences — Bite" },
      { property: "og:description", content: "Addresses, preferences and masked payment methods." },
      ...pageSeo("/profile").meta,
    ],
    links: pageSeo("/profile").links,
  }),
  component: ProfilePage,
});

const paymentMethods = [
  { id: "upi", label: "UPI", detail: "prat****@okbank", icon: CreditCard },
  { id: "card", label: "Visa credit card", detail: "•••• •••• •••• 4291", icon: CreditCard },
  { id: "wallet", label: "Bite wallet", detail: "Balance ₹250", icon: CreditCard },
];

function ProfilePage() {
  const {
    addresses,
    addAddress,
    removeAddress,
    setDefaultAddress,
    preferences,
    updatePreferences,
    orders,
    favourites,
  } = useBite();

  const [label, setLabel] = useState("");
  const [line, setLine] = useState("");
  const [area, setArea] = useState("");

  const spend = orders.reduce((s, o) => s + o.total, 0);

  return (
    <AppShell>
      <header className="flex items-center gap-3">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
          <User className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-extrabold tracking-tight">Guest foodie</h1>
          <p className="truncate text-sm text-muted-foreground">
            {orders.length} orders · {favourites.length} saved · {formatINR(spend)} spent (demo)
          </p>
        </div>
      </header>

      <Tabs defaultValue="preferences" className="mt-6">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="addresses">Addresses</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>

        <TabsContent value="preferences" className="mt-4 space-y-4">
          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-base font-bold">Favourite cuisines</h2>
            <p className="mt-1 text-sm text-muted-foreground">Used to order your discovery feed.</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {cuisines.map((c) => {
                const on = preferences.favouriteCuisines.includes(c.name);
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        updatePreferences({
                          favouriteCuisines: on
                            ? preferences.favouriteCuisines.filter((x) => x !== c.name)
                            : [...preferences.favouriteCuisines, c.name],
                        })
                      }
                      className={cn(
                        "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium",
                        on ? "border-primary bg-primary-soft text-primary" : "border-border hover:bg-muted",
                      )}
                    >
                      {c.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-base font-bold">Food & notifications</h2>
            <div className="mt-3 space-y-4">
              {[
                {
                  id: "vegOnly",
                  icon: Home,
                  label: "Default to veg-only menus",
                  desc: "Menus open with the veg filter applied.",
                  value: preferences.vegOnly,
                  set: (v: boolean) => updatePreferences({ vegOnly: v }),
                },
                {
                  id: "notifyOffers",
                  icon: Bell,
                  label: "Offer notifications",
                  desc: "Deals from places you've saved.",
                  value: preferences.notifyOffers,
                  set: (v: boolean) => updatePreferences({ notifyOffers: v }),
                },
                {
                  id: "notifyOrders",
                  icon: Bell,
                  label: "Order updates",
                  desc: "Status changes while an order is on the way.",
                  value: preferences.notifyOrders,
                  set: (v: boolean) => updatePreferences({ notifyOrders: v }),
                },
                {
                  id: "theme",
                  icon: Moon,
                  label: "Dark theme",
                  desc: "Easier on the eyes at night.",
                  value: preferences.theme === "dark",
                  set: (v: boolean) => updatePreferences({ theme: v ? "dark" : "light" }),
                },
              ].map((row) => (
                <div key={row.id} className="flex items-start justify-between gap-4">
                  <Label
                    htmlFor={row.id}
                    className="flex min-w-0 flex-1 flex-nowrap items-start gap-3"
                  >
                    <row.icon className="mt-0.5 h-4.5 w-4.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{row.label}</span>
                      <span className="block text-xs font-normal text-muted-foreground">{row.desc}</span>
                    </span>
                  </Label>

                  <Switch id={row.id} checked={row.value} onCheckedChange={row.set} />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-base font-bold">Your activity</h2>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Link to="/orders" className="rounded-lg border border-border p-3 hover:bg-muted">
                <span className="block text-sm font-bold">Order history</span>
                <span className="block text-xs text-muted-foreground">{orders.length} orders</span>
              </Link>
              <Link to="/saved" className="rounded-lg border border-border p-3 hover:bg-muted">
                <span className="block text-sm font-bold">Saved places</span>
                <span className="block text-xs text-muted-foreground">{favourites.length} restaurants</span>
              </Link>
            </div>
          </section>
        </TabsContent>

        <TabsContent value="addresses" className="mt-4 space-y-4">
          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-base font-bold">Saved addresses</h2>
            <ul className="mt-3 space-y-3">
              {addresses.map((a) => (
                <li key={a.id} className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-primary" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">
                      {a.label}
                      {a.isDefault ? (
                        <span className="ml-2 rounded-full bg-primary-soft px-2 py-0.5 text-2xs font-bold uppercase text-primary">
                          Default
                        </span>
                      ) : null}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {a.line}, {a.area}
                    </p>
                    {!a.isDefault ? (
                      <button
                        type="button"
                        onClick={() => setDefaultAddress(a.id)}
                        className="mt-1 text-xs font-semibold text-primary"
                      >
                        Set as default
                      </button>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete ${a.label} address`}
                    onClick={() => removeAddress(a.id)}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
              {addresses.length === 0 ? (
                <li className="text-sm text-muted-foreground">No addresses saved yet.</li>
              ) : null}
            </ul>
          </section>

          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-base font-bold">Add an address</h2>
            <form
              className="mt-3 grid gap-3 sm:grid-cols-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!label.trim() || !line.trim() || !area.trim()) {
                  toast.error("Fill in all three fields");
                  return;
                }
                addAddress({ label: label.trim(), line: line.trim(), area: area.trim() });
                setLabel("");
                setLine("");
                setArea("");
                toast.success("Address saved");
              }}
            >
              <div>
                <Label htmlFor="addr-label">Label</Label>
                <Input
                  id="addr-label"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Home"
                  className="mt-1 h-11"
                />
              </div>
              <div>
                <Label htmlFor="addr-line">Flat / street</Label>
                <Input
                  id="addr-line"
                  value={line}
                  onChange={(e) => setLine(e.target.value)}
                  placeholder="12, Palm Grove Apartments"
                  className="mt-1 h-11"
                />
              </div>
              <div>
                <Label htmlFor="addr-area">Area & city</Label>
                <Input
                  id="addr-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="Koramangala, Bengaluru"
                  className="mt-1 h-11"
                />
              </div>
              <Button type="submit" className="h-11 rounded-lg font-bold sm:col-span-3 sm:w-fit">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Save address
              </Button>
            </form>
          </section>
        </TabsContent>

        <TabsContent value="payments" className="mt-4">
          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-base font-bold">Payment preferences</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Sample methods only. Details are masked and no real payment instrument is stored.
            </p>
            <ul className="mt-3 space-y-3">
              {paymentMethods.map((p) => (
                <li key={p.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                  <p.icon className="h-4.5 w-4.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold">{p.label}</span>
                    <span className="block text-sm text-muted-foreground tabular-nums">{p.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}
