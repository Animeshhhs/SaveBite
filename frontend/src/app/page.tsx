import Link from "next/link";
import Journey from "@/components/landing/Journey";
import BundleStory from "@/components/landing/BundleStory";
import FoodMap from "@/components/map/FoodMap";
import "./landing.css";

const SIDES = [
  {
    title: "For sellers",
    rows: [
      ["Bundles", "Post surplus food at a discount, with a pickup window."],
      ["Analytics", "See sell-through rates, which prices work and which categories go first."],
      ["Forecasts", "Compare demand models and get a suggested quantity to post."],
      ["Issues", "Answer reports from organisations in one place."],
    ],
    href: "/register",
    action: "Become a seller",
  },
  {
    title: "For organisations",
    rows: [
      ["Reserve", "Browse surplus from local sellers and hold what you need."],
      ["Collect", "Show your claim code at pickup. Reminders tell you when."],
      ["Impact", "Meals rescued, CO₂e saved and your weekly streak."],
      ["Badges", "Earned by collecting regularly."],
      ["Report", "Flag a problem with quality or availability."],
    ],
    href: "/organizations",
    action: "How organisations use it",
  },
];

export default function Home() {
  return (
    <div className="landing">
      <Journey />

      <div className="flow">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <h1 id="hero-title">Good food, going spare</h1>
            <p>
              SaveBite is a marketplace where food sellers list surplus at a discount and
              charitable organisations reserve it for collection. Pick a city to see who has food.
            </p>
            <div className="hero-actions">
              <Link href="/bundles" className="btn btn-primary">Browse bundles</Link>
              <a href="#how" className="btn btn-secondary">How it works</a>
            </div>
          </div>
          <FoodMap />
        </section>

        <BundleStory />

        <section className="sides" aria-labelledby="sides-title">
          <h2 id="sides-title" className="flow-title">Two sides of the counter</h2>
          <div className="sides-panel glass">
            {SIDES.map((side) => (
              <div key={side.title} className="side">
                <h3>{side.title}</h3>
                <dl>
                  {side.rows.map(([term, text]) => (
                    <div key={term}>
                      <dt>{term}</dt>
                      <dd>{text}</dd>
                    </div>
                  ))}
                </dl>
                <Link href={side.href} className="btn btn-secondary">{side.action}</Link>
              </div>
            ))}
          </div>
        </section>

        <section className="closing" aria-labelledby="closing-title">
          <h2 id="closing-title" className="flow-title">Start with one bundle</h2>
          <p>
            Every kilogram of food kept out of landfill avoids roughly 2.5 kg of CO₂e. SaveBite
            adds it up for each organisation, one collection at a time.
          </p>
          <div className="closing-actions">
            <Link href="/register" className="btn btn-primary btn-lg">Create free account</Link>
            <Link href="/bundles" className="btn btn-secondary btn-lg">Browse bundles</Link>
          </div>
          <p className="closing-note">
            We only use your data for purposes you have agreed to, and never disclose it to third
            parties without your consent. <Link href="/privacy" className="link">Privacy policy</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
