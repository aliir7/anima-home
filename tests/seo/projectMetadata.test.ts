import { test } from "node:test";
import assert from "node:assert/strict";
import { projectMetadataText, projectDescription } from "../../lib/utils/projectSeo";
import { insertProjectSchema, updateProjectSchema } from "../../lib/validations/projectsValidations";

const project = {
  title: "کمد دیواری",
  description: "توضیحات مربوط به طراحی و اجرای پروژه",
  seoSlug: "wardrobe-1",
  categoryId: "8abb5243-62cf-4ca9-abe0-11efdd01f858",
  images: ["projects/a.jpg", "projects/b.jpg"],
};

test("null metadata preserves existing titles and snippets, independent overrides keep one brand", () => {
  const fallback = projectMetadataText({ ...project, metaTitle: null, metaDescription: null });
  assert.equal(fallback.title, "کمد دیواری | آنیما هوم");
  assert.equal(fallback.description, projectDescription(project.title, project.description));
  assert.deepEqual(projectMetadataText({ ...project, metaTitle: " طراحی کمد | آنیماهوم " }),
    { ...fallback, title: "طراحی کمد | آنیما هوم" });
  assert.deepEqual(projectMetadataText({ ...project, metaDescription: "  متن دلخواه  " }),
    { ...fallback, description: "متن دلخواه" });
});

test("clearing an override writes null, omitted updates preserve it, lifecycle fields stay private", () => {
  const data = insertProjectSchema.parse({ ...project, metaTitle: "  ", metaDescription: " تست ",
    deletionStatus: "failed", deletedAt: new Date() });
  assert.equal(data.metaTitle, null);
  assert.equal(data.metaDescription, "تست");
  assert.ok(!("deletionStatus" in data || "deletedAt" in data));
  assert.deepEqual(updateProjectSchema.parse({ metaDescription: " ", id: project.categoryId }),
    { metaDescription: null });
});
