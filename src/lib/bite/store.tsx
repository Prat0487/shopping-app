import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  defaultAddresses,
  defaultFavourites,
  defaultOrders,
  defaultPreferences,
  defaultRecentSearches,
  getMenuItem,
  getRestaurant,
  locations,
  restaurants,
  type Address,
  type CartLine,
  type Mode,
  type Order,
  type Preferences,
} from "./data";

const STORAGE_KEY = "bite-app-v1";

type State = {
  mode: Mode;
  location: string;
  cart: CartLine[];
  favourites: string[];
  orders: Order[];
  addresses: Address[];
  preferences: Preferences;
  recentSearches: string[];
  appliedOffer: string | null;
};

const initialState: State = {
  mode: "delivery",
  location: locations[0] as string,
  cart: [],
  favourites: defaultFavourites,
  orders: defaultOrders,
  addresses: defaultAddresses,
  preferences: defaultPreferences,
  recentSearches: defaultRecentSearches,
  appliedOffer: null,
};

export type CartSummary = {
  lines: { line: CartLine; name: string; price: number; veg: boolean }[];
  restaurantId: string | null;
  count: number;
  itemTotal: number;
  deliveryFee: number;
  taxes: number;
  discount: number;
  total: number;
};

type ContextValue = State & {
  hydrated: boolean;
  setMode: (m: Mode) => void;
  setLocation: (l: string) => void;
  addToCart: (restaurantId: string, itemId: string) => "added" | "conflict";
  forceAddToCart: (restaurantId: string, itemId: string) => void;
  setQty: (itemId: string, qty: number) => void;
  qtyOf: (itemId: string) => number;
  clearCart: () => void;
  summary: CartSummary;
  applyOffer: (code: string | null) => void;
  placeOrder: () => string | null;
  isFavourite: (id: string) => boolean;
  toggleFavourite: (id: string) => boolean;
  addRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;
  addAddress: (a: Omit<Address, "id" | "isDefault">) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  updatePreferences: (patch: Partial<Preferences>) => void;
  reorder: (orderId: string) => void;
};

const BiteContext = createContext<ContextValue | null>(null);

