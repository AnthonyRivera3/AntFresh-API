import { Outlet } from "react-router-dom";
import Navbar from "../../components/navbar/navbar.jsx";
import Footer from "../../components/footer/footer.jsx";
import "./public-layout.css";
import "./public-layout-mobile.css";

export default function PublicLayout() {
  return <div className="af-public-layout"><Navbar /><main className="af-public-main"><Outlet /></main><Footer /></div>;
}
