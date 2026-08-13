import northIndian from "@/assets/food-north-indian.jpg";
import biryani from "@/assets/food-biryani.jpg";
import southIndian from "@/assets/food-south-indian.jpg";
import pizza from "@/assets/food-pizza.jpg";
import burger from "@/assets/food-burger.jpg";
import chinese from "@/assets/food-chinese.jpg";
import desserts from "@/assets/food-desserts.jpg";
import cafe from "@/assets/food-cafe.jpg";

export const images = {
  northIndian,
  biryani,
  southIndian,
  pizza,
  burger,
  chinese,
  desserts,
  cafe,
};

export type Mode = "delivery" | "dining";

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  veg: boolean;
  bestseller?: boolean;
  rating?: number;
  image?: string;
  serves?: string;
};

export type MenuSection = {
  id: string;
  title: string;
  items: MenuItem[];
};

export type Offer = {
  label: string;
  detail: string;
  code?: string;
};

export type Restaurant = {
  id: string;
  name: string;
  image: string;
  cuisines: string[];
  area: string;
  rating: number;
  ratingCount: number;
  priceForTwo: number;
  etaMins: number;
  distanceKm: number;
  deliveryFee: number;
  modes: Mode[];
  offers: Offer[];
  tags: string[];
  pureVeg: boolean;
  openTill: string;
  about: string;
  menu: MenuSection[];
};

export type Cuisine = { id: string; name: string; image: string };

export type Collection = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  restaurantIds: string[];
};

export type CartLine = { restaurantId: string; itemId: string; qty: number };

export type OrderStatus = "placed" | "preparing" | "on_the_way" | "delivered" | "cancelled";

export type Order = {
  id: string;
  restaurantId: string;
  placedAt: string;
  status: OrderStatus;
  etaText: string;
  mode: Mode;
  items: { itemId: string; name: string; qty: number; price: number; veg: boolean }[];
  itemTotal: number;
  deliveryFee: number;
  taxes: number;
  discount: number;
  total: number;
  address: string;
  rider?: string;
};

export type Address = {
  id: string;
  label: string;
  line: string;
  area: string;
  isDefault: boolean;
};

export type Preferences = {
  vegOnly: boolean;
  theme: "light" | "dark";
  notifyOffers: boolean;
  notifyOrders: boolean;
  favouriteCuisines: string[];
};

export const locations = [
  "Indiranagar, Bengaluru",
  "Koramangala, Bengaluru",
  "Bandra West, Mumbai",
  "Hauz Khas, New Delhi",
  "Banjara Hills, Hyderabad",
];

export const cuisines: Cuisine[] = [
  { id: "north-indian", name: "North Indian", image: northIndian },
  { id: "biryani", name: "Biryani", image: biryani },
  { id: "south-indian", name: "South Indian", image: southIndian },
  { id: "pizza", name: "Pizza", image: pizza },
  { id: "burger", name: "Burgers", image: burger },
  { id: "chinese", name: "Chinese", image: chinese },
  { id: "desserts", name: "Desserts", image: desserts },
  { id: "cafe", name: "Cafe", image: cafe },
];

const item = (
  id: string,
  name: string,
  description: string,
  price: number,
  veg: boolean,
  extra: Partial<MenuItem> = {},
): MenuItem => ({ id, name, description, price, veg, ...extra });

