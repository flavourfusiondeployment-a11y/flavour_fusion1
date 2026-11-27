/**
 * Image registry.
 *
 * TEMPORARY: these are Unsplash stock photographs standing in until Fusion Flavour's own event
 * and food photography is supplied. They must not be presented as past Fusion Flavour events.
 * To swap one in, put the file in /public/images and set `src` (e.g. '/images/wedding-01.jpg');
 * `src` always wins over the Unsplash `id`.
 */
export interface Photo {
  id?: string
  src?: string
  alt: string
}

const photo = (id: string, alt: string): Photo => ({ id, alt })

export const photos = {
  // Hero stills, extracted from the Flow video
  heroPoster: { src: '/images/hero-poster.jpg', alt: 'A closed silver cloche on a serving platter' },
  heroFinal: {
    src: '/images/hero-final.jpg',
    alt: 'A catering buffet with chafing dishes, cream and blush florals, and plated appetizers',
  },

  // Services
  wedding: photo('1469371670807-013ccf25f16a', 'Outdoor wedding aisle lined with blush and white floral arrangements'),
  corporate: photo('1550966871-3ed3cdb5ed0c', 'A banquet room set with white linens and glassware'),
  privateParty: photo('1528605248644-14dd04022da1', 'Guests sharing food around a long table'),
  specialEvent: photo('1559339352-11d035aa65de', 'A waterfront terrace set for an evening event'),

  // Presentation
  longTable: photo('1519225421980-715cb0215aed', 'A long reception table dressed with linen and small floral posies'),
  buffetLine: photo('1555244162-803834f70033', 'A buffet line of silver chafing dishes and appetizers'),
  placeSetting: photo('1587899897387-091ebd01a6b2', 'A wooden table set with stemware, plates and greenery'),
  florals: photo('1515934751635-c81c6bc9a2d8', 'Wedding rings resting on blush peonies'),
  desserts: photo('1488477181946-6428a0291777', 'Individual desserts topped with fresh strawberries'),
  spread: photo('1533777324565-a040eb52facd', 'An overhead spread of plated dishes and drinks'),
  banquetHall: photo('1464366400600-7168b8af9bc3', 'An indoor banquet hall set with round tables and centrepieces'),

  // Experience
  prep: photo('1551218808-94e220e084d2', 'Hands preparing fresh ingredients on a board'),
  tableFlorals: photo('1511795409834-ef04bbd61622', 'A long table with stemware and colourful floral centrepieces'),
  plating: photo('1577219491135-ce391730fb2c', 'A chef finishing a plate under warm lights'),

  // Food
  curries: photo('1585937421612-70a008356fbe', 'Indian curries served in copper and steel bowls'),
  biryani: photo('1563379091339-03b21ab4a4f8', 'Biryani served in a brass bowl'),
  samosa: photo('1601050690597-df0568f70950', 'Golden samosas with chutney'),
  tandoori: photo('1599487488170-d11ec9c172f0', 'Skewers of tandoori chicken over charcoal'),
  paneerTikka: photo('1567188040759-fb8a883dc6d8', 'Paneer tikka on a sizzling platter'),
  curryNaan: photo('1565557623262-b51c2513a641', 'Curry served with naan bread'),
  paneerCurry: photo('1631452180519-c014fe946bc7', 'A paneer curry served with naan'),


  // Sample menu
  seafoodPlatter: photo('1606850780554-b55ea4dd0b70', 'A grilled seafood platter with prawns and octopus'),
  grilledFish: photo('1600699899970-b1c9fadd8f9e', 'Whole grilled fish served with lemon and salad'),
  steelThali: photo('1711153419402-336ee48f2138', 'A steel thali with curries, dal and roti'),
  bengaliThali: photo('1723388800779-5699cc142f18', 'A Bengali thali with rice, fish curry and sides'),
  thaliPuri: photo('1680993032090-1ef7ea9b51e5', 'A thali with curries and fried bread'),
  fishCurry: photo('1654863404432-cac67587e25d', 'A fish curry with green chillies'),
  hakka: photo('1617622141675-d3005b9067c5', 'Wok-tossed Hakka noodles with vegetables'),
  wings: photo('1650939986300-ce9609921fa7', 'Glazed chicken wings with fresh herbs'),
  naanBasket: photo('1697155406014-04dc649b0953', 'A basket of freshly baked naan'),
  tomatoSoup: photo('1659480150417-25f9f0d5ca2e', 'Roasted tomato basil soup with toasted bread'),
  gulabJamun: photo('1695568180070-8b5acead5cf4', 'Gulab jamun dusted with pistachio'),

  // Gallery
  diningHands: photo('1414235077428-338989a2e8c0', 'Guests dining at a candlelit table'),
  sharedTable: photo('1424847651672-bf20a4b0982b', 'Overhead view of guests sharing plates at a table'),
  toast: photo('1519671482749-fd09be7ccebf', 'Guests raising glasses in a toast'),
  platedDish: photo('1467003909585-2f8a72700288', 'A plated dish with fresh garnish'),
  curryPot: photo('1596797038530-2c107229654b', 'A curry topped with fresh coriander'),
} satisfies Record<string, Photo>

export function photoSrc(p: Photo, width: number, height?: number): string {
  if (p.src) return p.src
  const h = height ? `&h=${height}` : ''
  return `https://images.unsplash.com/photo-${p.id}?auto=format&fit=crop&w=${width}${h}&q=72`
}

export function photoSrcSet(p: Photo, widths = [480, 800, 1200, 1800]): string | undefined {
  if (p.src) return undefined
  return widths.map((w) => `${photoSrc(p, w)} ${w}w`).join(', ')
}
