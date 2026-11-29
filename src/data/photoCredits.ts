/**
 * Where each added dish photo came from. Photos for dishes without one on the old site were found
 * on Wikimedia Commons and Openverse under free licences:
 *  - Public domain / CC0 photos need no credit.
 *  - Creative Commons BY and BY-SA photos require a credit, which the Menu page shows
 *    (components/PhotoCredits.tsx). Do not remove a credit while its photo is in use.
 * Photos were resized and saved to public/menu-images/<slug>.webp.
 */
export interface PhotoCredit {
  slug: string
  dish: string
  author: string
  license: string
  licenseUrl: string
  sourceUrl: string
  /** True for licences that require crediting the photographer. */
  requiresCredit: boolean
}

export const photoCredits: PhotoCredit[] = [
  { slug: 'chicken-65', dish: 'Chicken 65', author: 'Roland Tanglao', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chicken_65_at_House_of_Dosas.jpg', requiresCredit: false },
  { slug: 'samosa', dish: 'Samosa', author: 'ShaluSharmaBihar', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://www.flickr.com/photos/98302443@N00/29196444436', requiresCredit: false },
  { slug: 'vegetable-cutlet', dish: 'Vegetable Cutlet', author: 'Ntarch', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Vegetable_Cutlet_From_India.jpg', requiresCredit: false },
  { slug: 'kadhai-paneer', dish: 'Kadhai Paneer', author: 'Makarand Mane', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://wordpress.org/photos/photo/1765cf1f2a/', requiresCredit: false },
  { slug: 'chicken-razalla', dish: 'Chicken Razalla', author: 'Biswarup Ganguly', license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chicken_Rezala_-_Kolkata_2011-08-02_4546.JPG', requiresCredit: true },
  { slug: 'dhokar-dalna', dish: 'Dhokar Dalna', author: 'Silvereeds', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dhokar_dalna.jpg', requiresCredit: true },
  { slug: 'channar-dalna', dish: 'Channar Dalna', author: 'Bigul Malayi', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://wordpress.org/photos/photo/5106aff5d6/', requiresCredit: false },
  { slug: 'labra', dish: 'Labra', author: 'Rajeeb Dutta', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Labra_tarkari-MA17.jpg', requiresCredit: true },
  { slug: 'cabbage-badha-gobi', dish: 'Cabbage (Badha Gobi)', author: 'Biswarup Ganguly', license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cabbage_with_Potatoes_Curry_-_Kolkata_2011-03-05_1911.JPG', requiresCredit: true },
  { slug: 'aloo-gobi-razalla', dish: 'Aloo Gobi Razalla', author: 'rovingI', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Aaloo_Gobi_(Cauliflower_with_potato)_(887168235).jpg', requiresCredit: true },
  { slug: 'fish-pathuri', dish: 'Fish Pathuri', author: 'Biswarup Ganguly', license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Fish_Paturi_-_Kolkata_2015-07-15_3138.JPG', requiresCredit: true },
  { slug: 'mixed-naan', dish: 'Mixed Naan', author: 'Bigul Malayi', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://wordpress.org/photos/photo/383680fd2d/', requiresCredit: false },
  { slug: 'chilli-naan', dish: 'Chilli Naan', author: 'Graham Steel', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://www.flickr.com/photos/7914713@N05/30769057982', requiresCredit: false },
  { slug: 'zaatar-naan', dish: 'Zaatar Naan', author: 'Alpha from Melbourne, Australia', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zaatar_pizza_and_Cheese_pie.jpg', requiresCredit: true },
  { slug: 'lamb-briyani', dish: 'Lamb Briyani', author: 'Miansari66', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mutton_Biryani..JPG', requiresCredit: false },
  { slug: 'fish-fry-ilish-mach', dish: 'Fish Fry - Ilish Mach', author: 'Mohammad Miraj', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://wordpress.org/photos/photo/448640af81/', requiresCredit: false },
  { slug: 'moong-dal', dish: 'Moong Dal', author: 'Miansari66', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://commons.wikimedia.org/w/index.php?curid=17057950', requiresCredit: false },
]
