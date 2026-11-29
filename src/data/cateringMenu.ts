/**
 * Catering menu and prices, generated from Catering_Menu.xlsx by scripts/import-catering-menu.py.
 * Do not edit by hand: change the spreadsheet and re-run the script.
 *
 * Tray dishes are priced per tray; each price covers that many people. Per-piece dishes are
 * priced per piece. See lib/order.ts for how an order is priced from these.
 */
export interface PriceTier {
  /** People the tray serves. */
  people: number
  /** Dollars for the tray. */
  price: number
  /** Tray name, where the spreadsheet gives one (briyani trays). */
  label?: string
}

export type ItemPricing = { kind: 'tray'; tiers: PriceTier[] } | { kind: 'piece'; price: number }

export interface CateringItem {
  slug: string
  name: string
  category: string
  /** Photo path, or null when we have none for this dish. */
  image: string | null
  pricing: ItemPricing
}

export interface CateringCategory {
  slug: string
  name: string
}

export const cateringCategories: CateringCategory[] = [
  { slug: 'appetizer', name: 'Appetizer' },
  { slug: 'curry', name: 'Curry' },
  { slug: 'veg-curry', name: 'Veg Curry' },
  { slug: 'special-bengali', name: 'Special Bengali' },
  { slug: 'naan', name: 'Naan' },
  { slug: 'briyani', name: 'Briyani & Rice' },
]