export function BiteProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...initialState, ...(JSON.parse(raw) as State) });
    } catch {
      /* ignore corrupt storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable */
    }
  }, [state, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("dark", state.preferences.theme === "dark");
  }, [state.preferences.theme, hydrated]);

  const patch = useCallback((fn: (s: State) => State) => setState(fn), []);

  const cartRestaurantId = state.cart[0]?.restaurantId ?? null;

  const summary = useMemo<CartSummary>(() => {
    const lines = state.cart
      .map((line) => {
        const menuItem = getMenuItem(line.restaurantId, line.itemId);
        if (!menuItem) return null;
        return { line, name: menuItem.name, price: menuItem.price, veg: menuItem.veg };
      })
      .filter(Boolean) as CartSummary["lines"];

    const itemTotal = lines.reduce((sum, l) => sum + l.price * l.line.qty, 0);
    const restaurant = cartRestaurantId ? getRestaurant(cartRestaurantId) : undefined;
    const deliveryFee = itemTotal === 0 || state.mode === "dining" ? 0 : (restaurant?.deliveryFee ?? 0);
    const taxes = Math.round(itemTotal * 0.05);
    const offer = restaurant?.offers.find((o) => o.code && o.code === state.appliedOffer);
    let discount = 0;
    if (offer && itemTotal > 0) {
      const flat = /₹(\d+)\s*OFF/i.exec(offer.label);
      const pct = /(\d+)%\s*OFF/i.exec(offer.label);
      const cap = /up to ₹(\d+)/i.exec(offer.label);
      if (pct) discount = Math.min(Math.round((itemTotal * Number(pct[1])) / 100), cap ? Number(cap[1]) : Infinity);
      else if (flat) discount = Number(flat[1]);
      discount = Math.min(discount, itemTotal);
    }

    return {
      lines,
      restaurantId: cartRestaurantId,
      count: lines.reduce((n, l) => n + l.line.qty, 0),
      itemTotal,
      deliveryFee,
      taxes,
      discount,
      total: Math.max(0, itemTotal + deliveryFee + taxes - discount),
    };
  }, [state.cart, state.appliedOffer, state.mode, cartRestaurantId]);

  const value = useMemo<ContextValue>(
    () => ({
      ...state,
      hydrated,
      summary,
      setMode: (mode) => patch((s) => ({ ...s, mode })),
      setLocation: (location) => patch((s) => ({ ...s, location })),
      qtyOf: (itemId) => state.cart.find((l) => l.itemId === itemId)?.qty ?? 0,
      addToCart: (restaurantId, itemId) => {
        if (cartRestaurantId && cartRestaurantId !== restaurantId) return "conflict";
        patch((s) => {
          const existing = s.cart.find((l) => l.itemId === itemId);
          return {
            ...s,
            cart: existing
              ? s.cart.map((l) => (l.itemId === itemId ? { ...l, qty: l.qty + 1 } : l))
              : [...s.cart, { restaurantId, itemId, qty: 1 }],
          };
        });
        return "added";
      },
      forceAddToCart: (restaurantId, itemId) =>
        patch((s) => ({ ...s, cart: [{ restaurantId, itemId, qty: 1 }], appliedOffer: null })),
      setQty: (itemId, qty) =>
        patch((s) => ({
          ...s,
          cart:
            qty <= 0
              ? s.cart.filter((l) => l.itemId !== itemId)
              : s.cart.map((l) => (l.itemId === itemId ? { ...l, qty } : l)),
        })),
      clearCart: () => patch((s) => ({ ...s, cart: [], appliedOffer: null })),
      applyOffer: (code) => patch((s) => ({ ...s, appliedOffer: code })),
      placeOrder: () => {
        if (!cartRestaurantId || summary.lines.length === 0) return null;
        const id = `BITE-${Math.floor(10000 + Math.random() * 89999)}`;
        const restaurant = getRestaurant(cartRestaurantId);
        const address = state.addresses.find((a) => a.isDefault) ?? state.addresses[0];
        const order: Order = {
          id,
          restaurantId: cartRestaurantId,
          placedAt: new Date().toISOString(),
          status: "placed",
          etaText:
            state.mode === "dining"
              ? "Table booking request sent"
              : `Arriving in about ${restaurant?.etaMins ?? 30} min`,
          mode: state.mode,
          items: summary.lines.map((l) => ({
            itemId: l.line.itemId,
            name: l.name,
            qty: l.line.qty,
            price: l.price,
            veg: l.veg,
          })),
          itemTotal: summary.itemTotal,
          deliveryFee: summary.deliveryFee,
          taxes: summary.taxes,
          discount: summary.discount,
          total: summary.total,
          address: address ? `${address.line}, ${address.area}` : "Address not set",
        };
        patch((s) => ({ ...s, orders: [order, ...s.orders], cart: [], appliedOffer: null }));
        return id;
      },
      isFavourite: (id) => state.favourites.includes(id),
      toggleFavourite: (id) => {
        const willAdd = !state.favourites.includes(id);
        patch((s) => ({
          ...s,
          favourites: willAdd ? [...s.favourites, id] : s.favourites.filter((f) => f !== id),
        }));
        return willAdd;
      },
      addRecentSearch: (q) =>
        patch((s) => ({
          ...s,
          recentSearches: [q, ...s.recentSearches.filter((r) => r.toLowerCase() !== q.toLowerCase())].slice(0, 6),
        })),
      clearRecentSearches: () => patch((s) => ({ ...s, recentSearches: [] })),
      addAddress: (a) =>
        patch((s) => ({
          ...s,
          addresses: [
            ...s.addresses,
            { ...a, id: Math.random().toString(36).slice(2, 9), isDefault: s.addresses.length === 0 },
          ],
        })),
      removeAddress: (id) => patch((s) => ({ ...s, addresses: s.addresses.filter((a) => a.id !== id) })),
      setDefaultAddress: (id) =>
        patch((s) => ({ ...s, addresses: s.addresses.map((a) => ({ ...a, isDefault: a.id === id })) })),
      updatePreferences: (p) => patch((s) => ({ ...s, preferences: { ...s.preferences, ...p } })),
      reorder: (orderId) =>
        patch((s) => {
          const order = s.orders.find((o) => o.id === orderId);
          if (!order) return s;
          return {
            ...s,
            appliedOffer: null,
            cart: order.items.map((i) => ({ restaurantId: order.restaurantId, itemId: i.itemId, qty: i.qty })),
          };
        }),
    }),
    [state, hydrated, summary, patch, cartRestaurantId],
  );

  return <BiteContext.Provider value={value}>{children}</BiteContext.Provider>;
}

export function useBite() {
  const ctx = useContext(BiteContext);
  if (!ctx) throw new Error("useBite must be used inside BiteProvider");
  return ctx;
}

export function useRestaurants() {
  return restaurants;
}
