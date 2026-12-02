import Link from "next/link";
import Brand from "@/components/Brand";

const COLUMNS = [
  {
    title: "Platform",
    links: [
      ["/bundles", "Browse bundles"],
      ["/about", "About"],
      ["/impact", "Our impact"],
      ["/pricing", "Pricing"],
    ],
  },
  {
    title: "Partners",
    links: [
      ["/register", "Become a seller"],
      ["/organizations", "For organisations"],
      ["/dashboard", "Seller dashboard"],
      ["/support", "Support"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["/privacy", "Privacy"],
      ["/terms", "Terms"],
      ["/cookies", "Cookies"],
      ["/allergens", "Allergens"],
      ["/accessibility", "Accessibility"],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-grid">
        <div>
          <Brand />
          <p className="site-footer-note">
            Surplus food, collected before closing time.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h2>{col.title}</h2>
            <ul>
              {col.links.map(([href, label]) => (
                <li key={href}><Link href={href}>{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="site-footer-legal">
        © {new Date().getFullYear()} SaveBite. Map outlines adapted from{" "}
        <a href="https://github.com/VictorCazanave/svg-maps">svg-maps</a> by Victor Cazanave,{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
      </p>
    </footer>
  );
}
