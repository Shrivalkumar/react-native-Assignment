-- CampusStore — Assignment 7 seed data (batch SQL insertion).
-- Safe to re-run: categories use ON CONFLICT (name) DO NOTHING and products are only
-- inserted when the same name does not already exist in the same category.
-- Category IDs are resolved from category names; no sequential IDs are assumed.
--
-- Images: Unsplash photos (https://unsplash.com/license). If a real product photo
-- is unavailable later, a raster placeholder may be swapped in and labelled TEMPORARY.

-- 1) Categories (inserted in this order so they line up with the app's earlier local IDs)
insert into public.category (name, image) values
  ('Stationery',        'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=400&q=70&fm=jpg&fit=crop'),
  ('Snacks',            'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&q=70&fm=jpg&fit=crop'),
  ('Study Gear',        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=70&fm=jpg&fit=crop'),
  ('Bottles & Sippers', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&q=70&fm=jpg&fit=crop'),
  ('Room Essentials',   'https://images.unsplash.com/photo-1616627561839-074385245ff6?w=400&q=70&fm=jpg&fit=crop'),
  ('Campus Merch',      'https://images.unsplash.com/photo-1544816155-12df9643f363?w=400&q=70&fm=jpg&fit=crop')
on conflict (name) do nothing;

-- 2) Products, joined to category by name
insert into public.products (name, image, quantity, price, category_id)
select v.name, v.image, v.quantity, v.price, c.id
from (values
  -- Stationery (3 here + 1 added manually in Table Editor = 4)
  ('A5 Spiral Notebook, 200 pages', 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400&q=70&fm=jpg&fit=crop', '1 notebook',     85.00, 'Stationery'),
  ('Pastel Highlighter Set',        'https://images.unsplash.com/photo-1568205612837-017257d2310a?w=400&q=70&fm=jpg&fit=crop', 'Pack of 6',     149.00, 'Stationery'),
  ('Lab Record Book with Gel Pen',  'https://images.unsplash.com/photo-1517842645767-c639042777db?w=400&q=70&fm=jpg&fit=crop', '1 book + 1 pen', 120.00, 'Stationery'),

  -- Snacks (3 — odd count, used to test the grid layout cell)
  ('Choco-Chunk Cookies',           'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400&q=70&fm=jpg&fit=crop', 'Pack of 6',      60.00, 'Snacks'),
  ('Masala Instant Noodles',        'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400&q=70&fm=jpg&fit=crop', 'Pack of 4',      48.00, 'Snacks'),
  ('Classic Salted Potato Chips',   'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400&q=70&fm=jpg&fit=crop', '90 g',           30.00, 'Snacks'),

  -- Study Gear (4)
  ('Wireless Mouse',                'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&q=70&fm=jpg&fit=crop', '1 unit',        549.00, 'Study Gear'),
  ('Over-Ear Study Headphones',     'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400&q=70&fm=jpg&fit=crop', '1 unit',       1299.00, 'Study Gear'),
  ('LED Desk Lamp',                 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&q=70&fm=jpg&fit=crop', '1 lamp',        799.00, 'Study Gear'),
  ('Daypack Backpack 22 L',         'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=400&q=70&fm=jpg&fit=crop', '1 bag',         999.00, 'Study Gear'),

  -- Bottles & Sippers (3 — odd count)
  ('Insulated Steel Bottle',        'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&q=70&fm=jpg&fit=crop', '750 ml',        449.00, 'Bottles & Sippers'),
  ('Packaged Drinking Water',       'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400&q=70&fm=jpg&fit=crop', '1 L',            20.00, 'Bottles & Sippers'),
  ('Gym Shaker Bottle',             'https://images.unsplash.com/photo-1610824352934-c10d87b700cc?w=400&q=70&fm=jpg&fit=crop', '600 ml',        299.00, 'Bottles & Sippers'),

  -- Room Essentials (4)
  ('Memory Foam Pillow',            'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=400&q=70&fm=jpg&fit=crop', '1 pillow',      649.00, 'Room Essentials'),
  ('Silent Wall Clock',             'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=400&q=70&fm=jpg&fit=crop', '1 clock',       399.00, 'Room Essentials'),
  ('Wooden Study Stool',            'https://images.unsplash.com/photo-1503602642458-232111445657?w=400&q=70&fm=jpg&fit=crop', '1 stool',       899.00, 'Room Essentials'),
  ('Ergonomic Desk Chair',          'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=400&q=70&fm=jpg&fit=crop', '1 chair',      2499.00, 'Room Essentials')

  -- Campus Merch: intentionally no products (valid empty category for the app's empty state)
) as v(name, image, quantity, price, category_name)
join public.category c on c.name = v.category_name
where not exists (
  select 1 from public.products p where p.name = v.name and p.category_id = c.id
);
