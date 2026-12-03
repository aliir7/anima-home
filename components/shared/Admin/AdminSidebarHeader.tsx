import BrandMark from "@/components/shared/Header/BrandMark";

export function AdminSidebarHeader() {
  return (
    <div className="admin-brand flex min-w-0 flex-1 min-h-16 items-center gap-3 rounded-xl px-2 py-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
      <BrandMark className="h-10 w-9 shrink-0 text-hero-logo group-data-[collapsible=icon]:size-7" />
      <div className="min-w-0 space-y-1 group-data-[collapsible=icon]:hidden">
        <p className="text-lg font-bold leading-tight">آنیماهوم</p>
        <p className="text-xs opacity-80">پنل مدیریت</p>
      </div>
    </div>
  );
}
