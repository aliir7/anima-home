import { test } from "node:test";
import assert from "node:assert/strict";
import { DeleteObjectCommand, HeadBucketCommand, HeadObjectCommand, type S3Client } from "@aws-sdk/client-s3";
import { catalogKeys, mediaKey, removeAndVerify } from "../../lib/services/catalogMedia";

const missing = { name: "NotFound", $metadata: { httpStatusCode: 404 } };
const denied = { name: "Forbidden", $metadata: { httpStatusCode: 403 } };
const key = "projects/one.jpg";

function mock(send: (command: HeadBucketCommand | HeadObjectCommand | DeleteObjectCommand) => unknown) {
  return { send } as unknown as S3Client;
}

test("only exact bucket and folder keys qualify, including full legacy URLs", () => {
  const base = "https://bucket.example/root/";
  assert.equal(mediaKey(base + key, base), key);
  for (const value of ["https://bucket.example.invalid/root/" + key, base + "../" + key,
    base + "projects/%2e%2e/" + key, "projects/../products/x", "avatars/one", "projects/"]) {
    assert.equal(mediaKey(value, base), null);
  }
  assert.equal(catalogKeys("projects", [["products/x.png"]]), null);
  assert.equal(catalogKeys("projects", [null]), null);
  assert.equal(catalogKeys("projects", [[key]], ["https://aparat.com.evil/v/x"]), null);
  assert.deepEqual(catalogKeys("projects", [[key, key]], ["https://aparat.com/v/a", "projects/t.mov"]),
    new Set([key, "projects/t.mov"]));
  assert.deepEqual(catalogKeys("products", [["products/a"], ["products/b", "products/a"]]),
    new Set(["products/a", "products/b"]));
});

test("retry skips confirmed absences, including after a lost DELETE response", async () => {
  let exists = true;
  let deletes = 0;
  const client = mock((command) => {
    if (command instanceof HeadBucketCommand) return {};
    if (command instanceof HeadObjectCommand) {
      if (!exists || command.input.Key !== key) throw missing;
      return {};
    }
    exists = false;
    deletes++;
    throw new Error("transport lost");
  });
  assert.equal(await removeAndVerify(client, "test", new Set([key, "projects/absent"])), 0);
  assert.equal(deletes, 1);
});

test("403, missing bucket and delete markers never qualify as deleted objects", async () => {
  for (const error of [denied, { ...missing, name: "NoSuchBucket" },
    { ...missing, $response: { headers: { "x-amz-delete-marker": "true" } } }]) {
    const client = mock((command) => {
      if (command instanceof HeadBucketCommand) return {};
      throw error;
    });
    assert.equal(await removeAndVerify(client, "test", new Set([key])), 1);
  }
});

test("even successful DELETE responses require a subsequent absence check", async () => {
  let deletes = 0;
  const client = mock((command) => {
    if (command instanceof DeleteObjectCommand) deletes++;
    return {};
  });
  assert.equal(await removeAndVerify(client, "test", new Set([key])), 1);
  assert.equal(deletes, 3);
});
