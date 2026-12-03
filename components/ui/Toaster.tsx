"use client";

import { CircleCheck, CircleX, Info, TriangleAlert, X } from "lucide-react";
import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import styles from "./Toaster.module.css";

const bottomOffset = "var(--anima-toast-bottom-offset)";
const topOffset = "calc(16px + env(safe-area-inset-top, 0px))";

export function Toaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      className={styles.toaster}
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      dir="rtl"
      richColors={false}
      closeButton
      duration={5000}
      visibleToasts={3}
      gap={12}
      containerAriaLabel="اعلان‌های آنیماهوم"
      offset={{ top: 24, right: 24, bottom: bottomOffset, left: 24 }}
      mobileOffset={{ top: topOffset, right: 16, bottom: bottomOffset, left: 16 }}
      icons={{
        success: <CircleCheck aria-hidden="true" />,
        error: <CircleX aria-hidden="true" />,
        warning: <TriangleAlert aria-hidden="true" />,
        info: <Info aria-hidden="true" />,
        loading: <Spinner aria-hidden="true" className="motion-reduce:animate-none" />,
        close: <X aria-hidden="true" />,
      }}
      toastOptions={{
        closeButtonAriaLabel: "بستن اعلان",
        classNames: {
          toast: styles.toast,
          title: styles.title,
          description: styles.description,
          icon: styles.icon,
          content: styles.content,
          closeButton: styles.close,
          actionButton: styles.action,
          cancelButton: styles.cancel,
          success: styles.success,
          error: styles.error,
          warning: styles.warning,
        },
      }}
    />
  );
}
