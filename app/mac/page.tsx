"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import "./mac.css";

declare global {
  interface Window {
    __recVideo?: (time: number) => void;
  }
}

function Storefront() {
  return (
    <div className="storefront" aria-label="Mamak Archive Club night storefront">
      <video className="storefront-video" src="/mac/MAC_MAMAK.mp4" autoPlay loop muted playsInline preload="auto" aria-hidden="true" />
    </div>
  );
}

const drinks = [
  { name: "Sirap Bandung Ais", short: "BANDUNG AIS", image: "Iced-Bandung-Rose-Milk.png", accent: "#d96a83", note: "Rose-kissed, creamy, and made for slow afternoons." },
  { name: "Kopi O Ais", short: "KOPI O AIS", image: "Iced-Kopi-O-Ais.png", accent: "#875638", note: "Deep kopi, poured cold for long nights." },
  { name: "Limau Ais", short: "LIMAU AIS", image: "Iced-Lime-Drink.png", accent: "#91a75b", note: "A bright squeeze of citrus over plenty of ice." },
  { name: "Teh O Limau Ais", short: "TEH O LIMAU AIS", image: "Iced-Lime-Tea.png", accent: "#bb914c", note: "Brewed tea with a sharp, sunny finish." },
  { name: "Kopi Ais", short: "KOPI AIS", image: "Iced-Milk-Tea.png", accent: "#bd8557", note: "Strong tea softened with a little sweetness." },
  { name: "Milo Ais", short: "MILO AIS", image: "Iced-Milo.png", accent: "#725044", note: "Chocolate malt, cold, familiar, always welcome." },
  { name: "Teh O Ais", short: "TEH O AIS", image: "Iced-Teh-O.png", accent: "#a4783f", note: "A no-milk tea, sweetened and served over ice." },
  { name: "Teh Tarik Ais", short: "TEH TARIK AIS", image: "Iced-Teh-Tarik.png", accent: "#c28a53", note: "Pulled high for that unmistakable frothy top." },
  { name: "Sirap Ais", short: "SIRAP AIS", image: "Sirap-Ais.png", accent: "#c43e52", note: "Rose syrup and ice: simple, bright, iconic." },
];

