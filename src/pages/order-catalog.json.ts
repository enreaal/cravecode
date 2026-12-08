import { getCollection } from "astro:content";

export async function GET() {
  const products = await getCollection("products", ({ data }) => data.kind !== "custom" && data.stock > 0 && data.price > 0);
  return Response.json(products.map(({ id, data }) => ({
    id, title: data.title, price: data.price, stock: data.stock, image: data.image,
  })));
}
