// TEMPORARY (A9 checkpoint): Home now loads categories from Supabase. This local list is only
// used by the category detail screen until A10. IDs match the seeded database IDs (1–6).
import type { Category } from '@/types/category';

const unsplash = (photoId: string) =>
  `https://images.unsplash.com/photo-${photoId}?w=400&q=70&fm=jpg&fit=crop`;

export const categories: Category[] = [
  { id: '1', name: 'Stationery', image: unsplash('1513542789411-b6a5d4f31634') },
  { id: '2', name: 'Snacks', image: unsplash('1566478989037-eec170784d0b') },
  { id: '3', name: 'Study Gear', image: unsplash('1553062407-98eeb64c6a62') },
  { id: '4', name: 'Bottles & Sippers', image: unsplash('1602143407151-7111542de6e8') },
  { id: '5', name: 'Room Essentials', image: unsplash('1616627561839-074385245ff6') },
  { id: '6', name: 'Campus Merch', image: unsplash('1544816155-12df9643f363') },
];
