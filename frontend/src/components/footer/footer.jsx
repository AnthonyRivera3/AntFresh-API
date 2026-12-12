import { Link } from "react-router-dom";
import { Leaf } from "lucide-react";
import "./footer.css";
import "./footer-mobile.css";

export default function Footer() {
  return (
    <footer className="af-footer"><div className="af-footer-inner">
      <div><Link to="/" className="af-footer-brand"><Leaf size={21} /> AntFresh</Link><p>Inventory management for supermarket businesses.</p></div>
      <nav aria-label="Footer navigation"><Link to="/">Home</Link><Link to="/dashboard">Dashboard preview</Link><Link to="/login">Sign in</Link></nav>
      <small>© {new Date().getFullYear()} AntFresh</small>
    </div></footer>
  );
}
