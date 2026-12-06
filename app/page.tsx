"use client";

import Image from "next/image";
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, Check, Clock3, Flame, MapPin, Menu, Sun, Waves, X } from "lucide-react";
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
  return <a href="#top" className="wordmark" aria-label="Sol and Salt, home"><Sun size={29} strokeWidth={1.5} aria-hidden="true" /><span>sol <i>&amp;</i> salt<span className="wordmark-dot">.</span></span></a>;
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

  const reserve = () => {
    setMobileNavigation(false);
    setBookingWindow(reservationWindow());
    dialog.current?.showModal();
  };

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <header id="top" className="site-header">
        <div className="header-inner">
          <Wordmark />
          <nav aria-label="Main navigation" id="main-navigation" className={mobileNavigation ? "navigation is-open" : "navigation"}>
            {links.map(({ label, href }) => <a key={href} href={href} onClick={() => setMobileNavigation(false)}>{label}</a>)}
          </nav>
          <div className="header-actions">
            {githubPages
              ? <a className="button button-primary header-book" href="#visit">Plan a Visit <ArrowUpRight size={16} /></a>
              : <button className="button button-primary header-book" type="button" onClick={reserve}>Book a Table <ArrowUpRight size={16} /></button>}
            <button className="icon-button mobile-toggle" type="button" aria-label={mobileNavigation ? "Close menu" : "Open menu"} aria-expanded={mobileNavigation} aria-controls="main-navigation" onClick={() => setMobileNavigation(!mobileNavigation)}>
              {mobileNavigation ? <X size={25} /> : <Menu size={25} />}
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <Image className="hero-image" src={basePath + "/images/sea-bass.webp"} alt="Whole wood-grilled sea bass with blistered lemons and dill" fill preload sizes="100vw" />
          <div className="hero-shade" />
          <div className="hero-inner frame">
            <div className="hero-copy">
              <p className="eyebrow hero-eyebrow"><span /> Coastal Mediterranean Kitchen</p>
              <h1 id="hero-title">A little closer<br /><em>to the coast.</em></h1>
              <p className="hero-description">Wood-fired plates, market-fresh ingredients, and long evenings at the table. A taste of the Mediterranean in the heart of Lisbon.</p>
              <div className="hero-actions">
                <a className="button button-cream" href="#menu">Explore the Menu <ArrowDownRight size={18} /></a>
                {githubPages
                  ? <a className="hero-book" href="#visit">Plan a Visit <ArrowUpRight size={17} /></a>
                  : <button type="button" className="hero-book" onClick={reserve}>Reserve a Table <ArrowUpRight size={17} /></button>}
              </div>
            </div>
            <a className="hero-scroll" href="#menu" aria-label="Scroll to the menu"><ArrowDown size={19} /></a>
            <a className="hero-location" href="#visit"><MapPin size={15} /> Príncipe Real, Lisbon</a>
          </div>
        </section>

        <div className="flavor-band" aria-label="Our kitchen">
          <span><Flame size={17} /> Wood-fired cooking</span>
          <Sun className="band-separator" size={13} aria-hidden="true" />
          <span><Waves size={19} /> Inspired by the coast</span>
          <Sun className="band-separator" size={13} aria-hidden="true" />
          <span><Sun size={17} /> Seasonal &amp; local</span>
        </div>

        <section className="menu-section frame" id="menu" aria-labelledby="menu-title">
          <div className="section-heading" data-reveal>
            <p className="eyebrow section-eyebrow"><span /> The Menu <span /></p>
            <h2 id="menu-title">Made for <em>the table.</em></h2>
            <p>Generous plates, bright flavors, and something for everyone to share.</p>
          </div>
          <div className="menu-filters" role="group" aria-label="Filter menu">
            {categories.map((item) => <button key={item} aria-pressed={category === item} onClick={() => setCategory(item)} type="button">{item}</button>)}
          </div>
          <p className="visually-hidden" role="status">{visibleDishes.length} dishes in {category}</p>
          <div className="menu-grid" key={category}>
            {visibleDishes.map((dish) => (
              <article className="dish" key={dish.name}>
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
            <div className="story-image" data-reveal><Image src={basePath + "/images/dining-room.webp"} alt="Sunset light in the Sol and Salt dining room" fill sizes="(max-width: 760px) 90vw, 48vw" /></div>
            <div className="story-copy" data-reveal>
              <p className="eyebrow section-eyebrow"><span /> Our Story</p>
              <h2 id="story-title">Good food.<br /><em>Better together.</em></h2>
              <p>Sol &amp; Salt is a neighborhood table inspired by afternoons on the Portuguese coast. We cook with the seasons, take our time over the fire, and believe the best plates are the ones passed around.</p>
              <a className="text-link" href="#visit">Come find us <ArrowUpRight size={17} /></a>
            </div>
          </div>
        </section>

        <section className="visit-section frame" id="visit" aria-labelledby="visit-title">
          <div data-reveal>
            <p className="eyebrow section-eyebrow"><span /> Visit Us</p>
            <h2 id="visit-title">See you <em>at dinner.</em></h2>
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
          <p>Coastal Mediterranean kitchen in Lisbon.</p>
          <a className="text-link" href="#top">Back to top <ArrowUpRight size={15} /></a>
        </div>
      </footer>
      {!githubPages && <ReservationDialog dialog={dialog} bookingWindow={bookingWindow} />}
    </>
  );
}
