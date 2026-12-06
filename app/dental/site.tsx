"use client";

import Image from "next/image";
import { ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, Check, CircleCheck, HeartHandshake, Menu, MessageCircle, Plus, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { faqs, treatmentGroups, treatments } from "./content";
import brandIcon from "./icon.svg";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const links = [
  { href: "#treatments", label: "Treatments" },
  { href: "#first-visit", label: "First visit" },
  { href: "#questions", label: "FAQ" },
  { href: "#about", label: "About" },
];
const times = ["9:00 AM", "10:30 AM", "12:00 PM", "2:30 PM", "4:00 PM"];

type Treatment = (typeof treatments)[number];
type DialogView = { kind: "treatment"; treatment: Treatment } | { kind: "appointment"; treatment?: Treatment };
type AppointmentSelection = { treatment: string; date: string; dateLabel: string; time: string };

function Brand() {
  return (
    <a className="fd-brand" href="#dental-top" aria-label="Faizan Dental, home">
      <Image src={brandIcon} width={40} height={40} alt="" unoptimized />
      <span>Faizan <strong>Dental<span>.</span></strong></span>
    </a>
  );
}

function dateInputValue() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
}

function AppointmentForm({ treatment, close }: { treatment?: Treatment; close: () => void }) {
  const [selection, setSelection] = useState<AppointmentSelection>();
  const [confirmed, setConfirmed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const confirmation = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (confirmed) confirmation.current?.focus();
    else heading.current?.focus();
  }, [confirmed]);

  function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const date = event.currentTarget.querySelector<HTMLInputElement>("input[name=date]");
    if (!date?.valueAsDate) return;
    const dateLabel = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(date.valueAsDate);
    setSelection({ treatment: String(form.get("treatment")), date: date.value, dateLabel, time: String(form.get("time")) });
    setConfirmed(true);
  }

  if (selection && confirmed) {
    return (
      <div className="fd-confirmation">
        <span className="fd-service-icon"><Check size={25} /></span>
        <h2 id="fd-dialog-title" tabIndex={-1} ref={confirmation}>Demo complete.</h2>
        <dl className="fd-appointment-summary">
          <div><dt>Treatment</dt><dd>{selection.treatment}</dd></div>
          <div><dt>Preferred date</dt><dd>{selection.dateLabel}</dd></div>
          <div><dt>Sample time</dt><dd>{selection.time}</dd></div>
        </dl>
        <p>Your choices stayed in this browser and no appointment was booked.</p>
        <div className="fd-confirmation-actions">
          <button type="button" className="fd-button fd-button-outline" onClick={() => setConfirmed(false)}>Edit choices</button>
          <button type="button" className="fd-button fd-button-primary" onClick={close}>Done <ArrowRight size={17} /></button>
        </div>
      </div>
    );
  }

  return (
    <>
      <p className="fd-kicker"><span /> Appointment demo</p>
      <h2 id="fd-dialog-title" tabIndex={-1} ref={heading}>Plan a visit.</h2>
      <p>Try the booking experience with sample availability. No personal information is needed.</p>
      <form className="fd-form" onSubmit={confirm}>
        <label>Treatment
          <select name="treatment" defaultValue={selection?.treatment ?? treatment?.name ?? treatments[0].name}>
            {treatments.map(({ name }) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <div className="fd-form-row">
          <label>Preferred date<input name="date" type="date" defaultValue={selection?.date} min={dateInputValue()} required /></label>
          <label>Sample time
            <select name="time" required defaultValue={selection?.time ?? ""}>
              <option value="" disabled>Choose a time</option>
              {times.map((time) => <option key={time}>{time}</option>)}
            </select>
          </label>
        </div>
        <button className="fd-button fd-button-primary" type="submit">Preview confirmation <ArrowRight size={17} /></button>
      </form>
    </>
  );
}

export function DentalSite() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [view, setView] = useState<DialogView | null>(null);
  const [group, setGroup] = useState<(typeof treatmentGroups)[number]>(treatmentGroups[0]);
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const visibleTreatments = group === treatmentGroups[0] ? treatments : treatments.filter((treatment) => treatment.group === group);

  useEffect(() => {
    if (!view || !dialog.current) return;
    if (!dialog.current.open) dialog.current.showModal();
    dialog.current.querySelector("h2")?.focus();
  }, [view]);

  useEffect(() => {
    if (!menuOpen) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuToggle.current?.focus();
    }
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [menuOpen]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("fd-arrived");
        observer.unobserve(entry.target);
      }
    }, { threshold: .14 });
    root.current?.querySelectorAll("[data-fd-reveal]").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  function openAppointment(treatment?: Treatment) {
    setMenuOpen(false);
    setView({ kind: "appointment", treatment });
  }

  function closeDialog() {
    dialog.current?.close();
  }

  return (
    <div ref={root} id="dental-top" className="fd-site">
      <a className="fd-skip" href="#dental-main">Skip to content</a>
      <header className="fd-header">
        <div className="fd-wrap fd-header-inner">
          <Brand />
          <nav id="fd-nav" aria-label="Dental navigation" className={menuOpen ? "fd-nav fd-nav-open" : "fd-nav"}>
            {links.map(({ href, label }) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
          </nav>
          <div className="fd-header-actions">
            <button className="fd-button fd-button-primary fd-header-book" type="button" onClick={() => openAppointment()}>Book a visit <CalendarDays size={16} /></button>
            <button ref={menuToggle} className="fd-icon-button fd-toggle" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="fd-nav" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      <main id="dental-main">
        <section className="fd-wrap fd-hero" aria-labelledby="fd-title">
          <div className="fd-hero-copy">
            <p className="fd-kicker fd-hero-kicker"><span /> Family &amp; cosmetic dentistry</p>
            <h1 id="fd-title">A healthier smile.<br /><em>A gentler visit.</em></h1>
            <p className="fd-hero-intro">From your first checkup to the next step for your smile, feel at ease with clear answers and care at your pace.</p>
            <div className="fd-actions">
              <button className="fd-button fd-button-primary" type="button" onClick={() => openAppointment()}>Book a visit <ArrowUpRight size={17} /></button>
              <a className="fd-button fd-button-outline" href="#treatments">Explore treatments <ArrowDownRight size={17} /></a>
            </div>
          </div>
          <div className="fd-hero-visual">
            <div className="fd-hero-image">
              <Image src={basePath + "/images/dental/dentist.webp"} alt="Smiling dental professional in a treatment room" fill preload sizes="(max-width: 780px) 92vw, 52vw" />
            </div>
            <a href="#first-visit" className="fd-photo-card">
              <span className="fd-photo-icon"><HeartHandshake size={23} strokeWidth={1.65} /></span>
              <span><strong>Your first visit</strong><small>See what to expect</small></span>
              <ArrowUpRight size={17} />
            </a>
          </div>
        </section>

        <div className="fd-wrap fd-care-strip">
          <div><CircleCheck size={21} strokeWidth={1.7} /><span>Preventive &amp; restorative care</span></div>
          <div><HeartHandshake size={22} strokeWidth={1.7} /><span>Care for the whole family</span></div>
          <div><MessageCircle size={21} strokeWidth={1.7} /><span>Clear treatment explanations</span></div>
        </div>

        <section id="treatments" className="fd-treatments" aria-labelledby="fd-treatments-title">
          <div className="fd-wrap">
            <div className="fd-section-intro" data-fd-reveal>
              <div>
                <p className="fd-kicker"><span /> Treatments</p>
                <h2 id="fd-treatments-title">Care for every smile.</h2>
              </div>
              <p>Start with a checkup or explore the treatments you’d like to discuss at your visit.</p>
            </div>
            <div className="fd-treatment-filters" role="group" aria-label="Filter treatments">
              {treatmentGroups.map((filter) => (
                <button type="button" key={filter} aria-pressed={filter === group} onClick={() => setGroup(filter)}>{filter}</button>
              ))}
            </div>
            <p className="visually-hidden" role="status">{visibleTreatments.length} treatments shown</p>
            <div className="fd-treatment-grid" key={group}>
              {visibleTreatments.map((treatment) => (
                <article className="fd-treatment" key={treatment.name}>
                  <span className="fd-service-icon"><treatment.icon size={25} strokeWidth={1.65} /></span>
                  <h3>{treatment.name}</h3>
                  <p>{treatment.intro}</p>
                  <button type="button" className="fd-text-button" onClick={() => setView({ kind: "treatment", treatment })} aria-label={`Learn about ${treatment.name}`}>Learn more <ArrowUpRight size={15} /></button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="first-visit" className="fd-wrap fd-visit" aria-labelledby="fd-visit-title">
          <div className="fd-visit-image" data-fd-reveal>
            <Image src={basePath + "/images/dental/dental-visit.webp"} alt="Dental professional adjusting the exam light beside a patient" fill sizes="(max-width: 780px) 92vw, 48vw" />
          </div>
          <div className="fd-visit-copy" data-fd-reveal>
            <p className="fd-kicker"><span /> Your first visit</p>
            <h2 id="fd-visit-title">Know what to expect.</h2>
            <ol>
              <li><strong>Start with a conversation</strong><p>Share what brought you in and ask any questions.</p></li>
              <li><strong>Get to know your smile</strong><p>A dentist can check your teeth and gums and walk through what they find.</p></li>
              <li><strong>Talk through your next steps</strong><p>Understand your options before deciding how to move forward.</p></li>
            </ol>
            <button className="fd-button fd-button-primary" type="button" onClick={() => openAppointment()}>Preview a visit <ArrowUpRight size={17} /></button>
          </div>
        </section>

        <section id="questions" className="fd-questions" aria-labelledby="fd-questions-title">
          <div className="fd-wrap fd-faq-inner">
            <div data-fd-reveal>
              <p className="fd-kicker"><span /> FAQs</p>
              <h2 id="fd-questions-title">A few good questions.</h2>
            </div>
            <div className="fd-faq-list" data-fd-reveal>
              {faqs.map(({ question, answer }) => (
                <details name="fd-faq" key={question}>
                  <summary>{question}<Plus size={20} /></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="fd-wrap fd-booking-section" aria-labelledby="fd-booking-title">
          <div className="fd-booking-cta" data-fd-reveal>
            <div>
              <p className="fd-kicker"><span /> Interactive demo</p>
              <h2 id="fd-booking-title">Try the booking experience.</h2>
              <p>Choose a treatment, date, and sample time to see what an appointment confirmation could look like.</p>
            </div>
            <button className="fd-button" type="button" onClick={() => openAppointment()}>Try appointment demo <ArrowUpRight size={17} /></button>
          </div>
        </section>
      </main>

      <footer id="about" className="fd-footer" aria-labelledby="fd-about-title">
        <div className="fd-wrap fd-footer-inner">
          <Brand />
          <div>
            <h2 id="fd-about-title">About this demo</h2>
            <p>Faizan Dental is a website demo I created for my clients. The photos are illustrative, and the appointment preview does not send information or make real bookings.</p>
          </div>
          <a className="fd-text-button" href="#dental-top">Back to top <ArrowUpRight size={16} /></a>
        </div>
      </footer>

      <dialog ref={dialog} className="fd-dialog" aria-labelledby="fd-dialog-title" onClose={() => setView(null)} onClick={(event) => { if (event.target === event.currentTarget) closeDialog(); }}>
        {view && (
          <div className="fd-dialog-inner">
            <button className="fd-icon-button fd-dialog-close" type="button" aria-label="Close dialog" onClick={closeDialog}><X size={23} /></button>
            {view.kind === "treatment" ? (
              <>
                <span className="fd-service-icon"><view.treatment.icon size={25} strokeWidth={1.65} /></span>
                <h2 id="fd-dialog-title" tabIndex={-1}>{view.treatment.name}</h2>
                <p>{view.treatment.detail}</p>
                <button className="fd-button fd-button-primary" type="button" onClick={() => openAppointment(view.treatment)}>Try appointment demo <ArrowRight size={17} /></button>
              </>
            ) : (
              <AppointmentForm treatment={view.treatment} close={closeDialog} />
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
