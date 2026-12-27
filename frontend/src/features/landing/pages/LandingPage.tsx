<<<<<<< ours
import { ArrowRight, CheckCircle2, Clock, HeartHandshake, Package, MessageCircle, ShieldCheck } from "lucide-react";
import HeroScene from "../components/HeroScene";  
import Button from "../../../components/common/Button";
import { useAuth } from "../../../hooks/useAuth";

interface LandingPageProps { onNavigate: (path: string) => void; }
const steps = [
  { icon: Package, title: "List what’s left", text: "Businesses publish surplus food with quantities, storage notes and a pickup deadline." },
  { icon: CheckCircle2, title: "Request what’s needed", text: "Receiving organizations request the quantities they can collect and distribute." },
  { icon: MessageCircle, title: "Arrange the pickup", text: "Both partners coordinate timing and collection details in a dedicated chat." },
  { icon: HeartHandshake, title: "Close the loop", text: "Both sides confirm the handover and receipt, keeping the donation record clear." },
];
export default function LandingPage({ onNavigate }: LandingPageProps) {
  const { currentUser } = useAuth();
  const accountPath = currentUser ? (currentUser.accountStatus === "active" ? "/dashboard" : "/login") : "/register";
  const accountLabel = currentUser ? (currentUser.accountStatus === "active" ? "Open workspace" : "View account status") : "Create an account";
  return (
    <div className="fb-landing">
      <section className="fb-hero">
        <div className="container fb-hero-grid">
          <div className="fb-hero-copy">
            <span className="fb-eyebrow"><span className="fb-dot" /> A better way to share food</span>
            <h1>Good food deserves a <em>second chance.</em></h1>
            <p>Connect surplus food from local businesses with community organizations that can put it to good use. Less waste. More nourishment. One shared purpose.</p>
            <div className="fb-actions">
              <Button size="lg" onClick={() => onNavigate(accountPath)}>Let's Start<ArrowRight size={19} aria-hidden="true" /></Button>
            </div>
            <div className="fb-trust"><ShieldCheck size={19} aria-hidden="true" /> Role-based accounts <span aria-hidden="true">·</span> <Clock size={19} aria-hidden="true" /> Time-sensitive pickups</div>
          </div>
          <HeroScene />
        </div>
      </section>
      <div className="fb-principles"><div className="container fb-principles-inner"><span>Rescue edible surplus.</span><span>Connect local partners.</span><span>Coordinate with care.</span></div></div>
      <section id="how-it-works" tabIndex={-1} className="fb-section">
        <div className="container">
          <div className="fb-section-heading"><div><span className="fb-eyebrow">01 / The process</span><h2>Four steps.<br />One meaningful handover.</h2></div><p>From the first listing to the final confirmation, FoodBridge keeps food donation coordination in one place.</p></div>
          <ol className="fb-steps">{steps.map(({icon: Icon, title, text}, i) => <li key={title}><div className="fb-step-top"><Icon size={28} strokeWidth={1.7} aria-hidden="true" /><span>0{i+1}</span></div><h3>{title}</h3><p>{text}</p></li>)}</ol>
        </div>
      </section>
      <section className="fb-section fb-partners" aria-labelledby="partners-heading">
        <div className="container">
          <div className="fb-section-heading"><div><span className="fb-eyebrow">02 / Our community</span><h2 id="partners-heading">Two sides.<br />One shared mission.</h2></div><p>Built for food businesses and receiving organizations working together to make the most of edible surplus.</p></div>
          <div className="fb-partner-grid">
            <article id="for-businesses" tabIndex={-1} className="fb-partner"><img src="/images/businesses.jpg" alt="Food business staff preparing surplus for donation" loading="lazy" /><div className="fb-partner-body"><span className="fb-eyebrow">For food businesses</span><h3>Give your surplus a purpose.</h3><p>List available food, manage donation requests and arrange collection with receiving organizations.</p></div></article>
            <article id="for-organizations" tabIndex={-1} className="fb-partner"><img src="/images/organizations.jpg" alt="Community volunteers sorting donated food" loading="lazy" /><div className="fb-partner-body"><span className="fb-eyebrow">For NGOs and care organizations</span><h3>Bring more food to the table.</h3><p>Browse donations, request suitable quantities and coordinate pickup directly with food donors.</p></div></article>
          </div>
        </div>
      </section>
      <section className="fb-section fb-final"><div className="container"><div className="fb-final-panel"><div><span className="fb-eyebrow">03 / Take the first step</span><h2>Let’s make good food go further.</h2><p>Join the network and help turn edible surplus into community support.</p></div><div className="fb-actions"><Button variant="pear" size="lg" onClick={() => onNavigate(accountPath)}>{accountLabel}<ArrowRight size={19} aria-hidden="true" /></Button>{!currentUser && <Button variant="outline-inverse" size="lg" onClick={() => onNavigate("/login")}>Log in</Button>}</div></div></div></section>
    </div>
  );
}
=======
export default function LandingPage({onNavigate}:{onNavigate:(path:string)=>void}){return <main className="fb-landing"><header><a href="/" aria-label="FoodBridge home">FoodBridge</a><nav aria-label="Account"><button onClick={()=>onNavigate('/login')}>Sign in</button><button onClick={()=>onNavigate('/register')}>Join FoodBridge</button></nav></header><section><p>FOOD RESCUE · COMMUNITY SUPPORT</p><h1>Good food belongs on a table, not in a bin.</h1><p>Connect food businesses with receiving organizations. Donate surplus food or request what your community needs.</p><button onClick={()=>onNavigate('/register')}>Get started</button></section><div className="fb-landing-grid"><article><h2>For businesses</h2><p>List surplus food and respond to community needs.</p><button onClick={()=>onNavigate('/register')}>Register as a business</button></article><article><h2>For organizations</h2><p>Browse donations or publish a food request.</p><button onClick={()=>onNavigate('/register')}>Register your organization</button></article></div></main>}
>>>>>>> theirs
