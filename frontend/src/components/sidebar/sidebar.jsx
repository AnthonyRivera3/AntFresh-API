import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Leaf, LayoutDashboard, Package, Layers, Boxes, TriangleAlert, UserRound, ArrowLeft, Menu, X } from "lucide-react";
import "./sidebar.css";
import "./sidebar-mobile.css";

const links = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/products", label: "Products", icon: Package },
  { to: "/dashboard/departments", label: "Departments", icon: Layers },
  { to: "/dashboard/pallets", label: "Pallets", icon: Boxes },
  { to: "/dashboard/low-stock", label: "Low stock", icon: TriangleAlert },
  { to: "/dashboard/account", label: "Account", icon: UserRound },
];

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <aside className="af-sidebar">
      <div className="af-sidebar-heading">
        <Link to="/" className="af-sidebar-brand" onClick={close}><Leaf size={23} /><span>AntFresh<small>BUSINESS WORKSPACE</small></span></Link>
        <button type="button" className="af-sidebar-toggle" aria-label={open ? "Close workspace menu" : "Open workspace menu"} aria-expanded={open} aria-controls="af-sidebar-navigation" onClick={() => setOpen(v => !v)}>{open ? <X size={23} /> : <Menu size={23} />}</button>
      </div>
      <nav id="af-sidebar-navigation" className={`af-sidebar-navigation ${open ? "af-sidebar-open" : ""}`} aria-label="Workspace navigation">
        <span className="af-sidebar-label">WORKSPACE</span>
        {links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={close}><Icon size={19} />{label}</NavLink>)}
        <Link to="/" className="af-sidebar-back" onClick={close}><ArrowLeft size={18} /> Back to home</Link>
      </nav>
      <div className="af-sidebar-bottom">AntFresh · Inventory workspace</div>
    </aside>
  );
}
