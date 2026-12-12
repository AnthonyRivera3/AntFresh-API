import { Outlet, Link } from "react-router-dom";
import { UserRound } from "lucide-react";
import Sidebar from "../../components/sidebar/sidebar.jsx";
import "./dashboard-layout.css";
import "./dashboard-layout-mobile.css";

export default function DashboardLayout() {
  return (
    <div className="af-workspace">
      <Sidebar />
      <div className="af-workspace-main">
        <header className="af-workspace-header"><span>Inventory management / Workspace preview</span><Link to="/login"><UserRound size={19} /> Sign in</Link></header>
        <main className="af-workspace-content"><Outlet /></main>
      </div>
    </div>
  );
}
