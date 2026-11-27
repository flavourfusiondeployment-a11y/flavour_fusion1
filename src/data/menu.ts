import { photos, type Photo } from './images'

/**
 * Sample menu, mirroring the reference build. Every dish is "included in quote": no prices are
 * shown, because pricing is prepared per event by the catering team.
 */
export interface MenuItem {
  name: string
  desc: string
  photo: Photo
}

export const sampleMenu: { tab: string; items: MenuItem[] }[] = [
  {
    tab: 'Grill',
    items: [
      { name: 'Tandoori Chicken', desc: 'Char-grilled chicken marinated in yogurt and spices', photo: photos.tandoori },
      { name: 'Grilled Seafood Platter', desc: 'Lobster, shrimp and scallops off the grill', photo: photos.seafoodPlatter },
      { name: 'Grilled Snapper', desc: 'Whole fish grilled with herbs and citrus', photo: photos.grilledFish },
    ],
  },
  {
    tab: 'Curry',
    items: [
      { name: 'Paneer Tikka Masala', desc: 'Grilled paneer in a rich tomato-based curry', photo: photos.paneerCurry },
      { name: 'Sarson Ka Saag', desc: 'Mustard greens curry served with makki roti', photo: photos.steelThali },
      { name: 'Bengali Thali', desc: 'A traditional spread of fish, rice and regional sides', photo: photos.bengaliThali },
      { name: 'Chole Bhature', desc: 'Spiced chickpea curry with fried bread', photo: photos.thaliPuri },
      { name: 'Coastal Fish Curry', desc: 'Tangy, spiced fish curry with steamed rice', photo: photos.fishCurry },
      { name: 'Mutton Biryani', desc: 'Slow-cooked in handi with saffron and whole spices', photo: photos.biryani },
      { name: 'Dal Baati Churma', desc: 'Rajasthani classic — baked wheat rolls with dal and churma', photo: photos.curries },
    ],
  },
  {
    tab: 'Wok',
    items: [
      { name: 'Hakka Noodles', desc: 'Wok-tossed noodles with fresh vegetables and sesame', photo: photos.hakka },
      { name: 'Honey Garlic Wings', desc: 'Indo-Chinese style glazed chicken wings', photo: photos.wings },
    ],
  },
  {
    tab: 'Sides & Soups',
    items: [
      { name: 'Indian Bread Basket', desc: 'Fresh naan, roti and kulcha off the tandoor', photo: photos.naanBasket },
      { name: 'Roasted Tomato Basil Soup', desc: 'A comforting starter with toasted bread', photo: photos.tomatoSoup },
    ],
  },
  {
    tab: 'Desserts',
    items: [
      { name: 'Festive Sweets Platter', desc: 'Gulab jamun, rasmalai & motichoor laddu', photo: photos.gulabJamun },
    ],
  },
]
