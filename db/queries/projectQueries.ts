import { normalizeProject } from "@/lib/utils/normalize";
import { ProjectWithCategory, QueryResult } from "@/types";
import { and, eq, ilike, sql } from "drizzle-orm";
import { cache } from "react";
import { db } from "..";
import { withDbError } from "../helpers/withDbError";
import { projects } from "../schema/projects";

export function normalizeProjectRow(row: typeof projects.$inferSelect) {
  return {
    ...normalizeProject({
      ...row,
      images: row.images as string[],
      videos: (row.videos as string[]) ?? [],
    }),
    seoSlug: row.seoSlug,
  };
}

export const getAllProjects = cache(
  async ({
    page = 1,
    pageSize = 6,
    query,
  }: {
    page?: number;
    pageSize?: number;
    query?: string;
  }): Promise<QueryResult<ProjectWithCategory[]>> =>
    withDbError(async () => {
      const offset = (page - 1) * pageSize;

      const data = await db.query.projects.findMany({
        where: and(eq(projects.deletionStatus, "active"), query ? ilike(projects.title, `%${query}%`) : undefined),

        with: {
          category: {
            with: {
              parent: true,
            },
          },
        },

        orderBy: (projects, { desc }) => [desc(projects.createdAt)],

        limit: pageSize,
        offset,
      });

      return (data as Partial<ProjectWithCategory>[]).map(normalizeProject);
    }, "خطا در گرفتن لیست پروژه‌ها"),
);

const PRIORITY_CATEGORY_ID = "8abb5243-62cf-4ca9-abe0-11efdd01f858";
const hasSeoSlug = sql`${projects.seoSlug} ~ '[^[:space:]]'`;

export const getPublishedProjectCategoryIds = cache(async () => {
  const rows = await db.selectDistinct({ categoryId: projects.categoryId }).from(projects).where(and(hasSeoSlug, eq(projects.deletionStatus, "active")));
  return rows.map(({ categoryId }) => categoryId);
});

export const getFilteredProjects = cache(
  async ({
    categoryId,
    page = 1,
    pageSize = 6,
    publishedOnly = false,
  }: {
    categoryId?: string;
    page?: number;
    pageSize?: number;
    publishedOnly?: boolean;
  }): Promise<QueryResult<(ProjectWithCategory & { seoSlug: string })[]>> =>
    withDbError(async () => {
      const offset = (page - 1) * pageSize;

      const data = await db.query.projects.findMany({
        where: and(
          categoryId ? eq(projects.categoryId, categoryId) : undefined,
          eq(projects.deletionStatus, "active"),
          publishedOnly ? hasSeoSlug : undefined,
        ),

        with: {
          category: {
            with: {
              parent: true,
            },
          },
        },

        orderBy: (project, { desc }) => [
          ...(!categoryId
            ? [
                sql`CASE
                  WHEN ${project.categoryId} = ${PRIORITY_CATEGORY_ID}
                  THEN 0
                  ELSE 1
                END ASC`,
              ]
            : []),

          sql`${project.createdAt} DESC NULLS LAST`,
          desc(project.id),
        ],

        limit: pageSize,
        offset,
      });

      return data.map(normalizeProjectRow);
    }, "خطا در گرفتن لیست پروژه‌ها"),
);

export const getProjectsCount = cache(
  async (categoryId?: string, query?: string, publishedOnly = false): Promise<number> => {
    try {
      const whereClause = and(
        categoryId ? eq(projects.categoryId, categoryId) : undefined,
        query ? ilike(projects.title, `%${query}%`) : undefined,
        eq(projects.deletionStatus, "active"),
        publishedOnly ? hasSeoSlug : undefined,
      );

      const result = await db
        .select({
          count: sql<number>`COUNT(*)`,
        })
        .from(projects)
        .where(whereClause);

      return Number(result[0]?.count ?? 0);
    } catch (error) {
      console.error(error);
      if (publishedOnly) throw error;
      return 0;
    }
  },
);

export const getProjectById = cache(
  async (id: string): Promise<QueryResult<ProjectWithCategory[]>> =>
    withDbError(async () => {
      const data = await db.select().from(projects).where(and(eq(projects.deletionStatus, "active"), eq(projects.id, id)));

      return (data as Partial<ProjectWithCategory>[]).map(normalizeProject);
    }, "خطا در گرفتن پروژه با آیدی"),
);

export const getProjectBySlug = cache(
  async (slug: string): Promise<QueryResult<ProjectWithCategory>> =>
    withDbError(async () => {
      // ابتدا تلاش با seoSlug (Canonical URL)
      let [project] = await db
        .select()
        .from(projects)
        .where(and(eq(projects.deletionStatus, "active"), eq(projects.seoSlug, slug)));

      // اگر پیدا نشد، اسلاگ قدیمی را بررسی کن
      if (!project) {
        [project] = await db
          .select()
          .from(projects)
          .where(and(eq(projects.deletionStatus, "active"), eq(projects.slug, slug)));
      }

      if (!project) {
        throw new Error("Project not found");
      }

      return normalizeProjectRow(project);
    }, "خطا در دریافت پروژه"),
);

export const getProjectBySeoSlug = cache(
  async (seoSlug: string): Promise<QueryResult<ProjectWithCategory>> => {
    try {
      const [data] = await db
        .select()
        .from(projects)
        .where(and(eq(projects.deletionStatus, "active"), eq(projects.seoSlug, seoSlug)));

      if (!data) {
        return {
          success: false,
          error: "پروژه‌ای با این اسلاگ یافت نشد",
        };
      }

      const fixedData = normalizeProjectRow(data);

      return {
        success: true,
        data: normalizeProject(fixedData),
      };
    } catch (error) {
      console.error(error);

      return {
        success: false,
        error: "خطا در دریافت پروژه",
      };
    }
  },
);