export const restaurants: Restaurant[] = [
  {
    id: "tandoor-tales",
    name: "Tandoor Tales",
    image: northIndian,
    cuisines: ["North Indian", "Mughlai", "Kebabs"],
    area: "Indiranagar",
    rating: 4.4,
    ratingCount: 12400,
    priceForTwo: 700,
    etaMins: 32,
    distanceKm: 2.1,
    deliveryFee: 29,
    modes: ["delivery", "dining"],
    offers: [
      { label: "50% OFF up to ₹100", detail: "Use code BITE50 on orders above ₹299", code: "BITE50" },
      { label: "Flat ₹125 OFF", detail: "On orders above ₹599", code: "TANDOOR125" },
    ],
    tags: ["Great for dinner", "Top rated"],
    pureVeg: false,
    openTill: "11:30 pm",
    about: "Slow-cooked curries and clay-oven kebabs, a neighbourhood staple since 2012.",
    menu: [
      {
        id: "bestsellers",
        title: "Bestsellers",
        items: [
          item("tt-1", "Butter Chicken", "Tandoori chicken simmered in tomato, butter and fenugreek gravy.", 389, false, { bestseller: true, rating: 4.6, image: northIndian, serves: "Serves 2" }),
          item("tt-2", "Dal Makhani", "Black lentils slow-cooked overnight with cream and butter.", 279, true, { bestseller: true, rating: 4.5, serves: "Serves 2" }),
          item("tt-3", "Paneer Tikka", "Char-grilled cottage cheese with capsicum and onion.", 319, true, { rating: 4.3, serves: "8 pieces" }),
        ],
      },
      {
        id: "breads",
        title: "Breads & Rice",
        items: [
          item("tt-4", "Butter Naan", "Refined flour bread from the tandoor, brushed with butter.", 69, true),
          item("tt-5", "Laccha Paratha", "Layered whole wheat paratha, crisp outside and soft inside.", 79, true),
          item("tt-6", "Jeera Rice", "Basmati rice tempered with cumin and ghee.", 189, true, { serves: "Serves 2" }),
        ],
      },
      {
        id: "kebabs",
        title: "From the Tandoor",
        items: [
          item("tt-7", "Murgh Malai Tikka", "Creamy chicken tikka with cardamom and cheese.", 359, false, { rating: 4.4, serves: "6 pieces" }),
          item("tt-8", "Seekh Kebab", "Minced mutton skewers with green chilli and mint.", 379, false, { serves: "4 pieces" }),
        ],
      },
    ],
  },
  {
    id: "hyderabad-handi",
    name: "Hyderabad Handi",
    image: biryani,
    cuisines: ["Biryani", "Hyderabadi", "Andhra"],
    area: "Koramangala",
    rating: 4.6,
    ratingCount: 21800,
    priceForTwo: 550,
    etaMins: 26,
    distanceKm: 1.4,
    deliveryFee: 0,
    modes: ["delivery", "dining"],
    offers: [{ label: "Free delivery", detail: "No delivery fee on orders above ₹199" }],
    tags: ["Top rated", "Fast delivery", "Great for dinner"],
    pureVeg: false,
    openTill: "12:30 am",
    about: "Dum-cooked biryani in sealed handis, finished with saffron and fried onion.",
    menu: [
      {
        id: "biryani",
        title: "Dum Biryani",
        items: [
          item("hh-1", "Chicken Dum Biryani", "Long-grain basmati layered with marinated chicken, served with mirchi ka salan.", 329, false, { bestseller: true, rating: 4.7, image: biryani, serves: "Serves 1-2" }),
          item("hh-2", "Mutton Dum Biryani", "Slow-cooked mutton on the bone with saffron rice.", 439, false, { bestseller: true, rating: 4.6, serves: "Serves 1-2" }),
          item("hh-3", "Veg Dum Biryani", "Seasonal vegetables and paneer dum-cooked with whole spices.", 269, true, { rating: 4.2, serves: "Serves 1-2" }),
        ],
      },
      {
        id: "sides",
        title: "Sides",
        items: [
          item("hh-4", "Boondi Raita", "Chilled yoghurt with crisp boondi and roasted cumin.", 79, true),
          item("hh-5", "Chicken 65", "Fiery curry-leaf fried chicken, Andhra style.", 289, false, { rating: 4.4 }),
          item("hh-6", "Double Ka Meetha", "Hyderabadi bread pudding with cardamom and nuts.", 129, true),
        ],
      },
    ],
  },
  {
    id: "dosa-junction",
    name: "Dosa Junction",
    image: southIndian,
    cuisines: ["South Indian", "Kerala", "Breakfast"],
    area: "Jayanagar",
    rating: 4.3,
    ratingCount: 9600,
    priceForTwo: 300,
    etaMins: 21,
    distanceKm: 0.9,
    deliveryFee: 19,
    modes: ["delivery", "dining"],
    offers: [{ label: "20% OFF", detail: "Up to ₹50 on your first order today", code: "BITE20" }],
    tags: ["Fast delivery", "Pure veg"],
    pureVeg: true,
    openTill: "10:00 pm",
    about: "Fermented batter ground fresh every morning, cast-iron griddle, filter coffee.",
    menu: [
      {
        id: "dosa",
        title: "Dosa",
        items: [
          item("dj-1", "Masala Dosa", "Crisp rice crepe with spiced potato, chutney and sambar.", 129, true, { bestseller: true, rating: 4.5, image: southIndian }),
          item("dj-2", "Ghee Podi Dosa", "Dosa smeared with gunpowder spice and nutty ghee.", 159, true, { rating: 4.4 }),
          item("dj-3", "Rava Onion Dosa", "Lacy semolina dosa with onion and green chilli.", 149, true),
        ],
      },
      {
        id: "tiffin",
        title: "Tiffin & Coffee",
        items: [
          item("dj-4", "Idli Vada Combo", "Two steamed idlis and one medu vada with sambar.", 119, true, { bestseller: true }),
          item("dj-5", "Filter Coffee", "Chicory blend decoction with hot milk, served in a tumbler.", 49, true),
        ],
      },
    ],
  },
  {
    id: "forno-rossa",
    name: "Forno Rossa",
    image: pizza,
    cuisines: ["Pizza", "Italian", "Pasta"],
    area: "Indiranagar",
    rating: 4.2,
    ratingCount: 7400,
    priceForTwo: 900,
    etaMins: 38,
    distanceKm: 3.4,
    deliveryFee: 39,
    modes: ["delivery", "dining"],
    offers: [{ label: "Buy 1 Get 1", detail: "On medium pizzas, dine-in only" }],
    tags: ["Great for dinner", "Live music"],
    pureVeg: false,
    openTill: "11:00 pm",
    about: "Neapolitan-style pizza from a wood-fired oven, 48-hour fermented dough.",
    menu: [
      {
        id: "pizza",
        title: "Wood-fired Pizza",
        items: [
          item("fr-1", "Margherita", "San Marzano tomato, fior di latte, fresh basil.", 349, true, { bestseller: true, rating: 4.4, image: pizza }),
          item("fr-2", "Peri Peri Chicken", "Grilled chicken, peppers, red onion and peri peri drizzle.", 479, false, { rating: 4.3 }),
          item("fr-3", "Truffle Mushroom", "Button and shiitake mushrooms with truffle oil.", 519, true),
        ],
      },
      {
        id: "pasta",
        title: "Pasta",
        items: [
          item("fr-4", "Penne Arrabbiata", "Chilli-tomato sauce, garlic, parsley, pecorino.", 329, true),
          item("fr-5", "Chicken Alfredo", "Fettuccine in a slow-reduced cream and parmesan sauce.", 429, false, { rating: 4.2 }),
        ],
      },
    ],
  },
  {
    id: "grill-yard",
    name: "Grill Yard",
    image: burger,
    cuisines: ["Burgers", "American", "Fries"],
    area: "HSR Layout",
    rating: 4.1,
    ratingCount: 5300,
    priceForTwo: 450,
    etaMins: 24,
    distanceKm: 2.8,
    deliveryFee: 25,
    modes: ["delivery"],
    offers: [{ label: "Flat ₹75 OFF", detail: "On orders above ₹349", code: "GRILL75" }],
    tags: ["Fast delivery", "Late night"],
    pureVeg: false,
    openTill: "2:00 am",
    about: "Smashed patties on brioche buns, hand-cut fries, no frozen shortcuts.",
    menu: [
      {
        id: "burgers",
        title: "Burgers",
        items: [
          item("gy-1", "Classic Chicken Burger", "Grilled chicken thigh, cheddar, lettuce, house mayo.", 249, false, { bestseller: true, rating: 4.3, image: burger }),
          item("gy-2", "Paneer Makhani Burger", "Tandoori paneer patty with makhani sauce and onion.", 219, true, { rating: 4.1 }),
          item("gy-3", "Double Cheese Smash", "Two beefless smash patties, double cheddar, pickles.", 289, false),
        ],
      },
      {
        id: "sides",
        title: "Sides & Shakes",
        items: [
          item("gy-4", "Peri Peri Fries", "Hand-cut fries tossed in peri peri seasoning.", 129, true, { bestseller: true }),
          item("gy-5", "Chocolate Thick Shake", "Cocoa, vanilla ice cream and a brownie chunk.", 179, true),
        ],
      },
    ],
  },
  {
    id: "wok-street",
    name: "Wok Street",
    image: chinese,
    cuisines: ["Chinese", "Asian", "Momos"],
    area: "Koramangala",
    rating: 3.9,
    ratingCount: 4100,
    priceForTwo: 500,
    etaMins: 29,
    distanceKm: 2.2,
    deliveryFee: 29,
    modes: ["delivery", "dining"],
    offers: [{ label: "30% OFF up to ₹75", detail: "On orders above ₹249", code: "WOK30" }],
    tags: ["Late night"],
    pureVeg: false,
    openTill: "12:00 am",
    about: "High-flame Indo-Chinese cooking with house-made schezwan and chilli oil.",
    menu: [
      {
        id: "wok",
        title: "From the Wok",
        items: [
          item("ws-1", "Hakka Noodles", "Wok-tossed noodles with julienne vegetables and soy.", 219, true, { bestseller: true, image: chinese }),
          item("ws-2", "Chilli Paneer Dry", "Crisp paneer in a sticky chilli-garlic glaze.", 269, true, { rating: 4.2 }),
          item("ws-3", "Chicken Fried Rice", "Egg fried rice with shredded chicken and spring onion.", 249, false),
        ],
      },
      {
        id: "momos",
        title: "Momos",
        items: [
          item("ws-4", "Steamed Veg Momos", "Eight parcels with cabbage-carrot filling and red chutney.", 159, true),
          item("ws-5", "Chicken Tandoori Momos", "Momos marinated and finished in the tandoor.", 199, false, { rating: 4.1 }),
        ],
      },
    ],
  },
  {
    id: "sweet-crumb",
    name: "Sweet Crumb Patisserie",
    image: desserts,
    cuisines: ["Desserts", "Bakery", "Ice Cream"],
    area: "Indiranagar",
    rating: 4.5,
    ratingCount: 6800,
    priceForTwo: 350,
    etaMins: 19,
    distanceKm: 1.1,
    deliveryFee: 19,
    modes: ["delivery", "dining"],
    offers: [{ label: "Flat ₹50 OFF", detail: "On orders above ₹299", code: "SWEET50" }],
    tags: ["Top rated", "Fast delivery", "Pure veg"],
    pureVeg: true,
    openTill: "10:30 pm",
    about: "Small-batch pastry, single-origin chocolate and classic mithai reimagined.",
    menu: [
      {
        id: "cakes",
        title: "Cakes & Pastry",
        items: [
          item("sc-1", "Belgian Chocolate Slice", "Dark chocolate ganache over flourless sponge.", 189, true, { bestseller: true, rating: 4.6, image: desserts }),
          item("sc-2", "Tiramisu Cup", "Espresso-soaked sponge, mascarpone, cocoa dust.", 209, true, { rating: 4.5 }),
        ],
      },
      {
        id: "mithai",
        title: "Mithai",
        items: [
          item("sc-3", "Gulab Jamun (4 pc)", "Warm khoya dumplings in cardamom syrup.", 149, true, { bestseller: true }),
          item("sc-4", "Kesar Rasmalai (2 pc)", "Saffron milk, pistachio, soft chenna discs.", 169, true),
        ],
      },
    ],
  },
  {
    id: "brew-and-banter",
    name: "Brew & Banter",
    image: cafe,
    cuisines: ["Cafe", "Continental", "Coffee"],
    area: "Church Street",
    rating: 4.4,
    ratingCount: 8900,
    priceForTwo: 800,
    etaMins: 34,
    distanceKm: 4.2,
    deliveryFee: 35,
    modes: ["dining", "delivery"],
    offers: [{ label: "Complimentary dessert", detail: "On dine-in bills above ₹1200" }],
    tags: ["Great for dinner", "Outdoor seating", "Top rated"],
    pureVeg: false,
    openTill: "11:00 pm",
    about: "All-day cafe with a roastery counter, long tables and a quiet mezzanine.",
    menu: [
      {
        id: "allday",
        title: "All-day Plates",
        items: [
          item("bb-1", "Big Breakfast Platter", "Eggs your way, sausage, sourdough, roast tomato.", 429, false, { bestseller: true, rating: 4.4, image: cafe }),
          item("bb-2", "Avocado Toast", "Smashed avocado, chilli flakes, poached egg optional.", 349, true),
        ],
      },
      {
        id: "coffee",
        title: "Coffee",
        items: [
          item("bb-3", "Flat White", "Double ristretto with silky steamed milk.", 189, true, { bestseller: true }),
          item("bb-4", "Cold Brew", "18-hour steeped, served over a single large cube.", 209, true),
        ],
      },
    ],
  },
  {
    id: "coastal-catch",
    name: "Coastal Catch",
    image: northIndian,
    cuisines: ["Mangalorean", "Seafood", "Coastal"],
    area: "Whitefield",
    rating: 4.0,
    ratingCount: 3200,
    priceForTwo: 950,
    etaMins: 44,
    distanceKm: 6.8,
    deliveryFee: 49,
    modes: ["dining", "delivery"],
    offers: [{ label: "Pro extra 10% OFF", detail: "On the total bill, dine-in" }],
    tags: ["Great for dinner"],
    pureVeg: false,
    openTill: "11:00 pm",
    about: "Coastal Karnataka thalis, ghee roast and neer dosa made to order.",
    menu: [
      {
        id: "signature",
        title: "Signatures",
        items: [
          item("cc-1", "Chicken Ghee Roast", "Byadgi chilli masala, roasted in ghee till glossy.", 399, false, { bestseller: true, rating: 4.5 }),
          item("cc-2", "Neer Dosa (3 pc)", "Delicate rice crepes, best with coconut chutney.", 149, true),
          item("cc-3", "Fish Curry Meal", "Seer fish in tamarind-coconut curry with rice.", 449, false, { rating: 4.2 }),
        ],
      },
    ],
  },
  {
    id: "green-bowl",
    name: "Green Bowl Kitchen",
    image: southIndian,
    cuisines: ["Healthy", "Salads", "North Indian"],
    area: "Domlur",
    rating: 4.2,
    ratingCount: 2900,
    priceForTwo: 600,
    etaMins: 27,
    distanceKm: 1.9,
    deliveryFee: 25,
    modes: ["delivery"],
    offers: [{ label: "15% OFF", detail: "On weekday lunch orders", code: "GREEN15" }],
    tags: ["Pure veg", "Fast delivery"],
    pureVeg: true,
    openTill: "10:00 pm",
    about: "Calorie-labelled bowls, millet grains and cold-pressed juices.",
    menu: [
      {
        id: "bowls",
        title: "Power Bowls",
        items: [
          item("gb-1", "Paneer Tikka Bowl", "Millet base, tikka paneer, hummus and pickled onion.", 299, true, { bestseller: true, rating: 4.3 }),
          item("gb-2", "Rajma Quinoa Bowl", "Slow-cooked rajma, quinoa, mint yoghurt.", 279, true),
          item("gb-3", "Sprout Chaat Salad", "Moong sprouts, pomegranate, tamarind drizzle.", 199, true),
        ],
      },
    ],
  },
];

