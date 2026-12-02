"use client";

import { useEffect, useRef, useState } from "react";

const STEPS = [
  {
    status: "Listed",
    time: "4:10 pm",
    title: "A seller lists what's left",
    text: "Price, quantity, allergens and a pickup window. Organisations can see it as soon as it's published.",
  },
  {
    status: "Reserved",
    time: "4:24 pm",
    title: "An organisation reserves it",
    text: "Reserving a bundle gives them a six-digit claim code, and takes that bundle off the shelf for everyone else.",
  },
  {
    status: "Collected",
    time: "5:42 pm",
    title: "Someone turns up with the code",
    text: "The seller types it in and the order is marked collected. The meals and the CO₂e saved go on the organisation's record.",
  },
];

/** One example bundle whose ticket updates as the reader scrolls the steps. */
export default function BundleStory() {
  const steps = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: "-50% 0px -49% 0px" },
    );
    steps.current?.querySelectorAll("li").forEach((li) => observer.observe(li));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="how" className="story" aria-labelledby="how-title">
      <h2 id="how-title" className="flow-title">One bakery box, start to finish</h2>

      <div className="story-body">
        <div className="ticket glass" data-step={active}>
          <div className="ticket-head">
            <span>Example bundle</span>
            <strong>{STEPS[active].status}</strong>
          </div>
          <p className="ticket-title">Bakery box</p>
          <dl>
            <div><dt>Discount</dt><dd>60% off</dd></div>
            <div><dt>Pickup</dt><dd>5:30 to 6:30 pm</dd></div>
            <div><dt>Allergens</dt><dd>Gluten, milk, egg</dd></div>
          </dl>
          <div className="ticket-code" aria-hidden="true">
            {"402917".split("").map((digit, i) => (
              <span key={i} style={{ transitionDelay: `${i * 45}ms` }}>{digit}</span>
            ))}
          </div>
          <ul className="ticket-log">
            {STEPS.map((step, i) => (
              <li key={step.status} className={i <= active ? "is-done" : undefined}>
                <span>{step.status}</span>
                <span>{step.time}</span>
              </li>
            ))}
          </ul>
        </div>

        <ol ref={steps} className="story-steps">
          {STEPS.map((step, i) => (
            <li key={step.title} data-step={i} className={i === active ? "is-active" : undefined}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
