// App-side Category. The database id is a bigint; it is normalized to a string
// when fetched so it can be used directly as a route parameter.
export type Category = {
  id: string;
  name: string;
  image: string;
};

// Shape of a row returned by `select('id, name, image')` on public.category.
export type CategoryRow = {
  id: number;
  name: string;
  image: string;
};

export const toCategory = (row: CategoryRow): Category => ({
  id: String(row.id),
  name: row.name,
  image: row.image,
});