function DrinkArchive() {
  const [selected, setSelected] = useState(7);
  const drink = drinks[selected];
  const theme = { "--drink-accent": drink.accent } as CSSProperties;
  const sectionRef = useRef<HTMLElement>(null);
  const stageImageRef = useRef<HTMLImageElement>(null);
  const selectedCardImageRef = useRef<HTMLImageElement>(null);
  const travellerRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const traveller = travellerRef.current;
    const sourceAtSetup = stageImageRef.current;
    const destinationAtSetup = selectedCardImageRef.current;
    if (!section || !traveller || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const source = stageImageRef.current;
      const destination = selectedCardImageRef.current;
      if (!source || !destination) return;
      const sourceRect = source.getBoundingClientRect();
      const targetRect = destination.getBoundingClientRect();
      const sourceY = window.scrollY + sourceRect.top + sourceRect.height / 2;
      const targetY = window.scrollY + targetRect.top + targetRect.height / 2;
      const start = sourceY - window.innerHeight / 2;
      const end = targetY - window.innerHeight / 2;
      const progress = Math.max(0, Math.min(1, (window.scrollY - start) / Math.max(1, end - start)));
      const traveling = window.scrollY >= start && window.scrollY <= end + 70;
      const p = progress;
      const width = sourceRect.width + (targetRect.width - sourceRect.width) * p;
      const height = sourceRect.height + (targetRect.height - sourceRect.height) * p;
      const centerX = sourceRect.left + sourceRect.width / 2 + ((targetRect.left + targetRect.width / 2) - (sourceRect.left + sourceRect.width / 2)) * p;
      const centerY = sourceY + (targetY - sourceY) * p - window.scrollY;
      traveller.style.left = `${centerX - width / 2}px`;
      traveller.style.top = `${centerY - height / 2}px`;
      traveller.style.width = `${width}px`;
      traveller.style.height = `${height}px`;
      traveller.style.opacity = traveling ? "1" : "0";
      traveller.style.visibility = traveling ? "visible" : "hidden";
      traveller.style.transform = `rotateY(${720 * p}deg) rotateZ(${Math.sin(p * Math.PI) * 9}deg)`;
      source.style.opacity = traveling ? "0" : "1";
      destination.style.opacity = traveling && p > 0.92 ? "0" : "1";
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
      if (sourceAtSetup) sourceAtSetup.style.opacity = "1";
      if (destinationAtSetup) destinationAtSetup.style.opacity = "1";
    };
  }, [selected]);

  return (
    <section ref={sectionRef} className="mac-drinks" id="drinks" style={theme} aria-labelledby="drinks-title">
      <div className="drinks-topline"><span>02 / THE DRINK ARCHIVE</span><span>NINE WAYS TO SAY STAY A LITTLE LONGER</span></div>
      <div className="drink-showcase">
        <div className="drink-description">
          <p className="drink-kicker">MAMAK FAVOURITE / {String(selected + 1).padStart(2, "0")}</p>
          <h2 id="drinks-title">{drink.name}<span>.</span></h2>
          <p className="drink-note">{drink.note}</p>
          <div className="drink-progress"><span>{String(selected + 1).padStart(2, "0")}</span><i><b style={{ width: `${((selected + 1) / drinks.length) * 100}%` }} /></i><span>{String(drinks.length).padStart(2, "0")}</span></div>
        </div>
        <div className="drink-art" aria-live="polite" aria-label={drink.name}>
          <div className="drink-orbit orbit-one" /><div className="drink-orbit orbit-two" />
          <Image ref={stageImageRef} key={drink.image} src={`/mac/${drink.image}`} alt={drink.name} width={1199} height={1312} className="drink-image" priority={selected === 7} />
          <span className="drink-stamp">MAC<br />AIS</span>
        </div>
        <div className="drink-picker" role="tablist" aria-label="Choose a mamak drink">
          {drinks.map((item, index) => (
            <button key={item.image} type="button" role="tab" aria-selected={selected === index} className={selected === index ? "active" : ""} onClick={() => setSelected(index)}>{item.short}<span>0{index + 1}</span></button>
          ))}
        </div>
      </div>
      <div className="drinks-menu" id="archive">
        <div className="drinks-menu-heading"><p>THE USUALS, AND THEN SOME</p><h3>Pick your<br /><em>bungkus.</em></h3></div>
        <div className="drink-grid">
          {drinks.map((item, index) => (
            <button type="button" key={item.image} className={`drink-card ${selected === index ? "selected" : ""}`} onClick={() => setSelected(index)} aria-pressed={selected === index} style={{ "--card-accent": item.accent } as CSSProperties}>
              <span className="drink-card-index">0{index + 1}</span>
              <Image ref={selected === index ? selectedCardImageRef : undefined} src={`/mac/${item.image}`} alt="" width={1199} height={1312} className="drink-card-image" />
              <span className="drink-card-name">{item.name}</span>
              <span className="drink-card-arrow">↗</span>
            </button>
          ))}
        </div>
      </div>
      <Image ref={travellerRef} src={`/mac/${drink.image}`} alt="" width={1199} height={1312} className="drink-traveller" aria-hidden="true" priority />
    </section>
  );
}

