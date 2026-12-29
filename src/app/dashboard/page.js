"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { dashboardPath } from "@/lib/utils";
import { PageLoader } from "@/components/ui";

export default function DashboardIndexPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/sign-in");
    else router.replace(dashboardPath(user.role));
  }, [loading, user, router]);

  return <PageLoader label="Opening your dashboard..." />;
}
