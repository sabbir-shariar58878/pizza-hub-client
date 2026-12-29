"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { dashboardPath } from "@/lib/utils";
import { PageLoader } from "@/components/ui";

export function DashboardGuard({ role, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/sign-in");
      return;
    }
    if (role && user.role !== role) {
      router.replace(dashboardPath(user.role));
    }
  }, [loading, user, role, router]);

  if (loading) return <PageLoader label="Restoring your session..." />;
  if (!user) return <PageLoader label="Redirecting to sign in..." />;
  if (role && user.role !== role) {
    return <PageLoader label="Redirecting to your dashboard..." />;
  }

  return <>{children}</>;
}

export function withDashboardGuard(Component, role) {
  function GuardedDashboardPage(props) {
    return (
      <DashboardGuard role={role}>
        <Component {...props} />
      </DashboardGuard>
    );
  }

  GuardedDashboardPage.displayName = `withDashboardGuard(${
    Component.displayName || Component.name || "DashboardPage"
  })`;

  return GuardedDashboardPage;
}
