import { API_BASE_URL } from "@/lib/api/base";
import type { BundlePosting } from "@/lib/api/types";

/** The seller's photo, or the cookie placeholder when there isn't one. */
export default function BundleImage({
  bundle,
  className,
  alt = "",
}: {
  bundle: Pick<BundlePosting, "postingId" | "photoUpdatedAt">;
  className: string;
  alt?: string;
}) {
  if (!bundle.photoUpdatedAt) return <div className={className} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`${className} bundle-photo`}
      src={`${API_BASE_URL}/bundles/${bundle.postingId}/photo?v=${encodeURIComponent(bundle.photoUpdatedAt)}`}
      alt={alt}
      loading="lazy"
    />
  );
}
