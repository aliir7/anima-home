import Link from "next/link";

function Logo() {
  return (
    <div className="flex items-center gap-3">
      {/* <Image
        src={logoImg}
        alt="logo"
        width={48}
        height={48}
        priority={true}
        className="hidden md:flex"
      /> */}
      <Link href="/" className="cursor-pointer">
        <span className="text-xl font-bold whitespace-nowrap">آنیماهوم</span>
      </Link>
    </div>
  );
}

export default Logo;
