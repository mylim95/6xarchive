import type { Metadata } from "next";
import Link from "next/link";
import IslandScene from "./IslandScene";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Ape Island — HBC | 6XARCHIVE",
  description:
    "Interactive 3D HBC Ape Island terrain sculpted in Three.js from the Hidup Bola Club island map.",
};

export default function HbcIslandPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.wordmark}>
          6XARCHIVE
        </Link>
        <p>HBC / APE ISLAND</p>
        <Link href="/hbc" className={styles.back}>
          HBC ↗
        </Link>
      </header>

      <IslandScene />
    </main>
  );
}
