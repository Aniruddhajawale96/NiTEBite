const REF = '/assets/reference/'

export interface MenuItemData {
  name: string
  price: string
  image: string | null
  badge?: string
  bestseller: boolean
  spicy: boolean
  description: string
}

export interface MenuCategoryData {
  id: string
  label: string
  group: 'maggi' | 'fries'
  items: MenuItemData[]
}

export interface FlattenedMenuItem extends MenuItemData {
  slug: string
  categoryId: string
  categoryLabel: string
  group: 'maggi' | 'fries'
}

export function toSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export function toPriceInt(str: string | number): number {
  return parseInt(String(str).replace(/[^\d]/g, ''), 10) || 0
}

export const CATEGORIES: MenuCategoryData[] = [
  {
    id: 'classic-maggi',
    label: 'CLASSIC MAGGI',
    group: 'maggi',
    items: [
      {
        name: 'Classic Masala Maggi',
        price: '₹99',
        image: REF + 'classic-masala-maggi.png',
        badge: 'POPULAR',
        bestseller: true,
        spicy: false,
        description: 'Steaming hot Maggi noodles tossed in our signature spiced masala with green peas and fresh herbs.',
      },
      {
        name: 'Vegetable Maggi',
        price: '₹79',
        image: null,
        bestseller: false,
        spicy: false,
        description: 'Comforting Maggi simmered with crunchy carrots, capsicum, sweet peas, and classic masala.',
      },
      {
        name: 'Butter Masala Maggi',
        price: '₹109',
        image: null,
        bestseller: false,
        spicy: false,
        description: 'Rich, velvety butter melted right into hot masala Maggi for extra late-night indulgence.',
      },
      {
        name: 'Corn Maggi',
        price: '₹89',
        image: null,
        bestseller: false,
        spicy: false,
        description: 'Sweet golden corn kernels folded into classic masala noodles with a cracked pepper finish.',
      },
    ],
  },
  {
    id: 'cheesy-maggi',
    label: 'CHEESY MAGGI',
    group: 'maggi',
    items: [
      {
        name: 'Cheese Maggi',
        price: '₹129',
        image: REF + 'cheese-maggi.png',
        badge: 'NEW',
        bestseller: true,
        spicy: false,
        description: 'Twirled noodles drenched in a molten cheddar and mozzarella blend with toasted herbs.',
      },
      {
        name: 'Cheese Corn Maggi',
        price: '₹139',
        image: null,
        bestseller: false,
        spicy: false,
        description: 'Creamy melted cheese paired with juicy sweet corn in every forkful.',
      },
      {
        name: 'Paneer Cheese Maggi',
        price: '₹149',
        image: null,
        bestseller: false,
        spicy: false,
        description: 'Seared masala paneer cubes tossed with cheesy, saucy Maggi noodles.',
      },
      {
        name: 'Italian Cheese Maggi',
        price: '₹159',
        image: null,
        bestseller: false,
        spicy: false,
        description: 'Oregano, basil, garlic butter, and gooey cheese sauce over hot Maggi.',
      },
    ],
  },
  {
    id: 'spicy-maggi',
    label: 'SPICY MAGGI',
    group: 'maggi',
    items: [
      {
        name: 'Schezwan Maggi',
        price: '₹99',
        image: REF + 'maggi-fries.png',
        badge: 'HOT',
        bestseller: false,
        spicy: true,
        description: 'Fiery wok-tossed Schezwan chilli garlic sauce folded into springy Maggi noodles.',
      },
      {
        name: 'Peri Peri Maggi',
        price: '₹109',
        image: null,
        bestseller: false,
        spicy: true,
        description: 'Zesty African bird-eye peri peri dust and chilli oil for a punchy heat kick.',
      },
      {
        name: 'Chilli Garlic Maggi',
        price: '₹109',
        image: null,
        bestseller: false,
        spicy: true,
        description: 'Crisp burnt garlic, crushed red chillies, and bold street-style seasoning.',
      },
      {
        name: 'Spicy Paneer Maggi',
        price: '₹129',
        image: null,
        bestseller: false,
        spicy: true,
        description: 'Charred chilli paneer cubes layered over extra-spicy masala Maggi.',
      },
    ],
  },
  {
    id: 'classic-fries',
    label: 'CLASSIC FRIES',
    group: 'fries',
    items: [
      {
        name: 'Classic Salted Fries',
        price: '₹69',
        image: null,
        bestseller: false,
        spicy: false,
        description: 'Double-fried golden potato fries dusted with flaky sea salt. Crisp outside, fluffy inside.',
      },
      {
        name: 'Masala Fries',
        price: '₹79',
        image: null,
        bestseller: false,
        spicy: true,
        description: 'Crispy fries tossed in tangy chaat masala, roasted cumin, and red chilli.',
      },
      {
        name: 'Black Pepper Fries',
        price: '₹79',
        image: null,
        bestseller: false,
        spicy: false,
        description: 'Cracked Tellicherry black pepper and sea salt over hot golden fries.',
      },
      {
        name: 'Herb Fries',
        price: '₹79',
        image: null,
        bestseller: false,
        spicy: false,
        description: 'Crispy fries finished with rosemary, oregano, and garlic-herb salt.',
      },
    ],
  },
  {
    id: 'loaded-fries',
    label: 'LOADED FRIES',
    group: 'fries',
    items: [
      {
        name: 'Cheese Loaded Fries',
        price: '₹119',
        image: REF + 'loaded-fries.png',
        badge: 'POPULAR',
        bestseller: true,
        spicy: false,
        description: 'Crispy golden fries smothered in warm cheddar sauce, creamy mayo, chilli flakes, and herbs.',
      },
      {
        name: 'Schezwan Loaded Fries',
        price: '₹129',
        image: null,
        bestseller: false,
        spicy: true,
        description: 'Crunchy fries drizzled with spicy Schezwan glaze, spring onions, and garlic mayo.',
      },
      {
        name: 'Paneer Loaded Fries',
        price: '₹139',
        image: null,
        bestseller: false,
        spicy: false,
        description: 'Spiced paneer chunks, molten cheese sauce, and zesty drizzle over a full tray of fries.',
      },
      {
        name: 'Mexican Loaded Fries',
        price: '₹149',
        image: null,
        bestseller: false,
        spicy: true,
        description: 'Jalapeños, salsa, sweet corn, and nacho cheese sauce piled high on golden fries.',
      },
    ],
  },
  {
    id: 'seasoned-fries',
    label: 'SEASONED FRIES',
    group: 'fries',
    items: [
      {
        name: 'Peri Peri Fries',
        price: '₹99',
        image: REF + 'peri-peri-fries.png',
        badge: 'HOT',
        bestseller: true,
        spicy: true,
        description: 'Hot crispy fries shaken in our smoky, spicy house peri peri spice blend.',
      },
      {
        name: 'Chilli Garlic Fries',
        price: '₹99',
        image: null,
        bestseller: false,
        spicy: true,
        description: 'Bold roasted garlic and red chilli seasoning over extra-crunchy fries.',
      },
      {
        name: 'Tandoori Fries',
        price: '₹99',
        image: null,
        bestseller: false,
        spicy: false,
        description: 'Smoky tandoori spice rub paired with a cool mint-mayo dip on the side.',
      },
      {
        name: 'Cheesy Spice Fries',
        price: '₹109',
        image: null,
        bestseller: false,
        spicy: true,
        description: 'White cheddar dusting meets fiery chilli-paprika crunch in every bite.',
      },
    ],
  },
]

export const ALL_ITEMS: FlattenedMenuItem[] = CATEGORIES.flatMap((cat) =>
  cat.items.map((item) => ({
    ...item,
    slug: toSlug(item.name),
    categoryId: cat.id,
    categoryLabel: cat.label,
    group: cat.group,
  }))
)

export const BESTSELLERS: FlattenedMenuItem[] = ALL_ITEMS.filter((item) => item.bestseller)

export function findItemBySlug(slug: string): FlattenedMenuItem | null {
  return ALL_ITEMS.find((item) => item.slug === slug) || null
}
