import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getCartItemsCount } from "@/lib/actions/cart.actions";
import { getCurrentSession } from "@/lib/auth/authGuard";
import { ShoppingCart, UserRound } from "lucide-react";
import Link from "next/link";
import SignOutForm from "../Account/SignOutForm";
import BrandMark from "./BrandMark";
import Logo from "./Logo";
import MobileBottomNav from "./MobileBottomNav";
import ModeToggle from "./ModeToggle";
import NavBar from "./NavBar";
import { PublicHeaderFrame } from "./PublicShell";

const accountClass =
  "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-white/25 bg-black/10 px-4 text-sm font-medium text-hero-cream transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hero-gold";

export default async function Header() {
  const session = await getCurrentSession();
  const cartItemsNumber = await getCartItemsCount(session);
  const admin = session?.user?.role === "admin";
  const accountHref = !session?.user
    ? "/sign-in"
    : admin
      ? "/admin"
      : "/my-account";

  return (
    <>
      <PublicHeaderFrame>
        <div className="mx-auto flex min-h-[68px] w-full max-w-[1920px] items-center justify-between gap-3 px-4 md:grid md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-x-4 md:gap-y-0 md:px-6 md:py-3 lg:min-h-[86px] xl:px-10 2xl:px-14">
          <div className="md:hidden">
            <Logo />
          </div>
          <div className="hidden md:col-span-3 md:col-start-1 md:row-start-2 md:block lg:col-span-1 lg:col-start-1 lg:row-start-1 lg:justify-self-start">
            <NavBar />
          </div>
          <Link
            href="/"
            aria-label="آنیماهوم، صفحه اصلی"
            className="hidden flex-col items-center gap-0.5 text-hero-cream focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hero-gold md:col-start-2 md:row-start-1 md:flex"
          >
            <BrandMark className="h-7 w-10 text-hero-logo" />
            <span
              dir="ltr"
              className="text-xs font-medium tracking-[0.3em] whitespace-nowrap xl:text-sm"
            >
              ANIMA HOME
            </span>
          </Link>
          <div className="flex items-center justify-end gap-2 md:col-start-3 md:row-start-1 md:justify-self-end">
            <ModeToggle className="bg-black/15 text-hero-cream hover:bg-white/10 hover:text-white dark:hover:bg-white/10" />
            <Link
              href="/shop/cart"
              aria-label={`سبد خرید، ${cartItemsNumber} کالا`}
              className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-black/15 text-hero-cream transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hero-gold"
            >
              <ShoppingCart
                aria-hidden="true"
                className="size-6"
                strokeWidth={1.7}
              />
              {cartItemsNumber > 0 && (
                <span className="absolute -start-0.5 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-hero-cta px-1 text-[11px] leading-none font-semibold text-hero-cart-ink">
                  {cartItemsNumber.toLocaleString("fa-IR")}
                </span>
              )}
            </Link>
            <div className="hidden md:block">
              {session?.user ? (
                <DropdownMenu dir="rtl">
                  <DropdownMenuTrigger asChild>
                    <button type="button" className={accountClass}>
                      <UserRound aria-hidden="true" size={19} /> حساب من
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuItem asChild>
                      <Link href={accountHref}>
                        {admin ? "پنل مدیریت" : "حساب کاربری"}
                      </Link>
                    </DropdownMenuItem>
                    {!admin && (
                      <DropdownMenuItem asChild>
                        <Link href="/my-account/orders">سفارش‌ها</Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <SignOutForm className="w-full" />
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link href="/sign-in" className={accountClass}>
                  <UserRound aria-hidden="true" size={19} /> حساب من
                </Link>
              )}
            </div>
          </div>
        </div>
      </PublicHeaderFrame>
      <MobileBottomNav accountHref={accountHref} />
    </>
  );
}
