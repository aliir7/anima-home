import { Button } from "../../ui/button";
import Link from "next/link";

import type { TypeIcon } from "lucide-react";

type ServiceItemProps = {
  title: string;
  description: string;
  href: string;
  btnText: string;
  Icon: typeof TypeIcon;
};

function ServiceItem({
  title,
  description,
  href,
  btnText,
  Icon,
}: ServiceItemProps) {
  return (
    <div className="group bg-card border-border hover:border-primary/50 focus-within:border-primary/50 flex h-full flex-col justify-between rounded-2xl border p-5 shadow-sm transition-shadow hover:shadow-md md:p-7">
      <div>
        <div className="mb-4 flex justify-center">
          <div className="bg-primary/10 text-primary group-hover:bg-primary group-active:bg-primary rounded-full p-3 transition group-hover:text-white group-active:text-white">
            <Icon className="h-6 w-6 dark:text-neutral-50 dark:group-hover:text-neutral-950 dark:group-active:text-neutral-950" />
          </div>
        </div>
        <h3 className="mt-4 mb-2 text-lg font-bold dark:text-neutral-200">
          {title}
        </h3>
        <p className="text-muted-foreground mt-4 mb-2 text-sm leading-7">
          {description}
        </p>
      </div>
      <div className="mt-6 flex items-center justify-center">
        <Button
          variant="outline"
          asChild
          className="text-primary hover:text-primary/80 border-primary min-h-11 rounded-full px-6 py-4 text-sm font-semibold transition md:px-8 md:py-6 dark:text-white dark:hover:text-neutral-200 dark:active:text-neutral-200"
        >
          <Link href={href}>{btnText}</Link>
        </Button>
      </div>
    </div>
  );
}

export default ServiceItem;
