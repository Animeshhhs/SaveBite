export interface City {
  name: string;
  /** Matches an `id` in indiaStates.ts */
  state: string;
  lat: number;
  lon: number;
  /** Other spellings sellers may type in their location */
  aliases?: string[];
}

export const CITIES: City[] = [
  { name: "Mumbai", state: "mh", lat: 19.076, lon: 72.878, aliases: ["bombay", "navi mumbai", "thane"] },
  { name: "Pune", state: "mh", lat: 18.52, lon: 73.857, aliases: ["poona"] },
  { name: "Nagpur", state: "mh", lat: 21.146, lon: 79.088 },
  { name: "Nashik", state: "mh", lat: 19.998, lon: 73.79, aliases: ["nasik"] },
  { name: "Aurangabad", state: "mh", lat: 19.876, lon: 75.343, aliases: ["chhatrapati sambhajinagar"] },
  { name: "Delhi", state: "dl", lat: 28.614, lon: 77.209, aliases: ["new delhi"] },
  { name: "Gurugram", state: "hr", lat: 28.459, lon: 77.027, aliases: ["gurgaon"] },
  { name: "Faridabad", state: "hr", lat: 28.409, lon: 77.318 },
  { name: "Noida", state: "up", lat: 28.535, lon: 77.391 },
  { name: "Ghaziabad", state: "up", lat: 28.669, lon: 77.454 },
  { name: "Lucknow", state: "up", lat: 26.847, lon: 80.946 },
  { name: "Kanpur", state: "up", lat: 26.449, lon: 80.332 },
  { name: "Agra", state: "up", lat: 27.177, lon: 78.008 },
  { name: "Varanasi", state: "up", lat: 25.318, lon: 82.974, aliases: ["banaras", "benares", "kashi"] },
  { name: "Prayagraj", state: "up", lat: 25.436, lon: 81.846, aliases: ["allahabad"] },
  { name: "Meerut", state: "up", lat: 28.984, lon: 77.706 },
  { name: "Bengaluru", state: "ka", lat: 12.972, lon: 77.595, aliases: ["bangalore"] },
  { name: "Mysuru", state: "ka", lat: 12.296, lon: 76.639, aliases: ["mysore"] },
  { name: "Mangaluru", state: "ka", lat: 12.914, lon: 74.856, aliases: ["mangalore"] },
  { name: "Hubballi", state: "ka", lat: 15.365, lon: 75.124, aliases: ["hubli", "dharwad"] },
  { name: "Hyderabad", state: "tg", lat: 17.385, lon: 78.487, aliases: ["secunderabad"] },
  { name: "Warangal", state: "tg", lat: 17.969, lon: 79.594 },
  { name: "Chennai", state: "tn", lat: 13.083, lon: 80.271, aliases: ["madras"] },
  { name: "Coimbatore", state: "tn", lat: 11.017, lon: 76.956 },
  { name: "Madurai", state: "tn", lat: 9.925, lon: 78.12 },
  { name: "Tiruchirappalli", state: "tn", lat: 10.791, lon: 78.705, aliases: ["trichy"] },
  { name: "Kolkata", state: "wb", lat: 22.573, lon: 88.364, aliases: ["calcutta", "howrah"] },
  { name: "Siliguri", state: "wb", lat: 26.727, lon: 88.395 },
  { name: "Ahmedabad", state: "gj", lat: 23.023, lon: 72.571, aliases: ["amdavad", "gandhinagar"] },
  { name: "Surat", state: "gj", lat: 21.17, lon: 72.831 },
  { name: "Vadodara", state: "gj", lat: 22.307, lon: 73.181, aliases: ["baroda"] },
  { name: "Rajkot", state: "gj", lat: 22.304, lon: 70.802 },
  { name: "Jaipur", state: "rj", lat: 26.912, lon: 75.787 },
  { name: "Jodhpur", state: "rj", lat: 26.238, lon: 73.024 },
  { name: "Udaipur", state: "rj", lat: 24.585, lon: 73.713 },
  { name: "Kota", state: "rj", lat: 25.214, lon: 75.865 },
  { name: "Kochi", state: "kl", lat: 9.931, lon: 76.267, aliases: ["cochin", "ernakulam"] },
  { name: "Thiruvananthapuram", state: "kl", lat: 8.524, lon: 76.937, aliases: ["trivandrum"] },
  { name: "Kozhikode", state: "kl", lat: 11.259, lon: 75.78, aliases: ["calicut"] },
  { name: "Bhopal", state: "mp", lat: 23.26, lon: 77.413 },
  { name: "Indore", state: "mp", lat: 22.72, lon: 75.858 },
  { name: "Gwalior", state: "mp", lat: 26.218, lon: 78.183 },
  { name: "Jabalpur", state: "mp", lat: 23.182, lon: 79.987 },
  { name: "Patna", state: "br", lat: 25.594, lon: 85.138 },
  { name: "Gaya", state: "br", lat: 24.796, lon: 85.0 },
  { name: "Ranchi", state: "jh", lat: 23.344, lon: 85.31 },
  { name: "Jamshedpur", state: "jh", lat: 22.805, lon: 86.203 },
  { name: "Bhubaneswar", state: "or", lat: 20.296, lon: 85.825, aliases: ["bhubaneshwar", "cuttack"] },
  { name: "Raipur", state: "ct", lat: 21.251, lon: 81.63 },
  { name: "Visakhapatnam", state: "ap", lat: 17.687, lon: 83.219, aliases: ["vizag"] },
  { name: "Vijayawada", state: "ap", lat: 16.506, lon: 80.648 },
  { name: "Tirupati", state: "ap", lat: 13.629, lon: 79.419 },
  { name: "Chandigarh", state: "ch", lat: 30.734, lon: 76.779, aliases: ["mohali", "panchkula"] },
  { name: "Amritsar", state: "pb", lat: 31.634, lon: 74.872 },
  { name: "Ludhiana", state: "pb", lat: 30.901, lon: 75.857 },
  { name: "Dehradun", state: "ut", lat: 30.317, lon: 78.032 },
  { name: "Shimla", state: "hp", lat: 31.105, lon: 77.173 },
  { name: "Srinagar", state: "jk", lat: 34.084, lon: 74.797 },
  { name: "Jammu", state: "jk", lat: 32.727, lon: 74.857 },
  { name: "Leh", state: "jk", lat: 34.153, lon: 77.577 },
  { name: "Panaji", state: "ga", lat: 15.491, lon: 73.828, aliases: ["goa", "panjim", "margao"] },
  { name: "Puducherry", state: "py", lat: 11.941, lon: 79.808, aliases: ["pondicherry"] },
  { name: "Guwahati", state: "as", lat: 26.144, lon: 91.736 },
  { name: "Shillong", state: "ml", lat: 25.579, lon: 91.893 },
  { name: "Imphal", state: "mn", lat: 24.817, lon: 93.937 },
  { name: "Aizawl", state: "mz", lat: 23.727, lon: 92.718 },
  { name: "Agartala", state: "tr", lat: 23.831, lon: 91.287 },
  { name: "Kohima", state: "nl", lat: 25.675, lon: 94.109 },
  { name: "Itanagar", state: "ar", lat: 27.084, lon: 93.605 },
  { name: "Gangtok", state: "sk", lat: 27.331, lon: 88.614 },
  { name: "Port Blair", state: "an", lat: 11.623, lon: 92.727, aliases: ["sri vijaya puram"] },
];

const patterns = CITIES.flatMap((city) =>
  [city.name.toLowerCase(), ...(city.aliases ?? [])].map((term) => ({ city, term })),
);

/**
 * Finds the city in a seller's free-text location. Addresses run from specific
 * to general ("Jaipur Road, Ajmer Chowk, Pune"), so the last match wins; for
 * matches ending at the same place, the longer name does.
 */
export function findCity(location?: string | null): City | null {
  if (!location) return null;
  const text = location.toLowerCase();
  let best: { city: City; end: number; length: number } | null = null;
  for (const { city, term } of patterns) {
    const match = [...text.matchAll(new RegExp(`(?<![a-z])${term}(?![a-z])`, "g"))].at(-1);
    if (!match) continue;
    const end = match.index + term.length;
    if (!best || end > best.end || (end === best.end && term.length > best.length)) {
      best = { city, end, length: term.length };
    }
  }
  return best?.city ?? null;
}

/**
 * Longitude and latitude to map units. The outlines are Mercator; these
 * constants were fitted to the known extents of twelve states.
 */
export function project({ lat, lon }: { lat: number; lon: number }) {
  const mercator = (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
  return { x: 20.919 * lon - 1426.151, y: 838.055 - 20.9855 * mercator };
}
