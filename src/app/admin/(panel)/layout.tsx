import { AdminShell } from "@/components/admin/admin-shell";
import { requireUser } from "@/lib/auth/guards";
import { countNewInquiries } from "@/lib/inquiries/queries";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const newInquiries = await countNewInquiries();

  return (
    <AdminShell
      user={{ name: user.name, email: user.email, role: user.role }}
      badges={{ "/admin/inquiries": newInquiries }}
    >
      {children}
    </AdminShell>
  );
}
