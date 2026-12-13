import { Outlet, Link } from "react-router-dom";
import { UserRound } from "lucide-react";
import { useAuth } from "../../context/auth-context";
import Sidebar from "../../components/sidebar/sidebar.jsx";
import "./dashboard-layout.css";
import "./dashboard-layout-mobile.css";

export default function DashboardLayout() {
  const { user } = useAuth();
  return (
    <div className="af-workspace">
      <Sidebar />
      <div className="af-workspace-main">
        <header className="af-workspace-header"><span>Inventory management / Workspace</span><Link to="/dashboard/account" title={user?.email} style={{ minWidth: 0, whiteSpace: "normal", overflowWrap: "anywhere" }}><UserRound size={19} style={{ flexShrink: 0 }} /> {user?.email ?? "Account"}</Link></header>
        <main key={user?.id} className="af-workspace-content"><Outlet /></main>
      </div>
    </div>
  );
}
