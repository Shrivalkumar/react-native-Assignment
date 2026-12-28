# A7 — Query results (2026-12-09, own Supabase dev project)

## Q1a. List all categories

```sql
select id, name, image, created_at
from public.category
order by id;
```

| id | name | image | created_at |
|---|---|---|---|
| 1 | Stationery | https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=400&q=70&fm=jpg&fit=crop | 2026-12-09 16:57:25.850799+00 |
| 2 | Snacks | https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&q=70&fm=jpg&fit=crop | 2026-12-09 16:57:25.850799+00 |
| 3 | Study Gear | https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=70&fm=jpg&fit=crop | 2026-12-09 16:57:25.850799+00 |
| 4 | Bottles & Sippers | https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&q=70&fm=jpg&fit=crop | 2026-12-09 16:57:25.850799+00 |
| 5 | Room Essentials | https://images.unsplash.com/photo-1616627561839-074385245ff6?w=400&q=70&fm=jpg&fit=crop | 2026-12-09 16:57:25.850799+00 |
| 6 | Campus Merch | https://images.unsplash.com/photo-1544816155-12df9643f363?w=400&q=70&fm=jpg&fit=crop | 2026-12-09 16:57:25.850799+00 |

_6 row(s)_

## Q1b. List all products

```sql
select id, name, quantity, price, category_id
from public.products
order by id;
```

| id | name | quantity | price | category_id |
|---|---|---|---|---|
| 1 | A5 Spiral Notebook, 200 pages | 1 notebook | 85.00 | 1 |
| 2 | Pastel Highlighter Set | Pack of 6 | 149.00 | 1 |
| 3 | Lab Record Book with Gel Pen | 1 book + 1 pen | 120.00 | 1 |
| 4 | Choco-Chunk Cookies | Pack of 6 | 60.00 | 2 |
| 5 | Masala Instant Noodles | Pack of 4 | 48.00 | 2 |
| 6 | Classic Salted Potato Chips | 90 g | 30.00 | 2 |
| 7 | Wireless Mouse | 1 unit | 549.00 | 3 |
| 8 | Over-Ear Study Headphones | 1 unit | 1299.00 | 3 |
| 9 | LED Desk Lamp | 1 lamp | 799.00 | 3 |
| 10 | Daypack Backpack 22 L | 1 bag | 999.00 | 3 |
| 11 | Insulated Steel Bottle | 750 ml | 449.00 | 4 |
| 12 | Packaged Drinking Water | 1 L | 20.00 | 4 |
| 13 | Gym Shaker Bottle | 600 ml | 299.00 | 4 |
| 14 | Memory Foam Pillow | 1 pillow | 649.00 | 5 |
| 15 | Silent Wall Clock | 1 clock | 399.00 | 5 |
| 16 | Wooden Study Stool | 1 stool | 899.00 | 5 |
| 17 | Ergonomic Desk Chair | 1 chair | 2499.00 | 5 |

_17 row(s)_

## Q2. Products belonging to one selected category (resolved by name, not by assumed id)

```sql
select p.id, p.name, p.quantity, p.price
from public.products p
where p.category_id = (select id from public.category where name = 'Study Gear')
order by p.name;
```

| id | name | quantity | price |
|---|---|---|---|
| 10 | Daypack Backpack 22 L | 1 bag | 999.00 |
| 9 | LED Desk Lamp | 1 lamp | 799.00 |
| 8 | Over-Ear Study Headphones | 1 unit | 1299.00 |
| 7 | Wireless Mouse | 1 unit | 549.00 |

_4 row(s)_

## Q3. Case-insensitive partial name search

```sql
select id, name, price
from public.products
where name ilike '%bottle%'
order by name;
```

| id | name | price |
|---|---|---|
| 13 | Gym Shaker Bottle | 299.00 |
| 11 | Insulated Steel Bottle | 449.00 |

_2 row(s)_

## Q4a. Products priced below ₹100

```sql
select id, name, price
from public.products
where price < 100
order by price;
```

| id | name | price |
|---|---|---|
| 12 | Packaged Drinking Water | 20.00 |
| 6 | Classic Salted Potato Chips | 30.00 |
| 5 | Masala Instant Noodles | 48.00 |
| 4 | Choco-Chunk Cookies | 60.00 |
| 1 | A5 Spiral Notebook, 200 pages | 85.00 |

