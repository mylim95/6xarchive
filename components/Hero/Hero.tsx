import Link from "next/link";
import Navigation from "@/components/layout/Navigation/Navigation";
import { specimens } from "@/data/faded-archive";
import ScrollReveal from "./ScrollReveal";
import styles from "./Hero.module.css";

const divisions = [
  { name: "Faded Archive", note: "Malaysia memory collectibles", href: "/faded-archive" },
  { name: "Hidup Bola Club", note: "Football culture, Batu Pahat", href: "/hbc" },
  { name: "Breakfast Club", note: "Local morning goods", href: "/breakfast-club" },
  { name: "BLesport", note: "Competitive play", href: "/blesport" },
  { name: "Funhey Lucks Co.", note: "Objects of luck & craft", href: "/funhey-lucks" },
];

export default function Hero() {
  const preview = specimens.slice(0, 3);

  return (
    <div className={styles.page}>
      <Navigation />

      <section id="entrance" className={styles.hero} aria-labelledby="archive-title">
        <div className={styles.heroMedia} aria-hidden="true">
          <img
            src="/6xarchive_landing.jpg"
            alt=""
            className={styles.heroImage}
            fetchPriority="high"
            decoding="async"
          />
          <div className={styles.heroScrim} />
        </div>

        <div className={styles.heroContent}>
          <h1 id="archive-title" className={styles.heroTitle}>
            Every object deserves
            <br />
            its own story.
          </h1>
          <p className={styles.coordinates}>Batu Pahat · Johor · 1.8494° N</p>
        </div>

        <a className={styles.heroLink} href="#statement">
          Enter the archive
        </a>
      </section>

      <section id="statement" className={styles.statement} aria-label="Archive statement">
        <ScrollReveal className={styles.statementInner}>
          <div className={styles.brassRule} aria-hidden="true" />
          <p className={styles.statementText}>
            There is no ordinary entry. 6XARCHIVE is a living record of collected images,
            recovered objects, and the craft that connects them — held quietly under one roof.
          </p>
        </ScrollReveal>
      </section>

      <section id="idx-000" className={styles.curator} aria-labelledby="curator-title">
        <ScrollReveal className={styles.curatorInner}>
          <h2 id="curator-title" className={styles.sectionTitle}>
            The Curator
          </h2>
          <div className={styles.curatorBody}>
            <p className={styles.bodyCopy}>
              The archive begins with the hand behind its selections: a creative practice
              arranged as an evolving personal record.
            </p>
            <Link href="/idx-000" className={styles.textLink}>
              <span>Open record</span>
              <span className={styles.arrow} aria-hidden="true">→</span>
            </Link>
          </div>
        </ScrollReveal>
      </section>

      <section id="arc-001" className={styles.archive} aria-labelledby="archive-section-title">
        <ScrollReveal className={styles.archiveInner}>
          <div className={styles.archiveHeader}>
            <h2 id="archive-section-title" className={styles.sectionTitle}>
              Faded <em>Archive</em>
            </h2>
            <div className={styles.archiveIntro}>
              <p className={styles.bodyCopy}>
                {specimens.length} collectible specimens preserved and on display, each treated
                as a recovered object rather than a finished product.
              </p>
              <Link href="/faded-archive" className={styles.textLink}>
                <span>Enter exhibition</span>
                <span className={styles.arrow} aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          <div className={styles.specimenGrid}>
            {preview.map((item) => (
              <Link
                key={item.id}
                href="/faded-archive"
                className={styles.specimenLink}
                aria-label={`${item.title} — view Faded Archive`}
              >
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    className={styles.specimenImage}
                    loading="lazy"
                    decoding="async"
                  />
                ) : null}
              </Link>
            ))}
          </div>
        </ScrollReveal>
      </section>

      <section id="the-house" className={styles.house} aria-labelledby="house-title">
        <ScrollReveal className={styles.houseInner}>
          <div className={styles.houseHeader}>
            <h2 id="house-title" className={styles.sectionTitle}>
              One archive, <em>five divisions.</em>
            </h2>
            <p className={styles.bodyCopy}>
              6XARCHIVE is the gallery and archive layer of the house — five creative divisions,
              each with its own world, living under one roof.
            </p>
          </div>

          <ul className={styles.divisionList}>
            {divisions.map((division) => (
              <li key={division.name} className={styles.divisionRow}>
                <Link href={division.href} className={styles.divisionLink}>
                  <span className={styles.divisionName}>{division.name}</span>
                  <span className={styles.divisionMeta}>
                    <span className={styles.divisionNote}>{division.note}</span>
                    <span className={styles.arrow} aria-hidden="true">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className={styles.houseFooter}>
            <Link href="/about" className={styles.textLink}>
              <span>View the structure</span>
              <span className={styles.arrow} aria-hidden="true">→</span>
            </Link>
          </div>
        </ScrollReveal>
      </section>

      <section id="member-club" className={styles.memberClub} aria-labelledby="mac-title">
        <div className={styles.memberClubInner}>
          <div className={styles.memberClubIntro}>
            <h2 id="mac-title" className={styles.memberClubWordmark}>
              <img
                src="/mac.png"
                alt="MAC — Mamak Archive Club"
                width={1792}
                height={1024}
                loading="lazy"
                decoding="async"
              />
            </h2>
            <ScrollReveal className={styles.memberClubDetails}>
              <p className={styles.bodyCopy}>
                Mamak Archive Club keeps the character of the kopitiam close — its familiar signs,
                everyday objects, shared tables and rituals, gathered into a living cultural archive.
              </p>
              <p className={styles.memberClubNote}>A new member of the house</p>
            </ScrollReveal>
          </div>

          <ScrollReveal className={styles.memberClubPreview}>
            <div className={styles.ticketScene}>
              <div className={styles.ticket}>
                <div className={`${styles.ticketFace} ${styles.ticketFront}`}>
                  <div className={styles.ticketHeader}>
                    <span>MEMBER PASS</span>
                    <span className={styles.ticketAccentFront}>MAC / 6X</span>
                  </div>
                  <div className={styles.ticketLogoWrap}>
                    <img
                      src="/mac.png"
                      alt=""
                      width={1792}
                      height={1024}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className={styles.ticketFooter}>
                    <span>KOPITIAM CULTURE ARCHIVE</span>
                    <span className={styles.ticketAccentFront} aria-hidden="true">////</span>
                  </div>
                </div>

                <div className={`${styles.ticketFace} ${styles.ticketBack}`} aria-hidden="true">
                  <div className={styles.ticketHeader}>
                    <span>MAMAK ARCHIVE CLUB</span>
                    <span className={styles.ticketAccentBack}>6XARCHIVE</span>
                  </div>
                  <p className={styles.ticketMessage}>
                    A place for the stories, objects and rituals found around the kopitiam table.
                  </p>
                  <div className={styles.ticketFooterBack}>
                    <span>MADE FOR THE EVERYDAY ARCHIVE</span>
                    <span className={styles.ticketAccentBack} aria-hidden="true">////</span>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section id="div-02" className={styles.hbc} aria-labelledby="hbc-title">
        <div className={styles.hbcMedia} aria-hidden="true">
          <img
            src="/hbc/FABRIC_MOCKUP.png"
            alt=""
            className={styles.hbcImage}
            loading="lazy"
            decoding="async"
          />
          <div className={styles.hbcScrim} />
        </div>

        <ScrollReveal className={styles.hbcInner}>
          <h2 id="hbc-title" className={styles.hbcTitle}>
            Hidup Bola <em>Club</em>
          </h2>
          <p className={styles.hbcCopy}>
            Football is more than a game. Born in Batu Pahat, Johor — friendship first,
            football second.
          </p>
          <Link href="/hbc" className={styles.textLink}>
            <span>Enter HBC</span>
            <span className={styles.arrow} aria-hidden="true">→</span>
          </Link>
        </ScrollReveal>
      </section>

      <footer className={styles.footer}>
        <span className={styles.footerBrand}>6XARCHIVE</span>
        <span className={styles.footerDot} aria-hidden="true" />
        <Link href="/gallery" className={styles.footerLink}>
          Gallery
        </Link>
      </footer>
    </div>
  );
}
