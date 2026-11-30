import { getCartItemsCount } from "@/lib/actions/cart.actions";
import { getCurrentSession } from "@/lib/auth/authGuard";
import UserDropdown from "../Account/UserDropdown";
import CartBtn from "./CartBtn";
import Logo from "./Logo";
import MobileNav from "./MobileNav";
import ModeToggle from "./ModeToggle";
import NavBar from "./NavBar";
import SignupBtn from "./SignupBtn";

async function Header() {
  const session = await getCurrentSession();
  const cartItemsNumber = await getCartItemsCount(session);
  return (
    <header className="bg-primary dark:bg-muted w-full border-b text-white shadow-sm">
      <div className="wrapper flex-between gap-3 py-3 md:py-4">
        <div className="flex-start gap-2 md:gap-5 lg:gap-8">
          <div className="md:hidden">
            <MobileNav session={session} />
          </div>

          <Logo />

          <div className="hidden md:flex">
            <NavBar />
          </div>
        </div>
        <div className="md:hidden">
          <CartBtn cartItemsNumber={cartItemsNumber} />
        </div>
        <div className="hidden items-center justify-end gap-3 md:flex">
          <ModeToggle />
          <CartBtn cartItemsNumber={cartItemsNumber} />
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
    </header>
  );
}

export default Header;