export default function MacPage() {
  const [open, setOpen] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const params = new URLSearchParams(window.location.search);
    const recording = params.get("rec") === "1";
    if (recording) hero.style.setProperty("--reveal-delay", "0s");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => { setOpen(true); setIsReady(true); }, reduced || recording ? 0 : 420);
    window.__recVideo = (time: number) => {
      const t = Math.max(0, Number.isFinite(time) ? time : 0);
      hero.style.setProperty("--reveal-delay", `${-t}s`);
      setOpen(t >= 1.55);
      setIsReady(t >= 1.55);
    };
    const observer = new ResizeObserver(() => {
      hero.style.setProperty("--viewport-width", `${window.innerWidth}px`);
    });
    observer.observe(hero);
    return () => { window.clearTimeout(timer); observer.disconnect(); delete window.__recVideo; };
  }, []);

  const replay = () => { setOpen(false); setIsReady(false); window.setTimeout(() => { setOpen(true); setIsReady(true); }, 90); };

  return (
    <>
    <main ref={heroRef} className={`mac-hero ${open ? "is-open" : ""} ${isReady ? "is-ready" : ""}`}>
      <div className="paper-lines" aria-hidden="true"><svg viewBox="0 0 1440 900" preserveAspectRatio="none"><path d="M-90 700C180 540 250 800 500 650S810 400 1050 560s310 70 530-60"/><path d="M-90 740C180 580 250 840 500 690s310-250 550-90 310 70 530-60"/><path d="M-90 780C180 620 250 880 500 730s310-250 550-90 310 70 530-60"/><path d="M-90 820C180 660 250 920 500 770s310-250 550-90 310 70 530-60"/></svg></div>
      <header className="mac-nav">
        <a href="#home" className="nav-mark" aria-label="Mamak Archive Club home"><Image src="/mac/mac.png" alt="Mamak Archive Club" width={1774} height={887} className="nav-logo" priority /></a>
        <div className="nav-links"><a href="#archive">THE ARCHIVE</a><a href="#about">ABOUT MAC</a><Link href="/mac/journal">JOURNAL</Link><a href="#club">MAC+</a></div>
      </header>

      <section className="word-stage" id="home" aria-label="Mamak Archive Club">
        <div className="wordmark" aria-label="MAC"><span className="word-left">M</span><span className="word-right">AC</span></div>
        <div className="hero-pill" aria-hidden="true"><Storefront /></div>
        <span className="reveal-rule" />
      </section>

      <button type="button" className="replay-button" onClick={replay} aria-label="Replay wordmark reveal">↻ <span>REPLAY</span></button>
    </main>
    <section className="mac-intro" id="about" aria-labelledby="intro-title">
      <div className="intro-topline"><span>01 / THE CLUB</span><span>A LIVING ARCHIVE OF EVERYDAY RITUALS</span></div>
      <div className="intro-content">
        <div className="intro-heading">
          <p className="intro-kicker">MAMAK ARCHIVE CLUB</p>
          <h1 id="intro-title">A table for<br /><em>every story.</em></h1>
        </div>
        <div className="intro-copy">
          <p className="intro-lead">MAC celebrates the mamak as more than a place to eat. It is where the night stretches, strangers become regulars, and every table has room for one more.</p>
          <p>We collect the details that make this culture ours: the rituals, the sounds, the familiar faces, and the small moments that stay with us long after the last cup is cleared.</p>
          <a className="intro-link" href="#archive">STEP INTO THE ARCHIVE <span>↘</span></a>
        </div>
      </div>
      <div className="intro-bottom"><span>MAKAN • BORAK • LEPAK</span><span>SINGAPORE / ALWAYS OPEN</span></div>
    </section>
    <DrinkArchive />
    <section className="mac-plus" id="club" aria-labelledby="mac-plus-title">
      <div className="clubhouse-image" aria-hidden="true" />
      <div className="clubhouse-shade" aria-hidden="true" />
      <div className="clubhouse-content">
        <h2 id="mac-plus-title">MAC<span>+</span></h2>
        <p className="clubhouse-description">A member-exclusive clubhouse for the people, rituals, and stories that keep the mamak spirit alive.</p>
        <div className="clubhouse-coming">COMING SOON <span>✳</span></div>
      </div>
    </section>
    </>
  );
}
