export default function FoodSafetyDisclaimer() {
  return (
    <div
      role="alert"
      style={{
        padding: "0.75rem 1rem",
        borderRadius: "0.5rem",
        border: "1px solid var(--tint-warn-line)",
        backgroundColor: "var(--tint-warn)",
        fontSize: "0.85rem",
        lineHeight: 1.5,
        color: "var(--foreground)",
      }}
    >
      <p style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
        Food Safety Notice
      </p>
      <p>
        Surplus food bundles are provided on a <strong>consume at your own risk</strong> basis.
        Allergen information is supplied by the seller and may not be complete.
        If you have a food allergy or intolerance, please check directly with the seller before consuming.
        Sellers are responsible for following food safety rules set by FSSAI, including veg or non-veg
        and allergen declarations. SaveBite cannot guarantee the accuracy of this information.
      </p>
    </div>
  );
}
