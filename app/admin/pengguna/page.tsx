"use client";

import ProtectedRoute from "../components/ProtectedRoute";
import UserManagement from "./components/UserManagement";

export default function UsersPage() {
  return (
    <ProtectedRoute requireRole="SUPER_ADMIN" redirectTo="/admin/dashboard">
      <UserManagement />
    </ProtectedRoute>
  );
}
