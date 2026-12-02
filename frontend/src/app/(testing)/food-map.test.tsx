import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FoodMap from "@/components/map/FoodMap";
import { CITIES, findCity, project } from "@/components/map/cities";
import { STATES, MAP_WIDTH, MAP_HEIGHT } from "@/components/map/indiaStates";
import { bundlesApi } from "@/lib/api/api";

vi.mock("@/lib/api/api", () => ({ bundlesApi: { listForMap: vi.fn() } }));

const bundle = (id: string, title: string, seller: string, locationText: string, total: number, reserved = 0, category = "Bakery") => ({
  postingId: id,
  title,
  seller: { sellerId: seller, name: seller, locationText, createdAt: "" },
  category: { categoryId: category, name: category },
  quantityTotal: total,
  quantityReserved: reserved,
  pickupStartAt: "2026-12-02T12:00:00Z",
  pickupEndAt: "2026-12-02T13:00:00Z",
});

const panel = () => within(screen.getByRole("region", { name: /who has food/i }));

describe("findCity", () => {
  it.each([
    ["Bandra, Mumbai", "Mumbai"],
    ["MG Road, Bangalore 560001", "Bengaluru"],
    ["Connaught Place, New Delhi", "Delhi"],
    ["Jaipur Road, Pune", "Pune"],
    ["Navi Mumbai", "Mumbai"],
    ["Jammu", "Jammu"],
  ])("places %s in %s", (text, city) => {
    expect(findCity(text)?.name).toBe(city);
  });

  it.each(["Exeter High St", "", null, undefined, "Agrabad"])("does not place %s", (text) => {
    expect(findCity(text)).toBeNull();
  });
});

describe("city data", () => {
  it("has a known state and lands inside the map for every city", () => {
    const ids = new Set(STATES.map((s) => s.id));
    for (const city of CITIES) {
      const { x, y } = project(city);
      expect(ids.has(city.state), city.name).toBe(true);
      expect(x > 0 && x < MAP_WIDTH && y > 0 && y < MAP_HEIGHT, city.name).toBe(true);
    }
  });
});

describe("FoodMap", () => {
  beforeEach(() => vi.clearAllMocks());

  it("groups live bundles by city and opens a city from its marker", async () => {
    vi.mocked(bundlesApi.listForMap).mockResolvedValue({
      content: [
        bundle("b1", "Bread box", "Bakery A", "Bandra, Mumbai", 5, 2),
        bundle("b2", "Thali", "Kitchen B", "Dadar, Mumbai", 4, 0, "Meals"),
        bundle("b3", "Sold out", "Bakery C", "Pune", 2, 2),
        bundle("b4", "Scones", "Bakery D", "Exeter High St", 3),
      ],
    });
    render(<FoodMap sampleWhenEmpty />);

    const marker = await screen.findByRole("button", { name: "Mumbai: 7 bundles from 2 sellers" });
    expect(panel().getByText("7 bundles in 1 city")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /pune/i })).not.toBeInTheDocument();
    expect(panel().getByText(/1 more listing without a city/i)).toBeInTheDocument();
    expect(screen.queryByText(/sample listings/i)).not.toBeInTheDocument();

    await userEvent.click(marker);
    expect(panel().getByRole("heading", { name: "Mumbai" })).toBeInTheDocument();
    expect(panel().getByText("Bakery A, Bandra, Mumbai")).toBeInTheDocument();
    expect(panel().getAllByRole("link", { name: /view and reserve/i })[0]).toHaveAttribute("href", "/bundles/b1");
  });

  it("filters by category", async () => {
    vi.mocked(bundlesApi.listForMap).mockResolvedValue({
      content: [bundle("b1", "Bread box", "A", "Mumbai", 5), bundle("b2", "Thali", "B", "Delhi", 4, 0, "Meals")],
    });
    render(<FoodMap />);
    await userEvent.click(await screen.findByRole("button", { name: "Meals" }));
    expect(panel().getByText("4 bundles in 1 city")).toBeInTheDocument();
  });

  it("labels sample listings and gives them no reserve link", async () => {
    vi.mocked(bundlesApi.listForMap).mockRejectedValue(new Error("offline"));
    render(<FoodMap sampleWhenEmpty />);
    expect(await screen.findByText(/sample listings, for preview only/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /^Mumbai:/ }));
    expect(screen.queryByRole("link", { name: /view and reserve/i })).not.toBeInTheDocument();
  });

  it("never invents listings when samples are off", async () => {
    vi.mocked(bundlesApi.listForMap).mockRejectedValue(new Error("offline"));
    render(<FoodMap sampleWhenEmpty={false} />);
    expect(await screen.findByText(/can't be loaded right now/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /bundles from/ })).not.toBeInTheDocument();
  });
});
