interface Props { number: string; title: string; description: string; icon: string; }
export default function FeatureCard({ number, title, description, icon }: Props) {
  return <article className="feature-card"><div className="feature-top"><span className="feature-icon">{icon}</span><span className="feature-number">{number}</span></div><h3>{title}</h3><p>{description}</p></article>;
}
