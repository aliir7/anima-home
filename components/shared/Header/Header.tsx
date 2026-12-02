import { getCartItemsCount } from "@/lib/actions/cart.actions";
import { getCurrentSession } from "@/lib/auth/authGuard";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import HeaderAccount from "./HeaderAccount";
import Logo from "./Logo";
import MobileBottomNav from "./MobileBottomNav";
import ModeToggle from "./ModeToggle";
import NavBar from "./NavBar";
import { PublicHeaderFrame } from "./PublicShell";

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
        <div className="mx-auto flex min-h-17 w-full max-w-[1920px] items-center justify-between gap-3 px-4 md:grid md:grid-cols-[minmax(0,1fr)_auto] md:gap-x-4 md:gap-y-2 md:px-6 md:py-3 xl:min-h-21.5 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:gap-y-0 xl:px-10 2xl:px-14">
          <div className="hidden md:col-start-1 md:row-start-1 md:block md:justify-self-start">
            <NavBar />
          </div>
          <div className="shrink-0 md:col-span-2 md:col-start-1 md:row-start-2 md:justify-self-center xl:col-span-1 xl:col-start-2 xl:row-start-1">
            <Logo />
          </div>
          <div className="flex items-center justify-end gap-2 md:col-start-2 md:row-start-1 md:justify-self-end xl:col-start-3">
            <ModeToggle className="text-hero-cream bg-black/15 hover:bg-white/10 hover:text-white dark:hover:bg-white/10" />
            <Link
              href="/shop/cart"
              aria-label={`سبد خرید، ${cartItemsNumber} کالا`}
              className="text-hero-cream focus-visible:outline-hero-gold relative inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-black/15 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <ShoppingCart
                aria-hidden="true"
                className="size-6"
                strokeWidth={1.7}
              />
              {cartItemsNumber > 0 && (
                <span className="bg-hero-cta text-hero-cart-ink absolute inset-s-0.5 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] leading-none font-semibold">
                  {cartItemsNumber.toLocaleString("fa-IR")}
                </span>
              )}
            </Link>
            <div className="hidden md:block">
              <HeaderAccount accountHref={accountHref} />
            </div>
          </div>
        </div>
      </PublicHeaderFrame>
      <MobileBottomNav accountHref={accountHref} />
    </>
  );
}
