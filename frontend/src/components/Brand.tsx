import Link from "next/link";

/* The PNG is used instead of the SVG because the SVG's grain and blur filters
   are re-rendered by the browser on every frame while the logo animates. */
export function BrandMark({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={size > 96 ? "/savebite-cookie-512.png" : "/android-chrome-192.png"}
      alt=""
      width={size}
      height={size}
      className={className}
    />
  );
}

export default function Brand() {
  return (
    <Link href="/" className="brand" aria-label="SaveBite home">
      <BrandMark size={40} className="brand-mark" />
      <span className="brand-text">
        Save<span className="brand-accent">Bite</span>
      </span>
    </Link>
  );
}
