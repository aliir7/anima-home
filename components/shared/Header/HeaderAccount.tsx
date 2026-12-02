"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { userSignOut } from "@/lib/actions/auth.actions";
import { ChevronDown, LayoutDashboard, LogIn, LogOut, Package, UserRound } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";

type HeaderAccountProps = {
  accountHref: "/sign-in" | "/my-account" | "/admin";
};

const accountClass =
  "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-white/25 bg-black/10 px-4 text-sm font-medium text-hero-cream transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hero-gold";

const itemClass =
  "min-h-11 cursor-pointer gap-3 rounded-lg px-3 text-hero-cream transition-colors focus:bg-white/10 focus:text-hero-gold data-highlighted:bg-white/10 data-highlighted:text-hero-gold";

export default function HeaderAccount({ accountHref }: HeaderAccountProps) {
  const signOutForm = useRef<HTMLFormElement>(null);

  if (accountHref === "/sign-in") {
    return (
      <Link href="/sign-in" className={accountClass} aria-label="ورود یا ثبت‌نام">
        <LogIn aria-hidden="true" size={19} />
        <span className="xl:hidden">ورود</span>
        <span className="hidden xl:inline">ورود / ثبت‌نام</span>
      </Link>
    );
  }

  const admin = accountHref === "/admin";

  return (
    <>
      {/* Keep the form mounted when the Radix menu closes. */}
      <form ref={signOutForm} action={userSignOut} hidden />
      <DropdownMenu dir="rtl">
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={`${accountClass} data-[state=open]:border-hero-gold/60 data-[state=open]:bg-white/10`}
          >
            <UserRound aria-hidden="true" size={19} />
            حساب من
            <ChevronDown aria-hidden="true" className="size-3.5 text-hero-gold" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          sideOffset={10}
          className="w-56 rounded-2xl border-hero-gold/25 bg-hero-surface p-2 text-hero-cream shadow-xl"
        >
          <DropdownMenuLabel className="px-3 py-2 text-xs font-medium text-hero-logo">
            حساب کاربری
          </DropdownMenuLabel>
          <DropdownMenuItem asChild className={itemClass}>
            <Link href={accountHref}>
              {admin ? (
                <LayoutDashboard aria-hidden="true" className="size-4 text-hero-gold" />
              ) : (
                <UserRound aria-hidden="true" className="size-4 text-hero-gold" />
              )}
              {admin ? "پنل مدیریت" : "حساب کاربری"}
            </Link>
          </DropdownMenuItem>
          {!admin && (
            <DropdownMenuItem asChild className={itemClass}>
              <Link href="/my-account/orders">
                <Package aria-hidden="true" className="size-4 text-hero-gold" />
                سفارش‌ها
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator className="mx-1 my-1.5 bg-hero-cream/15" />
          <DropdownMenuItem
            className={itemClass}
            onSelect={() => signOutForm.current?.requestSubmit()}
          >
            <LogOut aria-hidden="true" className="size-4 text-hero-gold" />
            خروج از حساب
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
