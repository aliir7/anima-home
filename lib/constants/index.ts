import { PaymentMethod } from "@/types";
import {
  User,
  Package,
  LogOut,
  LayoutDashboard,
  Boxes,
  Layers3,
  FolderCheck,
  // ShoppingBag,
  Drill,
  BookImage,
  FolderKanban,
  Settings,
  ShoppingBag,
  Users,
  Ticket,
  Mail,
  Smartphone,
  ShieldCheck,
  Bell,
  MessagesSquare,
  Image as ImageIcon,
  MapPin,
  DraftingCompass,
  Hammer,
  House,
  Images,
  UserRound,
  LogIn,
  type LucideIcon,
} from "lucide-react";

export const isProduction = process.env.NODE_ENV === "production";
export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Anima-Home";
export const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000";
export const ROOT_URL = "https://anima-home.ir";
export const ROOT_BUCKET_URL = process.env.NEXT_PUBLIC_STORAGE_URL;
export const APP_DESCRIPTION =
  "آنیما هوم؛ طراحی و اجرای تخصصی دکوراسیون داخلی، کمد، کابینت و تی‌وی‌وال با متریال روز و کیفیت بالا.";
export const PAGE_SIZE = 6;

// static data
// Public navigation routes, shared by desktop and mobile navigation.
export const publicRoutes = {
  home: { href: "/", label: "خانه" },
  projects: { href: "/projects", label: "پروژه‌ها" },
  materials: { href: "/materials", label: "متریال" },
  shop: { href: "/shop", label: "فروشگاه" },
  about: { href: "/about", label: "درباره ما" },
  contact: { href: "/contact", label: "تماس با ما" },
} as const;

// Supplemental footer navigation; keep legal links out of the primary navbar.
export const footerRoutes = [
  publicRoutes.about,
  publicRoutes.contact,
  { href: "/faq", label: "سؤالات متداول" },
  { href: "/terms", label: "قوانین و مقررات" },
  { href: "/privacy", label: "حریم خصوصی" },
] as const;

// Mobile navigation reuses public route labels and destinations.
type MobileNavRoute = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const mobileNavRoutes = [
  { ...publicRoutes.projects, icon: Images },
  { ...publicRoutes.materials, icon: Layers3 },
  { ...publicRoutes.home, icon: House },
  { ...publicRoutes.shop, icon: ShoppingBag },
] as const satisfies readonly MobileNavRoute[];

const signedInNavItem = { label: "حساب من", icon: UserRound } as const;

export const mobileAccountNavRoutes = {
  "/sign-in": { label: "ورود", icon: LogIn },
  "/my-account": signedInNavItem,
  "/admin": signedInNavItem,
} as const;

export type AccountHref = keyof typeof mobileAccountNavRoutes;

export const accountNavActivePaths = [
  ...Object.keys(mobileAccountNavRoutes),
  "/sign-up",
] as const;

// user sidebar menu (used in header's user dropdown — quick links only)
export const menu = [
  { label: "حساب کاربری", icon: User, sectionLink: "/my-account" },
  { label: "سفارش‌ها", icon: Package, sectionLink: "/my-account/orders" },
];

// my-account sidebar — لیست کامل بخش‌های حساب کاربری، مشابه adminRoutes
export const accountRoutes = [
  { label: "حساب کاربری", href: "/my-account", icon: User },
  { label: "اعلان‌ها", href: "/my-account/notifications", icon: Bell },
  { label: "تیکت‌های من", href: "/my-account/tickets", icon: MessagesSquare },
  { label: "ایمیل", href: "/my-account/email", icon: Mail },
  { label: "شماره موبایل", href: "/my-account/phone", icon: Smartphone },
  { label: "امنیت و نشست‌ها", href: "/my-account/security", icon: ShieldCheck },
  { label: "عکس پروفایل", href: "/my-account/avatar", icon: ImageIcon },
  { label: "آدرس", href: "/my-account/address", icon: MapPin },
  { label: "سفارش‌ها", href: "/my-account/orders", icon: Package },
];

