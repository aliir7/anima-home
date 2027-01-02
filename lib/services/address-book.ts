import { createHash } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import type { db } from "@/db";
import { users, customerAddresses as extras } from "@/db/schema";
import { shippingAddressSchema } from "../validations/orderValidations";

const key = z.string().regex(/^[a-f0-9]{64}$/);
const command = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("save"),
    key: key.optional(),
    address: shippingAddressSchema,
  }),
  z.object({ action: z.literal("default"), key }),
  z.object({ action: z.literal("delete"), key }),
]);

// A checkout references the exact address shown to the buyer, not a mutable slot.
function version(owner: string, address: unknown) {
  return createHash("sha256")
    .update(JSON.stringify([owner, address]))
    .digest("hex");
}

type Reader = Pick<typeof db, "select">;
async function entries(database: Reader, owner: string, current: unknown) {
  const rows = await database
    .select()
    .from(extras)
    .where(eq(extras.userId, owner))
    .orderBy(extras.id);
  const all: { id: string | null; address: unknown }[] =
    current == null ? rows : [{ id: null, address: current }, ...rows];
  return all.map(({ id, address }) => {
    const parsed = shippingAddressSchema.safeParse(address);
    return {
      id,
      key: version(owner, parsed.success ? parsed.data : address),
      address: parsed.success ? parsed.data : null,
      raw: address,
    };
  });
}

export async function addressBook(database: typeof db, owner: string) {
  return database.transaction(async (tx) => {
    const [user] = await tx
      .select({ address: users.address })
      .from(users)
      .where(eq(users.id, owner))
      .for("share");
    if (!user) return [];
    return (await entries(tx, owner, user.address)).map(
      ({ key, address, id }) => ({ key, address, isDefault: id === null }),
    );
  });
}

export async function checkoutAddress(
  database: typeof db,
  owner: string,
  selection?: string,
) {
  if (selection !== undefined && !key.safeParse(selection).success) return;
  return (await addressBook(database, owner)).find((item) =>
    selection === undefined ? item.isDefault : item.key === selection,
  );
}

export async function changeAddress(
  database: typeof db,
  owner: string,
  input: unknown,
) {
  const parsed = command.safeParse(input);
  if (!parsed.success) return;
  const op = parsed.data;
  return database.transaction(async (tx) => {
    const [user] = await tx
      .select({ address: users.address })
      .from(users)
      .where(eq(users.id, owner))
      .for("update");
    if (!user) return;
    const book = await entries(tx, owner, user.address);
    const item = book.find((row) => row.key === op.key);
    if (op.key && !item) return;
    const owned = (id: string) =>
      and(eq(extras.id, id), eq(extras.userId, owner));
    const setDefault = (address: unknown) =>
      tx
        .update(users)
        .set({ address, updatedAt: new Date() })
        .where(eq(users.id, owner));
    if (op.action === "save") {
      const next = version(owner, op.address);
      if (book.some((row) => row.key === next && row !== item)) return;
      if (item?.id)
        await tx
          .update(extras)
          .set({ address: op.address })
          .where(owned(item.id));
      else if (item || user.address == null) await setDefault(op.address);
      else
        await tx.insert(extras).values({ userId: owner, address: op.address });
      return next;
    }
    if (!item) return;
    if (op.action === "default") {
      if (!item.address || !item.id) return;
      await tx
        .update(extras)
        .set({ address: user.address })
        .where(owned(item.id));
      await setDefault(item.raw);
    } else if (item.id) {
      await tx.delete(extras).where(owned(item.id));
    } else {
      const replacement = book.find((row) => row.id);
      await setDefault(replacement?.raw ?? null);
      if (replacement?.id) await tx.delete(extras).where(owned(replacement.id));
    }
    return op.key;
  });
}
