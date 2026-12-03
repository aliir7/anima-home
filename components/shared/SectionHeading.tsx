type SectionHeadingProps = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
};

export default function SectionHeading({
  id,
  eyebrow,
  title,
  description,
}: SectionHeadingProps) {
  return (
    <header className="mx-auto mb-7 max-w-2xl space-y-3 text-center md:mb-10">
      <span
        aria-hidden="true"
        className="mx-auto block h-[3px] w-8 rounded-full bg-hero-decoration dark:bg-hero-gold"
      />
      <p className="text-sm font-medium text-primary dark:text-hero-gold">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="text-foreground text-2xl leading-relaxed font-bold md:text-3xl lg:text-4xl"
      >
        {title}
      </h2>
      <p className="text-muted-foreground text-sm leading-7 md:text-base md:leading-8">
        {description}
      </p>
    </header>
  );
}