_5 row(s)_

## Q4b. All products sorted by ascending price

```sql
select id, name, price
from public.products
order by price asc, name asc;
```

| id | name | price |
|---|---|---|
| 12 | Packaged Drinking Water | 20.00 |
| 6 | Classic Salted Potato Chips | 30.00 |
| 5 | Masala Instant Noodles | 48.00 |
| 4 | Choco-Chunk Cookies | 60.00 |
| 1 | A5 Spiral Notebook, 200 pages | 85.00 |
| 3 | Lab Record Book with Gel Pen | 120.00 |
| 2 | Pastel Highlighter Set | 149.00 |
| 13 | Gym Shaker Bottle | 299.00 |
| 15 | Silent Wall Clock | 399.00 |
| 11 | Insulated Steel Bottle | 449.00 |
| 7 | Wireless Mouse | 549.00 |
| 14 | Memory Foam Pillow | 649.00 |
| 9 | LED Desk Lamp | 799.00 |
| 16 | Wooden Study Stool | 899.00 |
| 10 | Daypack Backpack 22 L | 999.00 |
| 8 | Over-Ear Study Headphones | 1299.00 |
| 17 | Ergonomic Desk Chair | 2499.00 |

_17 row(s)_

## Q5. Join products to their category names

```sql
select p.id, p.name as product, c.name as category, p.price
from public.products p
join public.category c on c.id = p.category_id
order by c.name, p.name;
```

| id | product | category | price |
|---|---|---|---|
| 13 | Gym Shaker Bottle | Bottles & Sippers | 299.00 |
| 11 | Insulated Steel Bottle | Bottles & Sippers | 449.00 |
| 12 | Packaged Drinking Water | Bottles & Sippers | 20.00 |
| 17 | Ergonomic Desk Chair | Room Essentials | 2499.00 |
| 14 | Memory Foam Pillow | Room Essentials | 649.00 |
| 15 | Silent Wall Clock | Room Essentials | 399.00 |
| 16 | Wooden Study Stool | Room Essentials | 899.00 |
| 4 | Choco-Chunk Cookies | Snacks | 60.00 |
| 6 | Classic Salted Potato Chips | Snacks | 30.00 |
| 5 | Masala Instant Noodles | Snacks | 48.00 |
| 1 | A5 Spiral Notebook, 200 pages | Stationery | 85.00 |
| 3 | Lab Record Book with Gel Pen | Stationery | 120.00 |
| 2 | Pastel Highlighter Set | Stationery | 149.00 |
| 10 | Daypack Backpack 22 L | Study Gear | 999.00 |
| 9 | LED Desk Lamp | Study Gear | 799.00 |
| 8 | Over-Ear Study Headphones | Study Gear | 1299.00 |
| 7 | Wireless Mouse | Study Gear | 549.00 |

_17 row(s)_

## Q6. Count products per category, including categories without products (LEFT JOIN)

```sql
select c.id, c.name as category, count(p.id) as product_count
from public.category c
left join public.products p on p.category_id = c.id
group by c.id, c.name
order by c.id;
```

| id | category | product_count |
|---|---|---|
| 1 | Stationery | 3 |
| 2 | Snacks | 3 |
| 3 | Study Gear | 4 |
| 4 | Bottles & Sippers | 3 |
| 5 | Room Essentials | 4 |
| 6 | Campus Merch | 0 |

_6 row(s)_

## Q7. Targeted image update (one row, matched by name AND category) + verification

```sql
update public.products
set image = 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400&q=70&fm=jpg&fit=crop'
where name = 'Ergonomic Desk Chair'
  and category_id = (select id from public.category where name = 'Room Essentials')
returning id, name, image;
```

| id | name | image |
|---|---|---|
| 17 | Ergonomic Desk Chair | https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400&q=70&fm=jpg&fit=crop |

_1 row(s)_

```sql
select id, name, image
from public.products
where name = 'Ergonomic Desk Chair';
```

| id | name | image |
|---|---|---|
| 17 | Ergonomic Desk Chair | https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400&q=70&fm=jpg&fit=crop |

_1 row(s)_