// services in app
export const services = [
  {
    icon: FolderCheck,
    title: "پروژه ها",
    description: "بررسی نمونه‌کارهای اجراشده توسط تیم ما",
    btnText: "برو بریم",
    href: "/projects",
  },
  {
    icon: BookImage,
    title: "متریال",
    description: "مشاهده کاتالوگ و سمپل رنگ‌های MDF، صفحه کابینت و بین‌کابینتی",
    btnText: "برو بریم",
    href: "/materials",
  },
  {
    icon: ShoppingBag,
    title: "فروشگاه",
    description: "با آنیماهوم آشپزخانه‌ی خودتون رو انتخاب کنید",
    btnText: "برو بریم",
    href: "/shop",
  },
  // {
  //   icon: Drill,
  //   title: "یراق‌آلات",
  //   description: "انتخاب و سفارش انواع یراق‌آلات مخصوص کابینت و دکوراسیون",
  //   btnText: "برو بریم",
  //   href: "/tools",
  // },
];

// Home page expertise — informational, not navigation.
export const expertise = [
  {
    id: "kitchen",
    eyebrow: "KITCHEN DESIGN",
    tags: ["نئوکلاسیک","مدرن","سفارشی"],
    title: "طراحی و اجرای کابینت",
    description: "آشپزخانه‌ای متناسب با فضای خانه، نیازهای روزمره و سلیقه شما؛ از سبک مدرن تا نئوکلاسیک.",
    image: "/images/expertise/kitchen.webp",
    imageAlt: "طراحی کابینت نئوکلاسیک زیتونی با جزیره چوبی و صفحه سنگی",
    imagePosition: "object-center",
    featured: true,
  },
  {
    id: "interior",
    eyebrow: "INTERIOR DESIGN",
    tags: ["تی‌وی‌وال","دکور چوبی","طراحی داخلی"],
    title: "دکوراسیون داخلی",
    description: "طراحی هماهنگ تی‌وی‌وال، عناصر چوبی و جزئیات فضای زندگی.",
    image: "/images/expertise/interior.webp",
    imageAlt: "طراحی تی‌وی‌وال چوبی با کابینت زیتونی و مبلمان کرم در نشیمن",
    imagePosition: "object-[65%_center]",
    featured: false,
  },
  {
    id: "bespoke",
    eyebrow: "BESPOKE JOINERY",
    tags: ["کمد دیواری","نظم‌دهنده","طراحی سفارشی"],
    title: "کمد و فضاهای سفارشی",
    description: "استفاده هوشمندانه از فضا با کمد دیواری و نظم‌دهنده‌های اختصاصی.",
    image: "/images/expertise/wardrobe.webp",
    imageAlt: "طراحی کمد دیواری سفارشی با درب‌های کرم و زیتونی و جزئیات چوبی",
    imagePosition: "object-center",
    featured: false,
  },
] as const;

export const brandValues = [
  { title: "طراحی اختصاصی", description: "متناسب با فضا و سبک زندگی شما", icon: DraftingCompass },
  { title: "انتخاب دقیق متریال", description: "هماهنگی زیبایی و کارایی", icon: Layers3 },
  { title: "دقت در اجرا", description: "توجه به کیفیت ساخت و جزئیات", icon: Hammer },
] as const;

