import { getCartItemsCount } from "@/lib/actions/cart.actions";
import { getCurrentSession } from "@/lib/auth/authGuard";
import UserDropdown from "../Account/UserDropdown";
import CartBtn from "./CartBtn";
import Logo from "./Logo";
import MobileBottomNav from "./MobileBottomNav";
import ModeToggle from "./ModeToggle";
import NavBar from "./NavBar";
import SignupBtn from "./SignupBtn";

async function Header() {
  const session = await getCurrentSession();
  const cartItemsNumber = await getCartItemsCount(session);
  const accountHref = !session?.user ? "/sign-in" : session.user.role === "admin" ? "/admin" : "/my-account";
  return (
    <>
    <header className="bg-primary dark:bg-muted w-full border-b text-white shadow-sm">
      <div className="wrapper flex-between gap-3 py-3 md:py-4">
        <div className="flex-start gap-2 md:gap-5 lg:gap-8">
          <Logo />

          <div className="hidden md:flex">
            <NavBar />
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 md:gap-3">
          <ModeToggle />
          <CartBtn cartItemsNumber={cartItemsNumber} />
          <div className="hidden md:block">
          {session?.user ? (
            <UserDropdown
              user={{
                ...session.user,
                role: session.user.role as "admin" | "user",
              }}
            />
          ) : (
            <SignupBtn />
          )}
          </div>
        </div>
      </div>
    </header>
    <MobileBottomNav accountHref={accountHref} />
    </>
  );
}

export default Header;
