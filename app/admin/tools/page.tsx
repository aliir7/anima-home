import AdminPageHeading from "@/components/shared/Admin/AdminPageHeading";
import ComingSoon from "@/components/shared/ComingSoon";

import { Metadata } from "next";

export const metadata: Metadata = {
  title: "تنظیمات",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

function AdminToolsPage() {
  return (
    <section className="min-w-0 space-y-6">
      <AdminPageHeading title="ابزارها" description="" />
      <div className="bg-card border-border rounded-2xl border p-5"><ComingSoon className="admin-coming-soon h-auto min-h-64 py-8 [&_h2]:text-foreground [&_p]:text-muted-foreground [&_svg]:animate-none" /></div>
    </section>
  );
}

export default AdminToolsPage;