export const collections: Collection[] = [
  {
    id: "biryani-boss",
    title: "Biryani, sorted",
    subtitle: "6 dum-cooked favourites",
    image: biryani,
    restaurantIds: ["hyderabad-handi", "tandoor-tales", "coastal-catch"],
  },
  {
    id: "pure-veg",
    title: "Pure veg picks",
    subtitle: "Kitchens with no non-veg",
    image: southIndian,
    restaurantIds: ["dosa-junction", "sweet-crumb", "green-bowl"],
  },
  {
    id: "date-night",
    title: "Great for date night",
    subtitle: "Warm rooms, unhurried service",
    image: cafe,
    restaurantIds: ["brew-and-banter", "forno-rossa", "coastal-catch"],
  },
  {
    id: "late-night",
    title: "Open past midnight",
    subtitle: "For the 1 am cravings",
    image: burger,
    restaurantIds: ["grill-yard", "wok-street", "hyderabad-handi"],
  },
];

export const defaultAddresses: Address[] = [
  { id: "a1", label: "Home", line: "402, Amber Residency, 12th Main", area: "Indiranagar, Bengaluru", isDefault: true },
  { id: "a2", label: "Work", line: "Level 6, Prestige Tech Park, Outer Ring Rd", area: "Marathahalli, Bengaluru", isDefault: false },
];

