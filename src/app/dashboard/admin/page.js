"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  CircleDollarSign,
  Clock,
  Crown,
  ShoppingBag,
  Store,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { Card, PageLoader, StatCard } from "@/components/ui";
import {
  OrdersBarChart,
  RevenueLineChart,
  StatusPieChart,
} from "@/components/DashboardCharts";
import { withDashboardGuard } from "@/components/DashboardGuard";

function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch("/api/admin/overview")
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load overview.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <PageLoader label="Loading platform overview..." />;
  if (!data) {
    return (
      <Card className="p-8 text-center text-sm text-zinc-500">
        Overview data is unavailable right now.
      </Card>
    );
  }

  const { stats, charts } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
          Admin Overview
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Platform-wide metrics for users, menus, orders, and subscriptions.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Users"
          value={stats.usersCount}
          hint={`${stats.vendorsCount} vendors · ${stats.customersCount} customers`}
          icon={<Users className="h-5 w-5" />}
          accent="red"
        />
        <StatCard
          label="Menu Items"
          value={stats.menuCount}
          hint={`${stats.pendingMenuCount} pending · ${stats.approvedMenuCount} approved`}
          icon={<UtensilsCrossed className="h-5 w-5" />}
          accent="amber"
        />
        <StatCard
          label="Orders"
          value={stats.ordersCount}
          hint={`${stats.pendingOrdersCount} pending approval`}
          icon={<ShoppingBag className="h-5 w-5" />}
          accent="blue"
        />
        <StatCard
          label="Premium Revenue"
          value={formatPrice(stats.revenue)}
          hint={`${stats.premiumCount} premium vendors · ${stats.transactionsCount} transactions`}
          icon={<CircleDollarSign className="h-5 w-5" />}
          accent="green"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 text-base font-bold text-zinc-900 dark:text-zinc-100">
            Monthly Revenue
          </h2>
          <RevenueLineChart data={charts.revenueByMonth} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 text-base font-bold text-zinc-900 dark:text-zinc-100">
            Orders (Last 6 Months)
          </h2>
          <OrdersBarChart data={charts.ordersByMonth} />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 text-base font-bold text-zinc-900 dark:text-zinc-100">
            Orders by Status
          </h2>
          <StatusPieChart data={charts.ordersByStatus} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 text-base font-bold text-zinc-900 dark:text-zinc-100">
            Platform Summary
          </h2>
          <div className="space-y-3 text-sm">
            {[
              { icon: Store, label: "Vendors", value: stats.vendorsCount },
              { icon: Crown, label: "Premium Vendors", value: stats.premiumCount },
              { icon: Users, label: "Customers", value: stats.customersCount },
              { icon: Clock, label: "Pending Menu Items", value: stats.pendingMenuCount },
              { icon: ShoppingBag, label: "Pending Orders", value: stats.pendingOrdersCount },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between rounded-xl bg-orange-50/70 px-4 py-3 dark:bg-zinc-800/50"
              >
                <span className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                  <row.icon className="h-4 w-4 text-red-500" /> {row.label}
                </span>
                <span className="font-bold text-zinc-900 dark:text-zinc-100">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default withDashboardGuard(AdminOverviewPage, "admin");
