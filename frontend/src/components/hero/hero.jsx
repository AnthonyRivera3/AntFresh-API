import { Link } from "react-router-dom";
import { ArrowRight, Boxes, Package, Layers, ShieldCheck, BarChart3 } from "lucide-react";
import "./hero.css";
import "./hero-mobile.css";

export default function Hero() {
  return (
    <section className="af-hero" aria-labelledby="af-hero-title">
      <div className="af-hero-inner">
        <div className="af-hero-copy">
          <span className="af-hero-eyebrow"><span /> BUILT FOR SUPERMARKETS</span>
          <h1 id="af-hero-title">Stock smarter.<br /><span>Manage better.</span></h1>
          <p>One workspace for your supermarket inventory. Organize products, track stock by unit or pallet, and keep your departments running smoothly.</p>
          <div className="af-hero-actions">
            <Link to="/register" className="af-hero-primary">Get started <ArrowRight size={19} /></Link>
            <Link to="/dashboard" className="af-hero-secondary">Explore dashboard</Link>
          </div>
          <div className="af-hero-note"><ShieldCheck size={17} /> Designed for private, account-based inventory management.</div>
        </div>
        <div className="af-hero-preview" aria-label="Illustration of the planned inventory dashboard">
          <div className="af-preview-heading"><div><span>YOUR WORKSPACE</span><h2>Inventory overview</h2></div><BarChart3 size={25} /></div>
          <div className="af-preview-grid">
            <div><Package size={22} /><span>Products</span><strong>—</strong></div>
            <div><Boxes size={22} /><span>Pallets</span><strong>—</strong></div>
          </div>
          <div className="af-preview-departments">
            <h3><Layers size={17} /> Department overview</h3>
            {["Food", "Beverages", "Utilities", "Pet food"].map((name, index) => (
              <div key={name} className="af-preview-row"><span>{name}</span><div><i style={{ width: `${[76, 58, 44, 32][index]}%` }} /></div></div>
            ))}
          </div>
          <p className="af-preview-caption">Illustrative layout · not live inventory data</p>
        </div>
      </div>
    </section>
  );
}
