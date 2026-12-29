"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  CheckCircle2,
  Clock,
  ListOrdered,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { formatDate, formatPrice } from "@/lib/utils";
import {
  Button,
  Card,
  EmptyState,
  PageLoader,
  StatCard,
  StatusBadge,
} from "@/components/ui";
import { OrdersBarChart, StatusPieChart } from "@/components/DashboardCharts";
import { withDashboardGuard } from "@/components/DashboardGuard";

function monthKeys() {
  const out = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    out.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}

function CustomerOverviewPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [charts, setCharts] = useState({
    ordersByMonth: [],
    byStatus: [],
  });

  useEffect(() => {
    let active = true;
    apiFetch("/api/orders/mine")
      .then((data) => {
        if (active) setOrders(data.orders || []);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((o) => o.status === "pending").length,
      accepted: orders.filter((o) => o.status === "accepted").length,
      closed: orders.filter((o) => ["rejected", "cancelled"].includes(o.status)).length,
    };
  }, [orders]);

  useEffect(() => {
    const keys = monthKeys();
    const counts = Object.fromEntries(keys.map((k) => [k, 0]));
    for (const o of orders) {
      const d = new Date(o.createdAt);
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      if (key in counts) counts[key] += 1;
    }
    const statusCounts = { pending: 0, accepted: 0, rejected: 0, cancelled: 0 };
    for (const o of orders) {
      if (o.status in statusCounts) statusCounts[o.status] += 1;
    }
    setCharts({
      ordersByMonth: keys.map((k) => ({ month: k, orders: counts[k] })),
      byStatus: Object.entries(statusCounts).map(([status, count]) => ({
        status,
        count,
      })),
    });
  }, [orders]);

  if (loading) return <PageLoader label="Loading your overview..." />;

  const recent = orders.slice(0, 4);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
          Welcome back, {user?.name?.split(" ")[0]}! 🍕
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Here is a snapshot of your PizzaHub orders.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Orders"
          value={stats.total}
          icon={<ShoppingBag className="h-5 w-5" />}
          accent="red"
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          icon={<Clock className="h-5 w-5" />}
          accent="amber"
        />
        <StatCard
          label="Accepted"
          value={stats.accepted}
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="green"
        />
        <StatCard
          label="Rejected / Cancelled"
          value={stats.closed}
          icon={<XCircle className="h-5 w-5" />}
          accent="blue"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 text-base font-bold text-zinc-900 dark:text-zinc-100">
            Orders (Last 6 Months)
          </h2>
          <OrdersBarChart data={charts.ordersByMonth} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 text-base font-bold text-zinc-900 dark:text-zinc-100">
            Orders by Status
          </h2>
          <StatusPieChart data={charts.byStatus} />
        </Card>
      </div>

      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            Recent Orders
          </h2>
          <Link href="/dashboard/customer/orders">
            <Button variant="outline" size="sm">
              <ListOrdered className="h-3.5 w-3.5" /> View All
            </Button>
          </Link>
        </div>
        {recent.length === 0 ? (
          <EmptyState
            icon="🍕"
            title="No orders yet"
            description="Browse the menu and place your first pizza order."
            action={
              <Link href="/menu">
                <Button>Browse Menu</Button>
              </Link>
            }
            className="py-10"
          />
        ) : (
          <div className="divide-y divide-orange-100 dark:divide-zinc-800">
            {recent.map((order) => (
              <div
                key={order._id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
                    {order.item?.itemName || "Menu item"}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {order.vendor?.businessName || order.vendor?.name || "Vendor"} ·{" "}
                    {formatDate(order.deliveryDate)} · {formatPrice(order.item?.price)}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

export default withDashboardGuard(CustomerOverviewPage, "customer");
