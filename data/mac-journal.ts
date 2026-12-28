export type JournalImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
};

export type DivisionEntry = {
  id: string;
  name: string;
  cn?: string;
  tagline: string;
  summary: string;
  href: string;
};

export type BinderCard = {
  slot: string;
  character: string;
  cardName: string;
  setCode: string;
  note: string;
};

export type ChecklistItem = {
  id: string;
  name: string;
  status: "OWNED" | "CHASE" | "TARGET";
  detail: string;
};

export type LivingItem = {
  slot: string;
  category: string;
  name: string;
  brand: string;
  note: string;
};

export type JournalIssue = {
  slug: string;
  volume: string;
  issueNumber: string;
  monthLabel: string;
  title: string;
  titleAccent: string;
  subtitle: string;
  drinkPairing: string;
  p01: {
    coverImage: JournalImage;
    mamakSceneImage: JournalImage;
    kicker: string;
    intro: string;
  };
  p02: {
    heading: string;
    headingAccent: string;
    tableNote: string;
    ritualLine: string;
    toc: Array<{ page: string; label: string; pillar: string }>;
  };
  p03: {
    plateId: string;
    kicker: string;
    title: string;
    titleAccent: string;
    division: string;
    medium: string;
    aesthetic: string;
    copy: string;
    href: string;
    visualImage: JournalImage;
  };
  p04: {
    kicker: string;
    title: string;
    titleAccent: string;
    lead: string;
    divisions: DivisionEntry[];
  };
  p05: {
    kicker: string;
    title: string;
    titleAccent: string;
    dateLabel: string;
    contextLabel: string;
    copy: string;
    stats: Array<{ label: string; value: string }>;
    sceneImage: JournalImage;
  };
  p06: {
    kicker: string;
    title: string;
    titleAccent: string;
    maker: string;
    releaseWindow: string;
    packPrice: string;
    copy: string;
    records: Array<{ player: string; team: string; orders: string }>;
    sourceUrl: string;
  };
  p07: {
    kicker: string;
    title: string;
    titleAccent: string;
    copy: string;
    cards: BinderCard[];
    verifyNote: string;
  };
  p08: {
    kicker: string;
    title: string;
    titleAccent: string;
    designer: string;
    year: string;
    locations: string;
    copy: string;
    highlights: string[];
    popupImage: JournalImage;
    catalogImage: JournalImage;
    sourceUrl: string;
  };
  p09: {
    kicker: string;
    title: string;
    titleAccent: string;
    exhibitionDates: string;
    venue: string;
    copy: string;
    exhibitionImage: JournalImage;
    checklist: ChecklistItem[];
  };
  p10: {
    kicker: string;
    title: string;
    titleAccent: string;
    concept: string;
    lookbookImage: JournalImage;
    items: LivingItem[];
    sourceUrl: string;
    nextIssue: string;
  };
};

