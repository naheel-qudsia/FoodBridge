
import { HeartHandshake, Leaf, Package } from "lucide-react";
import { type PointerEvent } from "react";

import heroImage from "../../../assets/images/foodbridge-hero.jpg";

// CSS perspective creates depth without a WebGL dependency or render loop.
export default function HeroScene() {
  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (
      event.pointerType !== "mouse" ||
      !window.matchMedia(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
      ).matches
    ) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();

    if (!bounds.width || !bounds.height) return;

    const x = Math.max(
      -1,
      Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1)
    );

    const y = Math.max(
      -1,
      Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1)
    );

    event.currentTarget.style.setProperty("--scene-rx", `${-y * 5}deg`);
    event.currentTarget.style.setProperty("--scene-ry", `${x * 5}deg`);
  }

  function resetTilt(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty("--scene-rx");
    event.currentTarget.style.removeProperty("--scene-ry");
  }

  return (
    <div
      className="fb-hero-visual fb-scene"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
    >
      <div className="fb-scene-halo" aria-hidden="true" />

      <div className="fb-scene-stage">

        {/* FoodBridge Hero Image */}
        <img
          className="fb-hero-photo"
          src={heroImage}
          alt="A bakery worker handing a bag of fresh bread to a community volunteer."
          fetchPriority="high"
        />

        {/* Floating Leaf Icon */}
        <div
          className="fb-scene-token fb-scene-token--leaf"
          aria-hidden="true"
        >
          <Leaf size={32} strokeWidth={1.6} />
        </div>

        {/* Floating Package Icon */}
        <div
          className="fb-scene-token fb-scene-token--box"
          aria-hidden="true"
        >
          <Package size={30} strokeWidth={1.6} />
        </div>

        {/* Information Card */}
        <div className="fb-photo-note">
          <span className="fb-note-icon">
            <HeartHandshake aria-hidden="true" />
          </span>

          <div>
            <strong>From surplus to support.</strong>
            <small>Every handover has a purpose.</small>
          </div>
        </div>

      </div>
    </div>
  );
}
