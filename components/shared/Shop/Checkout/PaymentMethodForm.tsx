"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { updateUserPaymentMethod } from "@/lib/actions/user.actions";
import {
  DEFAULT_PAYMENT_METHOD,
  PAYMENT_METHOD_LABEL,
  PAYMENT_METHODS,
} from "@/lib/constants";
import { showErrorToast, showSuccessToast } from "@/lib/utils/showToastMessage";
import { paymentMethodSchema } from "@/lib/validations/orderValidations";
import { PaymentMethod, PaymentMethodFormValues } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";

type PaymentMethodFormProps = {
  addressKey?:string;
  preferredPaymentMethod: PaymentMethod | null;
};

function PaymentMethodForm({ preferredPaymentMethod, addressKey }: PaymentMethodFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const form = useForm({
    resolver: zodResolver(paymentMethodSchema),
    mode: "onChange",
    defaultValues: {
      type: preferredPaymentMethod || DEFAULT_PAYMENT_METHOD,
    },
  });

  // payment method handler
  const onSubmit = async (values: PaymentMethodFormValues) => {
    startTransition(async () => {
      // ✅ اصلاح اول: کل values که یک آبجکت هست رو می‌فرستیم، نه فقط values.type رو
      const res = await updateUserPaymentMethod(values);

      if (!res.success) {
        showErrorToast(res.message || "خطایی رخ داد", "top-right");
        return; // ✅ اصلاح دوم: حتماً باید return کنیم تا کدهای پایین‌تر اجرا نشن
      }

      showSuccessToast(res.message || "روش پرداخت ثبت شد", "bottom-right");
      router.push("/shop/checkout/place-order"+(addressKey ? "?address="+encodeURIComponent(addressKey) : ""));
    });
  };

  return (
    <Card className="mx-auto max-w-lg rounded-2xl px-2">
      <CardContent>
        <div className="mx-auto max-w-md space-y-4">
          <div className="space-y-2">
            <h2 className="text-primary my-1 mb-3 text-xl font-semibold dark:text-neutral-950">
              روش پرداخت
            </h2>
            <p className="text-muted-foreground mr-2 text-sm">
              لطفاً روش پرداخت سفارش خود را انتخاب کنید
            </p>
          </div>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4 px-2 pt-4 md:pt-2"
            >
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem dir="rtl">
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        className="space-y-3"
                        dir="rtl"
                      >
                        {PAYMENT_METHODS.map((method) => (
                          <FormItem
                            key={method}
                            className="hover:bg-muted/50 outline-light dark:outline-dark flex items-center gap-3 rounded-full border p-3 transition"
                          >
                            <FormControl>
                              <RadioGroupItem
                                value={method}
                                checked={field.value === method}
                                defaultChecked={method === "CARD"}
                              />
                            </FormControl>
                            {/* 
                            نکته: در Tailwind وقتی dir سایت rtl هست، ml-0 و gap خودش فاصله رو درست می‌کنه 
                            */}
                            <FormLabel className="mt-0 cursor-pointer font-normal">
                              {PAYMENT_METHOD_LABEL[method]}
                            </FormLabel>
                          </FormItem>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="mt-8 mb-4 w-full cursor-pointer rounded-full px-6 py-3 disabled:cursor-none"
                disabled={isPending}
              >
                <span>ادامه ثبت سفارش</span>
                {isPending ? (
                  <Spinner className="h-4 w-4" />
                ) : (
                  <ArrowLeft className="h-4 w-4" />
                )}
              </Button>
            </form>
          </Form>
        </div>
      </CardContent>
    </Card>
  );
}

export default PaymentMethodForm;
