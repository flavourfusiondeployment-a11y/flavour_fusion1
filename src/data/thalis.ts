/**
 * Ready-made thalis to start from. Every option is a dish from the catering menu
 * (data/cateringMenu.ts, i.e. Catering_Menu.xlsx), referenced by slug; the first option in each
 * course is the default. A thali has no price of its own: an order is priced dish by dish from
 * the spreadsheet (see lib/order.ts). The spreadsheet has no desserts, drinks, soups or plain
 * rice, so none of these have those courses.
 *
 * Blurbs for Punjabi, Bengali, Chicken and Indo-Chinese come from the previous site.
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

const NAANS = ['butter-naan', 'plain-naan', 'garlic-naan', 'sesame-naan', 'chilli-naan', 'zaatar-naan', 'mixed-naan']

export const thalis: Thali[] = [
  {
    id: 'punjabi',
    name: 'Punjabi Veg Thali',
    blurb:
      'Punjabi cuisine is a vibrant and flavorful culinary tradition from the Punjab region, divided between India and Pakistan.',
    image: '/popular/punjabi.avif',
    courses: [
      { label: 'Starter', options: ['paneer-tikka', 'mix-pakora', 'samosa', 'vegetable-cutlet', 'gobi-manchurian', 'chilli-paneer-dry'] },
      { label: 'Curry', options: ['paneer-makhni', 'palak-paneer', 'kadhai-paneer', 'malai-kofta', 'navratan-korma', 'meethi-malai-mutter'] },
      { label: 'Dal', options: ['dal-makhni', 'dal-tadka', 'channa-masala'] },
      { label: 'Side', options: ['aloo-gobi-masala', 'aloo-palak'] },
      { label: 'Bread', options: NAANS },
      { label: 'Rice', options: ['vegetable-fried-rice'] },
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
        options: ['fish-fry-bhetki', 'fish-fry-ruhi', 'fish-fry-katla', 'fish-fry-ilish-mach', 'fish-pathuri', 'mix-pakora'],
      },
      { label: 'Main', options: ['chicken-razalla', 'dhokar-dalna', 'channar-dalna', 'labra', 'kashmiri-aloo-dum'] },
      { label: 'Side', options: ['moong-dal', 'cabbage-badha-gobi', 'aloo-gobi-razalla'] },
      { label: 'Bread', options: ['plain-naan', 'butter-naan'] },
      { label: 'Rice', options: ['vegetable-fried-rice'] },
    ],
  },
  {
    id: 'chicken',
    name: 'Chicken Thali',
    blurb:
      'Indian dishes like Butter Chicken, Chicken Biryani, Chicken Korma and Vindaloo need no introduction, as all of these are world popular.',
    image: '/popular/chicken.avif',
    courses: [
      { label: 'Starter', options: ['chicken-tikka', 'chicken-pakora', 'chicken-65', 'seekh-kebab', 'chilli-chicken-dry'] },
      {
        label: 'Curry',
        options: ['chicken-tikka-masala-boneless', 'chicken-curry', 'saag-chicken-boneless', 'chilli-chicken-gravy'],
      },
      { label: 'Dal', options: ['dal-makhni', 'dal-tadka'] },
      { label: 'Bread', options: NAANS },
      { label: 'Rice', options: ['chicken-briyani', 'chicken-tikka-briyani', 'chicken-fried-rice'] },
    ],
  },
  {
    id: 'goat-lamb',
    name: 'Goat & Lamb Thali',
    blurb: 'Goat and lamb curries from the catering menu, with briyani and fresh naan.',
    image: '/menu-images/goat-curry.avif',
    courses: [
      { label: 'Starter', options: ['seekh-kebab', 'chicken-tikka', 'paneer-tikka'] },
      {
        label: 'Curry',
        options: [
          'goat-curry',
          'lamb-curry',
          'goat-vindaloo',
          'lamb-vindaloo-boneless',
          'lamb-roganjosh-boneless',
          'goat-achari',
        ],
      },
      { label: 'Dal', options: ['dal-makhni', 'dal-tadka'] },
      { label: 'Bread', options: NAANS },
      { label: 'Rice', options: ['goat-briyani', 'lamb-briyani', 'vegetable-fried-rice'] },
    ],
  },
  {
    id: 'indo-chinese',
    name: 'Indo-Chinese Thali',
    blurb:
      'Veg noodles, aka vegetable noodles, is an easy-to-make Indo-Chinese dish that serves as a quick dinner or meal option.',
    image: '/popular/noodles.png',
    courses: [
      { label: 'Starter', options: ['gobi-manchurian', 'chilli-chicken-dry', 'chilli-paneer-dry'] },
      { label: 'Gravy', options: ['chilli-chicken-gravy'] },
      { label: 'Noodles', options: ['hakka-noodles-veg', 'hakka-noodles-chicken'] },
      { label: 'Rice', options: ['fried-rice', 'vegetable-fried-rice', 'chicken-fried-rice'] },
    ],
  },
]