export const defaultOrders: Order[] = [
  {
    id: "BITE-48213",
    restaurantId: "hyderabad-handi",
    placedAt: "2026-08-12T20:05:00+05:30",
    status: "on_the_way",
    etaText: "Arriving in about 12 min",
    mode: "delivery",
    items: [
      { itemId: "hh-1", name: "Chicken Dum Biryani", qty: 2, price: 329, veg: false },
      { itemId: "hh-4", name: "Boondi Raita", qty: 1, price: 79, veg: true },
    ],
    itemTotal: 737,
    deliveryFee: 0,
    taxes: 37,
    discount: 100,
    total: 674,
    address: "402, Amber Residency, Indiranagar",
    rider: "Sandeep K.",
  },
  {
    id: "BITE-47990",
    restaurantId: "dosa-junction",
    placedAt: "2026-08-09T09:12:00+05:30",
    status: "delivered",
    etaText: "Delivered in 23 min",
    mode: "delivery",
    items: [
      { itemId: "dj-1", name: "Masala Dosa", qty: 2, price: 129, veg: true },
      { itemId: "dj-5", name: "Filter Coffee", qty: 2, price: 49, veg: true },
    ],
    itemTotal: 356,
    deliveryFee: 19,
    taxes: 18,
    discount: 0,
    total: 393,
    address: "402, Amber Residency, Indiranagar",
  },
  {
    id: "BITE-47512",
    restaurantId: "forno-rossa",
    placedAt: "2026-08-02T21:40:00+05:30",
    status: "delivered",
    etaText: "Delivered in 41 min",
    mode: "delivery",
    items: [
      { itemId: "fr-1", name: "Margherita", qty: 1, price: 349, veg: true },
      { itemId: "fr-5", name: "Chicken Alfredo", qty: 1, price: 429, veg: false },
    ],
    itemTotal: 778,
    deliveryFee: 39,
    taxes: 39,
    discount: 75,
    total: 781,
    address: "Level 6, Prestige Tech Park, Marathahalli",
  },
];

