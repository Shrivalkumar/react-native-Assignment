// App-side Product. Field names follow the database (category_id, not categoryId).
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string;
  quantity: string;
  price: number;
};

// Shape of a row from `select('id, name, image, category_id, quantity, price')`.
// bigint ids arrive as numbers; numeric(10,2) price can arrive as a number or a string.
export type ProductRow = {
  id: number;
  name: string;
  image: string;
  category_id: number;
  quantity: string;
  price: number | string;
};

export const toProduct = (row: ProductRow): Product => ({
  id: String(row.id),
  name: row.name,
  image: row.image,
  category_id: String(row.category_id),
  quantity: row.quantity,
  price: Number(row.price),
});
