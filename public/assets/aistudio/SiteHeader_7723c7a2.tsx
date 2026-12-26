interface Props { onLogin: () => void; onRegister: () => void; onHome: () => void; }
export default function SiteHeader({ onLogin, onRegister, onHome }: Props) {
  return <header className="site-header"><button className="brand" onClick={onHome}><span className="brand-mark">f</span>foodbridge</button><nav><a href="#how-it-works">How it works</a><a href="#mission">Our mission</a></nav><div className="header-actions"><button className="button button-quiet" onClick={onLogin}>Log in</button><button className="button button-dark" onClick={onRegister}>Join FoodBridge</button></div></header>;
}
