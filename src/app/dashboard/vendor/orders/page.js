"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Calendar,
  Check,
  Mail,
  MapPin,
  MessageSquare,
  Pizza,
  User,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate, formatDateTime, formatPrice } from "@/lib/utils";
import {
  Button,
  Card,
  EmptyState,
  PageLoader,
  StatusBadge,
} from "@/components/ui";
import { withDashboardGuard } from "@/components/DashboardGuard";

function VendorOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/api/orders/vendor");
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

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      const data = await apiFetch(`/api/orders/${id}/status`, {
        method: "PATCH",
        body: { status },
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === id ? data.order : o))
      );
      toast.success(`Order ${status}.`);
    } catch (err) {
      toast.error(err.message || "Failed to update order.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <PageLoader label="Loading customer orders..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
          Customer Orders
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Accept or reject pending orders. This decision can only be made once.
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon="📦"
          title="No customer orders yet"
          description="When customers order your menu items, their orders will appear here."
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
                    <p className="mt-1 text-sm font-semibold text-red-600 dark:text-orange-400">
                      {formatPrice(order.item?.price)}
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Ordered {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="mt-4 grid gap-4 rounded-xl bg-orange-50/70 p-4 text-sm sm:grid-cols-2 dark:bg-zinc-800/50">
                <div className="flex items-start gap-2 text-zinc-700 dark:text-zinc-300">
                  <User className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                      Customer
                    </p>
                    <p className="font-medium">{order.customer?.name || "Customer"}</p>
                    <p className="flex items-center gap-1 text-xs text-zinc-500">
                      <Mail className="h-3 w-3" /> {order.customer?.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-zinc-700 dark:text-zinc-300">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                      Delivery Date
                    </p>
                    <p>{formatDate(order.deliveryDate)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-zinc-700 sm:col-span-2 dark:text-zinc-300">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                      Delivery Address
                    </p>
                    <p>{order.deliveryAddress}</p>
                  </div>
                </div>
                {order.message && (
                  <div className="flex items-start gap-2 text-zinc-700 sm:col-span-2 dark:text-zinc-300">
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
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <Button
                    variant="success"
                    size="sm"
                    loading={updatingId === order._id}
                    onClick={() => updateStatus(order._id, "accepted")}
                  >
                    <Check className="h-4 w-4" /> Accept Order
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={updatingId === order._id}
                    onClick={() => updateStatus(order._id, "rejected")}
                  >
                    <X className="h-4 w-4" /> Reject Order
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

export default withDashboardGuard(VendorOrdersPage, "vendor");
