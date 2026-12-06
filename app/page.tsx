"use client";

import Image from "next/image";
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Check, Clock3, MapPin, Menu, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { categories, dishes } from "./menu";
import { maxPartySize, reservationError, reservationTimes, reservationWindow } from "./reservation";

const githubPages = process.env.NEXT_PUBLIC_GITHUB_PAGES === "true";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const links = [
  { label: "Menu", href: "#menu" },
  { label: "Our Story", href: "#story" },
  { label: "Visit", href: "#visit" },
];

function Wordmark() {
  return (
    <a href="#top" className="wordmark" aria-label="Soul Restaurant, home">
      <span className="brand-mark" aria-hidden="true">✧</span>
      <span className="brand-name">SOUL<small>Restaurant</small></span>
    </a>
  );
}

function ReservationDialog({ dialog, bookingWindow }: {
  dialog: React.RefObject<HTMLDialogElement | null>;
  bookingWindow: ReturnType<typeof reservationWindow> | null;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [date, setDate] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const request = useRef<{ signature: string; id: string } | null>(null);
  const times = bookingWindow && date === bookingWindow.date
    ? reservationTimes.filter((time) => time > bookingWindow.time)
    : reservationTimes;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    const values = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      date: String(data.get("date") ?? ""),
      time: String(data.get("time") ?? ""),
      guests: Number(data.get("guests")),
      notes: String(data.get("notes") ?? ""),
    };
    const validation = reservationError(values.date, values.time, values.guests);
    if (validation) {
      setError(validation);
      return;
    }

    setError("");
    setPending(true);
    try {
      const signature = JSON.stringify(values);
      if (request.current?.signature !== signature) request.current = { signature, id: crypto.randomUUID() };
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, requestId: request.current.id }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Please try again in a moment.");
        return;
      }
      setReference(result.reference);
      form.current?.reset();
      setDate("");
      request.current = null;
    } catch {
      setError("We couldn’t reach the restaurant site. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <dialog ref={dialog} className="booking" aria-labelledby="booking-title" onClose={() => { if (reference) setReference(""); setError(""); }} onClick={(event) => { if (event.target === event.currentTarget && !pending) dialog.current?.close(); }} onCancel={(event) => { if (pending) event.preventDefault(); }}>
      <div className="booking-inner">
        <button className="icon-button close-booking" type="button" aria-label="Close reservation" disabled={pending} onClick={() => dialog.current?.close()}><X size={23} /></button>
        {reference ? (
          <div className="confirmation" role="status">
            <span className="confirmation-icon"><Check size={27} /></span>
            <h2 id="booking-title">Request saved.</h2>
            <p>Your reference is <strong>{reference}</strong>. This is a request only. A table has not been confirmed.</p>
            <button type="button" className="button button-primary" onClick={() => dialog.current?.close()}>Done <ArrowRight size={17} /></button>
          </div>
        ) : (
          <>
            <p className="eyebrow"><CalendarDays size={15} /> Dinner in Príncipe Real</p>
            <h2 id="booking-title">Reserve a table.</h2>
            <p className="booking-intro">Dinner is served Tuesday through Sunday. All times are Lisbon local time.</p>
            <form ref={form} onSubmit={submit}>
              <div className="booking-fields">
                <label>Date<input name="date" type="date" required min={bookingWindow?.date} max={bookingWindow?.lastDate} value={date} onChange={(event) => { setDate(event.target.value); setError(""); }} /></label>
                <label>Time<select name="time" key={date} required defaultValue=""><option value="" disabled>{times.length ? "Select time" : "No times left"}</option>{times.map((time) => <option key={time}>{time}</option>)}</select></label>
                <label>Guests<select name="guests" defaultValue="2">{Array.from({ length: maxPartySize }, (_, index) => index + 1).map((guests) => <option key={guests} value={guests}>{guests} {guests === 1 ? "guest" : "guests"}</option>)}</select></label>
                <label className="contact-field">Name<input name="name" required autoComplete="name" minLength={2} maxLength={100} placeholder="Your name" /></label>
                <label className="contact-field">Email<input name="email" type="email" required autoComplete="email" maxLength={254} placeholder="you@example.com" /></label>
                <label className="wide-field">Notes <span>(optional)</span><textarea name="notes" rows={2} maxLength={500} placeholder="Dietary needs or a special occasion" /></label>
              </div>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button type="submit" className="button button-primary booking-submit" disabled={pending}>{pending ? "Saving request…" : "Request a table"} <ArrowRight size={17} /></button>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}

export default function Home() {
  const [category, setCategory] = useState<(typeof categories)[number]>(categories[0]);
  const [mobileNavigation, setMobileNavigation] = useState(false);
  const [bookingWindow, setBookingWindow] = useState<ReturnType<typeof reservationWindow> | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const visibleDishes = category === categories[0] ? dishes.slice(0, 3) : dishes.filter((dish) => dish.category === category);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) {
          target.classList.add("in-view");
          observer.unobserve(target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll("[data-reveal]").forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileNavigation) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavigation(false);
        menuToggle.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileNavigation]);

  const reserve = () => {
    setMobileNavigation(false);
    setBookingWindow(reservationWindow());
    dialog.current?.showModal();
  };

  return (
    <>
      <span id="top" className="page-top" aria-hidden="true" />
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="site-header">
        <div className="header-inner">
          <Wordmark />
          <nav aria-label="Main navigation" id="main-navigation" className={mobileNavigation ? "navigation is-open" : "navigation"}>
            {links.map(({ label, href }) => <a key={href} href={href} onClick={() => setMobileNavigation(false)}>{label}</a>)}
          </nav>
          <div className="header-actions">
            {githubPages
              ? <a className="button button-primary header-book" href="#visit">Plan a Visit <ArrowUpRight size={16} /></a>
              : <button className="button button-primary header-book" type="button" onClick={reserve}>Book a Table <ArrowUpRight size={16} /></button>}
            <button ref={menuToggle} className="icon-button mobile-toggle" type="button" aria-label={mobileNavigation ? "Close menu" : "Open menu"} aria-expanded={mobileNavigation} aria-controls="main-navigation" onClick={() => setMobileNavigation(!mobileNavigation)}>
              {mobileNavigation ? <X size={25} /> : <Menu size={25} />}
            </button>
          </div>
        </div>
        <div className="reading-progress" aria-hidden="true" />
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-backdrop" aria-hidden="true">
            <Image className="hero-image" src={basePath + "/images/soul-hero.webp"} alt="" fill preload sizes="100vw" />
          </div>
          <div className="hero-shade" />
          <div className="hero-inner frame">
            <div className="hero-copy">
              <p className="eyebrow hero-eyebrow"><span /> Modern Mediterranean · Lisbon <span /></p>
              <h1 id="hero-title"><span>An evening</span><em>with Soul.</em></h1>
              <p className="hero-description">Cooking over fire, Portuguese wines, and long evenings in Príncipe Real.</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#menu">Explore the menu <ArrowRight size={17} /></a>
                {githubPages
                  ? <a className="button button-outline" href="#visit">Plan a visit <ArrowUpRight size={16} /></a>
                  : <button type="button" className="button button-outline" onClick={reserve}>Reserve a table <ArrowUpRight size={16} /></button>}
              </div>
            </div>
            <a className="hero-scroll" href="#menu" aria-label="Scroll to the menu"><ArrowDown size={19} /></a>
            <a className="hero-location" href="#visit"><MapPin size={16} /> Príncipe Real, Lisbon</a>
            <a className="hero-hours" href="#visit"><Clock3 size={16} /> Tue–Sun, from 18:00</a>
          </div>
        </section>

        <section className="menu-section frame" id="menu" aria-labelledby="menu-title">
          <div className="section-heading" data-reveal>
            <p className="eyebrow section-eyebrow"><span /> The Menu <span /></p>
            <h2 id="menu-title">From <em>the kitchen.</em></h2>
            <p>Market tomatoes, hand-cut pasta, and seafood from the charcoal grill.</p>
          </div>
          <div className="menu-filters" role="group" aria-label="Filter menu">
            {categories.map((item) => <button key={item} aria-pressed={category === item} onClick={() => setCategory(item)} type="button">{item}</button>)}
          </div>
          <p className="visually-hidden" role="status">{visibleDishes.length} dishes in {category}</p>
          <div className="menu-grid" key={category}>
            {visibleDishes.map((dish) => (
              <article className={dish.image ? "dish" : "dish dish-text"} key={dish.name}>
                {dish.image && <div className="dish-image"><Image src={basePath + dish.image} alt={dish.imageAlt ?? ""} fill sizes="(max-width: 620px) 92vw, (max-width: 850px) 45vw, 360px" /></div>}
                <div className="dish-body">
                  <div className="dish-title"><h3>{dish.name}</h3><span>€{dish.price}</span></div>
                  <p>{dish.description}</p>
                  {dish.tag && <span className="dish-tag">{dish.tag}</span>}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="story-section" id="story" aria-labelledby="story-title">
          <div className="story-inner frame">
            <div className="story-image" data-reveal><Image src={basePath + "/images/soul-room.webp"} alt="Soul’s candlelit dining room framed by a walnut arch" fill sizes="(max-width: 760px) 90vw, 48vw" /></div>
            <div className="story-copy" data-reveal>
              <p className="eyebrow section-eyebrow"><span /> Our Story</p>
              <h2 id="story-title">Around<br /><em>the fire.</em></h2>
              <p>At Soul, the charcoal grill draws its inspiration from the Portuguese coast. The kitchen follows the Lisbon markets, pairing each season’s produce with handmade pasta, grilled seafood, and wines from small Portuguese producers.</p>
              <a className="text-link" href="#visit">Come find us <ArrowUpRight size={17} /></a>
            </div>
          </div>
        </section>

        <section className="visit-section frame" id="visit" aria-labelledby="visit-title">
          <div data-reveal>
            <p className="eyebrow section-eyebrow"><span /> Visit Us</p>
            <h2 id="visit-title">An evening <em>in Lisbon.</em></h2>
            {githubPages
              ? <p className="visit-note">Online reservations are unavailable on this site.</p>
              : <button className="button button-primary" onClick={reserve} type="button">Book a Table <ArrowUpRight size={17} /></button>}
          </div>
          <div className="visit-details" data-reveal>
            <div><MapPin size={23} strokeWidth={1.5} /><h3>Find us</h3><p>Príncipe Real<br />Lisbon, Portugal</p><a className="text-link" href="https://www.google.com/maps/search/?api=1&query=Pr%C3%ADncipe+Real+Lisbon" target="_blank" rel="noreferrer">Explore the neighborhood <ArrowUpRight size={15} /></a></div>
            <div><Clock3 size={23} strokeWidth={1.5} /><h3>Kitchen hours</h3><p>Tuesday–Sunday<br />18:00–23:00</p><p>Monday · Closed</p></div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-inner frame">
          <Wordmark />
          <p>Modern Mediterranean · Lisbon, Portugal</p>
          <a className="text-link" href="#top">Back to top <ArrowUpRight size={15} /></a>
        </div>
      </footer>
      {!githubPages && <ReservationDialog dialog={dialog} bookingWindow={bookingWindow} />}
    </>
  );
}
