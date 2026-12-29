import { catalogDeletion, deletionCheck } from "./catalogDeletion";
import {
  pgTable,
  text,
  uuid,
  integer,
  boolean,
  timestamp,
  decimal,
  varchar,
} from "drizzle-orm/pg-core";
import { productCategories } from "./productCategories";

export const products = pgTable("products", {
  ...catalogDeletion(),
  id: uuid("id").defaultRandom().primaryKey(),

  categoryId: uuid("category_id")
    .references(() => productCategories.id)
    .notNull(),

  title: text("title").notNull(),
  brand: text("brand").notNull(),
  slug: text("slug").notNull().unique(),
  seoSlug: text("seo_slug").notNull().unique(),

  description: text("description"),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  shortDescription: text("short_description"),
  isIndexable: boolean("is_indexable").default(true).notNull(),
  rating: decimal("rating", { precision: 2, scale: 1 })
    .default("0.0")
    .notNull(),

  numReviews: integer("num_reviews").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
}, () => [deletionCheck("products_deletion_state")]);
