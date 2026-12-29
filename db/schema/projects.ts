import { catalogDeletion, deletionCheck } from "./catalogDeletion";
import { sql } from "drizzle-orm";
import { check, pgTable, text, uuid, timestamp, jsonb } from "drizzle-orm/pg-core";
import { categories } from "./categories";

export const projects = pgTable("projects", {
  ...catalogDeletion(),
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  slug: text("slug").notNull().unique(),
  seoSlug: text("seo_slug").notNull().unique().default(""),
  coverImage: text("cover_image"),
  images: jsonb("images").notNull().default([]), // Array of image URLs
  videos: jsonb("videos").default([]), // Optional array of video URLs
  categoryId: uuid("category_id")
    .notNull()
    .references(() => categories.id, { onDelete: "restrict" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
}, (table) => [
  deletionCheck("projects_deletion_state"),
  check("projects_cover_in_gallery", sql`${table.coverImage} IS NULL OR
    (jsonb_typeof(${table.images}) = 'array' AND ${table.images} @> jsonb_build_array(${table.coverImage}))`),
]);
