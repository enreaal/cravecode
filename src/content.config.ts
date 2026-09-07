import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const products = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/products" }),
  schema: z.object({
    title: z.string(),
    price: z.number().int().nonnegative(),
    currency: z.literal("IDR").default("IDR"),
    sold: z.number().int().nonnegative().default(0),
    stock: z.number().int().nonnegative().default(0),
    rating: z.number().min(0).max(5).default(0),
    image: z.string(),
    shopee: z.string().regex(/^https?:\/\//),
    itemid: z.number().int(),
    shopid: z.number().int(),
    kind: z.enum(["bouquet", "addon", "custom"]).default("bouquet"),
    size: z.enum(["big", "body", "medium", "small", "mini"]).optional(),
  }),
});

export const collections = { products };
