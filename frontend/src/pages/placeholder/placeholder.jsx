import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import "./placeholder.css";
import "./placeholder-mobile.css";

export default function Placeholder({ title, description, backTo }) {
  return <section className="af-placeholder"><span>ANTFRESH</span><h1>{title}</h1><p>{description}</p><Link to={backTo}><ArrowLeft size={17} /> Go back</Link></section>;
}
