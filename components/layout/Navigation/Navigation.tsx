"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "./Navigation.module.css";

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`${styles.nav} ${scrolled ? styles.scrolled : ""}`}>
      <a href="#entrance" className={styles.brand} aria-label="6XARCHIVE home">
        <span>6XARCHIVE</span>
        <span className={styles.dot} aria-hidden="true" />
      </a>

      <nav className={styles.menu} aria-label="Primary navigation">
        <Link href="/idx-000" className={styles.link}>
          Index
        </Link>
        <Link href="/faded-archive" className={styles.link}>
          Archive
        </Link>
        <Link href="/about" className={styles.link}>
          The House
        </Link>
      </nav>
    </header>
  );
}
