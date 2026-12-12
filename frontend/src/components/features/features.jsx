import { Package, Boxes, Layers, TriangleAlert } from "lucide-react";
import "./features.css";
import "./features-mobile.css";

const features = [
  { icon: Package, title: "Product management", description: "Maintain your product catalog, brands, SKUs, prices and stock quantities." },
  { icon: Boxes, title: "Pallet tracking", description: "Keep track of bulk inventory and units per pallet alongside individual products." },
  { icon: Layers, title: "Department organization", description: "Group merchandise by department to find the items your business needs." },
  { icon: TriangleAlert, title: "Stock visibility", description: "Identify low-stock items and plan replenishment from one workspace." },
];

export default function Features() {
  return (
    <section id="features" className="af-features" aria-labelledby="af-features-title">
      <div className="af-features-heading"><span>THE ANT FRESH WORKSPACE</span><h2 id="af-features-title">Everything in its place.</h2><p>Built around the everyday inventory needs of supermarket owners.</p></div>
      <div className="af-features-grid">
        {features.map(({ icon: Icon, title, description }) => (
          <article key={title} className="af-feature-card"><div><Icon size={23} /></div><h3>{title}</h3><p>{description}</p></article>
        ))}
      </div>
    </section>
  );
}
