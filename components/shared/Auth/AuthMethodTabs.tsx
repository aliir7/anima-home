"use client";

import { useState, type ReactNode } from "react";
import { Mail, Smartphone } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AuthPhoneForm from "./AuthPhoneForm";

const triggerClass = "min-h-11 rounded-full data-[state=active]:bg-card data-[state=active]:text-foreground dark:data-[state=active]:bg-card dark:data-[state=active]:border-transparent";

export default function AuthMethodTabs({ mode, callbackUrl, emailPending = false, children }: {
  mode: "sign-in" | "sign-up";
  callbackUrl: string;
  emailPending?: boolean;
  children: ReactNode;
}) {
  const [method, setMethod] = useState("mobile");
  const [busy, setBusy] = useState(false);
  const blocked = busy || emailPending;
  return (
    <Tabs value={method} onValueChange={(value) => { if (!blocked) setMethod(value); }} dir="rtl" className="w-full gap-6">
      <TabsList aria-label="روش ورود یا ثبت‌نام" className="grid h-auto w-full grid-cols-2 rounded-full p-1 group-data-[orientation=horizontal]/tabs:h-auto">
        <TabsTrigger value="mobile" disabled={blocked} className={triggerClass}><Smartphone aria-hidden="true" /> موبایل</TabsTrigger>
        <TabsTrigger value="email" disabled={blocked} className={triggerClass}><Mail aria-hidden="true" /> ایمیل</TabsTrigger>
      </TabsList>
      <TabsContent value="mobile" forceMount className="data-[state=inactive]:hidden">
        <AuthPhoneForm mode={mode} callbackUrl={callbackUrl} active={method === "mobile"} onBusyChange={setBusy} />
      </TabsContent>
      <TabsContent value="email">{children}</TabsContent>
    </Tabs>
  );
}
