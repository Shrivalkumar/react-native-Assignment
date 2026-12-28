-- CampusStore — Assignment 7 SQL query exercises.
-- Results captured against the seeded dev project: database/evidence/a7_query_results.md

-- Q1a. List all categories
select id, name, image, created_at
from public.category
order by id;

-- Q1b. List all products
select id, name, quantity, price, category_id
from public.products
order by id;

-- Q2. Products belonging to one selected category (resolved by name, not by assumed id)
select p.id, p.name, p.quantity, p.price
from public.products p
where p.category_id = (select id from public.category where name = 'Study Gear')
order by p.name;

-- Q3. Case-insensitive partial name search
select id, name, price
from public.products
where name ilike '%bottle%'
order by name;

-- Q4a. Products priced below ₹100
select id, name, price
from public.products
where price < 100
order by price;

-- Q4b. All products sorted by ascending price
select id, name, price
from public.products
order by price asc, name asc;

-- Q5. Join products to their category names
select p.id, p.name as product, c.name as category, p.price
from public.products p
join public.category c on c.id = p.category_id
order by c.name, p.name;

-- Q6. Count products per category, including categories without products (LEFT JOIN)
select c.id, c.name as category, count(p.id) as product_count
from public.category c
left join public.products p on p.category_id = c.id
group by c.id, c.name
order by c.id;

-- Q7. Targeted image update (one row, matched by name AND category) + verification
update public.products
set image = 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400&q=70&fm=jpg&fit=crop'
where name = 'Ergonomic Desk Chair'
  and category_id = (select id from public.category where name = 'Room Essentials')
returning id, name, image;

select id, name, image
from public.products
where name = 'Ergonomic Desk Chair';
