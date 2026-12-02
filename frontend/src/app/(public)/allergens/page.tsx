"use client";

export default function LicensePage() {
  return (
    <div className="page page-legal">
      <h1 className="page-title">Allergens Notice</h1>
      <p className="page-subtitle mb-6">
        Updated 2 December 2026, based on the allergen groups in India&apos;s Food Safety and Standards (Labelling and Display) Regulations, 2020
      </p>

      <div className="card legal">
        <div className="prose prose-lg max-w-none space-y-4">
          <h2 className="text-1xl font-bold mb-4">SaveBite allergens notice</h2>
          <p>
            We ask sellers to say whether a bundle contains, or may contain, any of the{" "}
            <strong>allergen groups that must be declared in India</strong>:
          </p>

          <ul>
            <li>Cereals containing gluten, such as wheat, rye, barley and oats</li>
            <li>Crustaceans, such as prawns and crab</li>
            <li>Milk and milk products</li>
            <li>Eggs and egg products</li>
            <li>Fish and fish products</li>
            <li>Peanuts, tree nuts and their products</li>
            <li>Soybeans and their products</li>
            <li>Sulphite at 10 mg/kg or more</li>
          </ul>

          <p>
            Other foods can cause reactions too, including mustard, sesame and chickpea flour (besan).
            Ask the seller about these before you reserve.
          </p>

          <h2>Veg and non-veg</h2>
          <p>
            Each bundle shows the mark its seller chose: a green dot for veg, a yellow dot for food
            containing egg, and a brown triangle for non-veg.
          </p>
          <p>
            Any other allergens may not be explicitly listed and <strong>must</strong> be checked yourself.
            For any enquiries visit our support page.
          </p>
        </div>
      </div>
    </div>
  );
}