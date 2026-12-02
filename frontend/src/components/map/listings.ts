import type { BundlePosting, FoodType } from "@/lib/api/types";
import { findCity, type City } from "./cities";

export interface Listing {
  id: string;
  title: string;
  seller: string;
  area: string;
  category: string;
  available: number;
  foodType?: FoodType | null;
  pickupStart: string;
  pickupEnd: string;
  /** Absent on sample listings, which lead nowhere */
  href?: string;
}

export interface CityFood {
  city: City;
  available: number;
  sellers: number;
  listings: Listing[];
}

export const toListing = (b: BundlePosting): Listing => ({
  id: b.postingId,
  title: b.title,
  seller: b.seller?.name ?? "Seller",
  area: b.seller?.locationText ?? "",
  category: b.category?.name ?? "Other",
  available: b.quantityTotal - b.quantityReserved,
  foodType: b.foodType,
  pickupStart: b.pickupStartAt,
  pickupEnd: b.pickupEndAt,
  href: `/bundles/${b.postingId}`,
});

/** Groups what is still available by city, fullest first. */
export function groupByCity(listings: Listing[]): { cities: CityFood[]; unplaced: number } {
  const groups = new Map<string, CityFood>();
  let unplaced = 0;
  for (const listing of listings) {
    if (listing.available <= 0) continue;
    const city = findCity(listing.area);
    if (!city) { unplaced++; continue; }
    const group = groups.get(city.name) ?? { city, available: 0, sellers: 0, listings: [] };
    group.listings.push(listing);
    group.available += listing.available;
    groups.set(city.name, group);
  }
  const cities = [...groups.values()];
  for (const group of cities) group.sellers = new Set(group.listings.map((l) => l.seller)).size;
  cities.sort((a, b) => b.available - a.available || a.city.name.localeCompare(b.city.name));
  return { cities, unplaced };
}

const SAMPLE: [title: string, seller: string, area: string, category: string, available: number, from: number, to: number][] = [
  ["Bread and pastry box", "Corner bakery", "Bandra, Mumbai", "Bakery", 9, 20, 21.5],
  ["Thali meals", "Lunch canteen", "Dadar, Mumbai", "Meals", 14, 15, 16.5],
  ["Cut fruit packs", "Juice bar", "Andheri, Mumbai", "Produce", 6, 19, 20.5],
  ["Rajma chawal trays", "Office canteen", "Connaught Place, New Delhi", "Meals", 18, 15.5, 17],
  ["Mixed vegetable crate", "Greengrocer", "Lajpat Nagar, Delhi", "Produce", 7, 20, 21],
  ["Idli and vada packs", "Breakfast counter", "Indiranagar, Bengaluru", "Meals", 12, 11.5, 13],
  ["Sourdough ends", "Neighbourhood bakery", "Koramangala, Bengaluru", "Bakery", 5, 19.5, 21],
  ["Biryani portions", "Wedding caterer", "Banjara Hills, Hyderabad", "Meals", 22, 22, 23.5],
  ["Curd rice tubs", "Tiffin kitchen", "T Nagar, Chennai", "Meals", 10, 14.5, 16],
  ["Milk and paneer", "Dairy shop", "Salt Lake, Kolkata", "Dairy", 8, 19, 20.5],
  ["Sweets box", "Mithai shop", "Park Street, Kolkata", "Bakery", 6, 20.5, 22],
  ["Dal bati packs", "Family restaurant", "C Scheme, Jaipur", "Meals", 7, 21.5, 22.5],
  ["Vegetable crate", "Wholesale stall", "Navrangpura, Ahmedabad", "Produce", 11, 18, 20],
  ["Appam and stew", "Hotel kitchen", "Fort Kochi, Kochi", "Meals", 6, 11, 12.5],
  ["Banana bunches", "Fruit stall", "Fancy Bazar, Guwahati", "Produce", 9, 18, 19.5],
  ["Kulcha and chole", "Lunch counter", "Sector 17, Chandigarh", "Meals", 8, 15.5, 17],
  ["Litti chokha plates", "Street kitchen", "Boring Road, Patna", "Meals", 8, 20, 21.5],
  ["Seasonal fruit crate", "Fruit stall", "Kankarbagh, Patna", "Produce", 5, 18.5, 20],
  ["Dairy end-of-day", "Milk booth", "Hazratganj, Lucknow", "Dairy", 5, 20, 21],
  ["Bakery mix", "Station bakery", "Arera Colony, Bhopal", "Bakery", 4, 20, 21],
];

/** Made-up listings for working on the map without a backend. */
export function sampleListings(now = new Date()): Listing[] {
  const at = (hours: number) => {
    const d = new Date(now);
    d.setHours(Math.floor(hours), (hours % 1) * 60, 0, 0);
    return d.toISOString();
  };
  return SAMPLE.map(([title, seller, area, category, available, from, to], i) => ({
    id: `sample-${i}`, title, seller, area, category, available, pickupStart: at(from), pickupEnd: at(to),
  }));
}
