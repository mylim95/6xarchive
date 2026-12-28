"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { JournalIssue } from "@/data/mac-journal";
import "./journal.css";

type ViewMode = "single" | "spread" | "all";

const PAGE_LABELS = [
  "Cover",
  "Table Talk",
  "Artbook",
  "6X Brands",
  "Soccer",
  "TCG Slab",
  "TCG Binder",
  "Hirono × Kodak",
  "Century Park",
  "Living Select",
];

function PageChrome({
  pageNumber,
  headLeft,
  headRight,
  footLeft,
  variant = "paper",
  children,
}: {
  pageNumber: number;
  headLeft: string;
  headRight: string;
  footLeft: string;
  variant?: "paper" | "paper-alt" | "ink";
  children: React.ReactNode;
}) {
  const numStr = `P.${String(pageNumber).padStart(2, "0")}`;
  return (
    <article className={`mj-page mj-page--${variant}`} aria-label={`Page ${pageNumber}`}>
      <header className="mj-page-head mj-mono">
        <span>{headLeft}</span>
        <span className={variant === "ink" ? "mj-gold" : "mj-red"}>{headRight}</span>
      </header>
      <div className="mj-page-body">{children}</div>
      {pageNumber < 10 && (
        <footer className="mj-page-foot mj-mono">
          <span>{footLeft}</span>
          <span>{numStr}</span>
        </footer>
      )}
    </article>
  );
}

