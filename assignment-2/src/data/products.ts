export type Product = {
  id: string;
  categoryId: string; // must match a Category.id in categories.ts
  name: string;
  price: number; // rupees; the ₹ symbol is added in the UI
  quantity: string; // pack size shown to the student
  image: string;
};

const unsplash = (photoId: string) =>
  `https://images.unsplash.com/photo-${photoId}?w=400&q=70&fm=jpg&fit=crop`;

export const products: Product[] = [
  // 1 — Stationery
  {
    id: 'p101',
    categoryId: '1',
    name: 'A5 Spiral Notebook, 200 pages',
    price: 85,
    quantity: '1 notebook',
    image: unsplash('1531346878377-a5be20888e57'),
  },
  {
    id: 'p102',
    categoryId: '1',
    name: 'Pastel Highlighter Set',
    price: 149,
    quantity: 'Pack of 6',
    image: unsplash('1568205612837-017257d2310a'),
  },
  {
    id: 'p103',
    categoryId: '1',
    name: 'Lab Record Book with Gel Pen',
    price: 120,
    quantity: '1 book + 1 pen',
    image: unsplash('1517842645767-c639042777db'),
  },

  // 2 — Snacks
  {
    id: 'p201',
    categoryId: '2',
    name: 'Choco-Chunk Cookies',
    price: 60,
    quantity: 'Pack of 6',
    image: unsplash('1499636136210-6f4ee915583e'),
  },
  {
    id: 'p202',
    categoryId: '2',
    name: 'Masala Instant Noodles',
    price: 48,
    quantity: 'Pack of 4',
    image: unsplash('1612929633738-8fe44f7ec841'),
  },
  {
    id: 'p203',
    categoryId: '2',
    name: 'Classic Salted Potato Chips',
    price: 30,
    quantity: '90 g',
    image: unsplash('1599490659213-e2b9527bd087'),
  },

  // 3 — Study Gear
  {
    id: 'p301',
    categoryId: '3',
    name: 'Wireless Mouse',
    price: 549,
    quantity: '1 unit',
    image: unsplash('1527864550417-7fd91fc51a46'),
  },
  {
    id: 'p302',
    categoryId: '3',
    name: 'Over-Ear Study Headphones',
    price: 1299,
    quantity: '1 unit',
    image: unsplash('1583394838336-acd977736f90'),
  },
  {
    id: 'p303',
    categoryId: '3',
    name: 'LED Desk Lamp',
    price: 799,
    quantity: '1 lamp',
    image: unsplash('1507473885765-e6ed057f782c'),
  },
  {
    id: 'p304',
    categoryId: '3',
    name: 'Daypack Backpack 22 L',
    price: 999,
    quantity: '1 bag',
    image: unsplash('1622560480605-d83c853bc5c3'),
  },

  // 4 — Bottles & Sippers
  {
    id: 'p401',
    categoryId: '4',
    name: 'Insulated Steel Bottle',
    price: 449,
    quantity: '750 ml',
    image: unsplash('1602143407151-7111542de6e8'),
  },
  {
    id: 'p402',
    categoryId: '4',
    name: 'Packaged Drinking Water',
    price: 20,
    quantity: '1 L',
    image: unsplash('1523362628745-0c100150b504'),
  },
  {
    id: 'p403',
    categoryId: '4',
    name: 'Gym Shaker Bottle',
    price: 299,
    quantity: '600 ml',
    image: unsplash('1610824352934-c10d87b700cc'),
  },

  // 5 — Room Essentials
  {
    id: 'p501',
    categoryId: '5',
    name: 'Memory Foam Pillow',
    price: 649,
    quantity: '1 pillow',
    image: unsplash('1584100936595-c0654b55a2e2'),
  },
  {
    id: 'p502',
    categoryId: '5',
    name: 'Silent Wall Clock',
    price: 399,
    quantity: '1 clock',
    image: unsplash('1563861826100-9cb868fdbe1c'),
  },
  {
    id: 'p503',
    categoryId: '5',
    name: 'Wooden Study Stool',
    price: 899,
    quantity: '1 stool',
    image: unsplash('1503602642458-232111445657'),
  },
  {
    id: 'p504',
    categoryId: '5',
    name: 'Ergonomic Desk Chair',
    price: 2499,
    quantity: '1 chair',
    image: unsplash('1592078615290-033ee584e267'),
  },

  // 6 — Campus Merch: intentionally empty (restocking) to demo the empty state.
];
