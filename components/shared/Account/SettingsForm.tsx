"use client";

import { useActionState, type ReactNode } from "react";
import { customerSettingsAction } from "@/lib/actions/customer.actions";
import { Button } from "@/components/ui/button";

export default function SettingsForm({
  action,
  label,
  children,
}: {
  action: "name" | "password" | "setup" | "revoke";
  label: string;
  children?: ReactNode;
}) {
  const [message, submit, pending] = useActionState(customerSettingsAction, "");
  return (
    <form action={submit} className="space-y-3">
      <input type="hidden" name="action" value={action} />
      {children}
      <Button
        type="submit"
        variant={action === "revoke" ? "outline" : "default"}
        disabled={pending}
        className="min-h-11"
      >
        {pending ? "در حال ثبت…" : label}
      </Button>
      <p role="status" className="text-sm empty:hidden">
        {message}
      </p>
    </form>
  );
}
