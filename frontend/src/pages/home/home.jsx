import Hero from "../../components/hero/hero.jsx";
import Features from "../../components/features/features.jsx";
import "./home.css";
import "./home-mobile.css";

export default function Home() {
  return <div className="af-home"><Hero /><Features /></div>;
}
