/**
 * Customisable thalis. Every option is a dish from the real menu (see fullMenu.ts), referenced by
 * slug; the first option in each course is the default. There are no South Indian dishes on the
 * menu (no idli, dosa or sambar), so there is no South Indian thali — add those dishes to
 * fullMenu.ts first, then define a thali for them here.
 *
 * Blurbs are carried over from the previous site (flavorfusionny.com). Thalis carry no price:
 * catering and bundle pricing are quoted per event.
 */
export interface ThaliCourse {
  label: string
  /** Menu slugs the guest can choose between. The first is the default. */
  options: string[]
}

export interface Thali {
  id: string
  name: string
  blurb: string
  image: string
  courses: ThaliCourse[]
}

export const thalis: Thali[] = [
  {
    id: 'punjabi',
    name: 'Punjabi Thali',
    blurb:
      'Punjabi cuisine is a vibrant and flavorful culinary tradition from the Punjab region, divided between India and Pakistan.',
    image: '/popular/punjabi.avif',
    courses: [
      { label: 'Starter', options: ['paneer-pakora', 'paneer-tikka', 'vegetarian-samosa-chat', 'aloo-tikki-chat'] },
      { label: 'Curry', options: ['paneer-makhano', 'sarso-ka-saag', 'mutter-paneer', 'malai-kofta', 'palak-paneer'] },
      { label: 'Dal', options: ['dal-makhani', 'dal-tadka', 'rajma', 'channa-masala'] },
      { label: 'Bread', options: ['butter-naan', 'tandori-roti', 'garlic-naan', 'aloo-kulcha', 'tawa-roti'] },
      { label: 'Rice', options: ['steamed-rice', 'vegetable-briyani'] },
      { label: 'Dessert', options: ['gulab-jamun-2-pcs', 'kheer', 'rasmalai-1-pcs'] },
    ],
  },
  {
    id: 'bengali',
    name: 'Bengali Thali',
    blurb:
      "Bengali cuisine is the culinary style of Bengal, that comprises Bangladesh and the Indian states of West Bengal, Tripura and Assam's Karimganj district.",
    image: '/popular/bengali.avif',
    courses: [
      {
        label: 'Starter',
        options: ['bengali-jal-muri', 'fish-fry', 'fusion-kolkata-kathi-roll-veg-chicken-egg'],
      },
      {
        label: 'Main',
        options: ['fish-curry', 'chicken-dak-banglow-kolkata-style', 'shrimp-curry', 'goat-curry'],
      },
      { label: 'Side', options: ['palak-dal', 'aloo-gobi-masala', 'dum-aloo', 'baingan-bharta'] },
      { label: 'Bread', options: ['poori-2-pcs', 'plain-naan', 'tawa-roti'] },
      { label: 'Rice', options: ['steamed-rice', 'vegetable-briyani'] },
      { label: 'Dessert', options: ['rasgulla-2-pcs', 'rasmalai-1-pcs', 'kheer'] },
    ],
  },
  {
    id: 'chicken',
    name: 'Chicken Thali',
    blurb:
      'Indian dishes like Butter Chicken, Chicken Biryani, Chicken Korma and Vindaloo need no introduction, as all of these are world popular.',
    image: '/popular/chicken.avif',
    courses: [
      {
        label: 'Starter',
        options: ['chicken-tikka', 'chicken-sekha-kebab', 'chicken-malai-kebab', 'afghani-chicken', 'haryali-tikka'],
      },
      {
        label: 'Curry',
        options: [
          'butter-chicken',
          'chicken-tikka-masala',
          'chicken-karahi',
          'chicken-curry',
          'kohlahpuri-chicken',
          'chicken-vindaloo',
        ],
      },
      { label: 'Dal', options: ['dal-makhani', 'dal-tadka'] },
      { label: 'Bread', options: ['garlic-naan', 'butter-naan', 'plain-naan', 'tandori-roti'] },
      { label: 'Rice', options: ['chicken-briyani', 'steamed-rice'] },
      { label: 'Dessert', options: ['gulab-jamun-2-pcs', 'kheer', 'mango-ice-cream'] },
    ],
  },
  {
    id: 'seafood',
    name: 'Seafood Thali',
    blurb:
      'Indian seafood dishes are mostly prepared with heavy doses of tamarind, cardamom, cayenne, curries and complex flavor pairings.',
    image: '/popular/seafood.jpg',
    courses: [
      { label: 'Starter', options: ['fish-fry', 'shrimp-tikka', 'whole-fish-fry'] },
      {
        label: 'Curry',
        options: ['fish-curry', 'shrimp-masala', 'shrimp-curry', 'fish-masala', 'shrimp-vindallo', 'fish-sizzling'],
      },
      { label: 'Bread', options: ['garlic-naan', 'butter-naan', 'plain-naan'] },
      { label: 'Rice', options: ['steamed-rice', 'shrimp-briyani'] },
      { label: 'Dessert', options: ['mango-ice-cream', 'kheer', 'gulab-jamun-2-pcs'] },
    ],
  },
  {
    id: 'indo-chinese',
    name: 'Indo-Chinese Thali',
    blurb:
      'Veg noodles, aka vegetable noodles, is an easy-to-make Indo-Chinese dish that serves as a quick dinner or meal option.',
    image: '/popular/noodles.png',
    courses: [
      {
        label: 'Soup',
        options: ['hot-sour-soup-vegetarian-chicken', 'corn-soup-vegetable-chicken', 'thai-soup'],
      },
      { label: 'Starter', options: ['gobi-manchurian', 'gobi-chilli', 'chilli-paneer', 'chilli-chicken'] },
      { label: 'Noodles', options: ['haka-chow-mein', 'masala-chow-mein'] },
      { label: 'Rice', options: ['fried-rice-vegetable', 'fried-rice-chicken', 'egg-fried-rice'] },
      { label: 'Dessert', options: ['mango-ice-cream', 'strawberry-ice-cream'] },
    ],
  },
]
