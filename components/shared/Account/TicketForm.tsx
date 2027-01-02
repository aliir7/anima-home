"use client";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { submitTicketAction } from "@/lib/actions/support.actions";

export default function TicketForm({ id }: { id?: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const submission = useRef<string | null>(null);
  const router = useRouter();
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const close =
      (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
      "close";
    if (
      close &&
      !window.confirm(
        "با بستن این تیکت امکان ارسال پاسخ دیگری نیست. تیکت بسته شود؟",
      )
    )
      return;
    submission.current ??= crypto.randomUUID();
    const payload = close
      ? { action: "close", id }
      : {
          action: id ? "reply" : "create",
          id,
          subject: data.get("subject"),
          body: data.get("body"),
          submissionId: submission.current,
        };
    start(async () => {
      setError("");
      try {
        const result = await submitTicketAction(payload);
        if (!result) {
          setError(
            "ثبت انجام نشد. متن، وضعیت تیکت و تعداد درخواست‌ها را بررسی کنید.",
          );
          return;
        }
        submission.current = null;
        form.reset();
        if (!id) router.push("/my-account/tickets?ticket=" + result);
        else router.refresh();
      } catch {
        setError("ارتباط برقرار نشد. دوباره تلاش کنید.");
      }
    });
  }
  return (
    <form className="space-y-4" onSubmit={send}>
      <fieldset disabled={pending} className="min-w-0 space-y-4">
        {!id && (
          <label className="block space-y-2">
            <span>موضوع تیکت</span>
            <Input name="subject" required minLength={3} maxLength={120} />
          </label>
        )}
        <label className="block space-y-2">
          <span>{id ? "پاسخ شما" : "شرح درخواست"}</span>
          <Textarea required name="body" rows={5} maxLength={4000} />
        </label>
        <div className="flex flex-wrap gap-3">
          <Button className="min-h-11" type="submit">
            {pending ? "در حال ثبت…" : id ? "ارسال پاسخ" : "ثبت تیکت"}
          </Button>
          {id && (
            <Button
              className="min-h-11"
              type="submit"
              variant="outline"
              value="close"
              formNoValidate
            >
              بستن تیکت
            </Button>
          )}
        </div>
      </fieldset>
      <p role="alert" className="text-destructive text-sm empty:hidden">
        {error}
      </p>
    </form>
  );
}
