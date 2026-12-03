import type { LucideIcon } from "lucide-react";

export default function AuthHeading({ title, description, icon: Icon }: {
  title: string;
  description: string;
  icon?: LucideIcon;
}) {
  return (
    <header className="mb-7 space-y-3 text-center lg:mb-8">
      {Icon ? (
        <span className="bg-secondary text-secondary-foreground mx-auto flex size-12 items-center justify-center rounded-full"><Icon aria-hidden="true" className="size-6" /></span>
      ) : (
        <span aria-hidden="true" className="bg-hero-decoration dark:bg-hero-gold mx-auto block h-[3px] w-8 rounded-full" />
      )}
      <h1 className="text-foreground text-2xl leading-relaxed font-bold md:text-3xl">{title}</h1>
      <p className="text-muted-foreground text-sm leading-7">{description}</p>
    </header>
  );
}
