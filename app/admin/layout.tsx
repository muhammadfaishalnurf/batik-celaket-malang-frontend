import ProtectedRoute from "./components/ProtectedRoute";
import AdminShell from "./components/AdminShell";

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <ProtectedRoute requireRole={["SUPER_ADMIN", "EDITOR"]}>
      <AdminShell>{children}</AdminShell>
    </ProtectedRoute>
  );
}
