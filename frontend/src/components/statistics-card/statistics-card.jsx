import "./statistics-card.css";
import "./statistics-card-mobile.css";

export default function StatisticsCard({ icon: Icon, label, value, description }) {
  return (
    <article className="af-stat-card"><div className="af-stat-icon"><Icon size={20} /></div><p>{label}</p><strong>{value}</strong><small>{description}</small></article>
  );
}
