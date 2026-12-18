export interface MarketingImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  captionNote?: string;
}

export const MARKETING_IMAGES = {
  heroCouple: {
    src: "/images/hero-traditional-couple.webp",
    alt: "Illustrative editorial portrait of a warmly smiling Indian couple in festive traditional attire.",
    width: 296,
    height: 497,
  },
  heroHands: {
    src: "/images/hero-ceremony-hands.webp",
    alt: "Close-up of a traditional mehndi-adorned hand gently held in warm ceremonial light.",
    width: 291,
    height: 497,
  },
  aboutDuskCouple: {
    src: "/images/about-saanjh-dusk-couple.webp",
    alt: "Couple sitting peacefully together overlooking misty hills during warm evening dusk.",
    width: 299,
    height: 497,
  },
  aboutFloralAisle: {
    src: "/images/about-floral-aisle.webp",
    alt: "Floral wedding archway opening onto a peaceful dusk horizon in warm ivory and gold tones.",
    width: 291,
    height: 491,
  },
  howItWorksDiscovery: {
    src: "/images/how-it-works-discovery.webp",
    alt: "Illustrative editorial photograph of a smiling couple reviewing choices thoughtfully on a smartphone.",
    width: 297,
    height: 497,
  },
  membershipRings: {
    src: "/images/membership-gold-rings.webp",
    alt: "Two golden wedding rings resting beside delicate ivory blossoms, symbolizing thoughtful commitment.",
    width: 292,
    height: 497,
  },
  assistedLantern: {
    src: "/images/assisted-golden-lantern.webp",
    alt: "Warm candlelit brass lantern surrounded by petals, evoking welcoming personal care.",
    width: 296,
    height: 491,
  },
  assistedEveningArch: {
    src: "/images/assisted-evening-arch.webp",
    alt: "Warmly lit evening floral entrance archway draped in ivory fabric and golden lights.",
    width: 301,
    height: 505,
  },
  homeCompanionshipWalk: {
    src: "/images/home-companionship-walk.webp",
    alt: "Illustrative editorial photograph of a couple walking calmly hand-in-hand along a sunlit pathway.",
    width: 293,
    height: 506,
  },
  storiesGarlandCeremony: {
    src: "/images/stories-garland-ceremony.webp",
    alt: "Illustrative traditional Indian garland ceremony imagery symbolizing genuine, consented future celebrations.",
    width: 295,
    height: 506,
  },
} as const satisfies Record<string, MarketingImage>;
