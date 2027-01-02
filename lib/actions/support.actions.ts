"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { getCurrentSession } from "../auth/authGuard";
import { checkRateLimit } from "../rate-limit";
import { markRead, writeTicket } from "../services/support";

export async function submitTicketAction(input: unknown) {
  try {
    const actor = (await getCurrentSession())?.user.id;
    if (!actor) return null;
    const limit = await checkRateLimit(
      "ticket",
      { windowMs: 60000, max: 12 },
      actor,
    );
    if (!limit.allowed) return null;
    const id = await writeTicket(db, actor, input);
    if (!id) return null;
    revalidatePath("/my-account", "layout");
    revalidatePath("/admin/tickets");
    return id;
  } catch {
    return null;
  }
}

export async function markReadAction(form: FormData) {
  const actor = (await getCurrentSession())?.user.id;
  if (!actor) return;
  if (await markRead(db, actor, String(form.get("id"))))
    revalidatePath("/my-account", "layout");
}
