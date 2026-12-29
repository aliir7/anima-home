"use client";

import FileUploader from "@/components/shared/FileUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { createProject, updateProject } from "@/lib/actions/project.actions";
import {
  absoluteProjectUrl,
  projectMetadataText,
  projectCover,
  projectPath,
} from "@/lib/utils/projectSeo";
import { showErrorToast, showSuccessToast } from "@/lib/utils/showToastMessage";
import { getSafeImageSrc } from "@/lib/utils/urlUtils";
import { insertProjectSchema } from "@/lib/validations/projectsValidations";
import type { Category, ProjectFormValues, ProjectWithCategory } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { Globe, Image as ImageIcon, Plus, Trash2, Video } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";

type RHFProjectFormValues = Omit<ProjectFormValues, "videos"> & {
  videos: string[];
};

type ProjectFormProps = {
  type: "create" | "edit";
  initialData?: ProjectWithCategory;
  categories: Pick<Category, "id" | "name">[];
};

const rhfResolver = zodResolver(
  insertProjectSchema,
) as unknown as Resolver<RHFProjectFormValues>;

export default function ProjectForm({
  type,
  initialData,
  categories,
}: ProjectFormProps) {
  const router = useRouter();
  const [useVideoUpload, setUseVideoUpload] = useState(true);
  const [imagePending, setImagePending] = useState(false);
  const [videoPending, setVideoPending] = useState(false);
  const {
    handleSubmit,
    formState: { errors, isSubmitting },
    register,
    setValue,
    getValues,
    control,
  } = useForm<RHFProjectFormValues>({
    resolver: rhfResolver,
    mode: "onBlur",
    defaultValues: {
      title: initialData?.title ?? "",
      description: initialData?.description ?? "",
      metaTitle: initialData?.metaTitle ?? "",
      metaDescription: initialData?.metaDescription ?? "",
      seoSlug: initialData?.seoSlug ?? "",
      categoryId: initialData?.categoryId ?? "",
      coverImage: initialData?.coverImage ?? null,
      images: initialData?.images ?? [],
      videos: initialData?.videos ?? [],
    },
  });

  const images = useWatch({ control, name: "images" }) ?? [];
  const coverImage = useWatch({ control, name: "coverImage" });
  const selectedCover = projectCover({ images, coverImage });
  const chooseCover = (value: string | null) =>
    setValue("coverImage", value, { shouldValidate: true, shouldDirty: true });
  const videos = useWatch({ control, name: "videos" }) ?? [];
  const title = useWatch({ control, name: "title" });
  const description = useWatch({ control, name: "description" });
  const seoSlug = useWatch({ control, name: "seoSlug" });
  const metaTitle = useWatch({ control, name: "metaTitle" });
  const metaDescription = useWatch({ control, name: "metaDescription" });
  const { title: previewTitle, description: previewDescription } = projectMetadataText({
    title: title?.trim() || "عنوان پروژه",
    description,
    metaTitle,
    metaDescription,
  });
  const previewUrl = absoluteProjectUrl(projectPath(seoSlug?.trim() || "slug"));
  const pendingFiles = imagePending || videoPending;

  const setMedia = (field: "images" | "videos", values: string[]) =>
    setValue(field, values, { shouldValidate: true, shouldDirty: true });

  const handleUploadMedia = (
    files: { url: string; key: string }[],
    field: "images" | "videos",
  ) => {
    setMedia(field, [
      ...(getValues(field) ?? []),
      ...files.map((file) => file.key),
    ]);
  };

  const removeMedia = (field: "images" | "videos", index: number) => {
    const remaining = (getValues(field) ?? []).filter((_, i) => i !== index);
    if (field === "images" && coverImage && !remaining.includes(coverImage)) chooseCover(null);
    setMedia(field, remaining);
  };

  const onSubmit = async (values: RHFProjectFormValues) => {
    if (pendingFiles) return;
    try {
      const result =
        type === "create"
          ? await createProject(values)
          : initialData?.id
            ? await updateProject(initialData.id, values)
            : null;

      if (!result) {
        showErrorToast("شناسه پروژه برای ویرایش موجود نیست", "bottom-right");
        return;
      }

      if (result.success) {
        showSuccessToast(
          `پروژه با موفقیت ${type === "create" ? "ایجاد" : "ویرایش"} شد`,
          "bottom-right",
        );
        router.push("/admin/projects");
        router.refresh();
      } else {
        const message =
          result.error.type === "custom" ? result.error.message : "";
        showErrorToast("خطا در ذخیره پروژه", "bottom-right", message);
      }
    } catch (error) {
      console.error(error);
      showErrorToast("مشکلی در پردازش رخ داد", "bottom-right");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      aria-busy={isSubmitting}
      className="bg-card text-card-foreground border-border min-w-0 space-y-6 rounded-2xl border p-4 md:p-6"
    >
      <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="min-w-0 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">
              عنوان پروژه <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              {...register("title")}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.title)}
              className="rounded-xl"
            />
            {errors.title && (
              <p className="text-destructive text-xs" role="alert">
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="categoryId">
              دسته‌بندی <span className="text-destructive">*</span>
            </Label>
            <select
              id="categoryId"
              {...register("categoryId")}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.categoryId)}
              className="border-input bg-background text-foreground focus-visible:ring-ring flex min-h-11 w-full rounded-xl border px-4 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
            >
              <option value="">انتخاب کنید...</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="text-destructive text-xs" role="alert">
                {errors.categoryId.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">توضیحات پروژه</Label>
            <Textarea
              id="description"
              {...register("description")}
              rows={8}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.description)}
              className="rounded-xl"
            />
            {errors.description && (
              <p className="text-destructive text-xs" role="alert">
                {errors.description.message}
              </p>
            )}
          </div>

          <section
            aria-labelledby="project-seo-heading"
            className="bg-muted/40 border-border min-w-0 space-y-4 rounded-2xl border p-4 md:p-5"
          >
            <h2
              id="project-seo-heading"
              className="flex items-center gap-2 text-sm font-bold"
            >
              <Globe aria-hidden="true" className="text-ring size-5" /> تنظیمات
              سئو
            </h2>
            <div className="space-y-2">
              <Label htmlFor="seoSlug">
                اسلاگ (URL) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="seoSlug"
                {...register("seoSlug")}
                disabled={isSubmitting}
                dir="ltr"
                aria-invalid={Boolean(errors.seoSlug)}
                placeholder="modern-kitchen-design"
                className="bg-background rounded-xl"
              />
              {errors.seoSlug && (
                <p className="text-destructive text-xs" role="alert">
                  {errors.seoSlug.message}
                </p>
              )}
              {type === "edit" && seoSlug !== (initialData?.seoSlug ?? "") && (
                <p className="text-destructive text-xs leading-6">
                  تغییر اسلاگ، آدرس عمومی پروژه را تغییر می‌دهد.
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="metaTitle">عنوان سئو (اختیاری)</Label>
              <Input id="metaTitle" {...register("metaTitle")} dir="auto"
                placeholder="پیش‌فرض از عنوان پروژه" aria-describedby="meta-title-hint" />
              <p id="meta-title-hint" className="text-muted-foreground text-xs leading-6">
                طول پیشنهادی با نام برند ۵۰ تا ۶۰ کاراکتر است. نام آنیما هوم خودکار اضافه می‌شود.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="metaDescription">توضیحات سئو (اختیاری)</Label>
              <Textarea id="metaDescription" {...register("metaDescription")} dir="auto"
                placeholder="پیش‌فرض از توضیحات پروژه" aria-describedby="meta-description-hint" />
              <p id="meta-description-hint" className="text-muted-foreground text-xs leading-6">
                طول پیشنهادی ۱۲۰ تا ۱۶۰ کاراکتر است.
              </p>
            </div>
            <div className="bg-card border-border space-y-2 rounded-xl border p-4">
              <p className="text-muted-foreground text-xs font-medium">
                پیش‌نمایش تقریبی در نتایج گوگل
              </p>
              <p
                dir="ltr"
                className="text-xs break-all text-[#006621] dark:text-green-400"
              >
                {previewUrl}
              </p>
              <p className="text-base leading-7 wrap-break-word text-[#1a0dab] dark:text-blue-400">
                {previewTitle}
              </p>
              <p className="text-muted-foreground text-xs leading-6 wrap-break-word">
                {previewDescription}
              </p>
              <p className="text-muted-foreground border-t pt-2 text-xs tabular-nums">
                عنوان: {previewTitle.length} کاراکتر · توضیحات:{" "}
                {previewDescription.length} کاراکتر
              </p>
            </div>
            <p className="text-muted-foreground text-xs leading-6">
              اگر فیلدی خالی باشد، مقدار آن از اطلاعات پروژه ساخته می‌شود. نمایش واقعی در
              گوگل ممکن است متفاوت باشد.
            </p>
          </section>
        </div>

        <div className="min-w-0 space-y-6">
          <section
            aria-labelledby="project-images-heading"
            className="bg-muted/40 border-border min-w-0 space-y-4 rounded-2xl border p-4"
          >
            <h2
              id="project-images-heading"
              className="flex items-center gap-2 text-sm font-semibold"
            >
              <ImageIcon aria-hidden="true" className="size-5" /> تصاویر پروژه (
              {images.length})
            </h2>
            <FileUploader
              label="آپلود تصاویر (چندگانه)"
              folderName="projects"
              accept="image/*"
              multiple
              disabled={isSubmitting}
              onPendingChange={setImagePending}
              onUploaded={(files) => handleUploadMedia(files, "images")}
            />
            {errors.images && (
              <p className="text-destructive text-xs" role="alert">
                {errors.images.message || "تصاویر پروژه را بررسی کنید."}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <p>کاور کارت و اشتراک‌گذاری به‌صورت پیش‌فرض اولین تصویر است.</p>
              {coverImage && (
                <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => chooseCover(null)}>
                  بازگشت به کاور خودکار
                </Button>
              )}
            </div>
            {errors.coverImage && <p role="alert" className="text-destructive text-sm">{errors.coverImage.message}</p>}
            {images.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((url, index) => (
                  <div
                    key={`${url}-${index}`}
                    className="bg-card border-border min-w-0 overflow-hidden rounded-xl border"
                  >
                    <a
                      href={getSafeImageSrc(url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`مشاهده تصویر ${index + 1} در اندازه اصلی`}
                      className="focus-visible:outline-ring bg-muted relative block aspect-4/3 overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-2"
                    >
                      <Image
                        src={getSafeImageSrc(url)}
                        alt={`تصویر ${index + 1} پروژه`}
                        fill
                        unoptimized
                        sizes="(min-width: 640px) 25vw, 45vw"
                        className="object-contain"
                      />
                    </a>
                    <div className="flex min-w-0 items-center justify-between gap-1 px-2">
                      <Button
                        type="button"
                        variant={selectedCover === url ? "secondary" : "ghost"}
                        className="min-h-11 min-w-0 px-1 text-xs"
                        aria-pressed={selectedCover === url}
                        aria-label={`انتخاب تصویر ${index + 1} به عنوان کاور`}
                        disabled={isSubmitting}
                        onClick={() => chooseCover(url)}
                      >
                        {selectedCover === url ? (coverImage ? "کاور منتخب" : "کاور خودکار") : "انتخاب کاور"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={isSubmitting}
                        aria-label={`حذف تصویر ${index + 1}`}
                        onClick={() => removeMedia("images", index)}
                        className="text-destructive hover:text-destructive size-11 shrink-0 rounded-full"
                      >
                        <Trash2 aria-hidden="true" className="size-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground rounded-xl border border-dashed p-4 text-center text-sm">
                حداقل یک تصویر اضافه کنید.
              </p>
            )}
            <p className="text-muted-foreground text-xs leading-6">
              حذف تصویر از گالری پس از ذخیره پروژه اعمال می‌شود.
            </p>
          </section>

          <section
            aria-labelledby="project-videos-heading"
            className="bg-muted/40 border-border min-w-0 space-y-4 rounded-2xl border p-4"
          >
            <h2
              id="project-videos-heading"
              className="flex items-center gap-2 text-sm font-semibold"
            >
              <Video aria-hidden="true" className="size-5" /> ویدیوهای پروژه
            </h2>
            <div className="flex items-center gap-3">
              <Switch
                id="video-switch"
                checked={useVideoUpload}
                disabled={isSubmitting || videoPending}
                onCheckedChange={setUseVideoUpload}
              />
              <Label htmlFor="video-switch">
                {useVideoUpload ? "آپلود فایل" : "لینک ویدیو"}
              </Label>
            </div>
            {useVideoUpload && (
              <FileUploader
                label="آپلود ویدیو"
                folderName="projects"
                accept="video/*"
                multiple
                disabled={isSubmitting}
                onPendingChange={setVideoPending}
                onUploaded={(files) => handleUploadMedia(files, "videos")}
              />
            )}
            {videos.map((video, index) => (
              <div key={index} className="space-y-1">
                <div className="flex min-w-0 items-center gap-2">
                  {useVideoUpload ? (
                    <span
                      className="bg-card border-border min-w-0 flex-1 truncate rounded-xl border p-2 text-xs"
                      dir="ltr"
                      title={video}
                    >
                      {video || "لینک خالی"}
                    </span>
                  ) : (
                    <Input
                      aria-label={`لینک ویدیو ${index + 1}`}
                      dir="ltr"
                      value={video}
                      disabled={isSubmitting}
                      placeholder="https://..."
                      onChange={(event) => {
                        const next = [...(getValues("videos") ?? [])];
                        next[index] = event.target.value;
                        setMedia("videos", next);
                      }}
                    />
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={isSubmitting}
                    aria-label={`حذف ویدیو ${index + 1}`}
                    onClick={() => removeMedia("videos", index)}
                    className="text-destructive size-11 shrink-0"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </Button>
                </div>
                {errors.videos?.[index]?.message && (
                  <p role="alert" className="text-destructive text-xs">
                    {errors.videos[index]?.message}
                  </p>
                )}
              </div>
            ))}
            {!useVideoUpload && (
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() =>
                  setMedia("videos", [...(getValues("videos") ?? []), ""])
                }
                className="min-h-11 rounded-full"
              >
                <Plus aria-hidden="true" className="size-4" /> افزودن لینک
              </Button>
            )}
            {errors.videos?.message && (
              <p className="text-destructive text-xs" role="alert">
                {errors.videos.message}
              </p>
            )}
          </section>
        </div>
      </div>
      {pendingFiles && (
        <p role="status" className="text-muted-foreground text-sm">
          ابتدا آپلود فایل‌های انتخاب‌شده را کامل کنید یا آن‌ها را از صف حذف
          کنید.
        </p>
      )}
      <div className="flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:justify-end">
        {isSubmitting || pendingFiles ? (
          <Button
            type="button"
            variant="outline"
            disabled
            className="min-h-12 rounded-full"
          >
            بازگشت
          </Button>
        ) : (
          <Button asChild variant="outline" className="min-h-12 rounded-full">
            <Link href="/admin/projects">بازگشت</Link>
          </Button>
        )}
        <Button
          type="submit"
          disabled={isSubmitting || pendingFiles}
          className="min-h-12 rounded-full px-6 sm:min-w-48"
        >
          {isSubmitting
            ? "در حال ذخیره..."
            : type === "create"
              ? "ثبت پروژه"
              : "ذخیره تغییرات"}
        </Button>
      </div>
    </form>
  );
}
