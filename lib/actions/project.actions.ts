"use server";

import {
  ActionResult,
  InsertProjectValues,
  UpdateProjectValues,
} from "@/types";
import {
  insertProjectSchema,
  updateProjectSchema,
} from "../validations/projectsValidations";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { and, eq } from "drizzle-orm";

import { generateUniqueSlug } from "../utils/generateSlug";
import { requireAdmin } from "../auth/authGuard";
import { changeTrashState, revalidateCatalog } from "../services/catalogTrash";

// action for create project
export async function createProject(
  data: InsertProjectValues,
): Promise<ActionResult<unknown>> {
  try {
    // 🔒 این عملیات فقط برای ادمین مجاز است
    await requireAdmin();

    // validation data
    const validated = insertProjectSchema.safeParse(data);
    if (!validated.success) {
      return {
        success: false,
        error: {
          type: "zod",
          issues: validated.error.issues,
        },
      };
    }

    // if validation passed
    const { title, seoSlug } = validated.data;
    // checking new project not duplicated
    const [existing] = await db
      .select()
      .from(projects)
      .where(eq(projects.title, title));

    if (existing) {
      return {
        success: false,
        error: {
          type: "custom",
          message: "پروژه با این عنوان از قبل وجود دارد",
        },
      };
    }

    // چک کردن یکتا بودن seoSlug
    const [existingSeo] = await db
      .select()
      .from(projects)
      .where(eq(projects.seoSlug, seoSlug));

    if (existingSeo) {
      return {
        success: false,
        error: { type: "custom", message: "این SEO Slug قبلا استفاده شده است" },
      };
    }

    const slug = await generateUniqueSlug(title);

    const [newProject] = await db
      .insert(projects)
      .values({
        ...validated.data,
        slug,
        seoSlug: seoSlug,
      })
      .returning();

    revalidateCatalog("project");
    return { success: true, data: newProject };
  } catch (error) {
    console.log(error);
    return {
      success: false,
      error: { type: "custom", message: "خطایی در ایجاد پروژه رخ داد" },
    };
  }
}

// update project action
export async function updateProject(
  id: string,
  values: UpdateProjectValues,
): Promise<ActionResult<string>> {
  try {
    // 🔒 این عملیات فقط برای ادمین مجاز است
    await requireAdmin();

    // اعتبارسنجی داده‌ها
    const validated = updateProjectSchema.safeParse(values);
    if (!validated.success) {
      return {
        success: false,
        error: {
          type: "zod",
          issues: validated.error.issues,
        },
      };
    }

    const { seoSlug, title } = validated.data;

    // پیدا کردن پروژه فعلی
    const [existing] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, id));
    if (!existing) {
      return {
        success: false,
        error: { type: "custom", message: "پروژه یافت نشد" },
      };
    }

    // A partial edit may send only the cover or only the gallery.
    const images = validated.data.images ?? existing.images;
    const requestedCover = validated.data.coverImage;
    if (requestedCover && (!Array.isArray(images) || !images.includes(requestedCover))) {
      return { success: false, error: { type: "custom", message: "تصویر کاور در گالری پروژه نیست." } };
    }
    const removedCover = validated.data.images && existing.coverImage &&
      !validated.data.images.includes(existing.coverImage);

    // اگر seoSlug تغییر کرده بود چک کنیم یکتا باشه
    if (seoSlug && seoSlug !== existing.seoSlug) {
      const [seoExists] = await db
        .select()
        .from(projects)
        .where(eq(projects.seoSlug, seoSlug));

      if (seoExists) {
        return {
          success: false,
          error: {
            type: "custom",
            message: "این SEO Slug قبلا استفاده شده است",
          },
        };
      }
    }

    let newSlug = existing.slug;

    if (
      title &&
      title !== existing.title &&
      seoSlug &&
      seoSlug !== existing.seoSlug
    ) {
      newSlug = await generateUniqueSlug(title);
    }

    const [updated] = await db
      .update(projects)
      .set({
        ...validated.data,
        coverImage: requestedCover === undefined && removedCover ? null : requestedCover,
        slug: newSlug,
        seoSlug: seoSlug,
      })
      .where(and(eq(projects.id, id), eq(projects.deletionStatus, "active")))
      .returning({ id: projects.id });
    if (!updated) throw new Error("پروژه در دسترس نیست");

    revalidateCatalog("project");
    return { success: true, data: "پروژه با موفقیت ویرایش شد" };
  } catch (error) {
    console.log(error);
    return {
      success: false,
      error: { type: "custom", message: "خطا در ویرایش پروژه" },
    };
  }
}

export async function deleteProject(id: string) {
  await requireAdmin();
  return changeTrashState("project", id);
}
