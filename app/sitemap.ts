import type { MetadataRoute } from "next";

const SITE_URL = "https://6xarchive.mylim95.workers.dev";

const publicRoutes = [
  "/",
  "/about",
  "/blesport",
  "/breakfast-club",
  "/faded-archive",
  "/funhey-lucks",
  "/gallery",
  "/hbc",
  "/hbc/after-the-whistle",
  "/hbc/after-the-whistle/intro",
  "/hbc/after-the-whistle/underground",
  "/hbc/ape-atlas",
  "/hbc/ape-benda-collection",
  "/hbc/caffeine-dose",
  "/hbc/cny",
  "/hbc/cny/24dragon",
  "/hbc/cny/25snake",
  "/hbc/cny/26horse",
  "/hbc/guardians-of-asia",
  "/hbc/guardians-of-asia/exhibition",
  "/hbc/island",
  "/hbc/pixel-apes",
  "/hbc/pixel-apes/cutly",
  "/hbc/wanderland",
  "/idx-000",
  "/mac",
  "/mac/journal",
  "/mac/journal/2027-01",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
  }));
}