export const defaultPreferences: Preferences = {
  vegOnly: false,
  theme: "light",
  notifyOffers: true,
  notifyOrders: true,
  favouriteCuisines: ["Biryani", "South Indian"],
};

export const defaultFavourites = ["hyderabad-handi", "sweet-crumb"];

export const defaultRecentSearches = ["Biryani", "Masala dosa", "Pizza near me"];

export const trendingSearches = [
  "Butter chicken",
  "Late night delivery",
  "Pure veg thali",
  "Filter coffee",
  "Chocolate cake",
];

export const orderStatusFlow: OrderStatus[] = ["placed", "preparing", "on_the_way", "delivered"];

export const orderStatusLabel: Record<OrderStatus, string> = {
  placed: "Order placed",
  preparing: "Restaurant is preparing your food",
  on_the_way: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function formatINR(value: number) {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

export function getRestaurant(id: string) {
  return restaurants.find((r) => r.id === id);
}

export function getMenuItem(restaurantId: string, itemId: string) {
  const r = getRestaurant(restaurantId);
  if (!r) return undefined;
  for (const section of r.menu) {
    const found = section.items.find((i) => i.id === itemId);
    if (found) return found;
  }
  return undefined;
}

export function allMenuItems(restaurant: Restaurant) {
  return restaurant.menu.flatMap((s) => s.items);
}
