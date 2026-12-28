
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Package,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";

import HeroScene from "../components/HeroScene";
import Button from "../../../components/common/Button";
import { useAuth } from "../../../hooks/useAuth";

import foodBridgeFooterLogo from "../../../assets/images/foodbridge-logo-footer.png";
import businessesImage from "../../../assets/images/foodbridge-businesses.jpg";
import organizationsImage from "../../../assets/images/foodbridge-organizations.jpg";

interface LandingPageProps {
  onNavigate: (path: string) => void;
}

const steps = [
  {
    icon: Package,
    title: "List what’s left",
    text: "Businesses publish surplus food with quantities, storage notes and a pickup deadline.",
  },
  {
    icon: CheckCircle2,
    title: "Request what’s needed",
    text: "Receiving organizations request the quantities they can collect and distribute.",
  },
  {
    icon: MessageCircle,
    title: "Arrange the pickup",
    text: "Both partners coordinate timing and collection details in a dedicated chat.",
  },
  {
    icon: HeartHandshake,
    title: "Close the loop",
    text: "Both sides confirm the handover and receipt, keeping the donation record clear.",
  },
];

export default function LandingPage({ onNavigate }: LandingPageProps) {
  const { currentUser } = useAuth();

  const accountPath = currentUser
    ? currentUser.accountStatus === "active"
      ? "/dashboard"
      : "/login"
    : "/register";

  const accountLabel = currentUser
    ? currentUser.accountStatus === "active"
      ? "Open workspace"
      : "View account status"
    : "Create an account";

  return (
    <div className="fb-landing">

      {/* =====================================
          HERO SECTION
      ====================================== */}

      <section className="fb-hero">
        <div className="container fb-hero-grid">

          <div className="fb-hero-copy">
            <span className="fb-eyebrow">
              <span className="fb-dot" />
              A better way to share food
            </span>

            <h1>
              Good food deserves a <em>second chance.</em>
            </h1>

            <p>
              Connect surplus food from local businesses with community
              organizations that can put it to good use. Less waste.
              More nourishment. One shared purpose.
            </p>

            <div className="fb-actions">
              <Button
                size="lg"
                onClick={() => onNavigate(accountPath)}
              >
                Let's Start
                <ArrowRight size={19} aria-hidden="true" />
              </Button>
            </div>

            <div className="fb-trust">
              <ShieldCheck size={19} aria-hidden="true" />
              Role-based accounts
              <span aria-hidden="true">·</span>
              <Clock size={19} aria-hidden="true" />
              Time-sensitive pickups
            </div>
          </div>

          <HeroScene />

        </div>
      </section>

      {/* =====================================
          PRINCIPLES SECTION
      ====================================== */}

      <div className="fb-principles">
        <div className="container fb-principles-inner">
          <span>Rescue edible surplus.</span>
          <span>Connect local partners.</span>
          <span>Coordinate with care.</span>
        </div>
      </div>

      {/* =====================================
          HOW IT WORKS SECTION
      ====================================== */}

      <section
        id="how-it-works"
        tabIndex={-1}
        className="fb-section"
      >
        <div className="container">

          <div className="fb-section-heading">
            <div>
              <span className="fb-eyebrow">
                01 / The process
              </span>

              <h2>
                Four steps.
                <br />
                One meaningful handover.
              </h2>
            </div>

            <p>
              From the first listing to the final confirmation,
              FoodBridge keeps food donation coordination in one place.
            </p>
          </div>

          <ol className="fb-steps">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title}>
                <div className="fb-step-top">
                  <Icon
                    size={28}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  <span>0{i + 1}</span>
                </div>

                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>

        </div>
      </section>

      {/* =====================================
          PARTNERS SECTION
      ====================================== */}

      <section
        className="fb-section fb-partners"
        aria-labelledby="partners-heading"
      >
        <div className="container">

          <div className="fb-section-heading">
            <div>
              <span className="fb-eyebrow">
                02 / Our community
              </span>

              <h2 id="partners-heading">
                Two sides.
                <br />
                One shared mission.
              </h2>
            </div>

            <p>
              Built for food businesses and receiving organizations
              working together to make the most of edible surplus.
            </p>
          </div>

          <div className="fb-partner-grid">

            {/* Food Businesses Card */}
            <article
              id="for-businesses"
              tabIndex={-1}
              className="fb-partner"
            >
              <img
                src={businessesImage}
                alt="Food business staff preparing surplus food for donation."
                loading="lazy"
              />

              <div className="fb-partner-body">
                <span className="fb-eyebrow">
                  For food businesses
                </span>

                <h3>
                  Give your surplus a purpose.
                </h3>

                <p>
                  List available food, manage donation requests and
                  arrange collection with receiving organizations.
                </p>
              </div>
            </article>

            {/* Receiving Organizations Card */}
            <article
              id="for-organizations"
              tabIndex={-1}
              className="fb-partner"
            >
              <img
                src={organizationsImage}
                alt="Community volunteers sorting donated food."
                loading="lazy"
              />

              <div className="fb-partner-body">
                <span className="fb-eyebrow">
                  For NGOs and care organizations
                </span>

                <h3>
                  Bring more food to the table.
                </h3>

                <p>
                  Browse donations, request suitable quantities and
                  coordinate pickup directly with food donors.
                </p>
              </div>
            </article>

          </div>
        </div>
      </section>

      {/* =====================================
          FINAL CALL TO ACTION
      ====================================== */}

      <section className="fb-section fb-final">
        <div className="container">

          <div className="fb-final-panel">

            <div>
              <span className="fb-eyebrow">
                03 / Take the first step
              </span>

              <h2>
                Let’s make good food go further.
              </h2>

              <p>
                Join the network and help turn edible surplus into
                community support.
              </p>
            </div>

            {/* Final CTA Buttons */}
            <div className="fb-actions fb-final-actions">

              <Button
                variant="pear"
                size="lg"
                onClick={() => onNavigate(accountPath)}
              >
                {accountLabel}
                <ArrowRight size={19} aria-hidden="true" />
              </Button>

              {!currentUser && (
                <Button
                  variant="outline-inverse"
                  size="lg"
                  onClick={() => onNavigate("/login")}
                >
                  Log in
                </Button>
              )}

            </div>

          </div>
        </div>
      </section>

      {/* =====================================
          FOODBRIDGE FOOTER
      ====================================== */}

      <footer className="fb-footer">
        <div className="container fb-footer-inner">

          {/* Footer Brand */}
          <div className="fb-footer-brand">

            <button
              type="button"
              className="fb-footer-logo"
              onClick={() => onNavigate("/")}
              aria-label="FoodBridge home"
            >
              <img
                src={foodBridgeFooterLogo}
                alt="FoodBridge"
              />
            </button>

            <p>
              Connecting food businesses with community organizations
              to give surplus food a meaningful second life.
            </p>

          </div>

          {/* Footer Navigation */}
          <nav
            className="fb-footer-nav"
            aria-label="Footer navigation"
          >

            <a href="#how-it-works">
              How it works
            </a>

            <button
              type="button"
              onClick={() => onNavigate("/login")}
            >
              Log in
            </button>

            <button
              type="button"
              onClick={() => onNavigate("/register")}
            >
              Register
            </button>

          </nav>

          {/* Footer Bottom */}
          <div className="fb-footer-bottom">

            <span>
              FoodBridge · Good food, shared purpose.
            </span>

            <span>
              Making food sharing easier, together.
            </span>

          </div>

        </div>
      </footer>

    </div>
  );
}
