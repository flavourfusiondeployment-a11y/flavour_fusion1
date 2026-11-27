/**
 * Copy carried over from the previous site (https://flavorfusionny.com), scraped 2026-11-27.
 * Data only; nothing here is wired into the UI yet. The old About page also showed placeholder
 * stats ("10 Years", "0+ Happy Customers", "0% satisfaction") — those were left out on purpose.
 */
export const oldSiteContent = {
  founded: 2003,
  seo: {
    title: 'Best Indian & Indo-Chinese Restaurant in Floral Park, NY | Flavor Fusion',
    description:
      'Flavor Fusion is a top Indian and Indo-Chinese restaurant in Floral Park, NY. Enjoy biryani, curries, noodles, and more with delivery and catering across Long Island.',
  },
  hero: {
    heading: 'Savor the Flavors of India and Indo-Chinese Cuisine',
    body: 'Experience the fusion of authentic Indian and Indo-Chinese cuisine at Flavor Fusion, a top-rated Indian restaurant in Floral Park, NY. Enjoy bold flavors, fresh ingredients, and your favorite dishes available for pickup and delivery across Floral Park, Queens Village, Elmont, and nearby Long Island & Queen areas.',
  },
  story: [
    'Flavor Fusion brings together the rich traditions of Indian cuisine and the bold, street-style flavors of Indo-Chinese cooking — all in one place in Floral Park, NY.',
    'Our chefs use fresh ingredients and traditional spices to create dishes that are both authentic and satisfying. Whether you’re craving a comforting Indian curry or spicy Indo-Chinese noodles, every dish is prepared with care and flavor.',
    'We serve customers across Floral Park, Queens Village, Elmont, Bellerose, Queens and Long Island with dine-in, takeout, and delivery options.',
  ],
  about: {
    intro:
      'At Flavor Fusion, we merge traditional Indian recipes with contemporary flair, delivering exceptional taste experiences.',
    journey:
      'Founded in 2003, Flavor Fusion has evolved from a humble eatery to a renowned culinary gem. Over the years, we have curated a menu that showcases the best of Indian and Indo-Chinese fusion cuisine.',
    mission:
      'Our mission is to craft exceptional dishes that ignite the senses, blending diverse flavors to create memorable dining experiences.',
    values: 'Quality, creativity, and authenticity.',
  },
  whyChooseUs: [
    'Fresh, high-quality ingredients prepared daily',
    'Authentic Indian and Indo-Chinese recipes',
    'Fast and reliable takeout and delivery',
    'Convenient location on Jericho Turnpike',
    'Loved by locals across Floral Park and Long Island',
  ],
  featuredCuisines: [
    { name: 'Punjabi Food', desc: 'A vibrant and flavorful culinary tradition from the Punjab region.' },
    { name: 'Bengali Food', desc: 'The culinary style of Bengal, covering Bangladesh and the Indian states of West Bengal, Tripura and Assam.' },
    { name: 'Chicken', desc: 'Butter Chicken, Chicken Biryani, Chicken Korma, Vindaloo and more.' },
    { name: 'Soup', desc: 'Nourishing, warming soups from classic tomato to cauliflower.' },
    { name: 'Noodles', desc: 'Veg noodles, an easy Indo-Chinese favorite for a quick meal.' },
    { name: 'Seafood', desc: 'Indian seafood prepared with tamarind, cardamom, cayenne and complex curry flavors.' },
  ],
} as const
