import { AdminShell } from "@/components/admin/admin-shell";
import { requireUser } from "@/lib/auth/guards";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <AdminShell user={{ name: user.name, email: user.email, role: user.role }}>
      {children}
    </AdminShell>
  );
}
