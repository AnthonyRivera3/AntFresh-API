import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Leaf, Menu, X, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/auth-context";
import "./navbar.css";
import "./navbar-mobile.css";

export default function Navbar() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);
  return (
    <header className="af-navbar">
      <div className="af-navbar-inner">
        <Link to="/" className="af-brand" onClick={closeMenu}>
          <span className="af-brand-mark"><Leaf size={23} /></span>
          <span>AntFresh<small>INVENTORY MANAGEMENT</small></span>
        </Link>
        <button type="button" className="af-menu-toggle" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="af-navigation" onClick={() => setOpen(value => !value)}>
          {open ? <X size={25} /> : <Menu size={25} />}
        </button>
        <nav id="af-navigation" className={`af-nav ${open ? "af-nav-open" : ""}`} aria-label="Main navigation">
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <a href="/#features" onClick={closeMenu}>Features</a>
          <NavLink to="/dashboard" onClick={closeMenu}>Dashboard</NavLink>
          <div className="af-nav-actions">
            {!loading && (user ? <Link className="af-nav-cta" to="/dashboard/account" onClick={closeMenu}>My account <ArrowRight size={16} /></Link> : <><NavLink to="/login" onClick={closeMenu}>Sign in</NavLink><Link className="af-nav-cta" to="/register" onClick={closeMenu}>Get started <ArrowRight size={16} /></Link></>)}
          </div>
        </nav>
      </div>
    </header>
  );
}
