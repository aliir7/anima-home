import { getSessionCookie } from "better-auth/cookies";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "../auth";

export async function getCurrentSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

// For server renders only: skip work for an ordinary guest, verify every
// existing token, and reuse the result within the current React request.
export const getRenderSession = cache(async () => {
  const requestHeaders = await headers();
  if (!getSessionCookie(requestHeaders)) return null;
  return auth.api.getSession({ headers: requestHeaders });
});

export async function requireAdmin() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user || session.user.role !== "admin") {
    redirect("/");
  }

  return session;
}
