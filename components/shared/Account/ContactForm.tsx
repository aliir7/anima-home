"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { ContactFormValues } from "@/types";
import { contactFormSchema } from "@/lib/validations/contactValidations";
import { submitContactForm } from "@/lib/actions/user.actions";
import { showErrorToast, showSuccessToast } from "@/lib/utils/showToastMessage";

const fieldClass = "min-h-12 rounded-xl bg-background text-base shadow-none";
const fieldNames = ["name", "email", "subject", "message"] as const;

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? <p id={id} role="alert" className="text-destructive text-xs leading-6">{message}</p> : null;
}

export default function ContactForm() {
  const id = useId();
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  const onSubmit = async (data: ContactFormValues) => {
    try {
      const result = await submitContactForm(data);
      if (result.success) {
        showSuccessToast("پیام شما با موفقیت ارسال شد", "top-right");
        reset();
        return;
      }
      if (result.error.type === "custom") {
        showErrorToast(result.error.message, "top-right");
        return;
      }
      for (const issue of result.error.issues) {
        const field = fieldNames.find((name) => name === issue.path[0]);
        if (field) setError(field, { type: "server", message: issue.message });
      }
      showErrorToast("لطفاً اطلاعات فرم را بررسی کنید.", "top-right");
    } catch {
      showErrorToast("ارسال پیام انجام نشد. لطفاً دوباره تلاش کنید.", "top-right");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={isSubmitting} className="space-y-5 text-start">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <label htmlFor={`${id}-name`} className="text-foreground text-sm font-medium">نام و نام خانوادگی *</label>
          <Input id={`${id}-name`} {...register("name")} autoComplete="name" required aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? `${id}-name-error` : undefined} className={fieldClass} />
          <FieldError id={`${id}-name-error`} message={errors.name?.message} />
        </div>
        <div className="min-w-0 space-y-2">
          <label htmlFor={`${id}-email`} className="text-foreground text-sm font-medium">ایمیل *</label>
          <Input id={`${id}-email`} {...register("email")} type="email" autoComplete="email" dir="ltr" required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? `${id}-email-error` : undefined} className={fieldClass} />
          <FieldError id={`${id}-email-error`} message={errors.email?.message} />
        </div>
      </div>
      <div className="space-y-2">
        <label htmlFor={`${id}-subject`} className="text-foreground text-sm font-medium">موضوع پیام (اختیاری)</label>
        <Input id={`${id}-subject`} {...register("subject")} aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? `${id}-subject-error` : undefined} className={fieldClass} />
        <FieldError id={`${id}-subject-error`} message={errors.subject?.message} />
      </div>
      <div className="space-y-2">
        <label htmlFor={`${id}-message`} className="text-foreground text-sm font-medium">توضیحات پروژه یا متن پیام *</label>
        <Textarea id={`${id}-message`} {...register("message")} required aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? `${id}-message-error` : undefined} placeholder="مثلاً نوع کابینت، ابعاد تقریبی و شهر محل اجرا..." className="bg-background min-h-36 rounded-xl text-base leading-7 shadow-none" />
        <FieldError id={`${id}-message-error`} message={errors.message?.message} />
      </div>
      <Button type="submit" disabled={isSubmitting} className="min-h-12 w-full rounded-full px-8 md:w-auto">
        {isSubmitting ? "در حال ارسال..." : "ارسال پیام"}
      </Button>
    </form>
  );
}
