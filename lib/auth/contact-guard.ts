import {
  APIError,
  createAuthMiddleware,
  getSessionFromCtx,
} from "better-auth/api";
import { contactEmail } from "./contact";

// Apply to both HTTP endpoints and calls from server actions.
export const guardContact = createAuthMiddleware(async (ctx) => {
  const body = ctx.body ?? {};
  if (
    (ctx.path === "/phone-number/verify" && body.updatePhoneNumber) ||
    (ctx.path === "/update-user" && "phoneNumber" in body) ||
    (typeof body.email === "string" && !contactEmail(body.email))
  ) {
    throw new APIError("BAD_REQUEST");
  }
  if (ctx.path === "/change-email") {
    const session = await getSessionFromCtx(ctx);
    if (
      !session?.user.emailVerified ||
      !contactEmail(session.user.email) ||
      !contactEmail(body.newEmail)
    ) {
      throw new APIError("FORBIDDEN");
    }
  }
});