export default function JournalReader({ issue }: { issue: JournalIssue }) {
  const [activePage, setActivePage] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>("single");

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (viewMode === "all") return;
      const step = viewMode === "spread" ? 2 : 1;
      if (event.key === "ArrowRight") {
        setActivePage((prev) => (prev + step > 10 ? 1 : prev + step));
      } else if (event.key === "ArrowLeft") {
        setActivePage((prev) => (prev - step < 1 ? 10 : prev - step));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewMode]);

  const stepPage = (delta: number) => {
    const step = viewMode === "spread" ? 2 : 1;
    setActivePage((prev) => {
      const next = prev + delta * step;
      if (next > 10) return 1;
      if (next < 1) return viewMode === "spread" ? 9 : 10;
      return next;
    });
  };

  const renderPage = (pageNum: number) => {
    switch (pageNum) {
      case 1:
        return (
          <PageChrome
            key={1}
            pageNumber={1}
            headLeft={issue.p01.kicker}
            headRight={`${issue.issueNumber} — ${issue.monthLabel}`}
            footLeft="ARTBOOK • 6X • BOLA • TCG • IP • LIVING"
            variant="ink"
          >
            <div className="mj-cover-grid">
              <div className="mj-frame" style={{ border: "1px solid rgba(245,239,230,0.22)" }}>
                <Image
                  src={issue.p01.coverImage.src}
                  alt={issue.p01.coverImage.alt}
                  width={issue.p01.coverImage.width}
                  height={issue.p01.coverImage.height}
                  className="mj-img"
                  priority
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <span className="mj-badge-gold mj-mono">{issue.volume} / {issue.issueNumber}</span>
                <h1 className="mj-topic mj-cover-title">
                  {issue.title} <span className="mj-gold">{issue.titleAccent}</span>
                </h1>
                <p className="mj-body" style={{ fontSize: "13px", lineHeight: 1.65, color: "rgba(245,239,230,0.84)", margin: 0 }}>
                  {issue.p01.intro}
                </p>
                <div className="mj-mono" style={{ fontSize: "10px", color: "#D7A643" }}>
                  MAMAK ARCHIVE CLUB • 6XARCHIVE
                </div>
              </div>
            </div>
          </PageChrome>
        );

      case 2:
        return (
          <PageChrome
            key={2}
            pageNumber={2}
            headLeft="02 / TABLE TALK & INDEX"
            headRight={issue.monthLabel}
            footLeft={issue.p02.ritualLine}
            variant="paper"
          >
            <div className="mj-p02-grid">
              <div style={{ display: "flex", flexDirection: "column", gap: "14px", paddingRight: "10px" }}>
                <span className="mj-mono mj-red" style={{ fontSize: "10px", fontWeight: 500 }}>
                  EDITOR&apos;S TABLE NOTE
                </span>
                <h2 className="mj-topic" style={{ fontSize: "34px", lineHeight: 0.95, margin: 0 }}>
                  {issue.p02.heading} <span className="mj-red">{issue.p02.headingAccent}</span>
                </h2>
                <p className="mj-body" style={{ fontSize: "13px", lineHeight: 1.7, color: "#2b2722", margin: 0 }}>
                  {issue.p02.tableNote}
                </p>
                <div>
                  <span className="mj-stamp-pill mj-mono">PAIRING: {issue.drinkPairing}</span>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <span className="mj-mono" style={{ fontSize: "10px", color: "#6e675e" }}>
                  INSIDE THIS 10-PAGE ISSUE
                </span>
                <div className="mj-toc-list">
                  {issue.p02.toc.map((item) => (
                    <button
                      key={item.page}
                      type="button"
                      className="mj-toc-item"
                      onClick={() => {
                        setActivePage(Number(item.page));
                        if (viewMode === "all") setViewMode("single");
                      }}
                    >
                      <span className="mj-body mj-toc-title">
                        <strong className="mj-mono mj-red" style={{ marginRight: "8px", fontSize: "10px" }}>
                          {item.page}
                        </strong>
                        {item.label}
                      </span>
                      <span className="mj-mono" style={{ fontSize: "9px", color: "#6e675e" }}>
                        {item.pillar}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </PageChrome>
        );

      case 3:
        return (
          <PageChrome
            key={3}
            pageNumber={3}
            headLeft={issue.p03.kicker}
            headRight={issue.p03.plateId}
            footLeft="6XARCHIVE / DIGITAL MUSEUM"
            variant="paper"
          >
            <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: "18px", alignItems: "center" }}>
              <div className="mj-frame">
                <div className="mj-mat">
                  <Image
                    src={issue.p03.visualImage.src}
                    alt={issue.p03.visualImage.alt}
                    width={issue.p03.visualImage.width}
                    height={issue.p03.visualImage.height}
                    className="mj-img"
                  />
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <span className="mj-stamp mj-red" style={{ fontSize: "15px" }}>
                  {issue.p03.plateId}
                </span>
                <h2 className="mj-topic" style={{ fontSize: "34px", lineHeight: 0.94, margin: 0 }}>
                  {issue.p03.title} <span className="mj-red">{issue.p03.titleAccent}</span>
                </h2>
                <div className="mj-spec-table mj-mono">
                  <div className="mj-spec-row">
                    <span>DIVISION</span>
                    <span>{issue.p03.division}</span>
                  </div>
                  <div className="mj-spec-row">
                    <span>MEDIUM</span>
                    <span>{issue.p03.medium}</span>
                  </div>
                  <div className="mj-spec-row">
                    <span>DIRECTION</span>
                    <span>{issue.p03.aesthetic}</span>
                  </div>
                </div>
                <p className="mj-body" style={{ fontSize: "12.5px", lineHeight: 1.7, color: "#2b2722", margin: 0 }}>
                  {issue.p03.copy}
                </p>
                <div>
                  <Link href={issue.p03.href} className="mj-link-btn mj-mono">
                    EXPLORE FADED ARCHIVE ↗
                  </Link>
                </div>
              </div>
            </div>
          </PageChrome>
        );

      case 4:
        return (
          <PageChrome
            key={4}
            pageNumber={4}
            headLeft={issue.p04.kicker}
            headRight="6 DIVISIONS"
            footLeft="6XARCHIVE.MYLIM95.WORKERS.DEV/ABOUT"
            variant="paper-alt"
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <h2 className="mj-topic" style={{ fontSize: "34px", lineHeight: 0.95, margin: 0 }}>
                {issue.p04.title} <span className="mj-red">{issue.p04.titleAccent}</span>
              </h2>
              <p className="mj-body" style={{ fontSize: "12.5px", lineHeight: 1.6, color: "#2b2722", margin: 0 }}>
                {issue.p04.lead}
              </p>
            </div>
            <div className="mj-div-grid">
              {issue.p04.divisions.map((div) => (
                <Link key={div.id} href={div.href} className="mj-div-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="mj-mono mj-red" style={{ fontSize: "9px", fontWeight: 700 }}>
                      {div.id}
                    </span>
                    <span className="mj-mono" style={{ fontSize: "9px", color: "#6e675e" }}>
                      VISIT ↗
                    </span>
                  </div>
                  <div className="mj-topic" style={{ fontSize: "18px", lineHeight: 1.05 }}>
                    {div.name} {div.cn ? <span className="mj-red">{div.cn}</span> : null}
                  </div>
                  <p className="mj-body" style={{ fontSize: "11px", lineHeight: 1.5, color: "#3d3730", margin: 0 }}>
                    {div.summary}
                  </p>
                </Link>
              ))}
            </div>
          </PageChrome>
        );

      case 5:
        return (
          <PageChrome
            key={5}
            pageNumber={5}
            headLeft={issue.p05.kicker}
            headRight="HBC / BOLA ARCHIVE"
            footLeft={`${issue.p05.dateLabel} • ${issue.p05.contextLabel}`}
            variant="ink"
          >
            <div style={{ display: "grid", gridTemplateColumns: "1fr 0.95fr", gap: "18px", alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <span className="mj-mono mj-gold" style={{ fontSize: "10px" }}>
                  {issue.p05.dateLabel} • {issue.p05.contextLabel}
                </span>
                <h2 className="mj-topic" style={{ fontSize: "36px", lineHeight: 0.94, margin: 0 }}>
                  {issue.p05.title} <span className="mj-gold">{issue.p05.titleAccent}</span>
                </h2>
                <p className="mj-body" style={{ fontSize: "12.5px", lineHeight: 1.7, color: "rgba(245,239,230,0.84)", margin: 0 }}>
                  {issue.p05.copy}
                </p>
                <div className="mj-stat-grid">
                  {issue.p05.stats.map((stat) => (
                    <div key={stat.label} className="mj-stat-box">
                      <div className="mj-mono" style={{ fontSize: "8px", color: "rgba(245,239,230,0.6)" }}>
                        {stat.label}
                      </div>
                      <div className="mj-topic mj-gold" style={{ fontSize: "16px", marginTop: "4px" }}>
                        {stat.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mj-frame" style={{ border: "1px solid rgba(215,166,67,0.45)" }}>
                <Image
                  src={issue.p05.sceneImage.src}
                  alt={issue.p05.sceneImage.alt}
                  width={issue.p05.sceneImage.width}
                  height={issue.p05.sceneImage.height}
                  className="mj-img"
                />
              </div>
            </div>
          </PageChrome>
        );

      case 6:
        return (
          <PageChrome
            key={6}
            pageNumber={6}
            headLeft={issue.p06.kicker}
            headRight={issue.p06.maker}
            footLeft={issue.p06.packPrice}
            variant="paper"
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <span className="mj-mono mj-red" style={{ fontSize: "10px", fontWeight: 500 }}>
                {issue.p06.releaseWindow} • {issue.p06.packPrice}
              </span>
              <h2 className="mj-topic" style={{ fontSize: "38px", lineHeight: 0.94, margin: 0 }}>
                {issue.p06.title} <span className="mj-red">{issue.p06.titleAccent}</span>
              </h2>
              <p className="mj-body" style={{ fontSize: "13px", lineHeight: 1.7, color: "#2b2722", margin: 0 }}>
                {issue.p06.copy}
              </p>

              <div className="mj-frame">
                <div className="mj-mat" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div className="mj-mono mj-red" style={{ fontSize: "10px", fontWeight: 700 }}>
                    VERIFIED TOPPS NOW PRINT-RUN RECORDS
                  </div>
                  {issue.p06.records.map((rec) => (
                    <div
                      key={rec.player}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: "12px",
                        borderBottom: "1px solid #cfc4b5",
                        paddingBottom: "8px",
                      }}
                    >
                      <div>
                        <div className="mj-topic" style={{ fontSize: "20px" }}>
                          {rec.player}
                        </div>
                        <div className="mj-mono" style={{ fontSize: "9px", color: "#6e675e" }}>
                          {rec.team}
                        </div>
                      </div>
                      <div className="mj-mono mj-red" style={{ fontSize: "11px", fontWeight: 700, textAlign: "right" }}>
                        {rec.orders}
                      </div>
                    </div>
                  ))}
                  <div className="mj-mono" style={{ fontSize: "9px", color: "#6e675e" }}>
                    INCLUDES BASE, MILESTONE SSP, NUMBERED PARALLELS &amp; 1/1 WHITE OPALFRACTOR AUTOS
                  </div>
                </div>
              </div>

              <div>
                <a href={issue.p06.sourceUrl} target="_blank" rel="noreferrer" className="mj-link-btn mj-mono">
                  SOURCE: TOPPS RIPPED ARCHIVE ↗
                </a>
              </div>
            </div>
          </PageChrome>
        );

      case 7:
        return (
          <PageChrome
            key={7}
            pageNumber={7}
            headLeft={issue.p07.kicker}
            headRight="4-POCKET BINDER"
            footLeft="ORIGINAL ARTWORK EDITION BENCHMARK"
            variant="paper-alt"
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <h2 className="mj-topic" style={{ fontSize: "34px", lineHeight: 0.95, margin: 0 }}>
                {issue.p07.title} <span className="mj-red">{issue.p07.titleAccent}</span>
              </h2>
              <p className="mj-body" style={{ fontSize: "12.5px", lineHeight: 1.65, color: "#2b2722", margin: 0 }}>
                {issue.p07.copy}
              </p>
            </div>
            <div className="mj-binder-grid">
              {issue.p07.cards.map((card) => (
                <div key={card.slot} className="mj-binder-slot">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="mj-mono mj-red" style={{ fontSize: "9px", fontWeight: 700 }}>
                      POCKET {card.slot}
                    </span>
                    <span className="mj-mono" style={{ fontSize: "8px", color: "#6e675e" }}>
                      {card.character}
                    </span>
                  </div>
                  <div className="mj-topic" style={{ fontSize: "18px", lineHeight: 1.05 }}>
                    {card.cardName}
                  </div>
                  <div className="mj-mono mj-red" style={{ fontSize: "9px" }}>
                    {card.setCode}
                  </div>
                  <p className="mj-body" style={{ fontSize: "11px", lineHeight: 1.5, color: "#3d3730", margin: 0 }}>
                    {card.note}
                  </p>
                </div>
              ))}
            </div>
            <div className="mj-mono" style={{ fontSize: "9px", color: "#6e675e" }}>
              {issue.p07.verifyNote}
            </div>
          </PageChrome>
        );

      case 8:
        return (
          <PageChrome
            key={8}
            pageNumber={8}
            headLeft={issue.p08.kicker}
            headRight="2026 POP-UP RADAR"
            footLeft={issue.p08.locations}
            variant="paper"
          >
            <div style={{ display: "grid", gridTemplateColumns: "0.85fr 1.15fr", gap: "16px", alignItems: "center" }}>
              <div className="mj-frame">
                <div className="mj-mat" style={{ padding: "6px" }}>
                  <Image
                    src={issue.p08.popupImage.src}
                    alt={issue.p08.popupImage.alt}
                    width={issue.p08.popupImage.width}
                    height={issue.p08.popupImage.height}
                    className="mj-img"
                  />
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <span className="mj-mono mj-red" style={{ fontSize: "9px", fontWeight: 700 }}>
                  {issue.p08.designer}
                </span>
                <h2 className="mj-topic" style={{ fontSize: "32px", lineHeight: 0.94, margin: 0 }}>
                  {issue.p08.title} <span className="mj-red">{issue.p08.titleAccent}</span>
                </h2>
                <p className="mj-body" style={{ fontSize: "12px", lineHeight: 1.65, color: "#2b2722", margin: 0 }}>
                  {issue.p08.copy}
                </p>
                <ul className="mj-body" style={{ margin: 0, paddingLeft: "16px", fontSize: "11px", lineHeight: 1.55, color: "#3d3730" }}>
                  {issue.p08.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div style={{ border: "1px solid #cfc4b5", padding: "8px", background: "#eae1d4" }}>
              <Image
                src={issue.p08.catalogImage.src}
                alt={issue.p08.catalogImage.alt}
                width={issue.p08.catalogImage.width}
                height={issue.p08.catalogImage.height}
                className="mj-img"
                style={{ maxHeight: "170px", objectFit: "cover" }}
              />
            </div>
          </PageChrome>
        );

      case 9:
        return (
          <PageChrome
            key={9}
            pageNumber={9}
            headLeft={issue.p09.kicker}
            headRight={issue.p09.exhibitionDates}
            footLeft={issue.p09.venue}
            variant="paper-alt"
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <span className="mj-mono mj-red" style={{ fontSize: "9px", fontWeight: 700 }}>
                {issue.p09.venue}
              </span>
              <h2 className="mj-topic" style={{ fontSize: "34px", lineHeight: 0.95, margin: 0 }}>
                {issue.p09.title} <span className="mj-red">{issue.p09.titleAccent}</span>
              </h2>
              <p className="mj-body" style={{ fontSize: "12px", lineHeight: 1.65, color: "#2b2722", margin: 0 }}>
                {issue.p09.copy}
              </p>
            </div>
            <div className="mj-frame">
              <div className="mj-mat" style={{ padding: "6px" }}>
                <Image
                  src={issue.p09.exhibitionImage.src}
                  alt={issue.p09.exhibitionImage.alt}
                  width={issue.p09.exhibitionImage.width}
                  height={issue.p09.exhibitionImage.height}
                  className="mj-img"
                  style={{ maxHeight: "220px", objectFit: "cover" }}
                />
              </div>
            </div>
            <div className="mj-check-grid">
              {issue.p09.checklist.map((item) => (
                <div
                  key={item.id}
                  className={`mj-check-card ${
                    item.status === "OWNED" ? "is-owned" : item.status === "CHASE" ? "is-chase" : ""
                  }`}
                >
                  <div className="mj-mono" style={{ display: "flex", justifyContent: "space-between", fontSize: "9px" }}>
                    <span className={item.status === "CHASE" ? "mj-gold" : item.status === "OWNED" ? "mj-red" : ""}>
                      {item.status === "CHASE" ? "★ CHASE" : item.status === "OWNED" ? "● OWNED" : "○ TARGET"}
                    </span>
                    <span>{item.id}</span>
                  </div>
                  <div className="mj-body" style={{ fontSize: "12px", fontWeight: 600, marginTop: "4px" }}>
                    {item.name}
                  </div>
                  <div className="mj-body" style={{ fontSize: "10px", opacity: 0.78, marginTop: "2px" }}>
                    {item.detail}
                  </div>
                </div>
              ))}
            </div>
          </PageChrome>
        );

      case 10:
      default:
        return (
          <PageChrome
            key={10}
            pageNumber={10}
            headLeft={issue.p10.kicker}
            headRight="CURATED OBJECTS"
            footLeft="MAC JOURNAL // VOL. 2027"
            variant="paper"
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <h2 className="mj-topic" style={{ fontSize: "34px", lineHeight: 0.95, margin: 0 }}>
                {issue.p10.title} <span className="mj-red">{issue.p10.titleAccent}</span>
              </h2>
              <p className="mj-body" style={{ fontSize: "12px", lineHeight: 1.6, color: "#2b2722", margin: 0 }}>
                {issue.p10.concept}
              </p>
            </div>
            <div className="mj-frame">
              <div className="mj-mat" style={{ padding: "6px" }}>
                <Image
                  src={issue.p10.lookbookImage.src}
                  alt={issue.p10.lookbookImage.alt}
                  width={issue.p10.lookbookImage.width}
                  height={issue.p10.lookbookImage.height}
                  className="mj-img"
                  style={{ maxHeight: "195px", objectFit: "cover" }}
                />
              </div>
            </div>
            <div className="mj-binder-grid">
              {issue.p10.items.map((item) => (
                <div key={item.slot} style={{ border: "1px solid #0b0b0b", background: "#eae1d4", padding: "10px" }}>
                  <div className="mj-mono mj-red" style={{ fontSize: "8px", fontWeight: 700 }}>
                    {item.slot}
                  </div>
                  <div className="mj-body" style={{ fontSize: "12px", fontWeight: 600, marginTop: "3px" }}>
                    {item.name}
                  </div>
                  <div className="mj-mono" style={{ fontSize: "8px", color: "#6e675e", marginTop: "2px" }}>
                    {item.brand} • {item.category}
                  </div>
                </div>
              ))}
            </div>
            <div className="mj-colophon-bar mj-mono">
              <span>MAC JOURNAL // {issue.slug.toUpperCase()} COLOPHON • 6XARCHIVE</span>
              <span className="mj-gold">{issue.p10.nextIssue}</span>
            </div>
          </PageChrome>
        );
    }
  };

  const visiblePages =
    viewMode === "all"
      ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
      : viewMode === "spread"
      ? (() => {
          const left = activePage % 2 === 1 ? activePage : activePage - 1;
          return left < 10 ? [left, left + 1] : [9, 10];
        })()
      : [activePage];

  return (
    <div className="mj-root">
      <nav className="mj-topbar" aria-label="MAC Journal navigation">
        <div className="mj-topbar-left">
          <Link href="/mac" className="mj-back-link mj-mono">
            ← MAC
          </Link>
          <div className="mj-issue-badge mj-mono">
            <span>{issue.volume} // {issue.issueNumber}</span>
            <span>{issue.title} {issue.titleAccent} — {issue.monthLabel}</span>
          </div>
        </div>
        <div className="mj-controls">
          <button
            type="button"
            onClick={() => setViewMode("single")}
            className={`mj-mode-btn mj-mono ${viewMode === "single" ? "is-active" : ""}`}
          >
            SINGLE PAGE
          </button>
          <button
            type="button"
            onClick={() => setViewMode("spread")}
            className={`mj-mode-btn mj-mono ${viewMode === "spread" ? "is-active" : ""}`}
          >
            2-PAGE SPREAD
          </button>
          <button
            type="button"
            onClick={() => setViewMode("all")}
            className={`mj-mode-btn mj-mono ${viewMode === "all" ? "is-active" : ""}`}
          >
            ALL 10 PAGES
          </button>
        </div>
      </nav>

      <div className="mj-strip" role="tablist" aria-label="Journal pages">
        {PAGE_LABELS.map((label, idx) => {
          const pageNum = idx + 1;
          const isCurrent = visiblePages.includes(pageNum);
          return (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => {
                setActivePage(pageNum);
                if (viewMode === "all") setViewMode("single");
              }}
              className={`mj-pill ${isCurrent ? "is-active" : ""}`}
            >
              <span className="mj-pill-num mj-mono">{String(pageNum).padStart(2, "0")}</span>
              <span className="mj-pill-name mj-body">{label}</span>
            </button>
          );
        })}
      </div>

      <main className="mj-stage">
        {viewMode !== "all" && (
          <div className="mj-stage-nav mj-mono">
            <span>
              VIEWING {visiblePages.map((p) => `P.${String(p).padStart(2, "0")}`).join(" + ")} OF 10
            </span>
            <div className="mj-stage-arrows">
              <button type="button" className="mj-arrow-btn mj-mono" onClick={() => stepPage(-1)}>
                ← PREV
              </button>
              <button type="button" className="mj-arrow-btn mj-mono" onClick={() => stepPage(1)}>
                NEXT →
              </button>
            </div>
          </div>
        )}

        <div
          className={
            viewMode === "single"
              ? "mj-single-wrap"
              : viewMode === "spread"
              ? "mj-spread-grid"
              : "mj-all-grid"
          }
        >
          {visiblePages.map((pageNum) => renderPage(pageNum))}
        </div>
      </main>
    </div>
  );
}
