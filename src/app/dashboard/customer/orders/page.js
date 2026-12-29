"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Calendar,
  MapPin,
  MessageSquare,
  Pizza,
  Store,
  XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate, formatDateTime, formatPrice } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageLoader,
  StatusBadge,
} from "@/components/ui";
import OrderStatusTimeline from "@/components/OrderStatusTimeline";
import { withDashboardGuard } from "@/components/DashboardGuard";

function CustomerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/api/orders/mine");
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(err.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleCancel = async (id) => {
    setCancellingId(id);
    try {
      await apiFetch(`/api/orders/${id}/cancel`, { method: "PATCH" });
      toast.success("Order cancelled.");
      await loadOrders();
    } catch (err) {
      toast.error(err.message || "Failed to cancel order.");
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <PageLoader label="Loading your orders..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Track order status and cancel pending orders.
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon="🧾"
          title="You have no orders yet"
          description="Once you place an order, it will show up here with its live status timeline."
          action={
            <Link href="/menu">
              <Button>Browse Menu</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <Card key={order._id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                  {order.item?.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={order.item.images[0]}
                      alt={order.item.itemName}
                      className="h-16 w-16 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-500 dark:bg-zinc-800">
                      <Pizza className="h-8 w-8" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-bold text-zinc-900 dark:text-zinc-100">
                      {order.item?.itemName || "Deleted menu item"}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
                      <Store className="h-3.5 w-3.5 text-red-500" />
                      {order.vendor?.businessName ||
                        order.vendor?.name ||
                        "PizzaHub Vendor"}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-red-600 dark:text-orange-400">
                      {formatPrice(order.item?.price)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={order.status} />
                  <span className="text-xs text-zinc-400">
                    Placed {formatDateTime(order.createdAt)}
                  </span>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-orange-50/70 p-4 dark:bg-zinc-800/50">
                <OrderStatusTimeline status={order.status} />
              </div>

              <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div className="flex items-start gap-2 text-zinc-600 dark:text-zinc-300">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                      Delivery Date
                    </p>
                    <p>{formatDate(order.deliveryDate)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-zinc-600 dark:text-zinc-300">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                      Delivery Address
                    </p>
                    <p>{order.deliveryAddress}</p>
                  </div>
                </div>
                {order.message && (
                  <div className="flex items-start gap-2 text-zinc-600 sm:col-span-2 dark:text-zinc-300">
                    <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                        Message
                      </p>
                      <p>{order.message}</p>
                    </div>
                  </div>
                )}
              </div>

              {order.status === "pending" && (
                <div className="mt-4 flex justify-end">
                  <Button
                    variant="danger"
                    size="sm"
                    loading={cancellingId === order._id}
                    onClick={() => handleCancel(order._id)}
                  >
                    <XCircle className="h-4 w-4" /> Cancel Order
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default withDashboardGuard(CustomerOrdersPage, "customer");