// plans for packages
export const plans = [
  {
    title: "طرح نوسازی کابینت",

    description:
      "پکیج اقتصادی کابینت برای کسانی طراحی شده که می‌خواهند بدون هزینه سنگین، آشپزخونه‌خودشون رو نو و کاربردی کنن. و یا برای خانواده‌هایی که بودجه محدودی دارند، و برای مستأجرها و زوج‌های جوان، یا حتی کسانی که قبل از فروش و اجاره خونه دنبال تغییر سریع هستند؛ این طرح بهترین انتخابه.",
    features: [
      "تعمیرات کابینت",
      "تعویض یراق‌آلات",
      "تعویض صفحه کابینت",
      "مقاوم‌سازی پایه و اتصالات",
      "تعویض درب و نماهای قدیمی",
      "ایجاد فضا برای تجهیزات جدید",
    ],
    popular: true,
  },
  // {
  //   title: "پکیج استاندارد",
  //   price: "12,900,000 تومان",
  //   description: "بهترین تعادل بین قیمت و کیفیت",
  //   features: [
  //     "تعویض درب‌های کابینت",
  //     "صفحه کابینت مقاوم‌تر",
  //     "مقاوم‌سازی کامل اتصالات",
  //     "گارانتی 12 ماهه خدمات",
  //   ],
  //   popular: true,
  // },
  // {
  //   title: "پکیج لوکس",
  //   price: "25,000,000 تومان",
  //   description: "ویژه کسانی که بهترین‌ها را می‌خواهند",
  //   features: [
  //     "صفحه کابینت سنگ مصنوعی",
  //     "یراق‌آلات برند اروپایی",
  //     "طراحی اختصاصی",
  //     "اجرای تمیز توسط استادکاران حرفه‌ای",
  //   ],
  //   popular: false,
  // },
];

// مقادیر پیش‌فرض — اگر props.settings پاس داده نشود (یا فیلدی خالی
// باشد)، همان لینک‌های قبلی که hardcode بودند به کار می‌روند
export const SOCIAL_LINKS_DEFAULTS = {
  instagramUrl: "https://www.instagram.com/anima.home.ir",
  telegramUrl: "https://telegram.me/AnimaHomeDecor",
  whatsappUrl: "https://wa.me/989129277302",
  youtubeUrl: "https://www.youtube.com/@Anima-HomeOfficial",
  aparatUrl: "https://www.aparat.com/animahome.ir/",
  bleUrl: "https://ble.ir/AnimaHome",
};

export const shippingAddressDefaultValues = {
  fullName: "",
  streetAddress: "",
  city: "",
  phone: "",
  postalCode: "",
  country: "ایران",
};

// admin routes
export const adminRoutes = [
  { label: "داشبورد", href: "/admin", icon: LayoutDashboard },
  { label: "پروژه‌ها", href: "/admin/projects", icon: FolderKanban },
  { label: "متریال", href: "/admin/materials", icon: BookImage },
  { label: "یراق آلات", href: "/admin/tools", icon: Drill },
  { label: "محصولات", href: "/admin/products", icon: Boxes },
  { label: "سفارش‌ها", href: "/admin/orders", icon: Package },
  { label: "تیکت‌ها", href: "/admin/tickets", icon: MessagesSquare },
  { label: "کاربران", href: "/admin/users", icon: Users },
  { label: "کدهای تخفیف", href: "/admin/coupons", icon: Ticket },
  { label: "دسته‌بندی‌ها", href: "/admin/categories", icon: Layers3 },
  { label: "تنظیمات", href: "/admin/settings", icon: Settings },
];

// PAYMENT METHODS
export const PAYMENT_METHOD = {
  ONLINE: "ONLINE",
  CARD: "CARD",
} as const;

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  ONLINE: "پرداخت آنلاین (درگاه بانکی)",
  CARD: "پرداخت از طریق کارت به کارت",
};

export const PAYMENT_METHODS = Object.values(PAYMENT_METHOD);

export const DEFAULT_PAYMENT_METHOD: PaymentMethod = PAYMENT_METHOD.ONLINE;

export const ZIBAL_MERCHANT = process.env.ZIBAL_MERCHANT || "zibal";

const isDev = process.env.NODE_ENV === "development";
export const PAYMENT_CALLBACK_URL = isDev ? SERVER_URL : ROOT_URL;

//  sms constants
export const NEXT_PUBLIC_OTP_TEMPLATE_ID =
  process.env.NEXT_PUBLIC_OTP_TEMPLATE_ID ?? "";

export const ORDER_SUCCESS_CLIENT_TEMPLATE_ID =
  process.env.ORDER_SUCCESS_CLIENT_TEMPLATE_ID ?? "";
export const ORDER_SUCCESS_ADMIN_TEMPLATE_ID =
  process.env.ORDER_SUCCESS_ADMIN_TEMPLATE_ID ?? "";

export const ADMIN_MOBILE_NUMBER = process.env.ADMIN_MOBILE_NUMBER ?? "";