export const cateringMenu: CateringItem[] = [
  {slug: 'seekh-kebab', name: 'Seekh Kebab', category: 'appetizer', image: '/menu-images/chicken-sekha-kebab.png', pricing: {kind: 'piece', price: 3}},
  {slug: 'chicken-tikka', name: 'Chicken Tikka', category: 'appetizer', image: '/menu-images/chicken-tikka-2.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 75}, {people: 14, price: 100}, {people: 20, price: 125}, {people: 30, price: 175}, {people: 50, price: 250}]}},
  {slug: 'chicken-pakora', name: 'Chicken Pakora', category: 'appetizer', image: '/menu-images/chicken-pakora.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 75}, {people: 14, price: 100}, {people: 20, price: 125}, {people: 30, price: 175}, {people: 50, price: 250}]}},
  {slug: 'chicken-65', name: 'Chicken 65', category: 'appetizer', image: '/menu-images/chicken-65.webp', pricing: {kind: 'tray', tiers: [{people: 7, price: 75}, {people: 14, price: 100}, {people: 20, price: 125}, {people: 30, price: 175}, {people: 50, price: 250}]}},
  {slug: 'paneer-tikka', name: 'Paneer Tikka', category: 'appetizer', image: '/menu-images/paneer-tikka.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 60}, {people: 14, price: 85}, {people: 20, price: 110}, {people: 30, price: 135}, {people: 50, price: 190}]}},
  {slug: 'gobi-manchurian', name: 'Gobi Manchurian', category: 'appetizer', image: '/menu-images/gobi-manchurian.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 40}, {people: 14, price: 75}, {people: 20, price: 100}, {people: 30, price: 125}, {people: 50, price: 160}]}},
  {slug: 'samosa', name: 'Samosa', category: 'appetizer', image: '/menu-images/samosa.webp', pricing: {kind: 'piece', price: 2}},
  {slug: 'vegetable-cutlet', name: 'Vegetable Cutlet', category: 'appetizer', image: '/menu-images/vegetable-cutlet.webp', pricing: {kind: 'piece', price: 3}},
  {slug: 'mix-pakora', name: 'Mix Pakora', category: 'appetizer', image: '/menu-images/vegetarian-pakora.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 40}, {people: 14, price: 75}, {people: 20, price: 75}, {people: 30, price: 100}, {people: 50, price: 125}]}},
  {slug: 'chilli-chicken-dry', name: 'Chilli Chicken Dry', category: 'appetizer', image: '/menu-images/chilli-chicken.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 75}, {people: 14, price: 100}, {people: 20, price: 125}, {people: 30, price: 175}, {people: 50, price: 250}]}},
  {slug: 'chilli-paneer-dry', name: 'Chilli Paneer Dry', category: 'appetizer', image: '/menu-images/chilli-paneer.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 60}, {people: 14, price: 85}, {people: 20, price: 110}, {people: 30, price: 135}, {people: 50, price: 190}]}},
  {slug: 'hakka-noodles-chicken', name: 'Hakka Noodles Chicken', category: 'appetizer', image: '/menu-images/haka-chow-mein.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 40}, {people: 14, price: 65}, {people: 20, price: 75}, {people: 30, price: 110}, {people: 50, price: 160}]}},
  {slug: 'hakka-noodles-veg', name: 'Hakka Noodles Veg', category: 'appetizer', image: '/menu-images/haka-chow-mein.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 60}, {people: 14, price: 80}, {people: 20, price: 100}, {people: 30, price: 120}, {people: 50, price: 135}]}},
  {slug: 'fried-rice', name: 'Fried Rice', category: 'appetizer', image: '/menu-images/fried-rice-vegetable.png', pricing: {kind: 'tray', tiers: [{people: 7, price: 40}, {people: 14, price: 65}, {people: 20, price: 75}, {people: 30, price: 110}, {people: 50, price: 160}]}},
  {slug: 'chicken-tikka-masala-boneless', name: 'Chicken Tikka Masala (Boneless)', category: 'curry', image: '/menu-images/chicken-tikka-masala.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 75}, {people: 14, price: 100}, {people: 20, price: 125}, {people: 30, price: 150}, {people: 50, price: 200}]}},
  {slug: 'goat-curry', name: 'Goat Curry', category: 'curry', image: '/menu-images/goat-curry.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 100}, {people: 14, price: 150}, {people: 20, price: 175}, {people: 30, price: 200}, {people: 50, price: 225}]}},
  {slug: 'lamb-curry', name: 'Lamb Curry', category: 'curry', image: '/menu-images/lamb-curry.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 125}, {people: 14, price: 175}, {people: 20, price: 200}, {people: 30, price: 225}, {people: 50, price: 250}]}},
  {slug: 'chicken-curry', name: 'Chicken Curry', category: 'curry', image: '/menu-images/chicken-curry.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 45}, {people: 14, price: 70}, {people: 20, price: 80}, {people: 30, price: 100}, {people: 50, price: 140}]}},
  {slug: 'lamb-vindaloo-boneless', name: 'Lamb Vindaloo (Boneless)', category: 'curry', image: '/menu-images/lamb-vindaloo.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 100}, {people: 14, price: 150}, {people: 20, price: 175}, {people: 30, price: 200}, {people: 50, price: 225}]}},
  {slug: 'goat-vindaloo', name: 'Goat Vindaloo', category: 'curry', image: '/menu-images/goat-vindaloo.png', pricing: {kind: 'tray', tiers: [{people: 7, price: 100}, {people: 14, price: 150}, {people: 20, price: 175}, {people: 30, price: 200}, {people: 50, price: 225}]}},
  {slug: 'lamb-roganjosh-boneless', name: 'Lamb Roganjosh (Boneless)', category: 'curry', image: '/menu-images/lamb-rogan-josh.png', pricing: {kind: 'tray', tiers: [{people: 7, price: 125}, {people: 14, price: 175}, {people: 20, price: 200}, {people: 30, price: 225}, {people: 50, price: 250}]}},
  {slug: 'saag-chicken-boneless', name: 'Saag Chicken (Boneless)', category: 'curry', image: '/menu-images/chicken-palak.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 75}, {people: 14, price: 100}, {people: 20, price: 125}, {people: 30, price: 150}, {people: 50, price: 200}]}},
  {slug: 'chilli-chicken-gravy', name: 'Chilli Chicken Gravy', category: 'curry', image: '/menu-images/chilli-chicken.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 75}, {people: 14, price: 100}, {people: 20, price: 125}, {people: 30, price: 150}, {people: 50, price: 200}]}},
  {slug: 'goat-achari', name: 'Goat Achari', category: 'curry', image: '/menu-images/goat-achari.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 100}, {people: 14, price: 150}, {people: 20, price: 175}, {people: 30, price: 200}, {people: 50, price: 225}]}},
  {slug: 'dal-makhni', name: 'Dal Makhni', category: 'veg-curry', image: '/menu-images/dal-makhani.png', pricing: {kind: 'tray', tiers: [{people: 7, price: 50}, {people: 14, price: 75}, {people: 20, price: 90}, {people: 30, price: 110}, {people: 50, price: 150}]}},
  {slug: 'dal-tadka', name: 'Dal Tadka', category: 'veg-curry', image: '/menu-images/dal-tadka.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 45}, {people: 14, price: 60}, {people: 20, price: 80}, {people: 30, price: 100}, {people: 50, price: 130}]}},
  {slug: 'paneer-makhni', name: 'Paneer Makhni', category: 'veg-curry', image: '/menu-images/paneer-makhano.png', pricing: {kind: 'tray', tiers: [{people: 7, price: 50}, {people: 14, price: 75}, {people: 20, price: 100}, {people: 30, price: 120}, {people: 50, price: 150}]}},
  {slug: 'aloo-gobi-masala', name: 'Aloo Gobi Masala', category: 'veg-curry', image: '/menu-images/aloo-gobi-masala.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 45}, {people: 14, price: 70}, {people: 20, price: 80}, {people: 30, price: 100}, {people: 50, price: 140}]}},
  {slug: 'aloo-palak', name: 'Aloo Palak', category: 'veg-curry', image: '/menu-images/palak-aloo.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 45}, {people: 14, price: 70}, {people: 20, price: 80}, {people: 30, price: 100}, {people: 50, price: 140}]}},
  {slug: 'palak-paneer', name: 'Palak Paneer', category: 'veg-curry', image: '/menu-images/palak-paneer.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 50}, {people: 14, price: 75}, {people: 20, price: 100}, {people: 30, price: 120}, {people: 50, price: 150}]}},
  {slug: 'navratan-korma', name: 'Navratan Korma', category: 'veg-curry', image: '/menu-images/navratan-korma.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 50}, {people: 14, price: 75}, {people: 20, price: 90}, {people: 30, price: 110}, {people: 50, price: 150}]}},
  {slug: 'meethi-malai-mutter', name: 'Meethi Malai Mutter', category: 'veg-curry', image: '/menu-images/methi-malai-mutter.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 50}, {people: 14, price: 75}, {people: 20, price: 90}, {people: 30, price: 110}, {people: 50, price: 150}]}},
  {slug: 'malai-kofta', name: 'Malai Kofta', category: 'veg-curry', image: '/menu-images/malai-kofta.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 50}, {people: 14, price: 75}, {people: 20, price: 90}, {people: 30, price: 110}, {people: 50, price: 150}]}},
  {slug: 'kadhai-paneer', name: 'Kadhai Paneer', category: 'veg-curry', image: '/menu-images/kadhai-paneer.webp', pricing: {kind: 'tray', tiers: [{people: 7, price: 65}, {people: 14, price: 90}, {people: 20, price: 115}, {people: 30, price: 145}, {people: 50, price: 175}]}},
  {slug: 'channa-masala', name: 'Channa Masala', category: 'veg-curry', image: '/menu-images/channa-masala.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 45}, {people: 14, price: 60}, {people: 20, price: 80}, {people: 30, price: 100}, {people: 50, price: 130}]}},
  {slug: 'chicken-razalla', name: 'Chicken Razalla', category: 'special-bengali', image: '/menu-images/chicken-razalla.webp', pricing: {kind: 'tray', tiers: [{people: 7, price: 50}, {people: 14, price: 75}, {people: 20, price: 90}, {people: 30, price: 110}, {people: 50, price: 150}]}},
  {slug: 'dhokar-dalna', name: 'Dhokar Dalna', category: 'special-bengali', image: '/menu-images/dhokar-dalna.webp', pricing: {kind: 'tray', tiers: [{people: 7, price: 50}, {people: 14, price: 75}, {people: 20, price: 90}, {people: 30, price: 110}, {people: 50, price: 150}]}},
  {slug: 'channar-dalna', name: 'Channar Dalna', category: 'special-bengali', image: '/menu-images/channar-dalna.webp', pricing: {kind: 'tray', tiers: [{people: 7, price: 50}, {people: 14, price: 75}, {people: 20, price: 90}, {people: 30, price: 110}, {people: 50, price: 150}]}},
  {slug: 'kashmiri-aloo-dum', name: 'Kashmiri Aloo Dum', category: 'special-bengali', image: '/menu-images/dum-aloo.avif', pricing: {kind: 'tray', tiers: [{people: 7, price: 45}, {people: 14, price: 70}, {people: 20, price: 80}, {people: 30, price: 100}, {people: 50, price: 140}]}},
  {slug: 'labra', name: 'Labra', category: 'special-bengali', image: '/menu-images/labra.webp', pricing: {kind: 'tray', tiers: [{people: 7, price: 50}, {people: 14, price: 75}, {people: 20, price: 90}, {people: 30, price: 110}, {people: 50, price: 150}]}},
  {slug: 'cabbage-badha-gobi', name: 'Cabbage (Badha Gobi)', category: 'special-bengali', image: '/menu-images/cabbage-badha-gobi.webp', pricing: {kind: 'tray', tiers: [{people: 7, price: 45}, {people: 14, price: 70}, {people: 20, price: 80}, {people: 30, price: 100}, {people: 50, price: 140}]}},
  {slug: 'aloo-gobi-razalla', name: 'Aloo Gobi Razalla', category: 'special-bengali', image: '/menu-images/aloo-gobi-razalla.webp', pricing: {kind: 'tray', tiers: [{people: 7, price: 45}, {people: 14, price: 70}, {people: 20, price: 80}, {people: 30, price: 100}, {people: 50, price: 140}]}},
  {slug: 'moong-dal', name: 'Moong Dal', category: 'special-bengali', image: '/menu-images/moong-dal.webp', pricing: {kind: 'tray', tiers: [{people: 7, price: 45}, {people: 14, price: 60}, {people: 20, price: 80}, {people: 30, price: 100}, {people: 50, price: 130}]}},
  {slug: 'fish-pathuri', name: 'Fish Pathuri', category: 'special-bengali', image: '/menu-images/fish-pathuri.webp', pricing: {kind: 'piece', price: 8}},
  {slug: 'fish-fry-ilish-mach', name: 'Fish Fry - Ilish Mach', category: 'special-bengali', image: '/menu-images/fish-fry-ilish-mach.webp', pricing: {kind: 'piece', price: 12}},
  {slug: 'fish-fry-bhetki', name: 'Fish Fry - Bhetki', category: 'special-bengali', image: '/menu-images/fish-fry.avif', pricing: {kind: 'piece', price: 7}},
  {slug: 'fish-fry-ruhi', name: 'Fish Fry - Ruhi', category: 'special-bengali', image: '/menu-images/fish-fry.avif', pricing: {kind: 'piece', price: 7}},
  {slug: 'fish-fry-katla', name: 'Fish Fry - Katla', category: 'special-bengali', image: '/menu-images/fish-fry.avif', pricing: {kind: 'piece', price: 7}},
  {slug: 'mixed-naan', name: 'Mixed Naan', category: 'naan', image: '/menu-images/mixed-naan.webp', pricing: {kind: 'piece', price: 3}},
  {slug: 'garlic-naan', name: 'Garlic Naan', category: 'naan', image: '/menu-images/garlic-naan.avif', pricing: {kind: 'piece', price: 3}},
  {slug: 'chilli-naan', name: 'Chilli Naan', category: 'naan', image: '/menu-images/chilli-naan.webp', pricing: {kind: 'piece', price: 3}},
  {slug: 'zaatar-naan', name: 'Zaatar Naan', category: 'naan', image: '/menu-images/zaatar-naan.webp', pricing: {kind: 'piece', price: 3}},
  {slug: 'sesame-naan', name: 'Sesame Naan', category: 'naan', image: '/menu-images/sesame-naan.avif', pricing: {kind: 'piece', price: 3}},
  {slug: 'butter-naan', name: 'Butter Naan', category: 'naan', image: '/menu-images/butter-naan.avif', pricing: {kind: 'piece', price: 2}},
  {slug: 'plain-naan', name: 'Plain Naan', category: 'naan', image: '/menu-images/plain-naan.avif', pricing: {kind: 'piece', price: 2}},
  {slug: 'chicken-briyani', name: 'Chicken Briyani', category: 'briyani', image: '/menu-images/chicken-briyani.avif', pricing: {kind: 'tray', tiers: [{people: 5, price: 40, label: 'Small Shallow'}, {people: 10, price: 65, label: 'Half Deep'}, {people: 15, price: 75, label: 'Shallow Long'}, {people: 25, price: 110, label: 'Medium Tray'}, {people: 40, price: 160, label: 'Large'}]}},
  {slug: 'chicken-tikka-briyani', name: 'Chicken Tikka Briyani', category: 'briyani', image: '/menu-images/chicken-tikka-briyani.png', pricing: {kind: 'tray', tiers: [{people: 5, price: 60, label: 'Small Shallow'}, {people: 10, price: 85, label: 'Half Deep'}, {people: 15, price: 95, label: 'Shallow Long'}, {people: 25, price: 130, label: 'Medium Tray'}, {people: 40, price: 180, label: 'Large'}]}},
  {slug: 'goat-briyani', name: 'Goat Briyani', category: 'briyani', image: '/menu-images/goat-briyani.png', pricing: {kind: 'tray', tiers: [{people: 5, price: 75, label: 'Small Shallow'}, {people: 10, price: 100, label: 'Half Deep'}, {people: 15, price: 130, label: 'Shallow Long'}, {people: 25, price: 160, label: 'Medium Tray'}, {people: 40, price: 200, label: 'Large'}]}},
  {slug: 'lamb-briyani', name: 'Lamb Briyani', category: 'briyani', image: '/menu-images/lamb-briyani.webp', pricing: {kind: 'tray', tiers: [{people: 5, price: 100, label: 'Small Shallow'}, {people: 10, price: 125, label: 'Half Deep'}, {people: 15, price: 150, label: 'Shallow Long'}, {people: 25, price: 175, label: 'Medium Tray'}, {people: 40, price: 225, label: 'Large'}]}},
  {slug: 'shrimp-briyani', name: 'Shrimp Briyani', category: 'briyani', image: '/menu-images/shrimp-briyani.avif', pricing: {kind: 'tray', tiers: [{people: 5, price: 150, label: 'Small Shallow'}, {people: 10, price: 175, label: 'Half Deep'}, {people: 15, price: 200, label: 'Shallow Long'}, {people: 25, price: 250, label: 'Medium Tray'}, {people: 40, price: 300, label: 'Large'}]}},
  {slug: 'vegetable-fried-rice', name: 'Vegetable Fried Rice', category: 'briyani', image: '/menu-images/fried-rice-vegetable.png', pricing: {kind: 'tray', tiers: [{people: 5, price: 60, label: 'Small Shallow'}, {people: 10, price: 80, label: 'Half Deep'}, {people: 15, price: 100, label: 'Shallow Long'}, {people: 25, price: 120, label: 'Medium Tray'}, {people: 40, price: 135, label: 'Large'}]}},
  {slug: 'chicken-fried-rice', name: 'Chicken Fried Rice', category: 'briyani', image: '/menu-images/fried-rice-chicken.avif', pricing: {kind: 'tray', tiers: [{people: 5, price: 40, label: 'Small Shallow'}, {people: 10, price: 65, label: 'Half Deep'}, {people: 15, price: 75, label: 'Shallow Long'}, {people: 25, price: 110, label: 'Medium Tray'}, {people: 40, price: 160, label: 'Large'}]}},
]
