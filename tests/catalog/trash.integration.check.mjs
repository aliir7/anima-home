// Only in-memory Postgres and a simulated S3 client. See db/patches/README.md.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
const { PGlite } = req("@electric-sql/pglite");
const { drizzle } = req("drizzle-orm/pglite");
const schema = req("../../db/schema/index.ts");
const pg = new PGlite(),
  db = drizzle(pg);
function load(name, deps) {
  const mod = { exports: {} };
  const { code } = req("esbuild").transformSync(
    fs.readFileSync("lib/services/" + name + ".ts", "utf8"),
    { loader: "ts", format: "cjs" },
  );
  new Function("require", "module", "exports", code)(
    (id) => {
      if (Object.hasOwn(deps, id)) return deps[id];
      if (id === "drizzle-orm" || id === "zod/v4") return req(id);
      throw new Error("Unmocked dependency: " + id);
    },
    mod,
    mod.exports,
  );
  return mod.exports;
}
Object.assign(process.env, {
  ARVAN_BUCKET_NAME: "test",
  ARVAN_ENDPOINT: "https://test.invalid",
  NEXT_PUBLIC_STORAGE_URL: "https://test.invalid",
});
const base = {
  "@/db": { db },
  "@/db/schema": schema,
  "next/cache": { revalidatePath: () => {} },
};
const trash = load("catalogTrash", base);
const files = new Set([
  "projects/one.jpg",
  "projects/two.jpg",
  "products/product.jpg",
]);
let blocked = true;
let requests = 0;
const s3 = {
  send: async (cmd) => {
    requests++;
    const k = cmd.input.Key;
    if (!k) return {};
    if (k.endsWith("two.jpg") && blocked)
      throw { name: "AccessDenied", $metadata: { httpStatusCode: 403 } };
    if (!files.has(k))
      throw { name: "NotFound", $metadata: { httpStatusCode: 404 } };
    if (cmd.constructor.name === "DeleteObjectCommand") files.delete(k);
    return {};
  },
};
const { purgeCatalogItem: purge } = load("catalogPurge", {
  ...base,
  "./catalogTrash": trash,
  "./catalogMedia": req("../../lib/services/catalogMedia.ts"),
  "@/lib/s3": { s3 },
});
const a = crypto.randomUUID(),
  b = crypto.randomUUID(),
  c = crypto.randomUUID();
const check = async (id, status) =>
  assert.equal(
    (await pg.query("select deletion_status from projects where id=$1", [id]))
      .rows[0]?.deletion_status,
    status,
  );
try {
  await pg.exec(`
 CREATE TABLE categories(id uuid primary key);
 CREATE TABLE projects(id uuid primary key, category_id uuid references categories(id) on delete cascade,images jsonb, videos jsonb);
 CREATE TABLE products(id uuid primary key);
 CREATE TABLE product_variants(product_id uuid references products(id) on delete cascade,images jsonb);
 CREATE TABLE order_items(id uuid primary key,product_id uuid references products(id) on delete cascade,image text);
 CREATE TABLE users(image text); CREATE TABLE materials(image text,pdf_url text);
 INSERT INTO categories VALUES ('${c}');
 INSERT INTO projects(id,images) values('${a}','["projects/one.jpg","projects/two.jpg"]'),('${b}','["https://test.invalid/projects/one.jpg"]');
 UPDATE projects SET category_id='${c}';
 INSERT INTO products VALUES('${c}');
 INSERT INTO product_variants VALUES('${c}','["products/product.jpg"]');
 INSERT INTO order_items VALUES(gen_random_uuid(),'${c}','products/product.jpg');`);
  for (const name of [
    "01_catalog_trash",
    "02_project_seo",
    "03_project_cover",
  ]) {
    const f = "db/patches/" + name + ".sql";
    await pg.exec(fs.readFileSync(f, "utf8"));
  }
  await check(a, "active");
  const [old] = (
    await pg.query(
      "select meta_title,meta_description,cover_image,images from projects where id=$1",
      [a],
    )
  ).rows;
  assert.deepEqual(old, {
    meta_title: null,
    meta_description: null,
    cover_image: null,
    images: ["projects/one.jpg", "projects/two.jpg"],
  });
  await assert.rejects(pg.exec("UPDATE projects SET cover_image='unknown'"), {
    code: "23514",
  });
  await pg.query("UPDATE projects SET cover_image=$1 WHERE id=$2", [
    "projects/two.jpg",
    a,
  ]);
  for (const table of ["categories", "products"])
    await assert.rejects(pg.exec("DELETE FROM " + table), { code: "23001" });
  await assert.rejects(
    pg.exec("UPDATE projects SET deletion_status='trashed'"),
    { code: "23514" },
  );
  assert.equal((await purge("project", a)).success, false);
  assert.equal((await trash.changeTrashState("project", a)).success, true);
  await check(a, "trashed");
  assert.equal(
    (await trash.changeTrashState("project", a, true)).success,
    true,
  );
  await check(a, "active");
  await trash.changeTrashState("project", a);
  let result = await purge("project", a);
  assert.match(result.error.message, /جای دیگری/);
  assert.equal(files.size, 3);
  assert.equal(requests, 0);
  await check(a, "trashed");
  await pg.exec("update projects set images='[]' where id='" + b + "'");
  result = await purge("project", a);
  await check(a, "failed");
  assert.equal(files.size, 2);
  assert.equal(
    (await trash.changeTrashState("project", a, true)).success,
    false,
  );
  blocked = false;
  assert.equal((await purge("project", a)).success, true);
  await check(a, undefined);
  assert.equal(files.size, 1);
  const beforeOrderCheck = requests;
  await trash.changeTrashState("product", c);
  assert.match((await purge("product", c)).error.message, /سابقه سفارش/);
  assert.equal(files.size, 1);
  assert.equal(requests, beforeOrderCheck);
  await pg.exec("delete from order_items");
  assert.equal((await purge("product", c)).success, true);
  assert.equal(files.size, 0);
  assert.equal(
    (await pg.query("select * from product_variants")).rows.length,
    0,
  );
  console.log(
    "PASS Drizzle trash, restore, shared media, failed purge, retry, order protection, variant purge",
  );
} finally {
  await pg.close();
}