export const journalIssues: JournalIssue[] = [
  {
    slug: "2027-01",
    volume: "VOL. 2027",
    issueNumber: "ISSUE 01",
    monthLabel: "JAN 2027",
    title: "First",
    titleAccent: "Pour",
    subtitle: "Introducing the 6XARCHIVE house, Malaysian mamak rhythm, and the 10-page format.",
    drinkPairing: "TEH TARIK AIS",
    p01: {
      coverImage: {
        src: "/mac/journal/2027-01/p01-1.png",
        alt: "MAC JOURNAL Vol. 2027 Issue 01 editorial cover concept",
        width: 614,
        height: 849,
        caption: "Issue 01 Cover Lockup — 6X / mac-journal.mylim95.workers.dev",
      },
      mamakSceneImage: {
        src: "/mac/journal/2027-01/p01-3.png",
        alt: "Mamak Archive Club night watch party featuring Messi, Ronaldo, and Apes 67",
        width: 1024,
        height: 1536,
        caption: "MAC Night Table — Apes watching Messi & Ronaldo over Teh Tarik",
      },
      kicker: "MAC JOURNAL // VOL. 2027",
      intro:
        "Welcome to the inaugural issue of MAC JOURNAL. Set in warm paper, ink black, vermilion red, and gold, Issue 01 opens 2027 with First Pour—bringing finished studio work, live brand world-building, evergreen football memories, trading card craft, designer toys, and curated living objects onto one monthly table.",
    },
    p02: {
      heading: "Pull up a",
      headingAccent: "plastic chair.",
      tableNote:
        "MAC JOURNAL begins here as a monthly digital artbook—combining new creations and archived works with a Malaysian mamak-table rhythm. Over a glass of Teh Tarik Ais, Issue 01 introduces the six 6XARCHIVE divisions alongside football farewells, Yu-Gi-Oh! original artwork, Hirono exhibitions, and BAPE HOME living objects.",
      ritualLine: "MAKAN • BORAK • LEPAK",
      toc: [
        { page: "03", label: "Faded Archive Virtual Store", pillar: "GALLERY ARTBOOK" },
        { page: "04", label: "Six Worlds Under 6XARCHIVE", pillar: "BRANDS & WIP" },
        { page: "05", label: "Messi & Ronaldo Final Whistle", pillar: "SOCCER MOMENT" },
        { page: "06", label: "Topps NOW Final Farewell", pillar: "TCG SLAB" },
        { page: "07", label: "Yu-Gi-Oh! Original Artwork", pillar: "TCG BINDER" },
        { page: "08", label: "Hirono × Kodak 2026 Pop-Ups", pillar: "IP RADAR" },
        { page: "09", label: "Hirono: Century Park Beijing", pillar: "IP SHELF" },
        { page: "10", label: "BAPE HOME & Back Colophon", pillar: "LIVING SELECT" },
      ],
    },
    p03: {
      plateId: "PLATE-27-01",
      kicker: "03 / GALLERY ARTBOOK",
      title: "Faded Archive",
      titleAccent: "Virtual Store.",
      division: "DIV-01 FADED ARCHIVE",
      medium: "VIRTUAL SPACE / MINIMALIST CEMENT",
      aesthetic: "INDUSTRIAL GREY & RAW CONCRETE",
      copy: "At the core of 6XARCHIVE sits Faded Archive: preserving what slowly disappears. This opening artbook concept imagines an industrial, raw cement, grey-toned virtual store—designed not merely as retail, but as an open community hub uniting creative practice, coworking, living, and an upgraded lifestyle.",
      href: "/faded-archive",
      visualImage: {
        src: "/mac/journal/2027-01/p01-1.png",
        alt: "Minimalist monochrome editorial study for Faded Archive",
        width: 614,
        height: 849,
      },
    },
    p04: {
      kicker: "04 / 6XARCHIVE — THE HOUSE & WIP",
      title: "Six Worlds,",
      titleAccent: "One House.",
      lead: "6XARCHIVE is a home for ideas worth preserving—spanning collectibles, football culture, Malaysian kopitiam nostalgia, gaming humor, retro games, and mamak rituals.",
      divisions: [
        {
          id: "DIV-01",
          name: "FADED ARCHIVE",
          tagline: "Preserving what slowly disappears.",
          summary: "Memory, collectible cards, prints, custom figures, and postcards treated as recovered specimens.",
          href: "/faded-archive",
        },
        {
          id: "DIV-02",
          name: "HIDUP BOLA CLUB",
          tagline: "Football is more than a game. It's a culture.",
          summary: "Ape mascot club since 2014 spanning After the Whistle, Guardians of Asia, Ape Atlas, Caffeine Dose, and CNY.",
          href: "/hbc",
        },
        {
          id: "DIV-03",
          name: "BREAKFAST CLUB",
          tagline: "From the kopitiam, with love.",
          summary: "Batu Pahat, Johor kopitiam roots, 90s nostalgia, local food culture, and 100% LOKAL graphics.",
          href: "/breakfast-club",
        },
        {
          id: "DIV-04",
          name: "BLESPORT",
          cn: "摆烂超六",
          tagline: "Still playing, even when you've given up.",
          summary: "Zombie-mascot gaming and esports humor celebrating late-night queues and losing streaks.",
          href: "/blesport",
        },
        {
          id: "DIV-05",
          name: "FUNHEY LUCKS CO.",
          cn: "欢喜国粹馆",
          tagline: "Luck, games and a little bit of chaos.",
          summary: "Hong Kong-inspired retro signboards, mahjong, poker, and social gaming collectibles.",
          href: "/funhey-lucks",
        },
        {
          id: "DIV-06",
          name: "MAMAK ARCHIVE CLUB",
          tagline: "A table for every story.",
          summary: "Living archive of everyday mamak rituals, the Drink Archive, MAC+ clubhouse, and this 2027 journal.",
          href: "/mac",
        },
      ],
    },
    p05: {
      kicker: "05 / SOCCER MOMENT — FINAL WHISTLE",
      title: "Closing the",
      titleAccent: "Greatest Era.",
      dateLabel: "SEP – NOV 2026",
      contextLabel: "ARGENTINA & PORTUGAL",
      copy: "In 2026, world football watched the closing chapter of its defining modern rivalry as both Lionel Messi and Cristiano Ronaldo stepped away from international duty—Messi concluding his Argentina run ahead of September–October 2026 tributes, followed by Ronaldo's Portugal farewell in November 2026. On the mamak big screen, their shirts sit side by side one final time.",
      stats: [
        { label: "ARGENTINA #10", value: "MESSI" },
        { label: "PORTUGAL #7", value: "RONALDO" },
        { label: "ERA", value: "2003 – 2026" },
      ],
      sceneImage: {
        src: "/mac/journal/2027-01/p01-3.png",
        alt: "Mamak Archive Club night screen showing Messi 10 and Ronaldo 7",
        width: 1024,
        height: 1536,
      },
    },
    p06: {
      kicker: "06 / CARD ARCHIVE — SLAB OF THE MONTH",
      title: "Topps NOW",
      titleAccent: "Final Farewell.",
      maker: "TOPPS NOW // 2026",
      releaseWindow: "SEP – NOV 2026",
      packPrice: "$19.99 / 2-CARD PACK",
      copy: "To mark Messi and Cristiano Ronaldo's 2026 international retirements, Topps issued limited-window Final Farewell packs that shattered sports card records. Each two-card pack mixed base cards, milestone variations, SSPs, numbered parallels (Green through FoilFractor), and 1/1 White OpalFractor Autograph chases.",
      records: [
        { player: "Lionel Messi", team: "Argentina • Sep/Oct 2026", orders: "664,325 orders (All-Time Topps NOW Record)" },
        { player: "Cristiano Ronaldo", team: "Portugal • Nov 2026", orders: "541,693 orders (#2 Topps NOW Soccer)" },
      ],
      sourceUrl: "https://ripped.topps.com/messi-ronaldo-final-farewell-topps-now-cards/",
    },
    p07: {
      kicker: "07 / TCG BINDER SLEEVE LOG",
      title: "Yu-Gi-Oh!",
      titleAccent: "Original Artwork.",
      copy: "Across Yugi, Kaiba, and Joey, three original artworks define Yu-Gi-Oh! collecting. Vintage 1st Edition Legend of Blue-Eyes (LOB) PSA 10 copies lead in the tens of thousands of dollars, while among modern OCG Original Artwork Duel Sets, the Kaiba Edition holds the highest sealed premium (~$100+ USD).",
      cards: [
        {
          slot: "01",
          character: "SETO KAIBA",
          cardName: "Blue-Eyes White Dragon",
          setCode: "LOB-001 / KAIBA EDITION",
          note: "Highest value overall: LOB 1st Ed. PSA 10 leads vintage; Ultimate Kaiba Set Secret Rare ~$400–$430 USD.",
        },
        {
          slot: "02",
          character: "JOEY WHEELER",
          cardName: "Red-Eyes Black Dragon",
          setCode: "LOB-070 / JOEY EDITION",
          note: "Top vintage LOB 1st Ed. PSA 10 sales have surpassed $50,000 USD; classic manga-style promo in Duel Set.",
        },
        {
          slot: "03",
          character: "YUGI MUTO",
          cardName: "Dark Magician",
          setCode: "LOB-005 / YUGI EDITION",
          note: "Original purple/blue LOB booster artwork remains an icon; monochrome & color Ultimate Rares in OCG Duel Set.",
        },
        {
          slot: "04",
          character: "BOX BENCHMARK",
          cardName: "Original Artwork Duel Sets",
          setCode: "OCG ULTIMATE RARE",
          note: "Modern 3-box lineup ranking: Kaiba box commands top secondary price, followed by Yugi and Joey.",
        },
      ],
      verifyNote: "Binder note: Verify exact regional print (OCG Original Artwork Duel Sets vs. vintage LOB) before final card scan lock.",
    },
    p08: {
      kicker: "08 / IP COLLECTIBLE — RELEASE RADAR",
      title: "Hirono × Kodak",
      titleAccent: "2026 Pop-Ups.",
      designer: "LANG • POP MART × HILIGHT BRANDS",
      year: "2026 COLLABORATION",
      locations: "SEOUL SEONGSU • SHANGHAI ZHANGYUAN",
      copy: "Pop Mart's Hirono teamed up with Kodak and Kodak Apparel in 2026 for a retro film crossover. Immersive pop-ups launched at Musinsa Store Seongsu-dong in Seoul alongside giant camera installations at Shanghai Zhangyuan—paired with the Click Figure, Click Bear Vinyl Plush Pendant, and Charmera keychain cameras.",
      highlights: [
        "Hirono × Kodak Click Figure (yellow bucket hat on red 'IT'S TIME TO SMILE' sofa)",
        "Click Bear Vinyl Plush Pendant with miniature camera charm",
        "Apparel & accessories: Charmera keychain cameras, sweaters, caps, and totes",
      ],
      popupImage: {
        src: "/mac/journal/2027-01/p08-2.png",
        alt: "Hirono x Kodak Seongsu Exclusive pop-up store interior in Seoul",
        width: 486,
        height: 697,
      },
      catalogImage: {
        src: "/mac/journal/2027-01/p08-1.png",
        alt: "Hirono x Kodak Click Figure and Click Bear Plush Pendant overview",
        width: 1324,
        height: 1006,
      },
      sourceUrl: "https://hilightbrands-kodak.co.kr/project/kodak-x-pop-mart-hirono/570/",
    },
    p09: {
      kicker: "09 / IP SHELF & EXHIBITION",
      title: "Hirono:",
      titleAccent: "Century Park.",
      exhibitionDates: "28 MAY – 18 OCT 2026",
      venue: "POP MART GALLERY, 798 ART DISTRICT, BEIJING",
      copy: "Artist Lang's solo exhibition Hirono: Century Park (世纪公园) turns an imagined park into an emotional shelter across four chapters—homeland, consumer wave, digital acceleration, and an uncertain future—spanning paintings, mosaic reliefs, film, and sculptures.",
      exhibitionImage: {
        src: "/mac/journal/2027-01/p09-1.png",
        alt: "Hirono Century Park exhibition paintings and sculptures",
        width: 1935,
        height: 1009,
      },
      checklist: [
        { id: "01", name: "Century Park Fine Art Print", status: "TARGET", detail: "Limited run of 399" },
        { id: "02", name: "Hirono Elephant Slide", status: "CHASE", detail: "Signature exhibition sculpture" },
        { id: "03", name: "Wooden & Resin Seated Hirono", status: "TARGET", detail: "Gallery centerpiece study" },
        { id: "04", name: "Century Park Sachet / Pendant", status: "OWNED", detail: "Commemorative exhibition piece" },
      ],
    },
    p10: {
      kicker: "10 / LIVING SELECT",
      title: "BAPE",
      titleAccent: "HOME.",
      concept: "A BATHING APE translates Tokyo street motifs—ABC CAMO, 1ST CAMO, and the APE HEAD—into living spaces through Japanese furniture craft and collectible decor.",
      lookbookImage: {
        src: "/mac/journal/2027-01/p10-1.png",
        alt: "BAPE HOME Furniture, Goods, and AR preview lookbook",
        width: 1750,
        height: 989,
      },
      items: [
        {
          slot: "01 • FURNITURE",
          category: "SEATING",
          name: "BAPE × Tendo Mokko / Karimoku Chair",
          brand: "MADE IN JAPAN",
          note: "Molded oak frame paired with ABC CAMO seat upholstery against raw concrete.",
        },
        {
          slot: "02 • WALL & GOODS",
          category: "ART OBJECT",
          name: "ABC CAMO Canvas Wall Art & Rugs",
          brand: "BAPE HOME",
          note: "Gallery-wrapped camo panels alongside 1ST CAMO jacquard rugs and APE HEAD cushions.",
        },
        {
          slot: "03 • LIVING TABLE",
          category: "CENTERPIECE",
          name: "APE HEAD Coffee & Folding Tables",
          brand: "BAPE HOME",
          note: "Statement silhouette tables bringing streetwear iconography into daily rooms.",
        },
        {
          slot: "04 • OBJECTS",
          category: "ACCENTS",
          name: "Spray-Can Pottery Vase & Furin",
          brand: "ARCHIVE LIVING",
          note: "Playful ceramic vases and traditional Japanese wind chimes for the studio shelf.",
        },
      ],
      sourceUrl: "https://en.jp.bape.com/pages/bape-home",
      nextIssue: "ISSUE 02 — FEB 2027 // RED & GOLD",
    },
  },
];

export function getIssueBySlug(slug: string): JournalIssue | undefined {
  return journalIssues.find((item) => item.slug === slug);
}
